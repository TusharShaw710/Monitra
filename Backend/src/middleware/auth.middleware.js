import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { authCookieName } from '../config/auth.js';
import { findAuthenticatedUser } from '../services/auth.service.js';

export async function requireAuthentication(req, res, next) {
  const token = req.cookies?.[authCookieName];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Authentication required.' });
  }

  let payload;
  try {
    payload = jwt.verify(token, env.jwtSecret, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication.' });
  }

  if (!payload || typeof payload !== 'object' || typeof payload.sub !== 'string') {
    return res.status(401).json({ success: false, message: 'Invalid or expired authentication.' });
  }

  try {
    const user = await findAuthenticatedUser(payload.sub);

    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid or expired authentication.' });
    }

    req.user = { id: user.id, name: user.name, email: user.email };
    return next();
  } catch (error) {
    return next(error);
  }
}
