import { createHash, randomBytes } from 'node:crypto';

import type { LoginRequest, User } from '@deutsch-forge/shared';

import { ApiError } from '../../http/ApiError.ts';
import type { AccessTokens } from './accessToken.ts';
import { verifyPassword } from './password.ts';
import type { NewRefreshToken, RefreshTokenRepository } from './refreshToken.repository.ts';
import type { UserRepository } from './user.repository.ts';

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

interface AuthServiceDeps {
  users: UserRepository;
  refreshTokens: RefreshTokenRepository;
  accessTokens: AccessTokens;
  refreshTtlMs: number;
}

/** The token is 48 random bytes, so a fast hash is enough: there is nothing to guess. */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

export function createAuthService(deps: AuthServiceDeps) {
  const { users, refreshTokens, accessTokens, refreshTtlMs } = deps;

  function newRefreshToken(): { raw: string; record: NewRefreshToken } {
    const raw = randomBytes(48).toString('base64url');
    const expiresAt = new Date(Date.now() + refreshTtlMs);
    return { raw, record: { tokenHash: hashToken(raw), expiresAt } };
  }

  return {
    async login({ email, password }: LoginRequest): Promise<{ user: User; tokens: TokenPair }> {
      const found = await users.findCredentialsByEmail(email);
      const passwordMatches = await verifyPassword(password, found?.passwordHash);
      if (!found || !passwordMatches) throw ApiError.unauthorized('Invalid email or password');

      const { passwordHash: _hidden, ...user } = found;
      const next = newRefreshToken();
      await refreshTokens.create(user.id, next.record);

      const accessToken = await accessTokens.sign(user.id);
      return { user, tokens: { accessToken, refreshToken: next.raw } };
    },

    async refresh(rawToken: string): Promise<TokenPair> {
      const next = newRefreshToken();
      const userId = await refreshTokens.rotate(hashToken(rawToken), next.record);
      if (!userId) throw ApiError.unauthorized('Invalid or expired refresh token');

      return { accessToken: await accessTokens.sign(userId), refreshToken: next.raw };
    },

    async logout(rawToken: string | undefined): Promise<void> {
      if (rawToken) await refreshTokens.deleteByHash(hashToken(rawToken));
    },

    async getUser(userId: string): Promise<User> {
      const user = await users.findById(userId);
      if (!user) throw ApiError.unauthorized('User no longer exists');
      return user;
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;
