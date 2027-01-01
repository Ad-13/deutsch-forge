import type { User } from '@deutsch-forge/shared';

import type { Db } from '../../db/client.ts';

export function createUserRepository(db: Db) {
  return {
    /** The only query that reads the password hash. */
    findCredentialsByEmail(email: string): Promise<(User & { passwordHash: string }) | null> {
      return db.orm.public.User.select('id', 'email', 'name', 'passwordHash')
        .whereUnique({ email })
        .first();
    },

    findById(id: string): Promise<User | null> {
      return db.orm.public.User.select('id', 'email', 'name').whereUnique({ id }).first();
    },

    /** Creates the user or resets their name and password. A reset signs out every device. */
    async save(user: { email: string; name: string; passwordHash: string }): Promise<User> {
      return db.transaction(async (tx) => {
        const saved = await tx.orm.public.User.select('id', 'email', 'name').upsert({
          create: user,
          update: { name: user.name, passwordHash: user.passwordHash },
          conflictOn: ['email'],
        });
        await tx.orm.public.RefreshToken.where({ userId: saved.id }).deleteAndCount();
        return saved;
      });
    },
  };
}

export type UserRepository = ReturnType<typeof createUserRepository>;
