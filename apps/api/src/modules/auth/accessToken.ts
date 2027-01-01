import { errors, jwtVerify, SignJWT } from 'jose';

const ALGORITHM = 'HS256';

export type AccessTokenState =
  { status: 'valid'; userId: string } | { status: 'expired' } | { status: 'invalid' };

export function createAccessTokens(secret: string, ttlMinutes: number) {
  const key = new TextEncoder().encode(secret);

  return {
    sign(userId: string): Promise<string> {
      return new SignJWT()
        .setProtectedHeader({ alg: ALGORITHM })
        .setSubject(userId)
        .setIssuedAt()
        .setExpirationTime(`${ttlMinutes}m`)
        .sign(key);
    },

    /** Checks the signature and the expiry. No database query. */
    async read(token: string): Promise<AccessTokenState> {
      try {
        const { payload } = await jwtVerify(token, key, { algorithms: [ALGORITHM] });
        return payload.sub ? { status: 'valid', userId: payload.sub } : { status: 'invalid' };
      } catch (error) {
        return { status: error instanceof errors.JWTExpired ? 'expired' : 'invalid' };
      }
    },
  };
}

export type AccessTokens = ReturnType<typeof createAccessTokens>;
