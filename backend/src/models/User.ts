import mongoose, { Schema, type Document } from 'mongoose';

export interface UserDocument extends Document {
  fullName: string;
  email: string;
  phone: string;
  passwordHash: string;
  profileImage: string | null;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  emergencyCountryCode: string;
  themePreference: 'light' | 'dark' | 'system';
  sosCountdownSeconds: number;
  voiceSOSEnabled: boolean;
  fcmTokens: string[];
  resetOtpHash: string | null;
  resetOtpExpiresAt: Date | null;
  resetOtpAttempts: number;
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<UserDocument>(
  {
    fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, maxlength: 254 },
    phone: { type: String, required: true, unique: true, trim: true, maxlength: 20 },
    passwordHash: { type: String, required: true, select: false },
    profileImage: { type: String, default: null },
    isEmailVerified: { type: Boolean, default: false },
    isPhoneVerified: { type: Boolean, default: false },
    emergencyCountryCode: { type: String, default: 'IN', uppercase: true, trim: true, maxlength: 5 },
    themePreference: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    sosCountdownSeconds: { type: Number, default: 5, min: 3, max: 15 },
    voiceSOSEnabled: { type: Boolean, default: false },
    fcmTokens: { type: [String], default: [] },
    resetOtpHash: { type: String, default: null, select: false },
    resetOtpExpiresAt: { type: Date, default: null, select: false },
    resetOtpAttempts: { type: Number, default: 0, select: false },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const UserModel = mongoose.model<UserDocument>('User', userSchema);
