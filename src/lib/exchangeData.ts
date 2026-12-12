export type ListingSegment =
  | 'Main Board'
  | 'Alternative Investment Market'
  | 'SME Growth Market'
  | 'Corporate Bonds'
  | 'Government Securities'
  | 'ETFs';

export interface FinancialStatementRow {
  year: string;
  revenueUsdM: number;
  ebitdaUsdM: number;
  netIncomeUsdM: number;
  epsUsd: number;
  debtToEquity: number;
}

export interface QuarterlyResultRow {
  quarter: string;
  revenueUsdM: number;
  netProfitUsdM: number;
  epsUsd: number;
  yoyGrowthPct: number;
}

export interface DividendHistoryRow {
  exDate: string;
  payDate: string;
  amountUsd: number;
  yieldPct: number;
  type: 'Interim' | 'Final' | 'Coupon' | 'Distribution';
}

export interface CorporateActionItem {
  id: string;
  ticker: string;
  companyName: string;
  actionType: 'Dividend' | 'Earnings Release' | 'AGM' | 'Rights Issue' | 'Coupon Payment' | 'Listing';
  date: string;
  details: string;
}

export interface ListedSecurity {
  id: string;
  ticker: string;
  name: string;
  exchange: 'JSE' | 'NGX' | 'NSE' | 'BRVM' | 'EGX' | 'AQX';
  country: string;
  segment: ListingSegment;
  sector: string;
  industry: string;
  currency: 'USD' | 'ZAR' | 'NGN' | 'KES' | 'EUR';
  price: number;
  changePct: number;
  bid: number;
  ask: number;
  open: number;
  high: number;
  low: number;
  prevClose: number;
  volume: number;
  volumeUsdM: number;
  marketCapUsdB: number;
  issuedSharesM: number;
  peRatio: number;
  dividendYieldPct: number;
  listingDate: string;
  status: 'Active' | 'Suspended' | 'Halted';
  esgScore: number;
  esgGrade: 'AAA' | 'AA' | 'A' | 'BBB';
  description: string;
  shareholding: Array<{ holder: string; pct: number }>;
  board: Array<{ name: string; role: string; tenure: string; independent: boolean }>;
  irContact: { officer: string; email: string; phone: string; office: string };
  financials: FinancialStatementRow[];
  quarterlyResults: QuarterlyResultRow[];
  dividends: DividendHistoryRow[];
  priceHistory: Array<{ date: string; open: number; high: number; low: number; close: number; volume: number }>;
  announcements: Array<{ id: string; date: string; title: string; category: string }>;
}

export interface MarketIndexSummary {
  symbol: string;
  name: string;
  region: string;
  value: number;
  change: number;
  changePct: number;
  volumeUsdM: number;
  status: 'OPEN' | 'PRE-MARKET' | 'CLOSED';
  hours: string;
}

export interface ExchangeAnnouncement {
  id: string;
  title: string;
  category:
    | 'Exchange Announcement'
    | 'Company Disclosure'
    | 'Financial Results'
    | 'Dividend'
    | 'Suspension & Resumption'
    | 'Corporate Action'
    | 'IPO Notice'
    | 'Regulatory Notice'
    | 'Market Update';
  ticker?: string;
  issuer?: string;
  date: string;
  material: boolean;
  summary: string;
}

export interface BrokerMember {
  id: string;
  name: string;
  firmCode: string;
  licenseNumber: string;
  jurisdiction: string;
  tier: 'Clearing & Execution Member' | 'Broker-Dealer' | 'Institutional Liquidity Provider';
  status: 'Active' | 'Under Review';
  segments: ListingSegment[];
  monthlyVolumeUsdM: number;
  settlementRatePct: number;
  complianceScore: number;
  activeClients: number;
  contactEmail: string;
}

export interface SurveillanceAlert {
  id: string;
  timestamp: string;
  ticker: string;
  type: 'Unusual Volume Spike' | 'Price Manipulation Pattern' | 'Insider Window Breach' | 'Spoofing Attempt' | 'Late Material Disclosure';
  severity: 'Critical' | 'High' | 'Medium';
  status: 'Open Investigation' | 'Escalated to Regulator' | 'Resolved' | 'Trading Halted';
  details: string;
  assignedOfficer: string;
}

function generateOhlcv(basePrice: number, seed: number) {
  const series: Array<{ date: string; open: number; high: number; low: number; close: number; volume: number }> = [];
  let current = basePrice * 0.88;
  const now = new Date('2026-12-12T00:00:00Z');
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setUTCDate(now.getUTCDate() - i);
    const wave = Math.sin((i + seed) * 0.55) * 0.018 + ((seed % 5) - 1.5) * 0.0025;
    const open = Number(current.toFixed(2));
    const close = Number(Math.max(1, i === 0 ? basePrice : open * (1 + wave)).toFixed(2));
    const spread = Math.abs(close - open) + basePrice * 0.012;
    const high = Number((Math.max(open, close) + spread * 0.65).toFixed(2));
    const low = Number(Math.max(0.5, Math.min(open, close) - spread * 0.55).toFixed(2));
    const volume = Math.round(450_000 + ((i * 7919 + seed * 104729) % 1_200_000));
    series.push({
      date: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }),
      open,
      high,
      low,
      close,
      volume,
    });
    current = close;
  }
  return series;
}

