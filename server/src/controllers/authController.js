import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { ApiError } from '../utils/ApiError.js';
import { requireString } from '../utils/validation.js';

const account = (user) => ({ ...user.toPublic(), email: user.email });

export async function register(req, res) {
  const name = requireString(req.body?.name, 'Name');
  const email = requireString(req.body?.email, 'Email');
  const { password } = req.body;
  // bcrypt ignores everything after 72 bytes, so longer passwords are refused.
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new ApiError(400, 'Password must be between 8 and 72 characters');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });
  res.status(201).json({ token: signToken(user._id), user: account(user) });
}

export async function login(req, res) {
  const email = requireString(req.body?.email, 'Email').toLowerCase();
  const password = requireString(req.body?.password, 'Password') && req.body.password;

  const user = await User.findOne({ email }).select('+passwordHash');
  // Same message for both cases, so the API does not reveal which emails are registered.
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new ApiError(401, 'Incorrect email or password');
  }
  res.json({ token: signToken(user._id), user: account(user) });
}

export function me(req, res) {
  res.json({ user: account(req.user) });
}
