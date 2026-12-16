import type { Types } from 'mongoose';
import { logger } from '../config/logger';
import {
  AlertDeliveryModel,
  TrustedContactModel,
  type AlertDeliveryDocument,
  type DeliveryChannel,
} from '../models';

export interface PublicAlertDelivery {
  id: string;
  contactId: string;
  contactName: string;
  contactPhone: string;
  channel: DeliveryChannel;
  status: string;
  errorReason: string | null;
  attemptedAt: string;
  confirmedAt: string | null;
}

export async function dispatchSosAlerts(
  userId: string,
  sosEventId: Types.ObjectId,
): Promise<PublicAlertDelivery[]> {
  const contacts = await TrustedContactModel.find({ userId }).sort({ priority: 1 });
  if (contacts.length === 0) {
    return [];
  }

  const deliveries: PublicAlertDelivery[] = [];

  for (const contact of contacts) {
    const channels: DeliveryChannel[] = [];
    if (contact.notifyByPush) channels.push('push');
    if (contact.notifyBySms) channels.push('sms');

    for (const channel of channels) {
      // Honest delivery status: queued until an external FCM/SMS gateway confirms delivery.
      const record: AlertDeliveryDocument = await AlertDeliveryModel.create({
        sosEventId,
        contactId: contact._id,
        channel,
        status: 'queued',
        attemptedAt: new Date(),
      });

      logger.info(
        { sosEventId: sosEventId.toString(), contactId: contact._id.toString(), channel },
        'SOS alert queued for delivery',
      );

      deliveries.push({
        id: record._id.toString(),
        contactId: contact._id.toString(),
        contactName: contact.name,
        contactPhone: contact.phone,
        channel: record.channel,
        status: record.status,
        errorReason: record.errorReason ?? null,
        attemptedAt: record.attemptedAt.toISOString(),
        confirmedAt: record.confirmedAt ? record.confirmedAt.toISOString() : null,
      });
    }
  }

  return deliveries;
}

export async function getDeliveriesForSos(sosEventId: Types.ObjectId): Promise<PublicAlertDelivery[]> {
  const records = await AlertDeliveryModel.find({ sosEventId })
    .populate('contactId', 'name phone')
    .sort({ attemptedAt: 1 });

  return records.map(r => {
    const contact = r.contactId as unknown as { _id?: Types.ObjectId; name?: string; phone?: string } | null;
    return {
      id: r._id.toString(),
      contactId: contact?._id?.toString() ?? r.contactId.toString(),
      contactName: contact?.name ?? 'Trusted contact',
      contactPhone: contact?.phone ?? '',
      channel: r.channel,
      status: r.status,
      errorReason: r.errorReason ?? null,
      attemptedAt: r.attemptedAt.toISOString(),
      confirmedAt: r.confirmedAt ? r.confirmedAt.toISOString() : null,
    };
  });
}