export const MARKET_INDICES: MarketIndexSummary[] = [
  {
    symbol: 'AQX-ALL',
    name: 'AfriQuantX Pan-African All-Share',
    region: 'Pan-African (14 Markets)',
    value: 1485.42,
    change: 26.58,
    changePct: 1.82,
    volumeUsdM: 1840.5,
    status: 'OPEN',
    hours: '08:00 – 17:00 CAT',
  },
  {
    symbol: 'AQX-RWA100',
    name: 'AQX RWA100 Real-World Asset Index',
    region: 'Tokenized & Listed RWAs',
    value: 1624.15,
    change: 19.45,
    changePct: 1.21,
    volumeUsdM: 742.3,
    status: 'OPEN',
    hours: '08:00 – 17:00 CAT',
  },
  {
    symbol: 'JSE-TOP40',
    name: 'JSE FTSE Top 40 Index',
    region: 'Johannesburg, South Africa',
    value: 78420.1,
    change: 612.4,
    changePct: 0.79,
    volumeUsdM: 1210.0,
    status: 'OPEN',
    hours: '09:00 – 17:00 SAST',
  },
  {
    symbol: 'NGX-ASI',
    name: 'Nigerian Exchange All-Share Index',
    region: 'Lagos, Nigeria',
    value: 102488.6,
    change: 1480.2,
    changePct: 1.47,
    volumeUsdM: 495.8,
    status: 'OPEN',
    hours: '10:00 – 14:30 WAT',
  },
  {
    symbol: 'NSE-20',
    name: 'Nairobi Securities Exchange 20',
    region: 'Nairobi, Kenya',
    value: 2146.9,
    change: -11.3,
    changePct: -0.52,
    volumeUsdM: 194.2,
    status: 'OPEN',
    hours: '09:30 – 15:00 EAT',
  },
  {
    symbol: 'AQX-ESG',
    name: 'AQX Pan-African ESG Leaders',
    region: 'Sustainable & Green Assets',
    value: 1198.75,
    change: 18.2,
    changePct: 1.54,
    volumeUsdM: 382.9,
    status: 'OPEN',
    hours: '08:00 – 17:00 CAT',
  },
];

export const EXCHANGE_FX_RATES = [
  { pair: 'USD/ZAR', rate: 18.12, changePct: -0.34, spreadBps: 4, dailyVolM: 412.6 },
  { pair: 'USD/NGN', rate: 1448.5, changePct: -0.82, spreadBps: 12, dailyVolM: 198.4 },
  { pair: 'USD/KES', rate: 128.4, changePct: 0.19, spreadBps: 6, dailyVolM: 86.2 },
  { pair: 'EUR/USD', rate: 1.084, changePct: 0.22, spreadBps: 2, dailyVolM: 530.1 },
  { pair: 'USD/GHS', rate: 13.45, changePct: 0.11, spreadBps: 9, dailyVolM: 44.8 },
  { pair: 'GBP/EGP', rate: 62.15, changePct: -0.27, spreadBps: 11, dailyVolM: 39.5 },
];

