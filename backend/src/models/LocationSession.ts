import mongoose, { Schema, type Document, type Types } from 'mongoose';

export interface LiveLocationSnapshot {
  type: 'Point';
  coordinates: [number, number]; // [longitude, latitude]
  accuracy: number | null;
  speed: number | null;
  heading: number | null;
  capturedAt: Date;
}

export interface LocationSessionDocument extends Document {
  userId: Types.ObjectId;
  sosEventId: Types.ObjectId | null;
  isActive: boolean;
  sharedWithContactIds: Types.ObjectId[];
  consentGrantedAt: Date;
  expiresAt: Date | null;
  stoppedAt: Date | null;
  lastLocation: LiveLocationSnapshot | null;
  createdAt: Date;
  updatedAt: Date;
}

const snapshotSchema = new Schema<LiveLocationSnapshot>(
  {
    type: { type: String, enum: ['Point'], required: true, default: 'Point' },
    coordinates: { type: [Number], required: true },
    accuracy: { type: Number, default: null },
    speed: { type: Number, default: null },
    heading: { type: Number, default: null },
    capturedAt: { type: Date, required: true, default: Date.now },
  },
  { _id: false },
);

const locationSessionSchema = new Schema<LocationSessionDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    sosEventId: { type: Schema.Types.ObjectId, ref: 'SosEvent', default: null },
    isActive: { type: Boolean, default: true, index: true },
    sharedWithContactIds: [{ type: Schema.Types.ObjectId, ref: 'TrustedContact' }],
    consentGrantedAt: { type: Date, required: true, default: Date.now },
    expiresAt: { type: Date, default: null },
    stoppedAt: { type: Date, default: null },
    lastLocation: { type: snapshotSchema, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

locationSessionSchema.index({ userId: 1, isActive: 1 });
locationSessionSchema.index({ lastLocation: '2dsphere' }, { sparse: true });

export const LocationSessionModel = mongoose.model<LocationSessionDocument>(
  'LocationSession',
  locationSessionSchema,
);
