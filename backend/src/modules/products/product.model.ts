import mongoose, { HydratedDocument, Model } from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name_en: { type: String, required: true, trim: true },
    name_hi: { type: String, default: '' },
    description_en: { type: String, default: '' },
    description_hi: { type: String, default: '' },
    category: { type: String, required: true, default: 'general', index: true },
    price: { type: Number, required: true, min: 0 },
    mrp: { type: Number, required: true, min: 0 },
    stock: { type: Number, required: true, default: 0, min: 0 },
    images: { type: [String], default: [] },
    benefits: { type: [String], default: [] },
    is_active: { type: Boolean, default: true, index: true },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

productSchema.index({ is_active: 1, created_at: -1 });

export interface ProductRecord {
  name_en: string;
  name_hi: string;
  description_en: string;
  description_hi: string;
  category: string;
  price: number;
  mrp: number;
  stock: number;
  images: string[];
  benefits: string[];
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export type ProductDocument = HydratedDocument<ProductRecord>;

export const Product: Model<ProductRecord> =
  mongoose.models.Product || mongoose.model<ProductRecord>('Product', productSchema);

export function serializeProduct(product: ProductDocument) {
  return {
    id: product._id.toString(),
    name_en: product.name_en,
    name_hi: product.name_hi,
    description_en: product.description_en,
    description_hi: product.description_hi,
    category: product.category,
    price: product.price,
    mrp: product.mrp,
    stock: product.stock,
    images: product.images,
    benefits: product.benefits,
    is_active: product.is_active,
    created_at: product.created_at,
    updated_at: product.updated_at,
  };
}
