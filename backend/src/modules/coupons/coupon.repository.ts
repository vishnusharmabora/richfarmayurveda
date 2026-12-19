import { Coupon, CouponRecord } from './coupon.model';

export const couponRepository = {
  findAll() {
    return Coupon.find().sort({ created_at: -1 }).exec();
  },
  findByCode(code: string) {
    return Coupon.findOne({ code: code.toUpperCase().trim() }).exec();
  },
  findById(id: string) {
    return Coupon.findById(id).exec();
  },
  create(data: Partial<CouponRecord>) {
    return Coupon.create(data);
  },
  deleteById(id: string) {
    return Coupon.findByIdAndDelete(id).exec();
  },
};
