import 'dotenv/config';

/** Reads a required environment variable and fails fast if it is missing. */
export function requireEnv(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing environment variable ${name}. Copy .env.example to .env and fill it in.`);
  }
  return value;
}
