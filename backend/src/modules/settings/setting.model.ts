import mongoose, { HydratedDocument, Model } from 'mongoose';

const settingSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    value: { type: String, required: true, default: '' },
  },
  { timestamps: { createdAt: 'created_at', updatedAt: 'updated_at' } },
);

export interface SettingRecord {
  key: string;
  value: string;
  created_at: Date;
  updated_at: Date;
}

export type SettingDocument = HydratedDocument<SettingRecord>;

export const Setting: Model<SettingRecord> =
  mongoose.models.Setting || mongoose.model<SettingRecord>('Setting', settingSchema);

export function serializeSetting(setting: SettingDocument) {
  return {
    id: setting._id.toString(),
    key: setting.key,
    value: setting.value,
    updated_at: setting.updated_at,
  };
}
