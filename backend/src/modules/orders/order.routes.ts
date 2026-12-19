import { Router } from 'express';
import { optionalAuth, requireAdmin, requireAuth } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import * as controller from './order.controller';
import { createOrderRules, statusRules } from './order.validator';

const router = Router();

router.post('/', requireAuth, validate(createOrderRules), controller.createOrder);
router.get('/mine', requireAuth, controller.myOrders);
router.get('/track/:orderId', optionalAuth, controller.trackOrder);
router.post('/:orderId/cancel', requireAuth, controller.cancelOrder);
router.get('/', requireAuth, requireAdmin, controller.adminOrders);
router.patch('/:id/status', requireAuth, requireAdmin, validate(statusRules), controller.updateStatus);

export default router;
