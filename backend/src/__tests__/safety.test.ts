import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../app';
import { resetEnvCache } from '../config/env';
import {
  AlertDeliveryModel,
  LocationSessionModel,
  RefreshTokenModel,
  SafeJourneyModel,
  SosEventModel,
  TrustedContactModel,
  UserModel,
} from '../models';
import { startTestMongo } from './mongoHelper';

let mongo: MongoMemoryServer;
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  resetEnvCache();
  mongo = await startTestMongo();
  await mongoose.connect(mongo.getUri());
  app = createApp();
});

afterEach(async () => {
  await Promise.all([
    UserModel.deleteMany({}),
    RefreshTokenModel.deleteMany({}),
    TrustedContactModel.deleteMany({}),
    SosEventModel.deleteMany({}),
    AlertDeliveryModel.deleteMany({}),
    LocationSessionModel.deleteMany({}),
    SafeJourneyModel.deleteMany({}),
  ]);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) {
    await mongo.stop();
  }
});

async function registerAndGetTokens() {
  const res = await request(app).post('/api/auth/register').send({
    fullName: 'Ananya Verma',
    email: 'ananya@example.com',
    phone: '+919876543210',
    password: 'SafePassword@123',
  });
  return {
    accessToken: res.body.data.accessToken as string,
    refreshToken: res.body.data.refreshToken as string,
  };
}

describe('Phase 3A Safety APIs', () => {
  it('supports trusted contacts CRUD and enforces max 5 contacts', async () => {
    const { accessToken } = await registerAndGetTokens();

    for (let i = 1; i <= 5; i++) {
      const res = await request(app)
        .post('/api/contacts')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({
          name: `Contact ${i}`,
          phone: `+91987654321${i}`,
          relationship: 'Family',
          priority: i,
        });
      expect(res.status).toBe(201);
    }

    const sixth = await request(app)
      .post('/api/contacts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        name: 'Contact 6',
        phone: '+919876543219',
        relationship: 'Friend',
        priority: 5,
      });
    expect(sixth.status).toBe(400);

    const list = await request(app)
      .get('/api/contacts')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(list.status).toBe(200);
    expect(list.body.data.contacts).toHaveLength(5);

    const firstId = list.body.data.contacts[0].id as string;
    const patched = await request(app)
      .patch(`/api/contacts/${firstId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Primary Contact' });
    expect(patched.status).toBe(200);
    expect(patched.body.data.contact.name).toBe('Primary Contact');

    const deleted = await request(app)
      .delete(`/api/contacts/${firstId}`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(deleted.status).toBe(200);
  });

  it('enforces explicit consent for live location sessions', async () => {
    const { accessToken } = await registerAndGetTokens();

    const denied = await request(app)
      .post('/api/location/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ consentGranted: false, durationMinutes: 30 });
    expect(denied.status).toBe(400);

    const started = await request(app)
      .post('/api/location/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        consentGranted: true,
        durationMinutes: 30,
        initialLocation: { lat: 18.5204, lng: 73.8567, accuracy: 12 },
      });
    expect(started.status).toBe(201);
    const sessionId = started.body.data.session.id as string;

    const active = await request(app)
      .get('/api/location/sessions/active')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(active.status).toBe(200);
    expect(active.body.data.session.id).toBe(sessionId);

    const stopped = await request(app)
      .patch(`/api/location/sessions/${sessionId}/stop`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(stopped.status).toBe(200);
    expect(stopped.body.data.session.isActive).toBe(false);
  });

  it('triggers SOS, queues alert deliveries, resolves, and records history', async () => {
    const { accessToken } = await registerAndGetTokens();

    await request(app)
      .post('/api/contacts')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ name: 'Mom', phone: '+919876543222', relationship: 'Family', priority: 1 });

    const triggered = await request(app)
      .post('/api/sos/trigger')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({
        triggerSource: 'manual',
        consentForLiveLocation: true,
        initialLocation: { lat: 18.5204, lng: 73.8567, accuracy: 10 },
      });
    expect(triggered.status).toBe(201);
    expect(triggered.body.data.sos.deliveries.length).toBeGreaterThanOrEqual(1);
    const sosId = triggered.body.data.sos.id as string;

    const active = await request(app)
      .get('/api/sos/active')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(active.status).toBe(200);
    expect(active.body.data.sos.id).toBe(sosId);

    const resolved = await request(app)
      .patch(`/api/sos/${sosId}/resolve`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ notes: 'Reached home safely' });
    expect(resolved.status).toBe(200);
    expect(resolved.body.data.sos.status).toBe('resolved');

    const history = await request(app)
      .get('/api/sos/history')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(history.status).toBe(200);
    expect(history.body.data.events).toHaveLength(1);
  });

  it('manages safe journey lifecycle and password reset OTP flow', async () => {
    const { accessToken, refreshToken } = await registerAndGetTokens();

    const created = await request(app)
      .post('/api/journeys')
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ destinationLabel: 'Hostel Gate', etaMinutes: 30, checkInGraceMinutes: 5 });
    expect(created.status).toBe(201);
    const journeyId = created.body.data.journey.id as string;

    const extended = await request(app)
      .patch(`/api/journeys/${journeyId}/extend`)
      .set('Authorization', `Bearer ${accessToken}`)
      .send({ minutes: 10 });
    expect(extended.status).toBe(200);

    const completed = await request(app)
      .patch(`/api/journeys/${journeyId}/complete`)
      .set('Authorization', `Bearer ${accessToken}`);
    expect(completed.status).toBe(200);
    expect(completed.body.data.journey.status).toBe('checked_in');

    const forgot = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: 'ananya@example.com' });
    expect(forgot.status).toBe(200);
    const otp = forgot.body.data.devOtp as string;
    expect(otp).toMatch(/^\d{6}$/);

    const verified = await request(app)
      .post('/api/auth/verify-otp')
      .send({ email: 'ananya@example.com', otp });
    expect(verified.status).toBe(200);

    const reset = await request(app)
      .post('/api/auth/reset-password')
      .send({ email: 'ananya@example.com', otp, newPassword: 'NewSafePassword@456' });
    expect(reset.status).toBe(200);

    const refreshAfterReset = await request(app)
      .post('/api/auth/refresh')
      .send({ refreshToken });
    expect(refreshAfterReset.status).toBe(401);
  });
});
