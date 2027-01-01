import mongoose from 'mongoose';
import { ApiError } from './ApiError.js';

/**
 * Copies only the allowed fields from a request body.
 * This stops a client from setting fields such as `owner` or `passwordHash`.
 */
export function pick(source = {}, fields) {
  return Object.fromEntries(
    fields.filter((field) => source[field] !== undefined).map((field) => [field, source[field]])
  );
}

/**
 * Ensures a value is a string. Without this, a body such as {"email": {"$ne": null}}
 * could be interpreted by MongoDB as a query operator.
 */
export function requireString(value, label) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new ApiError(400, `${label} is required`);
  }
  return value.trim();
}

export function requireObjectId(value, label = 'id') {
  if (typeof value !== 'string' || !mongoose.isValidObjectId(value)) {
    throw new ApiError(400, `Invalid ${label}`);
  }
  return value;
}

export function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
