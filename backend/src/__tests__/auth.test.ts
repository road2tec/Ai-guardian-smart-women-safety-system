import mongoose from 'mongoose';
import type { MongoMemoryServer } from 'mongodb-memory-server';
import request from 'supertest';
import { createApp } from '../app';
import { resetEnvCache } from '../config/env';
import { RefreshTokenModel, UserModel } from '../models';
import { startTestMongo } from './mongoHelper';

let mongo: MongoMemoryServer;
let app: ReturnType<typeof createApp>;

beforeAll(async () => {
  process.env.NODE_ENV = 'test';
  process.env.JWT_ACCESS_SECRET = 'test-access-secret-minimum-32-characters-long';
  process.env.JWT_REFRESH_SECRET = 'test-refresh-secret-minimum-32-characters-long';
  resetEnvCache();

  mongo = await startTestMongo();
  await mongoose.connect(mongo.getUri());
  await UserModel.syncIndexes();
  await RefreshTokenModel.syncIndexes();
  app = createApp();
});

afterEach(async () => {
  await Promise.all([UserModel.deleteMany({}), RefreshTokenModel.deleteMany({})]);
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongo) {
    await mongo.stop();
  }
});

const validUser = {
  fullName: 'Priya Sharma',
  email: 'Priya.Sharma@example.com',
  phone: '+91 98765 43210',
  password: 'SafePassword@123',
};

describe('Health endpoint', () => {
  it('returns 200 and connected status when MongoDB is up', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
  });
});

describe('Auth & Profile API', () => {
  it('registers a user, hashes password, and returns tokens', async () => {
    const res = await request(app).post('/api/auth/register').send(validUser);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe('priya.sharma@example.com');
    expect(res.body.data.user.phone).toBe('+919876543210');
    expect(res.body.data.user.passwordHash).toBeUndefined();
    expect(res.body.data.accessToken).toBeTruthy();
    expect(res.body.data.refreshToken).toBeTruthy();

    const stored = await UserModel.findOne({ email: 'priya.sharma@example.com' }).select('+passwordHash');
    expect(stored?.passwordHash).toBeDefined();
    expect(stored?.passwordHash).not.toBe(validUser.password);
  });

  it('rejects duplicate email or phone with 409 and field errors', async () => {
    await request(app).post('/api/auth/register').send(validUser);
    const res = await request(app).post('/api/auth/register').send(validUser);
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.some((e: { field: string }) => e.field === 'email')).toBe(true);
  });

  it('validates registration fields with 422', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ fullName: '1', email: 'bad', phone: '123', password: 'weak' });
    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(Array.isArray(res.body.errors)).toBe(true);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(3);
  });

  it('logs in and fetches authenticated user profile', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const loginRes = await request(app)
      .post('/api/auth/login')
      .send({ email: 'priya.sharma@example.com', password: validUser.password });
    expect(loginRes.status).toBe(200);

    const { accessToken } = loginRes.body.data;
    const profileRes = await request(app)
      .get('/api/users/profile')
      .set('Authorization', `Bearer ${accessToken}`);
    expect(profileRes.status).toBe(200);
    expect(profileRes.body.data.user.email).toBe('priya.sharma@example.com');
  });

  it('rejects wrong password and unauthenticated profile calls with 401', async () => {
    await request(app).post('/api/auth/register').send(validUser);

    const badLogin = await request(app)
      .post('/api/auth/login')
      .send({ email: 'priya.sharma@example.com', password: 'WrongPassword@1' });
    expect(badLogin.status).toBe(401);

    const noAuth = await request(app).get('/api/users/profile');
    expect(noAuth.status).toBe(401);
  });

  it('rotates refresh tokens and revokes family on token reuse', async () => {
    const reg = await request(app).post('/api/auth/register').send(validUser);
    const firstRefresh = reg.body.data.refreshToken;

    const rotated = await request(app).post('/api/auth/refresh').send({ refreshToken: firstRefresh });
    expect(rotated.status).toBe(200);
    const secondRefresh = rotated.body.data.refreshToken;
    expect(secondRefresh).toBeTruthy();
    expect(secondRefresh).not.toBe(firstRefresh);

    // Reusing the already-rotated token triggers family revocation.
    const reuseAttempt = await request(app).post('/api/auth/refresh').send({ refreshToken: firstRefresh });
    expect(reuseAttempt.status).toBe(401);

    // Even the newer token in the same family is now revoked.
    const afterRevoke = await request(app).post('/api/auth/refresh').send({ refreshToken: secondRefresh });
    expect(afterRevoke.status).toBe(401);
  });

  it('revokes refresh token on logout', async () => {
    const reg = await request(app).post('/api/auth/register').send(validUser);
    const { refreshToken } = reg.body.data;

    const logoutRes = await request(app).post('/api/auth/logout').send({ refreshToken });
    expect(logoutRes.status).toBe(200);

    const refreshAfterLogout = await request(app).post('/api/auth/refresh').send({ refreshToken });
    expect(refreshAfterLogout.status).toBe(401);
  });
});
