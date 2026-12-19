import { Router } from 'express';
import { requireAdmin, requireAuth } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { settingsService } from './settings.service';
import { settingsRules } from './settings.validator';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    sendSuccess(res, await settingsService.list(false));
  }),
);

router.put(
  '/',
  requireAuth,
  requireAdmin,
  validate(settingsRules),
  asyncHandler(async (req, res) => {
    sendSuccess(res, await settingsService.upsert(req.body.settings), 'Settings saved');
  }),
);

export default router;
