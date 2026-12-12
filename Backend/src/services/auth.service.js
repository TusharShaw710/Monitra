import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { User } from '../models/user.model.js';

const SALT_ROUNDS = 12;

function createHttpError(statusCode, message) {
  return Object.assign(new Error(message), { statusCode });
}

function rejectUnknownFields(input, allowedFields) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw createHttpError(400, 'Request body must be a JSON object.');
  }

  const unknownField = Object.keys(input).find((field) => !allowedFields.includes(field));
  if (unknownField) {
    throw createHttpError(400, `Field '${unknownField}' is not allowed.`);
  }
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function toSafeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function issueToken(user) {
  return jwt.sign({}, env.jwtSecret, {
    algorithm: 'HS256',
    subject: String(user._id),
    expiresIn: env.jwtExpiresIn,
  });
}

function validateRegistration({ name, email, password }) {
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) {
    throw createHttpError(400, 'Name is required and must be 100 characters or fewer.');
  }

  if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw createHttpError(400, 'A valid email address is required.');
  }

  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password, 'utf8') > 72) {
    throw createHttpError(400, 'Password must be at least 8 characters and no more than 72 bytes.');
  }
}

function validateLogin({ email, password }) {
  if (typeof email !== 'string' || !email.trim() || typeof password !== 'string' || !password) {
    throw createHttpError(400, 'Email and password are required.');
  }
}

export async function registerUser(input) {
  rejectUnknownFields(input, ['name', 'email', 'password']);
  validateRegistration(input);
  const email = normalizeEmail(input.email);

  if (await User.exists({ email })) {
    throw createHttpError(409, 'An account with this email already exists.');
  }

  const password = await bcrypt.hash(input.password, SALT_ROUNDS);

  try {
    const user = await User.create({ name: input.name, email, password });
    return { user: toSafeUser(user), token: issueToken(user) };
  } catch (error) {
    if (error?.code === 11000) {
      throw createHttpError(409, 'An account with this email already exists.');
    }
    throw error;
  }
}

export async function loginUser(input) {
  rejectUnknownFields(input, ['email', 'password']);
  validateLogin(input);

  const user = await User.findOne({ email: normalizeEmail(input.email) }).select('+password');
  const passwordMatches = user ? await bcrypt.compare(input.password, user.password) : false;

  if(!user){
    throw createHttpError(401, 'Account does not Exists.');
  }

  if (!passwordMatches) {
    throw createHttpError(401, 'Invalid email or password.');
  }

  return { user: toSafeUser(user), token: issueToken(user) };
}

export async function findAuthenticatedUser(userId) {
  if (!mongoose.isValidObjectId(userId)) return null;

  const user = await User.findById(userId);
  return user ? toSafeUser(user) : null;
}
