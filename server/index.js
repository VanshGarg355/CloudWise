import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import apiRouter, { buildHealthPayload } from './routes.js';
import { initStorage } from './storage.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Root-level health check (compatible with deployment probes)
app.get('/health', (_req, res) => {
  res.json(buildHealthPayload());
});

// Modular API routes
app.use('/api', apiRouter);

// Unknown API route handler
app.use('/api/*', (_req, res) => {
  return res.status(404).json({ error: 'API route not found' });
});

// Serve built frontend in production
const distPath = path.join(__dirname, '..', 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    return res.sendFile(path.join(distPath, 'index.html'));
  });
}

// Global JSON error-handling middleware
app.use((err, _req, res, _next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      error: 'Malformed JSON',
      details: ['Request body must be valid JSON.'],
    });
  }

  if (err && (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.code === '57P03')) {
    return res.status(503).json({
      error: 'Database unavailable',
      details: ['Unable to connect to PostgreSQL database.'],
    });
  }

  console.error('Unhandled server error:', err);
  return res.status(err?.status || 500).json({
    error: 'Internal server error',
    details: [process.env.NODE_ENV === 'production' ? 'Unexpected server error.' : String(err?.message || err)],
  });
});

async function bootstrap() {
  try {
    await initStorage();
    app.listen(PORT, () => {
      console.log(`NimbusIQ API server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start NimbusIQ server:', err.message);
    process.exit(1);
  }
}

bootstrap();
