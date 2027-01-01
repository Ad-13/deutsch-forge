import { z } from 'zod';

/** Cookie names are shared: the web app reads the CSRF cookie and sends it back as a header. */
export const AUTH_COOKIES = {
  access: 'df_access',
  refresh: 'df_refresh',
  csrf: 'df_csrf',
} as const;

export const CSRF_HEADER = 'x-csrf-token';

export const EmailSchema = z.string().trim().toLowerCase().pipe(z.email());

export const LoginRequestSchema = z.object({
  email: EmailSchema,
  password: z.string().min(1).max(1000),
});

export const UserSchema = z.object({
  id: z.uuid(),
  email: z.email(),
  name: z.string(),
});

/** Returned by POST /api/auth/login and GET /api/auth/me. */
export const UserResponseSchema = z.object({ user: UserSchema });

export type LoginRequest = z.infer<typeof LoginRequestSchema>;
export type User = z.infer<typeof UserSchema>;
export type UserResponse = z.infer<typeof UserResponseSchema>;
