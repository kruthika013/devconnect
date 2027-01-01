import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // In development, /api calls are forwarded to the Express server, so no CORS setup is needed.
  server: { proxy: { '/api': 'http://localhost:5000' } },
});
