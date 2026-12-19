import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { parsePaging } from '../../utils/paging';
import { orderService } from './order.service';

export const createOrder = asyncHandler(async (req, res) => {
  const order = await orderService.create(req.user!.id, req.body);
  sendSuccess(res, order, 'Order created', 201);
});

export const myOrders = asyncHandler(async (req, res) => {
  sendSuccess(res, await orderService.listMine(req.user!.id));
});

export const adminOrders = asyncHandler(async (req, res) => {
  const result = await orderService.listAdmin({
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    status: typeof req.query.status === 'string' ? req.query.status : undefined,
    paging: parsePaging(req.query),
  });
  sendSuccess(res, result.items, 'OK', 200, result.meta);
});

export const trackOrder = asyncHandler(async (req, res) => {
  const order = await orderService.track(req.params.orderId, req.user);
  sendSuccess(res, order);
});

export const updateStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateStatus(req.params.id, req.body.status, req.body.note || '');
  sendSuccess(res, order, 'Order updated');
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelOwn(req.user!.id, req.params.orderId);
  sendSuccess(res, order, 'Order cancelled');
});
