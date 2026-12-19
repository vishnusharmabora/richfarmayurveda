import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { couponService } from './coupon.service';
import { couponRules, couponUpdateRules, validateCouponRules } from './coupon.validator';

const router = Router();

router.post(
  '/validate',
  validate(validateCouponRules),
  asyncHandler(async (req, res) => {
    const coupon = await couponService.validate(req.body.code, Number(req.body.subtotal));
    sendSuccess(res, coupon, 'Coupon applied');
  }),
);

router.get(
  '/',
  requireAuth,
  requireAdmin,
  asyncHandler(async (_req, res) => {
    sendSuccess(res, await couponService.list());
  }),
);

router.post(
  '/',
  requireAuth,
  requireAdmin,
  validate(couponRules),
  asyncHandler(async (req, res) => {
    sendSuccess(res, await couponService.create(req.body), 'Coupon created', 201);
  }),
);

router.patch(
  '/:id',
  requireAuth,
  requireAdmin,
  validate(couponUpdateRules),
  asyncHandler(async (req, res) => {
    sendSuccess(res, await couponService.update(req.params.id, req.body), 'Coupon updated');
  }),
);

router.delete(
  '/:id',
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    sendSuccess(res, await couponService.remove(req.params.id), 'Coupon deleted');
  }),
);

export default router;
