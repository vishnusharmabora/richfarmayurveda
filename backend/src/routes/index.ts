import { Router } from 'express';
import adminRoutes from '../modules/admin/admin.routes';
import authRoutes from '../modules/auth/auth.routes';
import couponRoutes from '../modules/coupons/coupon.routes';
import orderRoutes from '../modules/orders/order.routes';
import paymentRoutes from '../modules/payments/payment.routes';
import productRoutes from '../modules/products/product.routes';
import settingsRoutes from '../modules/settings/settings.routes';
import uploadRoutes from '../modules/uploads/upload.routes';

export const routes = Router();

routes.use('/auth', authRoutes);
routes.use('/products', productRoutes);
routes.use('/orders', orderRoutes);
routes.use('/coupons', couponRoutes);
routes.use('/settings', settingsRoutes);
routes.use('/uploads', uploadRoutes);
routes.use('/payments', paymentRoutes);
routes.use('/admin', adminRoutes);
