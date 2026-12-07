import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type SosTriggerType = 'manual' | 'voice' | 'journey_overdue';
export type SosStatus = 'countdown' | 'active' | 'resolved' | 'cancelled';

export interface GeoPoint {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
  accuracy?: number | null;
  capturedAt?: Date | null;
}

export interface SosEventDocument extends Document {
  userId: Types.ObjectId;
  triggerType: SosTriggerType;
  status: SosStatus;
  location: GeoPoint | null;
  address: string | null;
  notes: string | null;
  resolvedAt: Date | null;
  cancelledAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const geoPointSchema = new Schema<GeoPoint>(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: {
      type: [Number],
      required: true,
      validate: {
        validator: (v: number[]) =>
          Array.isArray(v) && v.length === 2 && v[0] >= -180 && v[0] <= 180 && v[1] >= -90 && v[1] <= 90,
        message: 'Location coordinates must be [longitude, latitude]',
      },
    },
    accuracy: { type: Number, default: null },
    capturedAt: { type: Date, default: null },
  },
  { _id: false },
);

const sosEventSchema = new Schema<SosEventDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    triggerType: { type: String, enum: ['manual', 'voice', 'journey_overdue'], default: 'manual' },
    status: { type: String, enum: ['countdown', 'active', 'resolved', 'cancelled'], default: 'active', index: true },
    location: { type: geoPointSchema, default: null },
    address: { type: String, default: null, trim: true, maxlength: 300 },
    notes: { type: String, default: null, trim: true, maxlength: 500 },
    resolvedAt: { type: Date, default: null },
    cancelledAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

sosEventSchema.index({ userId: 1, createdAt: -1 });
sosEventSchema.index({ location: '2dsphere' }, { sparse: true });

export const SosEventModel = mongoose.model<SosEventDocument>('SosEvent', sosEventSchema);
