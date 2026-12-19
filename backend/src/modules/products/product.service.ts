import { FilterQuery } from 'mongoose';
import { AppError } from '../../utils/AppError';
import { pageMeta, Paging } from '../../utils/paging';
import { ProductRecord, serializeProduct } from './product.model';
import { productRepository } from './product.repository';

export interface ProductInput {
  name_en: string;
  name_hi?: string;
  description_en?: string;
  description_hi?: string;
  category?: string;
  price: number;
  mrp: number;
  stock: number;
  images?: string[];
  benefits?: string[];
  is_active?: boolean;
}

function clean(input: ProductInput | Partial<ProductInput>) {
  return {
    ...(input.name_en !== undefined ? { name_en: input.name_en.trim() } : {}),
    ...(input.name_hi !== undefined ? { name_hi: input.name_hi } : {}),
    ...(input.description_en !== undefined ? { description_en: input.description_en } : {}),
    ...(input.description_hi !== undefined ? { description_hi: input.description_hi } : {}),
    ...(input.category !== undefined ? { category: input.category } : {}),
    ...(input.price !== undefined ? { price: Number(input.price) } : {}),
    ...(input.mrp !== undefined ? { mrp: Number(input.mrp) } : {}),
    ...(input.stock !== undefined ? { stock: Number(input.stock) } : {}),
    ...(input.images !== undefined ? { images: input.images.map((item) => item.trim()).filter(Boolean) } : {}),
    ...(input.benefits !== undefined ? { benefits: input.benefits.map((item) => item.trim()).filter(Boolean) } : {}),
    ...(input.is_active !== undefined ? { is_active: input.is_active } : {}),
  };
}

export const productService = {
  async list(options: { category?: string; search?: string; activeOnly: boolean; paging: Paging }) {
    const filter: FilterQuery<ProductRecord> = {};
    if (options.activeOnly) filter.is_active = true;
    if (options.category && options.category !== 'all') filter.category = options.category;
    if (options.search) {
      const pattern = options.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { name_en: { $regex: pattern, $options: 'i' } },
        { name_hi: { $regex: pattern, $options: 'i' } },
        { category: { $regex: pattern, $options: 'i' } },
      ];
    }
    const [items, total] = await Promise.all([
      productRepository.find(filter, options.paging.skip, options.paging.limit),
      productRepository.count(filter),
    ]);
    return { items: items.map(serializeProduct), meta: pageMeta(total, options.paging) };
  },

  async getById(id: string, allowInactive: boolean) {
    const product = await productRepository.findById(id);
    if (!product || (!product.is_active && !allowInactive)) {
      throw new AppError('Product not found', 404);
    }
    return serializeProduct(product);
  },

  async create(input: ProductInput) {
    if (Number(input.mrp) < Number(input.price)) {
      throw new AppError('MRP cannot be lower than the selling price', 422);
    }
    const product = await productRepository.create({
      ...clean(input),
      category: input.category || 'general',
      is_active: input.is_active ?? true,
    });
    return serializeProduct(product);
  },

  async update(id: string, input: Partial<ProductInput>) {
    const product = await productRepository.findById(id);
    if (!product) throw new AppError('Product not found', 404);
    const nextPrice = input.price !== undefined ? Number(input.price) : product.price;
    const nextMrp = input.mrp !== undefined ? Number(input.mrp) : product.mrp;
    if (nextMrp < nextPrice) throw new AppError('MRP cannot be lower than the selling price', 422);
    Object.assign(product, clean(input));
    await productRepository.save(product);
    return serializeProduct(product);
  },

  async remove(id: string) {
    const product = await productRepository.deleteById(id);
    if (!product) throw new AppError('Product not found', 404);
    return { deleted: true };
  },
};
