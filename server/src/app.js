import express from 'express';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { router } from './routes/index.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

// The app is built separately from server.js so tests can use it without opening a port.
export const app = express();

app.use(express.json({ limit: '200kb' }));
app.use('/api', router);
app.use('/api', notFound);

// In production, Express also serves the built React app.
const clientDist = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('/{*path}', (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}

app.use(errorHandler);
