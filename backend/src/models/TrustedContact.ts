import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface TrustedContactDocument extends Document {
  userId: Types.ObjectId;
  name: string;
  phone: string;
  email: string | null;
  relationship: string;
  priority: number;
  isVerified: boolean;
  notifyByPush: boolean;
  notifyBySms: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const trustedContactSchema = new Schema<TrustedContactDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    phone: { type: String, required: true, trim: true, maxlength: 20 },
    email: { type: String, default: null, lowercase: true, trim: true, maxlength: 254 },
    relationship: { type: String, default: 'Family', trim: true, maxlength: 40 },
    priority: { type: Number, default: 1, min: 1, max: 5 },
    isVerified: { type: Boolean, default: false },
    notifyByPush: { type: Boolean, default: true },
    notifyBySms: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

trustedContactSchema.index({ userId: 1, phone: 1 }, { unique: true });
trustedContactSchema.index({ userId: 1, priority: 1 });

export const TrustedContactModel = mongoose.model<TrustedContactDocument>(
  'TrustedContact',
  trustedContactSchema,
);