export const LISTED_SECURITIES: ListedSecurity[] = [
  {
    id: 'naspers-npn',
    ticker: 'NPN',
    name: 'Naspers Limited',
    exchange: 'JSE',
    country: 'South Africa',
    segment: 'Main Board',
    sector: 'Technology',
    industry: 'Consumer Internet & Venture Holdings',
    currency: 'USD',
    price: 234.8,
    changePct: 3.42,
    bid: 234.65,
    ask: 234.95,
    open: 227.5,
    high: 236.1,
    low: 226.9,
    prevClose: 227.04,
    volume: 1428500,
    volumeUsdM: 335.4,
    marketCapUsdB: 42.6,
    issuedSharesM: 181.4,
    peRatio: 21.4,
    dividendYieldPct: 1.25,
    listingDate: '1994-09-12',
    status: 'Active',
    esgScore: 86,
    esgGrade: 'AA',
    description:
      'Global consumer internet group and one of the largest technology investors operating across Africa, Europe, and emerging markets.',
    shareholding: [
      { holder: 'Institutional Funds & Pension Trusts', pct: 64.2 },
      { holder: 'Sovereign & Sovereign-Linked Capital', pct: 14.8 },
      { holder: 'Public Free Float', pct: 18.5 },
      { holder: 'Executive & Insider Holdings', pct: 2.5 },
    ],
    board: [
      { name: 'Koos Bekker', role: 'Non-Executive Chair', tenure: '11 yrs', independent: false },
      { name: 'Fabricio Bloisi', role: 'Group Chief Executive Officer', tenure: '2 yrs', independent: false },
      { name: 'Basil Sgourdos', role: 'Financial Director', tenure: '12 yrs', independent: false },
      { name: 'Angelien Kemna', role: 'Lead Independent Director', tenure: '6 yrs', independent: true },
    ],
    irContact: {
      officer: 'Eoin Ryan · Head of Investor Relations',
      email: 'ir@naspers-afriquantx.org',
      phone: '+27 21 406 2121',
      office: '40 Heerengracht, Cape Town, South Africa',
    },
    financials: [
      { year: '2026E', revenueUsdM: 7180, ebitdaUsdM: 1520, netIncomeUsdM: 2410, epsUsd: 13.28, debtToEquity: 0.24 },
      { year: '2025', revenueUsdM: 6430, ebitdaUsdM: 1185, netIncomeUsdM: 1990, epsUsd: 10.97, debtToEquity: 0.27 },
      { year: '2024', revenueUsdM: 5470, ebitdaUsdM: 860, netIncomeUsdM: 1540, epsUsd: 8.48, debtToEquity: 0.31 },
    ],
    quarterlyResults: [
      { quarter: 'Q3 2026', revenueUsdM: 1890, netProfitUsdM: 640, epsUsd: 3.53, yoyGrowthPct: 16.4 },
      { quarter: 'Q2 2026', revenueUsdM: 1760, netProfitUsdM: 590, epsUsd: 3.25, yoyGrowthPct: 14.1 },
      { quarter: 'Q1 2026', revenueUsdM: 1710, netProfitUsdM: 550, epsUsd: 3.03, yoyGrowthPct: 11.8 },
    ],
    dividends: [
      { exDate: '2026-10-14', payDate: '2026-11-04', amountUsd: 1.55, yieldPct: 1.25, type: 'Final' },
      { exDate: '2026-04-12', payDate: '2026-05-03', amountUsd: 1.38, yieldPct: 1.18, type: 'Interim' },
    ],
    priceHistory: generateOhlcv(234.8, 1),
    announcements: [
      { id: 'npn-1', date: '2026-12-10', title: 'Q3 Trading Statement & Share Repurchase Program Update', category: 'Financial Results' },
      { id: 'npn-2', date: '2026-11-18', title: 'Notice of Extraordinary General Meeting & Capital Allocation Review', category: 'Corporate Action' },
    ],
  },
  {
    id: 'dangote-dangcem',
    ticker: 'DANGCEM',
    name: 'Dangote Cement Plc',
    exchange: 'NGX',
    country: 'Nigeria',
    segment: 'Main Board',
    sector: 'Industrials',
    industry: 'Building Materials & Infrastructure',
    currency: 'USD',
    price: 48.6,
    changePct: 4.85,
    bid: 48.5,
    ask: 48.72,
    open: 46.4,
    high: 49.1,
    low: 46.2,
    prevClose: 46.35,
    volume: 3250400,
    volumeUsdM: 157.9,
    marketCapUsdB: 18.4,
    issuedSharesM: 378.6,
    peRatio: 14.2,
    dividendYieldPct: 5.4,
    listingDate: '2010-10-26',
    status: 'Active',
    esgScore: 78,
    esgGrade: 'A',
    description:
      'Sub-Saharan Africa’s largest cement producer with integrated clinker and grinding capacity operating across 10 African nations.',
    shareholding: [
      { holder: 'Dangote Industries Ltd', pct: 85.1 },
      { holder: 'Domestic & International Institutions', pct: 9.4 },
      { holder: 'Retail & Free Float', pct: 5.5 },
    ],
    board: [
      { name: 'Aliko Dangote', role: 'Chairman', tenure: '16 yrs', independent: false },
      { name: 'Arvind Pathak', role: 'Group Managing Director & CEO', tenure: '3 yrs', independent: false },
      { name: 'Cherie Blair', role: 'Independent Non-Executive Director', tenure: '7 yrs', independent: true },
    ],
    irContact: {
      officer: 'Temilade Aduroja · Head of Investor Relations',
      email: 'investors@dangcem-aqx.ng',
      phone: '+234 1 448 0815',
      office: 'Union Marble House, Ikoyi, Lagos, Nigeria',
    },
    financials: [
      { year: '2026E', revenueUsdM: 3120, ebitdaUsdM: 1210, netIncomeUsdM: 780, epsUsd: 2.06, debtToEquity: 0.42 },
      { year: '2025', revenueUsdM: 2890, ebitdaUsdM: 1090, netIncomeUsdM: 695, epsUsd: 1.84, debtToEquity: 0.46 },
      { year: '2024', revenueUsdM: 2540, ebitdaUsdM: 940, netIncomeUsdM: 590, epsUsd: 1.56, debtToEquity: 0.51 },
    ],
    quarterlyResults: [
      { quarter: 'Q3 2026', revenueUsdM: 810, netProfitUsdM: 215, epsUsd: 0.57, yoyGrowthPct: 19.2 },
      { quarter: 'Q2 2026', revenueUsdM: 765, netProfitUsdM: 192, epsUsd: 0.51, yoyGrowthPct: 15.0 },
    ],
    dividends: [
      { exDate: '2026-06-15', payDate: '2026-07-02', amountUsd: 2.62, yieldPct: 5.4, type: 'Final' },
    ],
    priceHistory: generateOhlcv(48.6, 2),
    announcements: [
      { id: 'dc-1', date: '2026-12-08', title: 'Commissioning of Ivory Coast 3.0M TPA Grinding Expansion', category: 'Company Disclosure' },
      { id: 'dc-2', date: '2026-11-04', title: '9M Audited Interim Condensed Consolidated Financial Results', category: 'Financial Results' },
    ],
  },
  {
    id: 'safaricom-scom',
    ticker: 'SCOM',
    name: 'Safaricom Plc',
    exchange: 'NSE',
    country: 'Kenya',
    segment: 'Main Board',
    sector: 'Telecom & FinTech',
    industry: 'Mobile Money & Telecommunications',
    currency: 'USD',
    price: 19.45,
    changePct: 2.15,
    bid: 19.42,
    ask: 19.49,
    open: 19.05,
    high: 19.62,
    low: 18.95,
    prevClose: 19.04,
    volume: 5920100,
    volumeUsdM: 115.1,
    marketCapUsdB: 7.79,
    issuedSharesM: 400.6,
    peRatio: 13.8,
    dividendYieldPct: 6.1,
    listingDate: '2008-06-09',
    status: 'Active',
    esgScore: 91,
    esgGrade: 'AAA',
    description:
      'East Africa’s leading mobile telecommunications and digital payments operator powering M-PESA merchant ecosystems across Kenya and Ethiopia.',
    shareholding: [
      { holder: 'Vodacom Group & Vodafone', pct: 39.9 },
      { holder: 'Government of Kenya', pct: 35.0 },
      { holder: 'Institutional & Retail Public Float', pct: 25.1 },
    ],
    board: [
      { name: 'Adil Khawaja', role: 'Board Chairman', tenure: '4 yrs', independent: true },
      { name: 'Peter Ndegwa', role: 'Chief Executive Officer', tenure: '6 yrs', independent: false },
      { name: 'Dilip Pal', role: 'Chief Finance Officer', tenure: '6 yrs', independent: false },
    ],
    irContact: {
      officer: 'Investor Relations · Safaricom House',
      email: 'investorrelations@safaricom-aqx.ke',
      phone: '+254 722 000 000',
      office: 'Waiyaki Way, Westlands, Nairobi, Kenya',
    },
    financials: [
      { year: '2026E', revenueUsdM: 2940, ebitdaUsdM: 1380, netIncomeUsdM: 615, epsUsd: 1.54, debtToEquity: 0.35 },
      { year: '2025', revenueUsdM: 2680, ebitdaUsdM: 1245, netIncomeUsdM: 545, epsUsd: 1.36, debtToEquity: 0.38 },
    ],
    quarterlyResults: [
      { quarter: 'H1 2026', revenueUsdM: 1460, netProfitUsdM: 312, epsUsd: 0.78, yoyGrowthPct: 14.8 },
    ],
    dividends: [
      { exDate: '2026-08-22', payDate: '2026-09-15', amountUsd: 0.74, yieldPct: 3.8, type: 'Final' },
      { exDate: '2026-02-15', payDate: '2026-03-10', amountUsd: 0.45, yieldPct: 2.3, type: 'Interim' },
    ],
    priceHistory: generateOhlcv(19.45, 3),
    announcements: [
      { id: 'sc-1', date: '2026-12-09', title: 'M-PESA Super App Cross-Border Settlement Milestone Report', category: 'Company Disclosure' },
    ],
  },
  {
    id: 'standard-bank-sbk',
    ticker: 'SBK',
    name: 'Standard Bank Group',
    exchange: 'JSE',
    country: 'South Africa',
    segment: 'Main Board',
    sector: 'Financials',
    industry: 'Pan-African Universal Banking',
    currency: 'USD',
    price: 128.9,
    changePct: 1.65,
    bid: 128.75,
    ask: 129.05,
    open: 127.0,
    high: 129.4,
    low: 126.5,
    prevClose: 126.81,
    volume: 2140000,
    volumeUsdM: 275.8,
    marketCapUsdB: 21.5,
    issuedSharesM: 166.8,
    peRatio: 9.4,
    dividendYieldPct: 5.95,
    listingDate: '1970-02-01',
    status: 'Active',
    esgScore: 89,
    esgGrade: 'AA',
    description:
      'Africa’s largest bank by assets, operating corporate, investment banking, and wealth franchises across 20 sub-Saharan African countries.',
    shareholding: [
      { holder: 'ICBC Strategic Stake', pct: 20.1 },
      { holder: 'Public Investment Corporation (PIC)', pct: 14.5 },
      { holder: 'Global Institutional Free Float', pct: 65.4 },
    ],
    board: [
      { name: 'Nolitha Fakude', role: 'Chairman', tenure: '4 yrs', independent: true },
      { name: 'Sim Tshabalala', role: 'Group Chief Executive', tenure: '9 yrs', independent: false },
      { name: 'Arno Daehnke', role: 'Chief Finance & Value Management Officer', tenure: '10 yrs', independent: false },
    ],
    irContact: {
      officer: 'Sarah Rivett-Carnac · Group Investor Relations',
      email: 'investorrelations@standardbank-aqx.za',
      phone: '+27 11 636 9111',
      office: '30 Baker Street, Rosebank, Johannesburg',
    },
    financials: [
      { year: '2026E', revenueUsdM: 10940, ebitdaUsdM: 4210, netIncomeUsdM: 2540, epsUsd: 15.22, debtToEquity: 0.85 },
      { year: '2025', revenueUsdM: 10210, ebitdaUsdM: 3920, netIncomeUsdM: 2360, epsUsd: 14.15, debtToEquity: 0.88 },
    ],
    quarterlyResults: [
      { quarter: 'Q3 2026', revenueUsdM: 2780, netProfitUsdM: 660, epsUsd: 3.96, yoyGrowthPct: 11.2 },
    ],
    dividends: [
      { exDate: '2026-09-18', payDate: '2026-10-05', amountUsd: 3.92, yieldPct: 3.04, type: 'Interim' },
      { exDate: '2026-04-08', payDate: '2026-04-25', amountUsd: 3.75, yieldPct: 2.91, type: 'Final' },
    ],
    priceHistory: generateOhlcv(128.9, 4),
    announcements: [
      { id: 'sbk-1', date: '2026-12-11', title: 'Pillar 3 Capital Adequacy & Basel III Liquidity Coverage Disclosure', category: 'Regulatory Notice' },
    ],
  },
  {
    id: 'mtn-group',
    ticker: 'MTN',
    name: 'MTN Group Limited',
    exchange: 'JSE',
    country: 'South Africa',
    segment: 'Main Board',
    sector: 'Telecom & FinTech',
    industry: 'Telecom Infrastructure & MoMo',
    currency: 'USD',
    price: 74.15,
    changePct: -1.42,
    bid: 74.05,
    ask: 74.28,
    open: 75.1,
    high: 75.5,
    low: 73.6,
    prevClose: 75.22,
    volume: 2890000,
    volumeUsdM: 214.3,
    marketCapUsdB: 13.9,
    issuedSharesM: 187.4,
    peRatio: 16.5,
    dividendYieldPct: 3.2,
    listingDate: '1995-08-14',
    status: 'Active',
    esgScore: 84,
    esgGrade: 'AA',
    description:
      'Pan-African mobile network and MoMo digital fintech operator serving over 290 million subscribers across 17 markets.',
    shareholding: [
      { holder: 'Public Investment Corporation (PIC)', pct: 22.8 },
      { holder: 'International Institutions', pct: 46.1 },
      { holder: 'Public Free Float', pct: 31.1 },
    ],
    board: [
      { name: 'Mcebisi Jonas', role: 'Group Chairman', tenure: '7 yrs', independent: true },
      { name: 'Ralph Mupita', role: 'Group President & CEO', tenure: '6 yrs', independent: false },
    ],
    irContact: {
      officer: 'Thato Motlanthe · Executive Investor Relations',
      email: 'investor.relations@mtn-aqx.za',
      phone: '+27 11 912 3000',
      office: '216 14th Avenue, Fairland, Johannesburg',
    },
    financials: [
      { year: '2026E', revenueUsdM: 11850, ebitdaUsdM: 4320, netIncomeUsdM: 940, epsUsd: 5.01, debtToEquity: 0.72 },
    ],
    quarterlyResults: [
      { quarter: 'Q3 2026', revenueUsdM: 3010, netProfitUsdM: 245, epsUsd: 1.31, yoyGrowthPct: 9.4 },
    ],
    dividends: [
      { exDate: '2026-04-02', payDate: '2026-04-20', amountUsd: 2.37, yieldPct: 3.2, type: 'Final' },
    ],
    priceHistory: generateOhlcv(74.15, 5),
    announcements: [
      { id: 'mtn-1', date: '2026-12-06', title: 'MTN MoMo FinTech Valuation & Minority Partnership Update', category: 'Corporate Action' },
    ],
  },
  {
    id: 'sasol-sol',
    ticker: 'SOL',
    name: 'Sasol Limited',
    exchange: 'JSE',
    country: 'South Africa',
    segment: 'Main Board',
    sector: 'Energy',
    industry: 'Integrated Chemicals & Transition Energy',
    currency: 'USD',
    price: 62.3,
    changePct: -2.18,
    bid: 62.18,
    ask: 62.42,
    open: 63.7,
    high: 64.05,
    low: 61.9,
    prevClose: 63.69,
    volume: 1740000,
    volumeUsdM: 108.4,
    marketCapUsdB: 3.98,
    issuedSharesM: 63.9,
    peRatio: 7.9,
    dividendYieldPct: 4.5,
    listingDate: '1979-10-31',
    status: 'Active',
    esgScore: 71,
    esgGrade: 'BBB',
    description:
      'Global energy and chemicals company transitioning Secunda and Sasolburg industrial complexes toward green hydrogen and sustainable aviation fuels.',
    shareholding: [
      { holder: 'Industrial Development Corp (IDC)', pct: 13.7 },
      { holder: 'PIC', pct: 15.6 },
      { holder: 'Global Free Float', pct: 70.7 },
    ],
    board: [
      { name: 'Stephen Westwell', role: 'Chairman', tenure: '6 yrs', independent: true },
      { name: 'Simon Baloyi', role: 'President & CEO', tenure: '2 yrs', independent: false },
    ],
    irContact: {
      officer: 'Tiffany Sydow · VP Investor Relations',
      email: 'investor.relations@sasol-aqx.za',
      phone: '+27 10 344 9280',
      office: '50 Katherine Street, Sandton, Johannesburg',
    },
    financials: [
      { year: '2026E', revenueUsdM: 14800, ebitdaUsdM: 2810, netIncomeUsdM: 710, epsUsd: 11.11, debtToEquity: 0.68 },
    ],
    quarterlyResults: [
      { quarter: 'Q1 2026', revenueUsdM: 3690, netProfitUsdM: 178, epsUsd: 2.79, yoyGrowthPct: -3.2 },
    ],
    dividends: [
      { exDate: '2026-09-10', payDate: '2026-09-29', amountUsd: 2.8, yieldPct: 4.5, type: 'Final' },
    ],
    priceHistory: generateOhlcv(62.3, 6),
    announcements: [
      { id: 'sol-1', date: '2026-12-03', title: 'Production & Sales Metrics for Q1 FY27', category: 'Company Disclosure' },
    ],
  },
  {
    id: 'kalahari-aim',
    ticker: 'KLHR',
    name: 'Kalahari Solar & Storage Ltd',
    exchange: 'AQX',
    country: 'Namibia / South Africa',
    segment: 'Alternative Investment Market',
    sector: 'Clean Energy',
    industry: 'Utility-Scale Solar & Grid Battery RWA',
    currency: 'USD',
    price: 14.85,
    changePct: 6.14,
    bid: 14.8,
    ask: 14.92,
    open: 13.98,
    high: 15.05,
    low: 13.9,
    prevClose: 13.99,
    volume: 890400,
    volumeUsdM: 13.2,
    marketCapUsdB: 0.62,
    issuedSharesM: 41.7,
    peRatio: 18.2,
    dividendYieldPct: 4.9,
    listingDate: '2025-05-19',
    status: 'Active',
    esgScore: 95,
    esgGrade: 'AAA',
    description:
      'High-growth clean power IPP listed on the Alternative Investment Market segment powering mining microgrids in Namibia and Northern Cape.',
    shareholding: [
      { holder: 'Founding CleanTech Sponsors', pct: 41.0 },
      { holder: 'African Green Infrastructure Fund', pct: 34.0 },
      { holder: 'Qualified AIM Investors', pct: 25.0 },
    ],
    board: [
      { name: 'Ndapewa Shikongo', role: 'Chair', tenure: '3 yrs', independent: true },
      { name: 'Willem Coetzee', role: 'Chief Executive Officer', tenure: '5 yrs', independent: false },
    ],
    irContact: {
      officer: 'Selma Haufiku · Investor Relations',
      email: 'ir@kalaharisolar-aqx.na',
      phone: '+264 61 400 882',
      office: '72 Independence Ave, Windhoek',
    },
    financials: [
      { year: '2026E', revenueUsdM: 142, ebitdaUsdM: 74, netIncomeUsdM: 34, epsUsd: 0.82, debtToEquity: 0.45 },
    ],
    quarterlyResults: [
      { quarter: 'Q3 2026', revenueUsdM: 38.4, netProfitUsdM: 9.6, epsUsd: 0.23, yoyGrowthPct: 34.2 },
    ],
    dividends: [
      { exDate: '2026-10-01', payDate: '2026-10-20', amountUsd: 0.72, yieldPct: 4.9, type: 'Distribution' },
    ],
    priceHistory: generateOhlcv(14.85, 7),
    announcements: [
      { id: 'klhr-1', date: '2026-12-11', title: '220MWh BESS Grid Agreement Signed with NamPower', category: 'Exchange Announcement' },
    ],
  },
  {
    id: 'monie-sme',
    ticker: 'MNPAY',
    name: 'PayGrid SME Clearing Ltd',
    exchange: 'AQX',
    country: 'Nigeria / Ghana',
    segment: 'SME Growth Market',
    sector: 'FinTech',
    industry: 'SME Merchant POS & Working Capital',
    currency: 'USD',
    price: 8.42,
    changePct: 5.38,
    bid: 8.39,
    ask: 8.45,
    open: 8.0,
    high: 8.55,
    low: 7.95,
    prevClose: 7.99,
    volume: 1480000,
    volumeUsdM: 12.5,
    marketCapUsdB: 0.38,
    issuedSharesM: 45.1,
    peRatio: 26.8,
    dividendYieldPct: 0.0,
    listingDate: '2026-02-10',
    status: 'Active',
    esgScore: 88,
    esgGrade: 'AA',
    description:
      'Admitted under the AfriQuantX SME Growth Market incubator track, serving 480,000 West African merchants with instant T+0 settlement.',
    shareholding: [
      { holder: 'Founders & Employee Trust', pct: 38.0 },
      { holder: 'Venture Syndicates', pct: 44.0 },
      { holder: 'SME Market Free Float', pct: 18.0 },
    ],
    board: [
      { name: 'Chidi Okonkwo', role: 'Founder & CEO', tenure: '4 yrs', independent: false },
      { name: 'Efua Mensah', role: 'Lead Independent Director', tenure: '2 yrs', independent: true },
    ],
    irContact: {
      officer: 'Adaeze Nwosu · IR Desk',
      email: 'ir@paygrid-sme.ng',
      phone: '+234 1 700 4120',
      office: 'Plot 14 Admiralty Way, Lekki, Lagos',
    },
    financials: [
      { year: '2026E', revenueUsdM: 94, ebitdaUsdM: 22, netIncomeUsdM: 14.2, epsUsd: 0.31, debtToEquity: 0.18 },
    ],
    quarterlyResults: [
      { quarter: 'Q3 2026', revenueUsdM: 26.5, netProfitUsdM: 4.1, epsUsd: 0.09, yoyGrowthPct: 62.0 },
    ],
    dividends: [],
    priceHistory: generateOhlcv(8.42, 8),
    announcements: [
      { id: 'mn-1', date: '2026-12-09', title: 'SME Growth Track Compliance Review & Q3 Volume Surge', category: 'Company Disclosure' },
    ],
  },
  {
    id: 'ocp-green-bond',
    ticker: 'OCPB30',
    name: 'OCP Sustainable Phosphate Green Bond 2030',
    exchange: 'AQX',
    country: 'Morocco',
    segment: 'Corporate Bonds',
    sector: 'Sustainable Agriculture',
    industry: 'Corporate Green Debt · 7.25% Fixed',
    currency: 'USD',
    price: 102.45,
    changePct: 0.48,
    bid: 102.35,
    ask: 102.55,
    open: 102.0,
    high: 102.6,
    low: 101.95,
    prevClose: 101.96,
    volume: 620000,
    volumeUsdM: 63.5,
    marketCapUsdB: 1.25,
    issuedSharesM: 12.2,
    peRatio: 0,
    dividendYieldPct: 7.25,
    listingDate: '2025-07-01',
    status: 'Active',
    esgScore: 94,
    esgGrade: 'AAA',
    description:
      'ICMA-aligned Senior Unsecured Corporate Green Bond financing 100% solar desalination and green ammonia fertilizer capacity in Morocco.',
    shareholding: [
      { holder: 'African Pension & Insurance Funds', pct: 52.0 },
      { holder: 'European ESG Bond Funds', pct: 33.0 },
      { holder: 'Qualified Private Banks', pct: 15.0 },
    ],
    board: [
      { name: 'Mostafa Terrab', role: 'Chairman & CEO', tenure: '18 yrs', independent: false },
      { name: 'Karim Lotfi', role: 'Chief Sustainability Officer', tenure: '5 yrs', independent: false },
    ],
    irContact: {
      officer: 'Debt Capital Markets Desk',
      email: 'dcm@ocp-aqx.ma',
      phone: '+212 522 23 00 25',
      office: '2-4 Rue Al Abtal, Hay Erraha, Casablanca',
    },
    financials: [
      { year: '2026E', revenueUsdM: 9400, ebitdaUsdM: 3250, netIncomeUsdM: 1840, epsUsd: 0, debtToEquity: 0.58 },
    ],
    quarterlyResults: [
      { quarter: 'Q3 2026', revenueUsdM: 2410, netProfitUsdM: 485, epsUsd: 0, yoyGrowthPct: 11.4 },
    ],
    dividends: [
      { exDate: '2026-12-20', payDate: '2027-01-05', amountUsd: 3.63, yieldPct: 7.25, type: 'Coupon' },
    ],
    priceHistory: generateOhlcv(102.45, 9),
    announcements: [
      { id: 'ocp-1', date: '2026-12-07', title: 'Semi-Annual Green Bond Impact Allocation & Water Savings Audit', category: 'Regulatory Notice' },
    ],
  },
  {
    id: 'ngn-treasury-2034',
    ticker: 'FGN34',
    name: 'Nigeria Sovereign Infrastructure Treasury Note 2034',
    exchange: 'NGX',
    country: 'Nigeria',
    segment: 'Government Securities',
    sector: 'Sovereign Debt',
    industry: 'Sovereign Fixed Income · 8.65% Yield',
    currency: 'USD',
    price: 98.7,
    changePct: 0.32,
    bid: 98.6,
    ask: 98.8,
    open: 98.4,
    high: 98.95,
    low: 98.35,
    prevClose: 98.39,
    volume: 1120000,
    volumeUsdM: 110.5,
    marketCapUsdB: 3.5,
    issuedSharesM: 35.4,
    peRatio: 0,
    dividendYieldPct: 8.65,
    listingDate: '2024-11-15',
    status: 'Active',
    esgScore: 80,
    esgGrade: 'A',
    description:
      'Sovereign USD-denominated treasury instrument admitted on the Government Securities Market with bi-annual coupon settlement.',
    shareholding: [
      { holder: 'Primary Dealer Commercial Banks', pct: 48.0 },
      { holder: 'Foreign Institutional Sovereign Funds', pct: 37.0 },
      { holder: 'Direct Treasury Investors', pct: 15.0 },
    ],
    board: [
      { name: 'Debt Management Office', role: 'Sovereign Issuer Authority', tenure: 'Statutory', independent: true },
    ],
    irContact: {
      officer: 'Sovereign Market Desk · DMO',
      email: 'sovereign@dmo-aqx.ng',
      phone: '+234 9 461 5200',
      office: 'NDIC Building, Central Business District, Abuja',
    },
    financials: [
      { year: '2026E', revenueUsdM: 0, ebitdaUsdM: 0, netIncomeUsdM: 0, epsUsd: 0, debtToEquity: 0 },
    ],
    quarterlyResults: [],
    dividends: [
      { exDate: '2026-11-10', payDate: '2026-11-15', amountUsd: 4.33, yieldPct: 8.65, type: 'Coupon' },
    ],
    priceHistory: generateOhlcv(98.7, 10),
    announcements: [
      { id: 'fgn-1', date: '2026-12-01', title: 'Primary Dealer Auction Calendar & Q1 2027 Sovereign Issuance Notice', category: 'Exchange Announcement' },
    ],
  },
  {
    id: 'aqx-top30-etf',
    ticker: 'AQX30',
    name: 'AfriQuantX Pan-African Blue Chip ETF',
    exchange: 'AQX',
    country: 'Pan-African',
    segment: 'ETFs',
    sector: 'Index ETF',
    industry: 'Physical-Backed Equity ETF (0.28% TER)',
    currency: 'USD',
    price: 54.2,
    changePct: 1.94,
    bid: 54.15,
    ask: 54.25,
    open: 53.2,
    high: 54.4,
    low: 53.1,
    prevClose: 53.17,
    volume: 1940000,
    volumeUsdM: 105.1,
    marketCapUsdB: 2.15,
    issuedSharesM: 39.6,
    peRatio: 12.6,
    dividendYieldPct: 4.1,
    listingDate: '2025-03-03',
    status: 'Active',
    esgScore: 87,
    esgGrade: 'AA',
    description:
      'Exchange-Traded Fund tracking the 30 highest-liquidity African blue chips across JSE, NGX, NSE Kenya, and BRVM with T+0 arbitrage.',
    shareholding: [
      { holder: 'Authorised ETF Market Makers', pct: 32.0 },
      { holder: 'Wealth & Pension Allocators', pct: 48.0 },
      { holder: 'Retail ETF Holders', pct: 20.0 },
    ],
    board: [
      { name: 'AQX Asset Management IC', role: 'Index Oversight Committee', tenure: '2 yrs', independent: true },
    ],
    irContact: {
      officer: 'ETF Creations & Redemptions Desk',
      email: 'etf@afriquantx.com',
      phone: '+44 20 300 8420',
      office: 'Sandton & Canary Wharf ETF Desk',
    },
    financials: [
      { year: '2026E', revenueUsdM: 0, ebitdaUsdM: 0, netIncomeUsdM: 0, epsUsd: 0, debtToEquity: 0 },
    ],
    quarterlyResults: [],
    dividends: [
      { exDate: '2026-09-25', payDate: '2026-10-10', amountUsd: 1.12, yieldPct: 4.1, type: 'Distribution' },
    ],
    priceHistory: generateOhlcv(54.2, 11),
    announcements: [
      { id: 'etf-1', date: '2026-12-10', title: 'Quarterly Index Rebalance Summary & Constituent Weights', category: 'Market Update' },
    ],
  },
];

