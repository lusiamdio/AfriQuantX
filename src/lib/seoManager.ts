import {
  DEFAULT_OG_IMAGE,
  SITE_NAME,
  getRouteMeta,
  resolveRouteFromLocation,
  type PageRouteMeta,
} from './routeConfig.js';

export const AFRIQUANTX_FAQS = [
  {
    question: 'What is AfriQuantX?',
    answer:
      'AfriQuantX is a Pan-African quantitative finance, multi-currency FX clearing, and compliance-first Real-World Asset (RWA) tokenisation platform connecting global liquidity with verified African equities, pre-IPO deals, and sovereign yield.',
  },
  {
    question: 'How does AfriQuantX verify Real-World Asset offerings?',
    answer:
      'Every offering undergoes the 13-stage AQX Digital Asset Passport review covering corporate structure, audited financials, SPV ring-fencing, valuation sensitivity, and KYC/KYB compliance before secondary trading or primary allocation.',
  },
  {
    question: 'Which currencies and rails are supported on the AfriQuantX Wallet?',
    answer:
      'AfriQuantX supports multi-currency settlement across USD, EUR, GBP, NGN, ZAR, and KES alongside instant AfriQuantX virtual cards, Visa Direct payouts, VALR exchange liquidity, and EVM settlement rails.',
  },
  {
    question: 'Who can access institutional Pre-IPO and secondary market trading?',
    answer:
      'Verified Private Investors, Venture Capital funds, Equity Funders, Startups, and Hedge Funds can onboard with role-based KYC/KYB verification to participate in primary raises, secondary order books, and quantitative rebalancing.',
  },
];

function escapeHtmlAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function buildStructuredDataGraph(meta: PageRouteMeta, origin: string) {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const canonicalUrl = `${cleanOrigin}${meta.path}`;
  const ogImageUrl = `${cleanOrigin}${DEFAULT_OG_IMAGE}`;

  const breadcrumbItems: Array<{
    '@type': string;
    position: number;
    name: string;
    item: string;
  }> = [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${cleanOrigin}/`,
    },
  ];

  if (meta.path !== '/') {
    if (meta.breadcrumbParent && meta.breadcrumbParent !== 'Home') {
      const parentPath =
        meta.breadcrumbParent === 'Dashboard'
          ? '/dashboard'
          : meta.breadcrumbParent === 'Issuer Console'
            ? '/issuer'
            : meta.breadcrumbParent === 'RWA Marketplace'
              ? '/marketplace'
              : meta.breadcrumbParent === 'AQX Intelligence'
                ? '/intelligence'
                : meta.breadcrumbParent === 'Markets & Indices'
                  ? '/markets'
                  : meta.breadcrumbParent === 'Listed Companies'
                    ? '/companies'
                    : '/';
      breadcrumbItems.push({
        '@type': 'ListItem',
        position: 2,
        name: meta.breadcrumbParent,
        item: `${cleanOrigin}${parentPath}`,
      });
    }
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: breadcrumbItems.length + 1,
      name: meta.label,
      item: canonicalUrl,
    });
  }

  const graph: Record<string, unknown>[] = [
    {
      '@type': 'Organization',
      '@id': `${cleanOrigin}/#organization`,
      name: SITE_NAME,
      url: `${cleanOrigin}/`,
      logo: {
        '@type': 'ImageObject',
        url: `${cleanOrigin}/logo.svg`,
      },
      description:
        'Pan-African Multi-Currency Securities Clearing, Quantitative Investment Banking, and Tokenized Real-World Asset Platform.',
      areaServed: ['NG', 'ZA', 'KE', 'GH', 'GB', 'US', 'AE'],
    },
    {
      '@type': 'WebSite',
      '@id': `${cleanOrigin}/#website`,
      url: `${cleanOrigin}/`,
      name: SITE_NAME,
      publisher: { '@id': `${cleanOrigin}/#organization` },
      potentialAction: {
        '@type': 'SearchAction',
        target: `${cleanOrigin}/search?q={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
    {
      '@type': ['WebApplication', 'FinancialService'],
      '@id': `${cleanOrigin}/#webapp`,
      name: SITE_NAME,
      url: `${cleanOrigin}/`,
      image: ogImageUrl,
      applicationCategory: 'FinanceApplication',
      operatingSystem: 'All',
      provider: { '@id': `${cleanOrigin}/#organization` },
      description: meta.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
    },
    {
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { '@id': `${cleanOrigin}/#website` },
      primaryImageOfPage: {
        '@type': 'ImageObject',
        url: ogImageUrl,
      },
      breadcrumb: { '@id': `${canonicalUrl}#breadcrumb` },
    },
    {
      '@type': 'BreadcrumbList',
      '@id': `${canonicalUrl}#breadcrumb`,
      itemListElement: breadcrumbItems,
    },
  ];

  if (meta.tab === 'landing' || meta.tab === 'about' || meta.tab === 'business') {
    graph.push({
      '@type': 'FAQPage',
      '@id': `${cleanOrigin}/#faq`,
      mainEntity: AFRIQUANTX_FAQS.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    });
  }

  return {
    '@context': 'https://schema.org',
    '@graph': graph,
  };
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', 'canonical');
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function applyRouteSeoClient(
  tab: string,
  opts?: { landingPage?: string; companyId?: string | null }
) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  const meta = getRouteMeta(tab, opts);
  const origin = window.location.origin;
  const canonicalUrl = `${origin}${meta.path}`;
  const ogImageUrl = `${origin}${DEFAULT_OG_IMAGE}`;
  const robotsValue = meta.indexable
    ? 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    : 'noindex, nofollow';

  document.title = meta.title;
  upsertCanonicalLink(canonicalUrl);

  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('name', 'keywords', meta.keywords);
  upsertMetaTag('name', 'robots', robotsValue);
  upsertMetaTag('name', 'googlebot', robotsValue);

  upsertMetaTag('property', 'og:type', 'website');
  upsertMetaTag('property', 'og:site_name', SITE_NAME);
  upsertMetaTag('property', 'og:title', meta.title);
  upsertMetaTag('property', 'og:description', meta.description);
  upsertMetaTag('property', 'og:url', canonicalUrl);
  upsertMetaTag('property', 'og:image', ogImageUrl);
  upsertMetaTag('property', 'og:image:alt', `${SITE_NAME} Pan-African Quantitative Finance Platform`);

  upsertMetaTag('name', 'twitter:card', 'summary_large_image');
  upsertMetaTag('name', 'twitter:title', meta.title);
  upsertMetaTag('name', 'twitter:description', meta.description);
  upsertMetaTag('name', 'twitter:image', ogImageUrl);

  const jsonLd = buildStructuredDataGraph(meta, origin);
  let scriptEl = document.getElementById('aqx-route-jsonld') as HTMLScriptElement | null;
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'aqx-route-jsonld';
    scriptEl.type = 'application/ld+json';
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(jsonLd);
}

