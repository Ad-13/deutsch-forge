import bcrypt from 'bcrypt';
import { z } from 'zod';

/** 2^12 rounds, about 0.2 s: unnoticeable at login, expensive for someone guessing. */
const BCRYPT_COST = 12;

/** bcrypt reads only the first 72 bytes of a password; anything longer would be cut silently. */
const BCRYPT_MAX_BYTES = 72;

export const NewPasswordSchema = z
  .string()
  .min(12, 'must be at least 12 characters')
  .refine((value) => Buffer.byteLength(value) <= BCRYPT_MAX_BYTES, {
    error: `must be at most ${BCRYPT_MAX_BYTES} bytes`,
  });

/** A valid hash that matches no password we know; compared when the user does not exist. */
const DUMMY_HASH = bcrypt.hashSync(crypto.randomUUID(), BCRYPT_COST);

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

/**
 * Always does the same amount of work. Without the dummy comparison an unknown email would be
 * answered much faster than a known one, and the difference reveals which emails exist.
 */
export async function verifyPassword(password: string, hash: string | undefined): Promise<boolean> {
  const matches = await bcrypt.compare(password, hash ?? DUMMY_HASH);
  return hash !== undefined && matches;
}
