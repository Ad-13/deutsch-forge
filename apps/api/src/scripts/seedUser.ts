/**
 * Creates the user, or resets their name and password. There is no public sign-up (ADR 0016).
 * Run: npm run db:seed
 */
import { EmailSchema } from '@deutsch-forge/shared';
import { z } from 'zod';

import { loadEnv } from '../config/env.ts';
import { createLogger } from '../config/logger.ts';
import { createDb } from '../db/client.ts';
import { createUserRepository, hashPassword, NewPasswordSchema } from '../modules/auth/index.ts';

const SeedSchema = z.object({
  SEED_USER_EMAIL: EmailSchema,
  SEED_USER_NAME: z.string().trim().min(1),
  SEED_USER_PASSWORD: NewPasswordSchema,
});

const env = loadEnv(process.env);
const seed = SeedSchema.safeParse(process.env);
if (!seed.success) {
  throw new Error(`Invalid seed variables:\n${z.prettifyError(seed.error)}`);
}

const logger = createLogger(env);
const db = createDb(env.DATABASE_URL, logger);

try {
  const user = await createUserRepository(db).save({
    email: seed.data.SEED_USER_EMAIL,
    name: seed.data.SEED_USER_NAME,
    passwordHash: await hashPassword(seed.data.SEED_USER_PASSWORD),
  });
  logger.info({ userId: user.id }, 'user saved, all sessions signed out');
} finally {
  await db.close();
}
