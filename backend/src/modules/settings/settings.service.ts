import { FREE_DELIVERY_MIN } from '../../constants';
import { AppError } from '../../utils/AppError';
import { Setting, serializeSetting } from './setting.model';

const PUBLIC_KEYS = new Set(['store_name', 'free_delivery_min']);

export const settingsService = {
  async list(includePrivate: boolean) {
    const settings = await Setting.find().sort({ key: 1 });
    const visible = includePrivate ? settings : settings.filter((setting) => PUBLIC_KEYS.has(setting.key));
    return visible.map(serializeSetting);
  },

  async upsert(entries: Record<string, string>) {
    const keys = Object.keys(entries);
    if (keys.length === 0) throw new AppError('Nothing to update', 400);
    await Promise.all(
      keys.map((key) =>
        Setting.findOneAndUpdate(
          { key },
          { key, value: String(entries[key] ?? ''), updated_at: new Date() },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        ),
      ),
    );
    return this.list(true);
  },

  async freeDeliveryMinimum(): Promise<number> {
    const setting = await Setting.findOne({ key: 'free_delivery_min' });
    const value = Number(setting?.value);
    if (!Number.isFinite(value) || value < 0) return FREE_DELIVERY_MIN;
    return value;
  },
};
