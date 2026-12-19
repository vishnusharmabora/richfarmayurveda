import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middlewares/auth';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { Order, serializeOrder } from '../orders/order.model';
import { Product, serializeProduct } from '../products/product.model';
import { User } from '../auth/auth.model';
import { toProfile } from '../auth/auth.types';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const [totalOrders, todayOrders, monthOrders, totalCustomers, lowStock, recent] = await Promise.all([
      Order.countDocuments(),
      Order.find({ created_at: { $gte: today } }).select('total'),
      Order.find({ created_at: { $gte: monthStart } }).select('total'),
      User.countDocuments(),
      Product.find({ stock: { $lt: 10 } }).sort({ stock: 1 }),
      Order.find().sort({ created_at: -1 }).limit(10),
    ]);

    const sum = (orders: { total: number }[]) => orders.reduce((total, order) => total + Number(order.total), 0);
    sendSuccess(res, {
      totalOrders,
      revenueToday: sum(todayOrders),
      revenueMonth: sum(monthOrders),
      totalCustomers,
      lowStockProducts: lowStock.map(serializeProduct),
      recentOrders: recent.map((order) => serializeOrder(order, true)),
    });
  }),
);

router.get(
  '/customers',
  asyncHandler(async (_req, res) => {
    const [users, grouped] = await Promise.all([
      User.find().sort({ created_at: -1 }),
      Order.aggregate<{ _id: string; totalOrders: number; totalSpent: number; lastOrderDate: Date }>([
        { $match: { user_id: { $ne: null } } },
        {
          $group: {
            _id: '$user_id',
            totalOrders: { $sum: 1 },
            totalSpent: { $sum: '$total' },
            lastOrderDate: { $max: '$created_at' },
          },
        },
      ]),
    ]);
    const byUser = new Map(grouped.map((row) => [String(row._id), row]));
    sendSuccess(
      res,
      users.map((user) => {
        const stats = byUser.get(user._id.toString());
        return {
          ...toProfile(user),
          totalOrders: stats?.totalOrders || 0,
          totalSpent: stats?.totalSpent || 0,
          lastOrderDate: stats?.lastOrderDate || null,
        };
      }),
    );
  }),
);

export default router;
