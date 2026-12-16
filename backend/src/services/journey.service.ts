import { Types } from 'mongoose';
import { SafeJourneyModel, type SafeJourneyDocument } from '../models';
import { getSocketServer } from '../socket/hub';
import { AppError } from '../utils/appError';
import type { CreateJourneyInput } from '../validators/journey.validator';
import { triggerSos } from './sos.service';

export interface PublicSafeJourney {
  id: string;
  originLabel: string | null;
  destinationLabel: string;
  expectedArrivalAt: string;
  checkInGraceMinutes: number;
  status: string;
  checkedInAt: string | null;
  sharedWithContactIds: string[];
  createdAt: string;
}

export function serializeJourney(doc: SafeJourneyDocument): PublicSafeJourney {
  return {
    id: doc._id.toString(),
    originLabel: doc.originLabel ?? null,
    destinationLabel: doc.destinationLabel,
    expectedArrivalAt: doc.expectedArrivalAt.toISOString(),
    checkInGraceMinutes: doc.checkInGraceMinutes,
    status: doc.status,
    checkedInAt: doc.checkedInAt ? doc.checkedInAt.toISOString() : null,
    sharedWithContactIds: doc.sharedWithContactIds.map(id => id.toString()),
    createdAt: doc.createdAt.toISOString(),
  };
}

export async function createJourney(
  userId: string,
  input: CreateJourneyInput,
): Promise<PublicSafeJourney> {
  const existing = await SafeJourneyModel.findOne({ userId, status: 'active' });
  if (existing) {
    throw new AppError(
      409,
      'You already have an active Safe Journey. Complete or cancel it first.',
      'ACTIVE_JOURNEY_EXISTS',
    );
  }

  const expectedArrivalAt = new Date(Date.now() + input.etaMinutes * 60 * 1000);
  const validContacts = input.sharedWithContactIds
    .filter(id => Types.ObjectId.isValid(id))
    .map(id => new Types.ObjectId(id));

  const journey = await SafeJourneyModel.create({
    userId,
    originLabel: input.originLabel ?? null,
    destinationLabel: input.destinationLabel,
    expectedArrivalAt,
    checkInGraceMinutes: input.checkInGraceMinutes,
    status: 'active',
    sharedWithContactIds: validContacts,
  });

  return serializeJourney(journey);
}

export async function getActiveJourney(userId: string): Promise<PublicSafeJourney | null> {
  const journey = await SafeJourneyModel.findOne({ userId, status: 'active' }).sort({ createdAt: -1 });
  return journey ? serializeJourney(journey) : null;
}

export async function checkInJourney(userId: string, journeyId: string): Promise<PublicSafeJourney> {
  if (!Types.ObjectId.isValid(journeyId)) {
    throw new AppError(404, 'Safe Journey not found.', 'NOT_FOUND');
  }
  const journey = await SafeJourneyModel.findOne({ _id: journeyId, userId, status: 'active' });
  if (!journey) {
    throw new AppError(404, 'Active Safe Journey not found.', 'NOT_FOUND');
  }
  journey.checkedInAt = new Date();
  await journey.save();
  return serializeJourney(journey);
}

export async function extendJourney(
  userId: string,
  journeyId: string,
  minutes: number,
): Promise<PublicSafeJourney> {
  if (!Types.ObjectId.isValid(journeyId)) {
    throw new AppError(404, 'Safe Journey not found.', 'NOT_FOUND');
  }
  const journey = await SafeJourneyModel.findOne({ _id: journeyId, userId, status: 'active' });
  if (!journey) {
    throw new AppError(404, 'Active Safe Journey not found.', 'NOT_FOUND');
  }
  const baseMs = Math.max(journey.expectedArrivalAt.getTime(), Date.now());
  journey.expectedArrivalAt = new Date(baseMs + minutes * 60 * 1000);
  await journey.save();
  return serializeJourney(journey);
}

export async function completeJourney(userId: string, journeyId: string): Promise<PublicSafeJourney> {
  if (!Types.ObjectId.isValid(journeyId)) {
    throw new AppError(404, 'Safe Journey not found.', 'NOT_FOUND');
  }
  const journey = await SafeJourneyModel.findOne({ _id: journeyId, userId });
  if (!journey) {
    throw new AppError(404, 'Safe Journey not found.', 'NOT_FOUND');
  }
  journey.status = 'checked_in';
  journey.checkedInAt = new Date();
  await journey.save();
  return serializeJourney(journey);
}

export async function getJourneyHistory(userId: string, limit = 25): Promise<PublicSafeJourney[]> {
  const docs = await SafeJourneyModel.find({ userId }).sort({ createdAt: -1 }).limit(limit);
  return docs.map(serializeJourney);
}

export async function escalateOverdueJourneys(): Promise<number> {
  const now = Date.now();
  const active = await SafeJourneyModel.find({
    status: 'active',
    expectedArrivalAt: { $lt: new Date(now) },
  });

  let escalatedCount = 0;
  for (const journey of active) {
    const deadlineMs =
      journey.expectedArrivalAt.getTime() + journey.checkInGraceMinutes * 60 * 1000;
    if (now < deadlineMs) {
      continue;
    }
    journey.status = 'overdue';
    await journey.save();

    const userId = journey.userId.toString();
    const sos = await triggerSos(userId, {
      triggerSource: 'journey_overdue',
      consentForLiveLocation: false,
      notes: `Auto-escalated from Safe Journey to ${journey.destinationLabel}`,
    });

    getSocketServer()?.to(`user:${userId}`).emit('journey:escalated', {
      journeyId: journey._id.toString(),
      sosEventId: sos.id,
    });
    escalatedCount += 1;
  }

  return escalatedCount;
}
