import crypto from 'node:crypto';
import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import { startTestMongo } from './mongoHelper';
import {
  AlertDeliveryModel,
  LocationSessionModel,
  RefreshTokenModel,
  RiskAssessmentModel,
  SafeJourneyModel,
  SosEventModel,
  TrustedContactModel,
  UserModel,
} from '../models';

let mongo: MongoMemoryServer;

beforeAll(async () => {
  mongo = await startTestMongo();
  await mongoose.connect(mongo.getUri());
});

afterEach(async () => {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map(c => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) {
    await mongo.stop();
  }
});

describe('8 Mongoose safety models', () => {
  it('creates documents and indexes across all 8 collections', async () => {
    const user = await UserModel.create({
      fullName: 'Ananya Verma',
      email: 'ananya@example.com',
      phone: '+919876543211',
      passwordHash: 'hashed-value',
    });

    const refresh = await RefreshTokenModel.create({
      userId: user._id,
      tokenHash: crypto.createHash('sha256').update('sample-token').digest('hex'),
      familyId: crypto.randomUUID(),
      expiresAt: new Date(Date.now() + 86_400_000),
    });

    const contact = await TrustedContactModel.create({
      userId: user._id,
      name: 'Meera Verma',
      phone: '+919876543212',
      relationship: 'Mother',
      priority: 1,
    });

    const sos = await SosEventModel.create({
      userId: user._id,
      triggerType: 'manual',
      status: 'active',
      location: {
        type: 'Point',
        coordinates: [73.8567, 18.5204],
        accuracy: 12,
        capturedAt: new Date(),
      },
    });

    const delivery = await AlertDeliveryModel.create({
      sosEventId: sos._id,
      contactId: contact._id,
      channel: 'sms',
      status: 'sent',
    });

    const locationSession = await LocationSessionModel.create({
      userId: user._id,
      sosEventId: sos._id,
      sharedWithContactIds: [contact._id],
      lastLocation: {
        type: 'Point',
        coordinates: [73.8567, 18.5204],
        accuracy: 10,
        speed: 0,
        heading: 0,
        capturedAt: new Date(),
      },
    });

    const journey = await SafeJourneyModel.create({
      userId: user._id,
      originLabel: 'College Campus',
      destinationLabel: 'Home',
      expectedArrivalAt: new Date(Date.now() + 1_800_000),
      sharedWithContactIds: [contact._id],
    });

    const risk = await RiskAssessmentModel.create({
      userId: user._id,
      score: 45,
      level: 'moderate',
      signals: [{ name: 'time_of_day', weight: 0.4, value: 'late_evening', reason: 'Travel after 22:00' }],
      explanation: 'Moderate risk due to late evening transit.',
      recommendedActions: ['Share live location with a trusted contact'],
      uncertainty: 'Rule-based baseline; limited environmental data.',
    });

    expect(refresh.userId).toEqual(user._id);
    expect(delivery.status).toBe('sent');
    expect(locationSession.isActive).toBe(true);
    expect(journey.status).toBe('active');
    expect(risk.level).toBe('moderate');
  });
});