export const CORPORATE_ACTIONS_CALENDAR: CorporateActionItem[] = [
  {
    id: 'ca-1',
    ticker: 'OCPB30',
    companyName: 'OCP Sustainable Phosphate Green Bond 2030',
    actionType: 'Coupon Payment',
    date: '2026-12-20',
    details: 'Ex-coupon date for semi-annual 7.25% annualized USD green coupon.',
  },
  {
    id: 'ca-2',
    ticker: 'NPN',
    companyName: 'Naspers Limited',
    actionType: 'AGM',
    date: '2026-12-28',
    details: 'Special shareholder vote on Pan-African share buyback authorization.',
  },
  {
    id: 'ca-3',
    ticker: 'DANGCEM',
    companyName: 'Dangote Cement Plc',
    actionType: 'Earnings Release',
    date: '2027-01-18',
    details: 'Full-year audited FY26 financial results & dividend recommendation.',
  },
  {
    id: 'ca-4',
    ticker: 'AFQM',
    companyName: 'AfriQuantX Liquidity Mesh Ltd',
    actionType: 'Listing',
    date: '2027-01-24',
    details: 'Dual-board Main Board commencement (JSE / LSE / AQX).',
  },
  {
    id: 'ca-5',
    ticker: 'SBK',
    companyName: 'Standard Bank Group',
    actionType: 'Dividend',
    date: '2027-02-04',
    details: 'Board declaration window for final FY26 cash dividend.',
  },
];

