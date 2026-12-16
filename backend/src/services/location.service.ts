import { Types } from 'mongoose';
import { LocationSessionModel, type LocationSessionDocument } from '../models';
import { AppError } from '../utils/appError';
import type { StartLocationSessionInput } from '../validators/location.validator';

export interface PublicLocationSession {
  id: string;
  sosEventId: string | null;
  isActive: boolean;
  sharedWithContactIds: string[];
  consentGrantedAt: string;
  expiresAt: string | null;
  stoppedAt: string | null;
  lastLocation: {
    lat: number;
    lng: number;
    accuracy: number | null;
    speed: number | null;
    heading: number | null;
    capturedAt: string;
  } | null;
  createdAt: string;
}

export function serializeLocationSession(doc: LocationSessionDocument): PublicLocationSession {
  return {
    id: doc._id.toString(),
    sosEventId: doc.sosEventId ? doc.sosEventId.toString() : null,
    isActive: doc.isActive,
    sharedWithContactIds: doc.sharedWithContactIds.map(id => id.toString()),
    consentGrantedAt: doc.consentGrantedAt.toISOString(),
    expiresAt: doc.expiresAt ? doc.expiresAt.toISOString() : null,
    stoppedAt: doc.stoppedAt ? doc.stoppedAt.toISOString() : null,
    lastLocation: doc.lastLocation
      ? {
          lat: doc.lastLocation.coordinates[1],
          lng: doc.lastLocation.coordinates[0],
          accuracy: doc.lastLocation.accuracy ?? null,
          speed: doc.lastLocation.speed ?? null,
          heading: doc.lastLocation.heading ?? null,
          capturedAt: doc.lastLocation.capturedAt.toISOString(),
        }
      : null,
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function startLocationSession(
  userId: string,
  input: StartLocationSessionInput,
): Promise<PublicLocationSession> {
  if (input.consentGranted !== true) {
    throw new AppError(
      400,
      'Explicit user consent is required before sharing live location.',
      'CONSENT_REQUIRED',
    );
  }

  // Close any previous active session for this user so only one live stream is active.
  await LocationSessionModel.updateMany(
    { userId, isActive: true },
    { $set: { isActive: false, stoppedAt: new Date() } },
  );

  const validContactIds = input.sharedWithContactIds
    .filter(id => Types.ObjectId.isValid(id))
    .map(id => new Types.ObjectId(id));

  const expiresAt =
    input.durationMinutes !== null
      ? new Date(Date.now() + input.durationMinutes * 60 * 1000)
      : null;

  const session = await LocationSessionModel.create({
    userId,
    sosEventId:
      input.sosEventId && Types.ObjectId.isValid(input.sosEventId)
        ? new Types.ObjectId(input.sosEventId)
        : null,
    isActive: true,
    sharedWithContactIds: validContactIds,
    consentGrantedAt: new Date(),
    expiresAt,
    lastLocation: input.initialLocation
      ? {
          type: 'Point',
          coordinates: [input.initialLocation.lng, input.initialLocation.lat],
          accuracy: input.initialLocation.accuracy ?? null,
          speed: input.initialLocation.speed ?? null,
          heading: input.initialLocation.heading ?? null,
          capturedAt: new Date(),
        }
      : null,
  });

  return serializeLocationSession(session);
}

export async function getActiveLocationSession(userId: string): Promise<PublicLocationSession | null> {
  const session = await LocationSessionModel.findOne({ userId, isActive: true }).sort({ createdAt: -1 });
  if (!session) {
    return null;
  }
  if (session.expiresAt && session.expiresAt.getTime() <= Date.now()) {
    session.isActive = false;
    session.stoppedAt = new Date();
    await session.save();
    return null;
  }
  return serializeLocationSession(session);
}

export async function stopLocationSession(userId: string, sessionId: string): Promise<PublicLocationSession> {
  if (!Types.ObjectId.isValid(sessionId)) {
    throw new AppError(404, 'Location session not found.', 'NOT_FOUND');
  }
  const session = await LocationSessionModel.findOne({ _id: sessionId, userId });
  if (!session) {
    throw new AppError(404, 'Location session not found.', 'NOT_FOUND');
  }
  session.isActive = false;
  session.stoppedAt = new Date();
  await session.save();
  return serializeLocationSession(session);
}

export async function recordSessionPoint(
  userId: string,
  sessionId: string,
  point: { lat: number; lng: number; accuracy?: number; speed?: number; heading?: number },
): Promise<PublicLocationSession | null> {
  if (!Types.ObjectId.isValid(sessionId)) {
    return null;
  }
  const session = await LocationSessionModel.findOne({ _id: sessionId, userId, isActive: true });
  if (!session) {
    return null;
  }
  session.lastLocation = {
    type: 'Point',
    coordinates: [point.lng, point.lat],
    accuracy: point.accuracy ?? null,
    speed: point.speed ?? null,
    heading: point.heading ?? null,
    capturedAt: new Date(),
  };
  await session.save();
  return serializeLocationSession(session);
}
