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
  fcmTokens: string[];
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
    fcmTokens: { type: [String], default: [] },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

export const UserModel = mongoose.model<UserDocument>('User', userSchema);
