import type { Db, Tx } from '../../db/client.ts';

export interface NewRefreshToken {
  tokenHash: string;
  expiresAt: Date;
}

/**
 * PostgreSQL has no TTL index like MongoDB, so nothing deletes expired rows by itself.
 * Keeping only the newest sessions of a user solves it: the table never holds more than
 * `maxSessions` rows per user, expired ones included.
 */
async function insertAndTrim(tx: Tx, userId: string, token: NewRefreshToken, maxSessions: number) {
  const tokens = tx.orm.public.RefreshToken;
  await tokens.create({ userId, ...token });

  const excess = await tokens
    .where({ userId })
    .select('id')
    .orderBy([(t) => t.createdAt.desc(), (t) => t.id.desc()])
    .offset(maxSessions)
    .all();
  if (excess.length > 0) {
    await tokens.where((t) => t.id.in(excess.map(({ id }) => id))).deleteAndCount();
  }
}

export function createRefreshTokenRepository(db: Db, maxSessions: number) {
  return {
    async create(userId: string, token: NewRefreshToken): Promise<void> {
      await db.transaction((tx) => insertAndTrim(tx, userId, token, maxSessions));
    },

    /**
     * Swaps a token for a new one and returns its owner, or null when the old one is unknown,
     * expired or already used. DELETE … RETURNING is one atomic statement: of two parallel
     * requests with the same token only one gets the row back. In a transaction with the insert,
     * a failure in between does not sign the user out.
     */
    async rotate(oldHash: string, next: NewRefreshToken): Promise<string | null> {
      return db.transaction(async (tx) => {
        const [used] = await tx.orm.public.RefreshToken.where({ tokenHash: oldHash })
          .select('userId', 'expiresAt')
          .deleteAll();
        if (!used || used.expiresAt.getTime() <= Date.now()) return null;

        await insertAndTrim(tx, used.userId, next, maxSessions);
        return used.userId;
      });
    },

    async deleteByHash(tokenHash: string): Promise<void> {
      await db.orm.public.RefreshToken.where({ tokenHash }).deleteAndCount();
    },
  };
}

export type RefreshTokenRepository = ReturnType<typeof createRefreshTokenRepository>;
