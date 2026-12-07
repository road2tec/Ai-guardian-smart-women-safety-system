import { connectDatabase, disconnectDatabase } from '../config/db';
import { getEnv } from '../config/env';
import { logger } from '../config/logger';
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

async function syncAllModels() {
  const env = getEnv();
  await connectDatabase(env.MONGODB_URI);

  const models = [
    UserModel,
    RefreshTokenModel,
    TrustedContactModel,
    SosEventModel,
    AlertDeliveryModel,
    LocationSessionModel,
    SafeJourneyModel,
    RiskAssessmentModel,
  ];

  for (const model of models) {
    await model.createCollection();
    await model.syncIndexes();
    logger.info({ collection: model.collection.name }, 'Collection & indexes synced');
  }

  await disconnectDatabase();
}

syncAllModels().catch(err => {
  logger.error({ err }, 'Failed to sync MongoDB collections and indexes');
  process.exit(1);
});
