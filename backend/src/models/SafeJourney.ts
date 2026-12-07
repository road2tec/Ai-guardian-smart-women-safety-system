import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type SafeJourneyStatus = 'active' | 'checked_in' | 'overdue' | 'cancelled';

export interface SafeJourneyDocument extends Document {
  userId: Types.ObjectId;
  originLabel: string | null;
  destinationLabel: string;
  expectedArrivalAt: Date;
  checkInGraceMinutes: number;
  status: SafeJourneyStatus;
  checkedInAt: Date | null;
  sharedWithContactIds: Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const safeJourneySchema = new Schema<SafeJourneyDocument>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    originLabel: { type: String, default: null, trim: true, maxlength: 160 },
    destinationLabel: { type: String, required: true, trim: true, maxlength: 160 },
    expectedArrivalAt: { type: Date, required: true, index: true },
    checkInGraceMinutes: { type: Number, default: 10, min: 1, max: 60 },
    status: {
      type: String,
      enum: ['active', 'checked_in', 'overdue', 'cancelled'],
      default: 'active',
      index: true,
    },
    checkedInAt: { type: Date, default: null },
    sharedWithContactIds: [{ type: Schema.Types.ObjectId, ref: 'TrustedContact' }],
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

safeJourneySchema.index({ userId: 1, status: 1, expectedArrivalAt: 1 });

export const SafeJourneyModel = mongoose.model<SafeJourneyDocument>('SafeJourney', safeJourneySchema);
