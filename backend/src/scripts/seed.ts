import { env } from '../config/env';
import { logger } from '../config/logger';
import { User } from '../modules/auth/auth.model';
import { Coupon } from '../modules/coupons/coupon.model';
import { Setting } from '../modules/settings/setting.model';
import { hashPassword } from '../utils/password';
import { DEFAULT_SETTINGS } from '../constants';

export async function seedDatabase(): Promise<void> {
  const admins = [
    { email: env.adminEmail, password: env.adminPassword, name: 'Admin', phone: '9876543210' },
    { email: env.admin2Email, password: env.admin2Password, name: 'Admin 2', phone: '9876543211' },
  ].filter((admin) => admin.email && admin.password);

  for (const admin of admins) {
    const email = admin.email.toLowerCase();
    const existing = await User.findOne({ email });
    if (existing) continue;
    await User.create({
      name: admin.name,
      phone: admin.phone,
      email,
      password_hash: await hashPassword(admin.password),
      is_admin: true,
      email_verified: true,
    });
    logger.info('Seeded admin account', { email });
  }

  for (const [key, value] of Object.entries(DEFAULT_SETTINGS)) {
    await Setting.updateOne({ key }, { $setOnInsert: { key, value } }, { upsert: true });
  }

  await Coupon.updateOne(
    { code: 'AYUR15' },
    {
      $setOnInsert: {
        code: 'AYUR15',
        type: 'percentage',
        value: 15,
        min_order: 299,
        expiry_date: '2027-12-31',
        usage_limit: 1000,
        used_count: 0,
        is_active: true,
      },
    },
    { upsert: true },
  );
}
