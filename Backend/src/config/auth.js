import { env } from './env.js';

export const authCookieName = 'monitra_auth';

export const authCookieOptions = Object.freeze({
  httpOnly: true,
  secure: env.nodeEnv === 'production',
  sameSite: env.nodeEnv === 'production' ? 'none' : 'lax',
  path: '/',
  maxAge: env.jwtExpiresIn * 1000,
});

export const authCookieClearOptions = Object.freeze({
  httpOnly: authCookieOptions.httpOnly,
  secure: authCookieOptions.secure,
  sameSite: authCookieOptions.sameSite,
  path: authCookieOptions.path,
});
