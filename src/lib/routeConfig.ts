export interface PageRouteMeta {
  tab: string;
  path: string;
  label: string;
  title: string;
  description: string;
  keywords: string;
  indexable: boolean;
  isPublic: boolean;
  priority: string;
  changefreq: 'daily' | 'weekly';
  breadcrumbParent?: string;
}

export const SITE_NAME = 'AfriQuantX';
export const DEFAULT_OG_IMAGE = '/og-cover.jpg';

export const STATIC_PAGE_ROUTES: PageRouteMeta[] = [
  {
    tab: 'landing',
    path: '/',
    label: 'Home',
    title: 'AfriQuantX – Pan-African RWA & Quantitative Finance',
    description:
      'Invest in tokenized African real-world assets, multi-currency FX clearing, and pre-IPO private equity with AfriQuantX.',
    keywords:
      'AfriQuantX, African real-world assets, RWA tokenization, Pan-African investment banking, NGX JSE stocks, multi-currency FX wallet, pre-IPO Africa',
    indexable: true,
    isPublic: true,
    priority: '1.0',
    changefreq: 'daily',
  },
  {
    tab: 'business',
    path: '/business',
    label: 'Institutional & Business',
    title: 'AfriQuantX Business – Treasury & Pre-IPO Capital',
    description:
      'Deploy institutional treasury liquidity into sovereign yield vaults, dual cross-listings, and compliant African SPV tokenization.',
    keywords:
      'AfriQuantX business, African treasury management, sovereign Eurobond yield, Pre-IPO syndication Africa, institutional FX clearing',
    indexable: true,
    isPublic: true,
    priority: '0.95',
    changefreq: 'weekly',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'about',
    path: '/about',
    label: 'About AfriQuantX',
    title: 'About AfriQuantX – Quantitative African Capital Rails',
    description:
      'Discover how AfriQuantX connects global institutional liquidity to African enterprises across Lagos, Johannesburg, Nairobi, and London.',
    keywords:
      'About AfriQuantX, Pan-African fintech infrastructure, SEC regulated RWA clearing, quantitative capital markets Africa',
    indexable: true,
    isPublic: true,
    priority: '0.90',
    changefreq: 'weekly',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'aqei',
    path: '/aqei',
    label: 'AQEI Intelligence',
    title: 'AQEI Index – African Quantitative Equity Intelligence',
    description:
      'Explore live African equity intelligence scores, sovereign macro factors, and quantitative risk-adjusted rankings on AfriQuantX.',
    keywords:
      'AQEI intelligence, African equity ratings, quantitative stock scoring Africa, NGX JSE NSE analytics',
    indexable: true,
    isPublic: true,
    priority: '0.90',
    changefreq: 'daily',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'auth',
    path: '/auth',
    label: 'Sign In & Onboarding',
    title: 'Sign In or Open Account – AfriQuantX Platform',
    description:
      'Access your AfriQuantX multi-currency portfolio, RWA marketplace, and institutional settlement terminal with KYC/KYB verification.',
    keywords:
      'AfriQuantX login, open AfriQuantX account, African investment account onboarding, institutional KYC portal',
    indexable: true,
    isPublic: true,
    priority: '0.80',
    changefreq: 'weekly',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'markets',
    path: '/markets',
    label: 'Markets & Indices',
    title: 'Live Stock Exchange Markets, Indices & Order Book – AfriQuantX',
    description:
      'Monitor real-time Pan-African indices (AQX-ALL, JSE, NGX, NSE), stock prices, bid/ask spreads, Level-2 market depth, and FX rates.',
    keywords:
      'African stock exchange live prices, JSE NGX NSE indices, AfriQuantX markets, bid ask market depth Africa',
    indexable: true,
    isPublic: true,
    priority: '0.95',
    changefreq: 'daily',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'trading',
    path: '/trading',
    label: 'Trading Terminal',
    title: 'Equities, Bonds & ETFs Order Execution – AfriQuantX Exchange',
    description:
      'Execute Market, Limit, and Stop orders across listed African equities, sovereign bonds, and ETFs via licensed clearing brokers.',
    keywords:
      'buy African stocks online, stock trading platform Africa, limit stop market orders AfriQuantX',
    indexable: true,
    isPublic: true,
    priority: '0.95',
    changefreq: 'daily',
    breadcrumbParent: 'Markets & Indices',
  },
  {
    tab: 'companies',
    path: '/companies',
    label: 'Listed Companies',
    title: 'Listed Companies Directory & Financials – AfriQuantX Exchange',
    description:
      'Explore listed African corporations across Main Board, AIM, SME Growth, Corporate Bonds, Government Securities, and ETFs.',
    keywords:
      'listed African companies directory, JSE NGX listed stocks financials, compare African equities',
    indexable: true,
    isPublic: true,
    priority: '0.95',
    changefreq: 'daily',
    breadcrumbParent: 'Markets & Indices',
  },
  {
    tab: 'ipo-listings',
    path: '/ipo-listings',
    label: 'IPO & New Listings',
    title: 'IPO Calendar, Listing Segments & Capital Raising – AfriQuantX',
    description:
      'View upcoming African IPOs, compare 6 regulated listing segments, check company eligibility, download prospectuses, and apply to list.',
    keywords:
      'African IPO calendar, list company on stock exchange Africa, SME growth listing, Main Board IPO requirements',
    indexable: true,
    isPublic: true,
    priority: '0.90',
    changefreq: 'daily',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'investors',
    path: '/investors',
    label: 'Investor Portal',
    title: 'Investor Portal, Watchlists & Dividend Projections – AfriQuantX',
    description:
      'Manage personalized stock watchlists, price alerts, dividend income projections, portfolio diversification, and tax statements.',
    keywords:
      'investor portal Africa, stock watchlist price alerts, African dividend tracker, tax compliance reports',
    indexable: true,
    isPublic: true,
    priority: '0.90',
    changefreq: 'daily',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'brokers',
    path: '/brokers',
    label: 'Brokers & Trading Members',
    title: 'Licensed Brokers & Trading Member Portal – AfriQuantX Exchange',
    description:
      'Verify licensed brokerage firms, review member admission steps, manage settlement reports, and submit regulatory broker applications.',
    keywords:
      'licensed African stock brokers, exchange trading member portal, broker dealer onboarding Africa',
    indexable: true,
    isPublic: true,
    priority: '0.90',
    changefreq: 'weekly',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'news',
    path: '/news',
    label: 'News & Announcements',
    title: 'Exchange News, Company Disclosures & SENS Filings – AfriQuantX',
    description:
      'Read official exchange notices, listed company disclosures, financial results, dividend announcements, and automated material alerts.',
    keywords:
      'African stock market news, SENS disclosures announcements, listed company earnings dividends',
    indexable: true,
    isPublic: true,
    priority: '0.90',
    changefreq: 'daily',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'education',
    path: '/education',
    label: 'Education & Virtual Simulator',
    title: 'Investor Education Academy & Virtual Stock Simulator – AfriQuantX',
    description:
      'Learn capital markets with structured courses, stock market terminology dictionary, research reports, and our $100,000 Virtual Simulator.',
    keywords:
      'stock market education Africa, virtual stock market simulator, investing terminology dictionary, African market research',
    indexable: true,
    isPublic: true,
    priority: '0.90',
    changefreq: 'weekly',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'regulation',
    path: '/regulation',
    label: 'Market Regulation & Surveillance',
    title: 'Market Surveillance, Regulatory Compliance & Rulebooks – AfriQuantX',
    description:
      'Explore live anomaly detection, insider-window controls, trading halts, broker compliance scorecards, and downloadable rulebooks.',
    keywords:
      'stock exchange market surveillance, trading compliance rulebook Africa, anomaly insider detection',
    indexable: true,
    isPublic: true,
    priority: '0.88',
    changefreq: 'weekly',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'esg',
    path: '/esg',
    label: 'ESG & Green Finance',
    title: 'ESG Index & Sustainable Green Bonds Centre – AfriQuantX Exchange',
    description:
      'Track the AQX-ESG sustainability index, ICMA-aligned green bond issuances, and verified issuer ESG ratings across Africa.',
    keywords:
      'African green bonds, AQX-ESG sustainable index, ESG ratings African stocks',
    indexable: true,
    isPublic: true,
    priority: '0.85',
    changefreq: 'weekly',
    breadcrumbParent: 'Markets & Indices',
  },
  {
    tab: 'developers',
    path: '/developers',
    label: 'Market Data API & Security',
    title: 'Open Market Data API & Exchange Security Architecture – AfriQuantX',
    description:
      'Test live REST market data endpoints and inspect institutional TLS/mTLS, RBAC, KYC/AML, and DDoS resilience controls.',
    keywords:
      'stock market data API Africa, exchange REST API JSON, institutional capital markets security',
    indexable: true,
    isPublic: true,
    priority: '0.85',
    changefreq: 'weekly',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'contact',
    path: '/contact',
    label: 'Contact Exchange Desks',
    title: 'Contact Regional Exchange Desks (Johannesburg, Lagos, Nairobi, London) – AfriQuantX',
    description:
      'Reach listings, trading member admission, market data, and regulatory desks across AfriQuantX regional exchange offices.',
    keywords:
      'contact AfriQuantX, Johannesburg Lagos Nairobi London stock exchange desk',
    indexable: true,
    isPublic: true,
    priority: '0.80',
    changefreq: 'weekly',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'dashboard',
    path: '/dashboard',
    label: 'Dashboard',
    title: 'Investor Dashboard – AfriQuantX Command Center',
    description:
      'Monitor your Pan-African portfolio NAV, live multi-currency balances, RWA allocations, and real-time market settlement telemetry.',
    keywords:
      'AfriQuantX dashboard, RWA portfolio overview, African capital markets terminal',
    indexable: true,
    isPublic: false,
    priority: '0.85',
    changefreq: 'daily',
    breadcrumbParent: 'Home',
  },
  {
    tab: 'marketplace',
    path: '/marketplace',
    label: 'RWA Marketplace',
    title: 'Tokenized African RWA Marketplace – AfriQuantX',
    description:
      'Browse audited African infrastructure, fintech equity, real estate, and sovereign yield offerings verified with AQX Asset Passports.',
    keywords:
      'African RWA marketplace, tokenized assets Africa, invest in African infrastructure, private equity Africa',
    indexable: true,
    isPublic: false,
    priority: '0.95',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'index',
    path: '/rwa100-index',
    label: 'AQX RWA100 Index',
    title: 'AQX RWA100 Benchmark Index – AfriQuantX',
    description:
      'Track the flagship AQX RWA100 multi-sector Pan-African index across 14 markets, energy, fintech, and sovereign corridors.',
    keywords:
      'AQX RWA100 index, African real-world asset benchmark, Pan-African equity index',
    indexable: true,
    isPublic: false,
    priority: '0.90',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'portfolio',
    path: '/portfolio',
    label: 'Portfolio',
    title: 'Portfolio & Allocations – AfriQuantX',
    description:
      'Analyze unit holdings, unrealized yield, currency exposure, and dividend schedules across your AfriQuantX RWA portfolio.',
    keywords:
      'AfriQuantX portfolio, tokenized asset holdings, multi-currency allocation',
    indexable: true,
    isPublic: false,
    priority: '0.80',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'wallet',
    path: '/wallet',
    label: 'Multi-Currency Wallet & Virtual Cards',
    title: 'Multi-Currency Wallet & Virtual Cards – AfriQuantX',
    description:
      'Manage USD, EUR, NGN, ZAR, and KES balances alongside instant AfriQuantX virtual cards, Visa Direct payouts, and crypto vaults.',
    keywords:
      'AfriQuantX wallet, AfriQuantX virtual card, multi-currency Africa wallet, Visa Direct payouts Africa',
    indexable: true,
    isPublic: false,
    priority: '0.85',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'market-secondary',
    path: '/markets/secondary',
    label: 'Secondary Market',
    title: 'Controlled Secondary RWA Market – AfriQuantX',
    description:
      'Trade allowlisted secondary RWA shares and pre-IPO African unicorn equity with instant compliance checks and transparent order books.',
    keywords:
      'African secondary equity market, pre-IPO secondary trading, ERC-3643 allowlisted transfer',
    indexable: true,
    isPublic: false,
    priority: '0.85',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'market-forex',
    path: '/markets/forex',
    label: 'Forex Market',
    title: 'Pan-African & Global Forex Desk – AfriQuantX',
    description:
      'Execute sub-second FX swaps and institutional currency pairs across USD, EUR, ZAR, NGN, KES, and GBP with deep liquidity.',
    keywords:
      'African forex market, USD NGN ZAR KES FX exchange, institutional FX desk Africa',
    indexable: true,
    isPublic: false,
    priority: '0.85',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'trade',
    path: '/trade',
    label: 'Execution Desk',
    title: 'Multi-Asset Execution & VALR Desk – AfriQuantX',
    description:
      'Route live equities, VALR crypto liquidity, and African digital asset orders from one unified institutional execution terminal.',
    keywords:
      'AfriQuantX execution desk, VALR exchange integration, African crypto and equity trading',
    indexable: true,
    isPublic: false,
    priority: '0.85',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'algo-trading',
    path: '/algo-trading',
    label: 'Algo Execution',
    title: 'Algorithmic Quantitative Trading Desk – AfriQuantX',
    description:
      'Deploy automated VWAP, TWAP, and quantitative rebalancing bots calibrated for African equities and multi-currency liquidity.',
    keywords:
      'algorithmic trading Africa, quantitative execution desk, automated portfolio rebalancing',
    indexable: true,
    isPublic: false,
    priority: '0.75',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'performance',
    path: '/performance',
    label: 'Performance Analytics',
    title: 'Performance & Risk Attribution – AfriQuantX',
    description:
      'Inspect Sharpe ratios, cumulative returns, drawdown analytics, and multi-corridor alpha attribution across customizable horizons.',
    keywords:
      'portfolio performance analytics, Sharpe ratio African assets, quantitative risk attribution',
    indexable: true,
    isPublic: false,
    priority: '0.75',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'issuer-dashboard',
    path: '/issuer',
    label: 'Issuer Console',
    title: 'Issuer & Fund Console – AfriQuantX',
    description:
      'Manage SPV cap tables, investor subscriptions, compliance gates, and capital distributions from the AfriQuantX Issuer Console.',
    keywords:
      'AfriQuantX issuer console, SPV management Africa, institutional fund administration',
    indexable: true,
    isPublic: false,
    priority: '0.80',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'tokenisation-hub',
    path: '/tokenisation',
    label: 'Tokenisation Hub',
    title: 'Asset Tokenisation & AQX Passports – AfriQuantX',
    description:
      'Structure 13-stage AQX Asset Passports and launch compliant tokenized equity, debt, or infrastructure offerings on-chain.',
    keywords:
      'asset tokenisation Africa, AQX asset passport, compliant RWA issuance platform',
    indexable: true,
    isPublic: false,
    priority: '0.85',
    changefreq: 'weekly',
    breadcrumbParent: 'Issuer Console',
  },
  {
    tab: 'ipo-launch',
    path: '/ipo-launch',
    label: 'Capital Raise & IPO',
    title: 'Capital Raise & Pre-IPO Bookbuilding – AfriQuantX',
    description:
      'Run algorithmic institutional bookbuilding, syndicate allocations, and dual-listed cross-border capital raises in Africa.',
    keywords:
      'African IPO platform, pre-IPO bookbuilding, cross-listing NGX JSE LSE',
    indexable: true,
    isPublic: false,
    priority: '0.85',
    changefreq: 'weekly',
    breadcrumbParent: 'Issuer Console',
  },
  {
    tab: 'kyc-kyb',
    path: '/kyc-kyb',
    label: 'KYC / KYB Center',
    title: 'KYC & KYB Compliance Verification – AfriQuantX',
    description:
      'Complete institutional KYB and accredited investor KYC onboarding with automated sanctions, PEP, and jurisdiction screening.',
    keywords:
      'KYC KYB verification, institutional compliance onboarding, sanctions screening Africa',
    indexable: true,
    isPublic: false,
    priority: '0.70',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'valuation-workbench',
    path: '/valuation',
    label: 'Valuation Models',
    title: 'DCF & Quantitative Valuation Models – AfriQuantX',
    description:
      'Model enterprise DCF, sovereign risk premia, WACC sensitivities, and NAV multiples for African growth assets.',
    keywords:
      'DCF valuation workbench, African equity valuation model, WACC sensitivity analysis',
    indexable: true,
    isPublic: false,
    priority: '0.75',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'payouts',
    path: '/payouts',
    label: 'Distributions',
    title: 'Dividend & Yield Distributions – AfriQuantX',
    description:
      'Track pro-rata coupon, dividend, and waterfall payout distributions settled deterministically in multi-currency accounts.',
    keywords:
      'RWA yield distributions, pro-rata dividend payout ledger, multi-currency payouts',
    indexable: true,
    isPublic: false,
    priority: '0.75',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'tax-compliance',
    path: '/tax-compliance',
    label: 'Tax & Compliance',
    title: 'Cross-Border Tax & Withholding Hub – AfriQuantX',
    description:
      'Calculate jurisdiction withholding treaties, capital gains reports, and automated regulatory filings across Africa.',
    keywords:
      'cross-border tax compliance Africa, dividend withholding calculator, institutional tax reporting',
    indexable: true,
    isPublic: false,
    priority: '0.70',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'reports',
    path: '/reports',
    label: 'Reports & Audits',
    title: 'Institutional Reports & Audits – AfriQuantX',
    description:
      'Export cryptographically verifiable NAV statements, investor audit packs, and compliance PDF reports.',
    keywords:
      'AfriQuantX audit reports, NAV financial statements, RWA compliance export',
    indexable: true,
    isPublic: false,
    priority: '0.70',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'integrations',
    path: '/integrations',
    label: 'Integrations Hub',
    title: 'Institutional Custody & Rail Integrations – AfriQuantX',
    description:
      'Connect Visa Direct, VALR Exchange, Redis Cloud, Alchemy RPC, and institutional custody settlement rails.',
    keywords:
      'AfriQuantX integrations, Visa Direct API, VALR exchange custody, Alchemy EVM RPC',
    indexable: true,
    isPublic: false,
    priority: '0.75',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'governance-audit',
    path: '/governance',
    label: 'Governance & Audit',
    title: 'Governance & Immutable Audit Trail – AfriQuantX',
    description:
      'Inspect maker-checker approvals, immutable ledger audit trails, and live settlement infrastructure telemetry.',
    keywords:
      'maker checker governance, immutable financial audit log, compliance audit trail',
    indexable: true,
    isPublic: false,
    priority: '0.70',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'activity',
    path: '/activity',
    label: 'Activity Center',
    title: 'Settlement & Order Activity Center – AfriQuantX',
    description:
      'View real-time orders, card funding settlements, FX conversions, and compliance alerts across your workspace.',
    keywords:
      'AfriQuantX activity feed, settlement transaction log, order execution alerts',
    indexable: true,
    isPublic: false,
    priority: '0.65',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'intelligence-ngx',
    path: '/intelligence',
    label: 'AQX Intelligence',
    title: 'AQX Macro & Equity Intelligence – AfriQuantX',
    description:
      'Review sovereign macro trends, NGX/JSE sector momentum, and institutional research briefings on AfriQuantX.',
    keywords:
      'AfriQuantX intelligence, African macro research, NGX JSE equity signals',
    indexable: true,
    isPublic: false,
    priority: '0.75',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'intelligence-ngx-assistant',
    path: '/intelligence/assistant',
    label: 'AQX Research Desk',
    title: 'AQX Quantitative Research Desk – AfriQuantX',
    description:
      'Access structured quantitative research workflows and institutional asset due-diligence tools.',
    keywords:
      'AfriQuantX research desk, institutional asset screening, quantitative due diligence',
    indexable: true,
    isPublic: false,
    priority: '0.70',
    changefreq: 'weekly',
    breadcrumbParent: 'AQX Intelligence',
  },
  {
    tab: 'company-profile',
    path: '/company-profile',
    label: 'Asset & Company Profile',
    title: 'Verified Company & RWA Offering Profile – AfriQuantX',
    description:
      'Inspect verified corporate financials, AQX asset passport metrics, risk ratings, and primary subscription terms.',
    keywords:
      'African company profile, RWA asset passport, verified issuer financials',
    indexable: true,
    isPublic: true,
    priority: '0.80',
    changefreq: 'daily',
    breadcrumbParent: 'Listed Companies',
  },
  {
    tab: 'company-onboarding',
    path: '/company-onboarding',
    label: 'Issuer Onboarding',
    title: 'Company Listing & SPV Onboarding – AfriQuantX',
    description:
      'Submit corporate disclosures and initiate SPV structuring to raise growth capital on AfriQuantX.',
    keywords:
      'list company AfriQuantX, African capital raise onboarding, SPV issuance application',
    indexable: true,
    isPublic: false,
    priority: '0.75',
    changefreq: 'weekly',
    breadcrumbParent: 'RWA Marketplace',
  },
  {
    tab: 'search',
    path: '/search',
    label: 'Global Search',
    title: 'Search African Assets, FX Pairs & Issuers – AfriQuantX',
    description:
      'Search across tokenized real-world assets, equities, sovereign bonds, and FX corridors on AfriQuantX.',
    keywords:
      'search AfriQuantX, find African stocks, RWA asset lookup',
    indexable: true,
    isPublic: false,
    priority: '0.70',
    changefreq: 'daily',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'settings',
    path: '/settings',
    label: 'Workspace Settings',
    title: 'Account & Role Settings – AfriQuantX',
    description:
      'Configure workspace role permissions, sub-role identity, security keys, and settlement preferences.',
    keywords:
      'AfriQuantX settings, workspace account preferences, security controls',
    indexable: true,
    isPublic: false,
    priority: '0.50',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
  {
    tab: 'admin',
    path: '/admin',
    label: 'Admin Console',
    title: 'Platform Admin Console – AfriQuantX',
    description:
      'Internal platform administration, compliance overrides, and institutional governance controls.',
    keywords: 'AfriQuantX admin console',
    indexable: false,
    isPublic: false,
    priority: '0.10',
    changefreq: 'weekly',
    breadcrumbParent: 'Dashboard',
  },
];

const ROUTE_BY_TAB = new Map<string, PageRouteMeta>(STATIC_PAGE_ROUTES.map((r) => [r.tab, r]));
const ROUTE_BY_PATH = new Map<string, PageRouteMeta>(STATIC_PAGE_ROUTES.map((r) => [r.path, r]));

const DYNAMIC_PREFIX_MAP: Array<{ tabPrefix: string; pathPrefix: string; baseTab: string }> = [
  { tabPrefix: 'market-forex-pair-', pathPrefix: '/markets/forex/pair/', baseTab: 'market-forex' },
  { tabPrefix: 'market-forex-trade-', pathPrefix: '/markets/forex/trade/', baseTab: 'market-forex' },
  { tabPrefix: 'market-forex-order-', pathPrefix: '/markets/forex/order/', baseTab: 'market-forex' },
  { tabPrefix: 'performance-', pathPrefix: '/performance/', baseTab: 'performance' },
  { tabPrefix: 'payouts-', pathPrefix: '/payouts/', baseTab: 'payouts' },
];

const SPECIAL_PATH_MAP: Record<string, string> = {
  '/markets/secondary/paystack': 'market-secondary-asset-paystack',
  '/markets/secondary/paystack/trade': 'market-secondary-trade-paystack',
  '/markets/secondary/confirmation': 'market-secondary-confirmation',
  '/markets/forex/confirmation': 'market-forex-confirmation',
  '/markets/forex/history': 'market-forex-history',
  '/markets/forex/liquidity': 'market-forex-liquidity',
  '/markets/forex/positions': 'market-forex-positions',
  '/markets/forex/analytics': 'market-forex-analytics',
  '/payouts/q4': 'payouts-q4',
  '/payouts/q3': 'payouts-q3',
};

const SPECIAL_TAB_TO_PATH: Record<string, string> = Object.fromEntries(
  Object.entries(SPECIAL_PATH_MAP).map(([path, tab]) => [tab, path])
);

export function normalizePathname(pathname: string): string {
  if (!pathname) return '/';
  const cleaned = pathname.replace(/\/+$/, '');
  return cleaned === '' ? '/' : cleaned;
}

export function getPathForTab(
  tab: string,
  opts?: { companyId?: string | null; landingPage?: string }
): string {
  if (tab === 'landing' || tab === 'intro') {
    if (opts?.landingPage === 'business') return '/business';
    if (opts?.landingPage === 'about') return '/about';
    return '/';
  }
  if (tab === 'company-profile' && opts?.companyId) {
    return `/companies/${encodeURIComponent(opts.companyId)}`;
  }
  if (SPECIAL_TAB_TO_PATH[tab]) {
    return SPECIAL_TAB_TO_PATH[tab];
  }
  for (const mapping of DYNAMIC_PREFIX_MAP) {
    if (tab.startsWith(mapping.tabPrefix)) {
      const slug = tab.slice(mapping.tabPrefix.length);
      return `${mapping.pathPrefix}${encodeURIComponent(slug)}`;
    }
  }
  return ROUTE_BY_TAB.get(tab)?.path ?? '/';
}

export function resolveRouteFromLocation(
  pathname: string,
  search = ''
): { tab: string; landingPage: string; companyId: string | null } {
  const path = normalizePathname(pathname);
  const query = new URLSearchParams(search);
  const companyParam = query.get('company');

  if (path === '/' || path === '/home' || path === '/intro') {
    return { tab: 'landing', landingPage: 'home', companyId: null };
  }
  if (path === '/business') {
    return { tab: 'business', landingPage: 'business', companyId: null };
  }
  if (path === '/about') {
    return { tab: 'about', landingPage: 'about', companyId: null };
  }
  if (path.startsWith('/companies/')) {
    const id = decodeURIComponent(path.slice('/companies/'.length));
    return { tab: 'company-profile', landingPage: 'home', companyId: id || companyParam };
  }
  if (SPECIAL_PATH_MAP[path]) {
    return { tab: SPECIAL_PATH_MAP[path], landingPage: 'home', companyId: null };
  }
  for (const mapping of DYNAMIC_PREFIX_MAP) {
    if (path.startsWith(mapping.pathPrefix)) {
      const slug = decodeURIComponent(path.slice(mapping.pathPrefix.length));
      if (slug) {
        return { tab: `${mapping.tabPrefix}${slug}`, landingPage: 'home', companyId: null };
      }
      return { tab: mapping.baseTab, landingPage: 'home', companyId: null };
    }
  }
  const matched = ROUTE_BY_PATH.get(path);
  if (matched) {
    return {
      tab: matched.tab,
      landingPage: 'home',
      companyId: matched.tab === 'company-profile' ? companyParam : null,
    };
  }
  return { tab: 'landing', landingPage: 'home', companyId: null };
}

export function getRouteMeta(
  tab: string,
  opts?: { landingPage?: string; companyId?: string | null }
): PageRouteMeta {
  const effectiveTab =
    tab === 'landing' || tab === 'intro'
      ? opts?.landingPage === 'business' || opts?.landingPage === 'about'
        ? opts.landingPage
        : 'landing'
      : tab;

  const exact = ROUTE_BY_TAB.get(effectiveTab);
  if (exact) {
    return {
      ...exact,
      path: getPathForTab(tab, opts),
    };
  }

  for (const mapping of DYNAMIC_PREFIX_MAP) {
    if (effectiveTab.startsWith(mapping.tabPrefix)) {
      const base = ROUTE_BY_TAB.get(mapping.baseTab) ?? STATIC_PAGE_ROUTES[0];
      const slug = effectiveTab.slice(mapping.tabPrefix.length).toUpperCase();
      return {
        ...base,
        tab: effectiveTab,
        path: getPathForTab(tab, opts),
        label: `${base.label} · ${slug}`,
        title: `${slug} · ${base.title}`.slice(0, 62),
      };
    }
  }

  return STATIC_PAGE_ROUTES[0];
}
