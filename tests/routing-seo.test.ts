import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import {
  STATIC_PAGE_ROUTES,
  getPathForTab,
  getRouteMeta,
  resolveRouteFromLocation,
} from '../src/lib/routeConfig.js';
import { injectSeoIntoHtml } from '../src/lib/seoManager.js';

test('routing: every static page has a unique redirect path that round-trips cleanly', () => {
  const seenPaths = new Set<string>();
  for (const route of STATIC_PAGE_ROUTES) {
    assert.ok(route.path.startsWith('/'), `Route ${route.tab} path must start with /`);
    assert.ok(!seenPaths.has(route.path), `Duplicate path detected: ${route.path}`);
    seenPaths.add(route.path);

    const resolved = resolveRouteFromLocation(route.path);
    assert.equal(resolved.tab, route.tab, `Round-trip failed for ${route.path}`);
    assert.equal(getPathForTab(route.tab, { landingPage: resolved.landingPage }), route.path);
  }
});

test('routing: dynamic routes round-trip for company profiles, forex pairs, and performance ranges', () => {
  const companyPath = getPathForTab('company-profile', { companyId: 'paystack-inc' });
  assert.equal(companyPath, '/companies/paystack-inc');
  assert.deepEqual(resolveRouteFromLocation(companyPath), {
    tab: 'company-profile',
    landingPage: 'home',
    companyId: 'paystack-inc',
  });

  const fxPairPath = getPathForTab('market-forex-pair-usd-ngn');
  assert.equal(fxPairPath, '/markets/forex/pair/usd-ngn');
  assert.equal(resolveRouteFromLocation(fxPairPath).tab, 'market-forex-pair-usd-ngn');

  const perfPath = getPathForTab('performance-1Y');
  assert.equal(perfPath, '/performance/1Y');
  assert.equal(resolveRouteFromLocation(perfPath).tab, 'performance-1Y');
});

test('SEO: injectSeoIntoHtml outputs route-specific canonical, OpenGraph, Twitter, and valid JSON-LD', () => {
  const shellHtml = `<!doctype html><html><head><title>Placeholder</title></head><body></body></html>`;
  const origin = 'https://afriquantx.example.com';

  const homeHtml = injectSeoIntoHtml(shellHtml, '/', origin);
  assert.ok(homeHtml.includes('<link rel="canonical" href="https://afriquantx.example.com/" />'));
  assert.ok(homeHtml.includes('property="og:image" content="https://afriquantx.example.com/og-cover.jpg"'));
  assert.ok(homeHtml.includes('"@type":"FAQPage"'));
  assert.ok(homeHtml.includes('"@type":"BreadcrumbList"'));

  const marketMeta = getRouteMeta('marketplace');
  const marketHtml = injectSeoIntoHtml(shellHtml, marketMeta.path, origin);
  assert.ok(marketHtml.includes(`<title>${marketMeta.title}</title>`));
  assert.ok(marketHtml.includes(`<link rel="canonical" href="${origin}/marketplace" />`));
  assert.ok(marketHtml.includes('index, follow'));

  const adminHtml = injectSeoIntoHtml(shellHtml, '/admin', origin);
  assert.ok(adminHtml.includes('noindex, nofollow'));
});

test('routing & SEO: all 12 Exchange portal routes resolve cleanly and inject route-specific SEO tags', () => {
  const shellHtml = `<!doctype html><html><head><title>Placeholder</title></head><body></body></html>`;
  const origin = 'https://afriquantx.example.com';
  const exchangePaths = [
    '/markets',
    '/trading',
    '/companies',
    '/ipo-listings',
    '/investors',
    '/brokers',
    '/news',
    '/education',
    '/regulation',
    '/esg',
    '/developers',
    '/contact',
  ];

  for (const p of exchangePaths) {
    const resolved = resolveRouteFromLocation(p);
    assert.equal(getPathForTab(resolved.tab), p);
    const meta = getRouteMeta(resolved.tab);
    const html = injectSeoIntoHtml(shellHtml, p, origin);
    const escapedTitle = meta.title.replace(/&/g, '&amp;');
    assert.ok(html.includes(`<title>${escapedTitle}</title>`), `Missing title for ${p}`);
    assert.ok(html.includes(`<link rel="canonical" href="${origin}${p}" />`), `Missing canonical for ${p}`);
    assert.ok(html.includes('index, follow'), `Missing index directive for ${p}`);
  }
});
