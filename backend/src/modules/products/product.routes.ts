import { Router } from 'express';
import { optionalAuth, requireAdmin, requireAuth } from '../../middlewares/auth';
import { validate } from '../../middlewares/validate';
import * as controller from './product.controller';
import { productRules, productUpdateRules } from './product.validator';

const router = Router();

router.get('/', optionalAuth, controller.listProducts);
router.get('/:id', optionalAuth, controller.getProduct);
router.post('/', requireAuth, requireAdmin, validate(productRules), controller.createProduct);
router.patch('/:id', requireAuth, requireAdmin, validate(productUpdateRules), controller.updateProduct);
router.delete('/:id', requireAuth, requireAdmin, controller.deleteProduct);

export default router;
