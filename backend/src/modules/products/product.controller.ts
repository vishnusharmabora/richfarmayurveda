import { asyncHandler } from '../../utils/asyncHandler';
import { sendSuccess } from '../../utils/apiResponse';
import { parsePaging } from '../../utils/paging';
import { productService } from './product.service';

export const listProducts = asyncHandler(async (req, res) => {
  const includeInactive = String(req.query.include_inactive) === 'true' && Boolean(req.user?.isAdmin);
  const result = await productService.list({
    category: typeof req.query.category === 'string' ? req.query.category : undefined,
    search: typeof req.query.search === 'string' ? req.query.search : undefined,
    activeOnly: !includeInactive,
    paging: parsePaging(req.query),
  });
  sendSuccess(res, result.items, 'OK', 200, result.meta);
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await productService.getById(req.params.id, Boolean(req.user?.isAdmin));
  sendSuccess(res, product);
});

export const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.create(req.body);
  sendSuccess(res, product, 'Product created', 201);
});

export const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.update(req.params.id, req.body);
  sendSuccess(res, product, 'Product updated');
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const result = await productService.remove(req.params.id);
  sendSuccess(res, result, 'Product deleted');
});
