import { FilterQuery } from 'mongoose';
import { Product, ProductDocument, ProductRecord } from './product.model';

export const productRepository = {
  find(filter: FilterQuery<ProductRecord>, skip = 0, limit = 0) {
    const query = Product.find(filter).sort({ created_at: -1 });
    if (skip) query.skip(skip);
    if (limit) query.limit(limit);
    return query.exec();
  },

  count(filter: FilterQuery<ProductRecord>) {
    return Product.countDocuments(filter).exec();
  },

  findById(id: string) {
    return Product.findById(id).exec();
  },

  create(data: Partial<ProductRecord>) {
    return Product.create(data);
  },

  save(product: ProductDocument) {
    return product.save();
  },

  deleteById(id: string) {
    return Product.findByIdAndDelete(id).exec();
  },
};
