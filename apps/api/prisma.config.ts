import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { defineConfig as defineOrmConfig } from '@prisma/orm-postgres/config';
import { definePrismaConfig } from 'prisma/config';

// The CLI does not read .env itself. Variables already set in the shell win over the file.
const envFile = fileURLToPath(new URL('.env', import.meta.url));
if (existsSync(envFile)) process.loadEnvFile(envFile);

const connection = process.env['DATABASE_URL'];

export default definePrismaConfig({
  orm: defineOrmConfig({
    contract: './src/db/contract.prisma',
    // `contract emit` and `migration plan` work without a database, so the URL may be absent.
    ...(connection ? { db: { connection } } : {}),
  }),
});
