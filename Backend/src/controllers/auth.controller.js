import { authCookieClearOptions, authCookieName, authCookieOptions } from '../config/auth.js';
import { findAuthenticatedUser, loginUser, registerUser } from '../services/auth.service.js';

function setAuthenticationCookie(res, token) {
  res.cookie(authCookieName, token, authCookieOptions);
}

export async function register(req, res) {
  const result = await registerUser(req.body ?? {});
  setAuthenticationCookie(res, result.token);

  res.status(201).json({
    success: true,
    message: 'Registration successful.',
    data: { user: result.user },
  });
}

export async function login(req, res) {
  const result = await loginUser(req.body ?? {});
  setAuthenticationCookie(res, result.token);

  res.status(200).json({
    success: true,
    message: 'Login successful.',
    data: { user: result.user },
  });
}

export function logout(req, res) {
  res.clearCookie(authCookieName, authCookieClearOptions);
  res.status(200).json({ success: true, message: 'Logout successful.' });
}

export async function getCurrentUser(req, res) {
  const user = await findAuthenticatedUser(req.user.id);

  if (!user) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  return res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved successfully.',
    data: { user },
  });
}
