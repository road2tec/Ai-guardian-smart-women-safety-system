import { Types } from 'mongoose';
import { LocationSessionModel, SosEventModel, TrustedContactModel, type SosEventDocument } from '../models';
import { getSocketServer } from '../socket/hub';
import { AppError } from '../utils/appError';
import type { ResolveSosInput, TriggerSosInput } from '../validators/sos.validator';
import { dispatchSosAlerts, getDeliveriesForSos, type PublicAlertDelivery } from './alert.service';
import { startLocationSession } from './location.service';

export interface PublicSosEvent {
  id: string;
  triggerType: string;
  status: string;
  location: {
    lat: number;
    lng: number;
    accuracy: number | null;
    capturedAt: string | null;
  } | null;
  locationSessionId: string | null;
  notes: string | null;
  deliveries: PublicAlertDelivery[];
  resolvedAt: string | null;
  createdAt: string;
}

function serializeSos(
  doc: SosEventDocument,
  deliveries: PublicAlertDelivery[],
  locationSessionId: string | null = null,
): PublicSosEvent {
  return {
    id: doc._id.toString(),
    triggerType: doc.triggerType,
    status: doc.status,
    location: doc.location
      ? {
          lat: doc.location.coordinates[1],
          lng: doc.location.coordinates[0],
          accuracy: doc.location.accuracy ?? null,
          capturedAt: doc.location.capturedAt ? doc.location.capturedAt.toISOString() : null,
        }
      : null,
    locationSessionId,
    notes: doc.notes ?? null,
    deliveries,
    resolvedAt: doc.resolvedAt ? doc.resolvedAt.toISOString() : null,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function triggerSos(userId: string, input: TriggerSosInput): Promise<PublicSosEvent> {
  const sos = await SosEventModel.create({
    userId,
    triggerType: input.triggerSource,
    status: 'active',
    location: input.initialLocation
      ? {
          type: 'Point',
          coordinates: [input.initialLocation.lng, input.initialLocation.lat],
          accuracy: input.initialLocation.accuracy ?? null,
          capturedAt: new Date(),
        }
      : null,
    notes: input.notes ?? null,
  });

  let locationSessionId: string | null = null;
  if (input.consentForLiveLocation) {
    const contacts = await TrustedContactModel.find({ userId }).select('_id');
    const session = await startLocationSession(userId, {
      consentGranted: true,
      durationMinutes: 60,
      sharedWithContactIds: contacts.map(c => c._id.toString()),
      sosEventId: sos._id.toString(),
      initialLocation: input.initialLocation,
    });
    locationSessionId = session.id;
  }

  const deliveries = await dispatchSosAlerts(userId, sos._id);
  const result = serializeSos(sos, deliveries, locationSessionId);

  getSocketServer()?.to(`user:${userId}`).emit('sos:delivery_update', {
    sosEventId: result.id,
    deliveries,
  });

  return result;
}

export async function getActiveSos(userId: string): Promise<PublicSosEvent | null> {
  const sos = await SosEventModel.findOne({ userId, status: { $in: ['active', 'countdown'] } }).sort({
    createdAt: -1,
  });
  if (!sos) {
    return null;
  }
  const [deliveries, session] = await Promise.all([
    getDeliveriesForSos(sos._id),
    LocationSessionModel.findOne({ userId, sosEventId: sos._id, isActive: true }).select('_id'),
  ]);
  return serializeSos(sos, deliveries, session?._id.toString() ?? null);
}

export async function resolveSos(
  userId: string,
  sosId: string,
  input: ResolveSosInput,
): Promise<PublicSosEvent> {
  if (!Types.ObjectId.isValid(sosId)) {
    throw new AppError(404, 'SOS event not found.', 'NOT_FOUND');
  }
  const sos = await SosEventModel.findOne({ _id: sosId, userId });
  if (!sos) {
    throw new AppError(404, 'SOS event not found.', 'NOT_FOUND');
  }

  sos.status = 'resolved';
  sos.resolvedAt = new Date();
  if (input.notes) {
    sos.notes = input.notes;
  }
  await sos.save();

  await LocationSessionModel.updateMany(
    { userId, sosEventId: sos._id, isActive: true },
    { $set: { isActive: false, stoppedAt: new Date() } },
  );

  const deliveries = await getDeliveriesForSos(sos._id);
  return serializeSos(sos, deliveries, null);
}

export async function getSosHistory(userId: string, limit = 25): Promise<PublicSosEvent[]> {
  const events = await SosEventModel.find({ userId }).sort({ createdAt: -1 }).limit(limit);
  return Promise.all(
    events.map(async ev => {
      const deliveries = await getDeliveriesForSos(ev._id);
      return serializeSos(ev, deliveries, null);
    }),
  );
}
