import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import type { Logger } from 'pino';

import type { Contract } from './contract.d.ts';
import contractJson from './contract.json' with { type: 'json' };

const contract = contractFromJson<Contract>(contractJson);

/** Does not open a connection: the pool connects on the first query. */
export function createDb(url: string, logger: Logger) {
  return postgres({
    contract,
    url,
    // An idle connection is closed after 30 s, so Neon's compute can still fall asleep.
    poolOptions: { max: 10, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 20_000 },
    log: {
      info: (event) => logger.info({ prisma: event }, 'prisma'),
      warn: (event) => logger.warn({ prisma: event }, 'prisma warning'),
      error: (event) => logger.error({ prisma: event }, 'prisma error'),
    },
  });
}

export type Db = ReturnType<typeof createDb>;
export type Tx = Parameters<Parameters<Db['transaction']>[0]>[0];