export function injectSeoIntoHtml(html: string, pathname: string, origin: string): string {
  const cleanOrigin = origin.replace(/\/+$/, '');
  const resolved = resolveRouteFromLocation(pathname);
  const meta = getRouteMeta(resolved.tab, {
    landingPage: resolved.landingPage,
    companyId: resolved.companyId,
  });

  const canonicalUrl = `${cleanOrigin}${meta.path}`;
  const ogImageUrl = `${cleanOrigin}${DEFAULT_OG_IMAGE}`;
  const robotsValue = meta.indexable
    ? 'index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1'
    : 'noindex, nofollow';

  const jsonLdRaw = JSON.stringify(buildStructuredDataGraph(meta, cleanOrigin)).replace(/</g, '\\u003c');

  const seoHeadBlock = `
    <title>${escapeHtmlAttr(meta.title)}</title>
    <meta name="description" content="${escapeHtmlAttr(meta.description)}" />
    <meta name="keywords" content="${escapeHtmlAttr(meta.keywords)}" />
    <meta name="robots" content="${escapeHtmlAttr(robotsValue)}" />
    <meta name="googlebot" content="${escapeHtmlAttr(robotsValue)}" />
    <link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />
    <meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />
    <meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />
    <meta property="og:image" content="${escapeHtmlAttr(ogImageUrl)}" />
    <meta property="og:image:alt" content="${SITE_NAME} Pan-African Quantitative Finance Platform" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeHtmlAttr(meta.title)}" />
    <meta name="twitter:description" content="${escapeHtmlAttr(meta.description)}" />
    <meta name="twitter:image" content="${escapeHtmlAttr(ogImageUrl)}" />
    <script id="aqx-route-jsonld" type="application/ld+json">${jsonLdRaw}</script>
  `;

  // Replace existing <title>...</title> or fallback tags cleanly
  const withoutDefaults = html
    .replace(/<title>[\s\S]*?<\/title>/i, '')
    .replace(/<!--\s*SEO_META_START\s*-->[\s\S]*?<!--\s*SEO_META_END\s*-->/i, '');

  return withoutDefaults.replace('</head>', `${seoHeadBlock}\n  </head>`);
}
