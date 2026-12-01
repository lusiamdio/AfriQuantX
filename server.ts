import fs from 'node:fs';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
if (fs.existsSync('.env')) {
  const parsedEnv = dotenv.parse(fs.readFileSync('.env'));
  for (const [k, v] of Object.entries(parsedEnv)) {
    const current = (process.env[k] || '').trim();
    const isBrokenRedisUrl =
      k === 'REDIS_URL' &&
      current.length > 0 &&
      !/^rediss?:\/\//i.test(current) &&
      /^rediss?:\/\//i.test(v.trim());
    if ((!current || isBrokenRedisUrl) && v.trim()) {
      process.env[k] = v.trim();
    }
  }
}

const { default: apiRoutes } = await import('./server/routes/index.js');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT || 3000);

  // Middleware
  app.use(express.json());

  // API Routes
  app.use('/api', apiRoutes);

  // Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  // Unknown API routes must not return the SPA HTML.
  app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found' }));

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production static file serving
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