export const OFFICIAL_EXCHANGE_ANNOUNCEMENTS: ExchangeAnnouncement[] = [
  {
    id: 'ann-1',
    title: 'AfriQuantX Announces Launch of Unified Multi-Market T+0 RWA Settlement Corridor',
    category: 'Exchange Announcement',
    date: '2026-12-12 · 09:15 CAT',
    material: true,
    summary:
      'Effective today, authorised clearing members can settle cross-listed Main Board and ETF trades across JSE, NGX, and NSE rails within the T+0 intraday cycle.',
  },
  {
    id: 'ann-2',
    title: 'Kalahari Solar (KLHR) Executes 220MWh Grid Battery Power Purchase Agreement',
    category: 'Company Disclosure',
    ticker: 'KLHR',
    issuer: 'Kalahari Solar & Storage Ltd',
    date: '2026-12-11 · 16:40 CAT',
    material: true,
    summary:
      'Material contract disclosure under AIM Rule 11: 15-year contracted tariff adding estimated $28M annual recurring EBITDA starting Q2 2027.',
  },
  {
    id: 'ann-3',
    title: 'Naspers Q3 Trading Statement: Core E-Commerce Profitability Ahead of Guidance',
    category: 'Financial Results',
    ticker: 'NPN',
    issuer: 'Naspers Limited',
    date: '2026-12-10 · 08:00 CAT',
    material: true,
    summary:
      'Consolidated revenue grew 16.4% YoY to $1.89B while share repurchases reduced diluted share count by 3.1% over the quarter.',
  },
  {
    id: 'ann-4',
    title: 'OCP Green Bond (OCPB30) Ex-Coupon & Semi-Annual Distribution Notice',
    category: 'Dividend',
    ticker: 'OCPB30',
    issuer: 'OCP Group',
    date: '2026-12-09 · 11:20 CAT',
    material: false,
    summary:
      'Holders of record on December 20, 2026 will receive $3.625 per $100 nominal note settled directly into USD multi-currency accounts.',
  },
  {
    id: 'ann-5',
    title: 'Precautionary Volatility Auction & Resumption Notice — PanAfrican Mining Corp',
    category: 'Suspension & Resumption',
    ticker: 'PAMC',
    issuer: 'PanAfrican Mining Corp',
    date: '2026-12-08 · 14:05 CAT',
    material: true,
    summary:
      'Trading resumed cleanly after a 20-minute volatility circuit breaker pending clarification of third-party logistics disruptions.',
  },
  {
    id: 'ann-6',
    title: 'AfriQuantX Liquidity Mesh (AFQM) Institutional Bookbuild 4.5x Oversubscribed',
    category: 'IPO Notice',
    ticker: 'AFQM',
    issuer: 'AfriQuantX Liquidity Mesh Ltd',
    date: '2026-12-07 · 10:00 CAT',
    material: true,
    summary:
      'Joint Bookrunners report institutional demand exceeding ZAR 4.27B ahead of closing on the Dual JSE/LSE Main Board listing track.',
  },
  {
    id: 'ann-7',
    title: 'Capital Markets Rulebook Amendment: Enhanced Algorithmic Spoofing & Wash-Trade Controls',
    category: 'Regulatory Notice',
    date: '2026-12-05 · 17:00 CAT',
    material: true,
    summary:
      'All trading members must maintain sub-millisecond order-to-trade ratio telemetry under Surveillance Directive 2026-09.',
  },
];

