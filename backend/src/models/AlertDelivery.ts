import mongoose, { Schema, type Document, type Types } from 'mongoose';

export type DeliveryChannel = 'push' | 'sms';
export type DeliveryStatus = 'queued' | 'sent' | 'delivered' | 'failed';

export interface AlertDeliveryDocument extends Document {
  sosEventId: Types.ObjectId;
  contactId: Types.ObjectId;
  channel: DeliveryChannel;
  status: DeliveryStatus;
  providerMessageId: string | null;
  errorReason: string | null;
  attemptedAt: Date;
  confirmedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const alertDeliverySchema = new Schema<AlertDeliveryDocument>(
  {
    sosEventId: { type: Schema.Types.ObjectId, ref: 'SosEvent', required: true, index: true },
    contactId: { type: Schema.Types.ObjectId, ref: 'TrustedContact', required: true, index: true },
    channel: { type: String, enum: ['push', 'sms'], required: true },
    status: { type: String, enum: ['queued', 'sent', 'delivered', 'failed'], default: 'queued', index: true },
    providerMessageId: { type: String, default: null },
    errorReason: { type: String, default: null, maxlength: 300 },
    attemptedAt: { type: Date, default: Date.now },
    confirmedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    versionKey: false,
  },
);

alertDeliverySchema.index({ sosEventId: 1, contactId: 1, channel: 1 });

export const AlertDeliveryModel = mongoose.model<AlertDeliveryDocument>('AlertDelivery', alertDeliverySchema);
