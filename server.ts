import fs from 'node:fs';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import { STATIC_PAGE_ROUTES } from './src/lib/routeConfig.js';
import { injectSeoIntoHtml } from './src/lib/seoManager.js';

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

function resolveOrigin(req: express.Request): string {
  const configured = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (configured) return configured;
  const proto = (req.headers['x-forwarded-proto'] as string)?.split(',')[0]?.trim() || req.protocol || 'https';
  const host = req.get('host') || `localhost:${process.env.PORT || 3000}`;
  return `${proto}://${host}`;
}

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

  // Dynamic robots.txt with full sitemap reference
  app.get('/robots.txt', (req, res) => {
    const origin = resolveOrigin(req);
    res.type('text/plain').send(
      `User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /admin\n\nSitemap: ${origin}/sitemap.xml\n`
    );
  });

  // Dynamic XML Sitemap covering every canonical redirect URL
  app.get('/sitemap.xml', (req, res) => {
    const origin = resolveOrigin(req);
    const today = new Date().toISOString().split('T')[0];
    const entries = STATIC_PAGE_ROUTES.filter((r) => r.indexable)
      .map(
        (route) => `  <url>
    <loc>${origin}${route.path}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${route.changefreq}</changefreq>
    <priority>${route.priority}</priority>
  </url>`
      )
      .join('\n');

    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Vite middleware for development (bind port immediately while Vite warms up)
  if (process.env.NODE_ENV !== 'production') {
    const vitePromise = createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    // Inject route-specific SEO tags for HTML page crawls / direct links in dev mode
    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        if (
          req.method !== 'GET' ||
          req.path.startsWith('/api') ||
          req.path.startsWith('/@') ||
          req.path.startsWith('/src/') ||
          req.path.startsWith('/node_modules/') ||
          /\.[a-zA-Z0-9]+$/.test(req.path) ||
          !req.headers.accept?.includes('text/html')
        ) {
          return vite.middlewares(req, res, next);
        }
        try {
          const rawHtml = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf-8');
          const transformed = await vite.transformIndexHtml(req.originalUrl, rawHtml);
          const enriched = injectSeoIntoHtml(transformed, req.path, resolveOrigin(req));
          res.status(200).set({ 'Content-Type': 'text/html' }).end(enriched);
        } catch (err) {
          vite.ssrFixStacktrace(err as Error);
          next(err);
        }
      } catch (err) {
        next(err);
      }
    });
  } else {
    // Production static file serving
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath, { index: false }));
    app.get('*', (req, res) => {
      const htmlPath = path.join(distPath, 'index.html');
      const rawHtml = fs.readFileSync(htmlPath, 'utf-8');
      const enriched = injectSeoIntoHtml(rawHtml, req.path, resolveOrigin(req));
      res.status(200).set({ 'Content-Type': 'text/html' }).end(enriched);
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