export const INITIAL_BROKERS: BrokerMember[] = [
  {
    id: 'brk-1',
    name: 'Standard Bank Securities & CIB',
    firmCode: 'SBK-MEM-001',
    licenseNumber: 'FSCA-FSP-11287 / NGX-TM-014',
    jurisdiction: 'South Africa · Nigeria · Kenya',
    tier: 'Clearing & Execution Member',
    status: 'Active',
    segments: ['Main Board', 'Corporate Bonds', 'Government Securities', 'ETFs'],
    monthlyVolumeUsdM: 1420.5,
    settlementRatePct: 99.98,
    complianceScore: 99,
    activeClients: 4210,
    contactEmail: 'execution@standardbank-sec.za',
  },
  {
    id: 'brk-2',
    name: 'Chapel Hill Denham Securities',
    firmCode: 'CHD-MEM-019',
    licenseNumber: 'SEC-NG-BD-0492',
    jurisdiction: 'Nigeria · Ghana',
    tier: 'Broker-Dealer',
    status: 'Active',
    segments: ['Main Board', 'SME Growth Market', 'Government Securities'],
    monthlyVolumeUsdM: 685.2,
    settlementRatePct: 99.91,
    complianceScore: 97,
    activeClients: 2890,
    contactEmail: 'institutional@chapelhill-aqx.ng',
  },
  {
    id: 'brk-3',
    name: 'Dyer & Blair Investment Bank',
    firmCode: 'DBIB-MEM-032',
    licenseNumber: 'CMA-KE-0084',
    jurisdiction: 'Kenya · Uganda · Tanzania',
    tier: 'Clearing & Execution Member',
    status: 'Active',
    segments: ['Main Board', 'Alternative Investment Market', 'Corporate Bonds'],
    monthlyVolumeUsdM: 412.8,
    settlementRatePct: 99.87,
    complianceScore: 96,
    activeClients: 1940,
    contactEmail: 'trading@dyerblair-aqx.ke',
  },
  {
    id: 'brk-4',
    name: 'AfriQuantX Prime Liquidity Desk',
    firmCode: 'AQX-PRIME-007',
    licenseNumber: 'AQX-MP-2026-01',
    jurisdiction: 'Pan-African · UK · UAE',
    tier: 'Institutional Liquidity Provider',
    status: 'Active',
    segments: ['Main Board', 'Alternative Investment Market', 'SME Growth Market', 'ETFs'],
    monthlyVolumeUsdM: 1980.4,
    settlementRatePct: 99.99,
    complianceScore: 100,
    activeClients: 6120,
    contactEmail: 'prime@afriquantx.com',
  },
];

