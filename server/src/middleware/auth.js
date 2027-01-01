import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { requireEnv } from '../config/env.js';

export function signToken(userId) {
  return jwt.sign({ sub: String(userId) }, requireEnv('JWT_SECRET'), { expiresIn: '1d' });
}

/** Rejects the request unless it carries a valid token; sets req.user. */
export async function requireAuth(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new ApiError(401, 'Please log in to continue');

  let payload;
  try {
    payload = jwt.verify(token, requireEnv('JWT_SECRET'), { algorithms: ['HS256'] });
  } catch {
    throw new ApiError(401, 'Your session has expired. Please log in again');
  }

  req.user = await User.findById(payload.sub);
  if (!req.user) throw new ApiError(401, 'This account no longer exists');
  next();
}
