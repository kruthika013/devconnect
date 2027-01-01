import { requireEnv } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { app } from './app.js';

const port = Number(process.env.PORT) || 5000;

try {
  requireEnv('JWT_SECRET');
  await connectDatabase(requireEnv('MONGODB_URI'));
  app.listen(port, () => console.log(`API running on http://localhost:${port}`));
} catch (error) {
  console.error('Failed to start server:', error.message);
  process.exit(1);
}