export const INITIAL_SURVEILLANCE_ALERTS: SurveillanceAlert[] = [
  {
    id: 'SURV-8841',
    timestamp: '2026-12-12 13:12:04 UTC',
    ticker: 'KLHR',
    type: 'Unusual Volume Spike',
    severity: 'High',
    status: 'Open Investigation',
    details: 'Intraday turnover reached 4.2x 30-day ADV 18 minutes prior to NamPower PPA disclosure.',
    assignedOfficer: 'Amina Bello (Chief Surveillance Officer)',
  },
  {
    id: 'SURV-8839',
    timestamp: '2026-12-12 11:45:19 UTC',
    ticker: 'MNPAY',
    type: 'Spoofing Attempt',
    severity: 'Critical',
    status: 'Escalated to Regulator',
    details: 'Rapid layering of 120,000-share bid blocks cancelled within 140ms on SME order book.',
    assignedOfficer: 'Dele Falola (Market Integrity)',
  },
  {
    id: 'SURV-8834',
    timestamp: '2026-12-11 16:02:51 UTC',
    ticker: 'SOL',
    type: 'Insider Window Breach',
    severity: 'Medium',
    status: 'Resolved',
    details: 'Automated pre-trade compliance block prevented restricted executive account order during blackout window.',
    assignedOfficer: 'Compliance Engine Rule #14',
  },
];

export const MARKET_GLOSSARY = [
  { term: 'Market Order', def: 'An instruction to buy or sell immediately at the best available current bid or ask price on the order book.' },
  { term: 'Limit Order', def: 'An order specifying the maximum purchase price or minimum sale price you are willing to accept.' },
  { term: 'Stop Order', def: 'A conditional order that converts into an execution once a security trades through your trigger price.' },
  { term: 'Bid-Ask Spread', def: 'The difference between the highest buyer bid and lowest seller ask; tighter spreads reflect deeper market liquidity.' },
  { term: 'Price-to-Earnings (P/E)', def: 'Share price divided by earnings per share, used to benchmark company valuation relative to earnings.' },
  { term: 'Dividend Yield', def: 'Annualized cash dividends or bond coupons paid per share expressed as a percentage of current market price.' },
  { term: 'Bookbuilding (IPO)', def: 'The process where underwriters collect institutional price and quantity bids prior to finalizing an IPO offer price.' },
  { term: 'SPV Tokenisation (ERC-3643)', def: 'Wrapping legally ring-fenced Special Purpose Vehicle shares into permissioned on-chain tokens gated by KYC/KYB.' },
  { term: 'T+0 / T+2 Settlement', def: 'The timeframe between trade execution and final cash-for-securities exchange of ownership.' },
  { term: 'Circuit Breaker / Halt', def: 'An automated temporary suspension of trading triggered by abnormal volatility or pending material disclosures.' },
];

export const INTERNATIONAL_BENCHMARKS = [
  { code: 'NASDAQ', name: 'Nasdaq', strength: 'Real-time market intelligence, high-growth listings, and cloud APIs' },
  { code: 'LSE', name: 'London Stock Exchange', strength: 'Dual cross-listings, issuer services, and global sovereign capital' },
  { code: 'JSE', name: 'Johannesburg Stock Exchange', strength: 'African institutional depth, governance standards, and clearing' },
  { code: 'SGX', name: 'Singapore Exchange', strength: 'Multi-asset derivatives, FX corridors, and institutional data' },
  { code: 'NGX', name: 'Nigerian Exchange Group', strength: 'West African capital formation, retail participation, and listings' },
];
