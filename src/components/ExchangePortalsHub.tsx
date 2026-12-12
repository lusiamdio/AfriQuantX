import React, { useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bell,
  Building2,
  CheckCircle2,
  Code2,
  Globe,
  KeyRound,
  Leaf,
  Lock,
  Mail,
  MapPin,
  Phone,
  PieChart as PieIcon,
  Play,
  ShieldCheck,
  Star,
  TrendingUp,
} from 'lucide-react';
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { LISTED_SECURITIES, MARKET_INDICES } from '../lib/exchangeData';

interface ExchangePortalsHubProps {
  view: 'investors' | 'esg' | 'developers' | 'contact';
  setActiveTab: (tab: string, opts?: { companyId?: string | null }) => void;
  onSelectCompany?: (tickerOrId: string) => void;
  isAuthenticated?: boolean;
}

const DIVIDEND_PROJECTION = [
  { month: 'Jan', usd: 420 },
  { month: 'Feb', usd: 185 },
  { month: 'Mar', usd: 690 },
  { month: 'Apr', usd: 840 },
  { month: 'May', usd: 310 },
  { month: 'Jun', usd: 920 },
];

const API_ENDPOINTS = [
  { method: 'GET', path: '/api/health', desc: 'Exchange infrastructure, Redis cache, and settlement rail readiness' },
  { method: 'GET', path: '/api/v1/rwa100', desc: 'Live AQX-RWA100 composite benchmark constituent weights & index value' },
  { method: 'GET', path: '/api/v1/assets', desc: 'Listed real-world asset and multi-market equity directory metadata' },
];

export const ExchangePortalsHub: React.FC<ExchangePortalsHubProps> = ({
  view,
  setActiveTab,
  onSelectCompany,
  isAuthenticated,
}) => {
  // Investors watchlist + alerts state
  const [watchlist, setWatchlist] = useState<string[]>(['NPN', 'SCOM', 'SBK', 'KLHR']);
  const [alertRules, setAlertRules] = useState([
    { id: 'al-1', ticker: 'NPN', condition: 'Price above $240.00', active: true },
    { id: 'al-2', ticker: 'DANGCEM', condition: 'Yield above 5.5%', active: true },
  ]);
  const [newAlertTicker, setNewAlertTicker] = useState('SCOM');
  const [newAlertCond, setNewAlertCond] = useState('Price above $20.00');

  // Developers API tester state
  const [selectedEndpoint, setSelectedEndpoint] = useState('/api/health');
  const [apiResponse, setApiResponse] = useState<string | null>(null);
  const [apiLoading, setApiLoading] = useState(false);

  // Contact form state
  const [contactSent, setContactSent] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', desk: 'Listings & IPOs', message: '' });

  const handleToggleWatch = (ticker: string) => {
    setWatchlist((prev) =>
      prev.includes(ticker) ? prev.filter((t) => t !== ticker) : [...prev, ticker]
    );
  };

  const handleAddAlertRule = (e: React.FormEvent) => {
    e.preventDefault();
    setAlertRules((prev) => [
      { id: `al-${Date.now()}`, ticker: newAlertTicker, condition: newAlertCond, active: true },
      ...prev,
    ]);
  };

  const handleTestEndpoint = async () => {
    setApiLoading(true);
    setApiResponse(null);
    try {
      const res = await fetch(selectedEndpoint);
      const text = await res.text();
      setApiResponse(text.slice(0, 1200));
    } catch (err) {
      setApiResponse(String(err));
    } finally {
      setApiLoading(false);
    }
  };

  if (view === 'investors') {
    const watchedSecurities = LISTED_SECURITIES.filter((s) => watchlist.includes(s.ticker));
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
        <header className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-amber-600">
                Investor Portal & Wealth Infrastructure
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Personal Portfolio Tracking, Watchlists, Dividend Projections & Tax Reporting
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-slate-600">
                Consolidate listed Pan-African equity holdings, broker account links, price alerts, dividend income schedules, and downloadable tax/investment statements in one investor portal.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveTab(isAuthenticated ? 'portfolio' : 'auth')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                {isAuthenticated ? 'Open Live Portfolio' : 'Open Investor Account'} <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveTab(isAuthenticated ? 'tax-compliance' : 'brokers')}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                {isAuthenticated ? 'Tax & Statements' : 'Link a Licensed Broker'}
              </button>
            </div>
          </div>
        </header>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
                <Star className="h-4 w-4 text-amber-500" /> Personalized Securities Watchlist
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('companies')}
                className="text-xs font-semibold text-amber-700 hover:underline"
              >
                Browse All Listed Issuers
              </button>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Ticker</th>
                    <th className="py-2 px-3 font-semibold">Segment</th>
                    <th className="py-2 px-3 text-right font-semibold">Price</th>
                    <th className="py-2 px-3 text-right font-semibold">24h</th>
                    <th className="py-2 px-3 text-right font-semibold">Div Yield</th>
                    <th className="py-2 pl-3 text-right font-semibold">Watch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {watchedSecurities.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-3">
                        <button
                          type="button"
                          onClick={() =>
                            onSelectCompany
                              ? onSelectCompany(s.id)
                              : setActiveTab('company-profile', { companyId: s.id })
                          }
                          className="font-mono font-bold text-slate-950 hover:text-amber-700"
                        >
                          {s.ticker}
                        </button>
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{s.segment}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">${s.price.toFixed(2)}</td>
                      <td
                        className={`py-2.5 px-3 text-right font-mono font-semibold tabular-nums ${
                          s.changePct >= 0 ? 'text-emerald-700' : 'text-rose-700'
                        }`}
                      >
                        {s.changePct >= 0 ? '+' : ''}
                        {s.changePct.toFixed(2)}%
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums">{s.dividendYieldPct.toFixed(2)}%</td>
                      <td className="py-2.5 pl-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleToggleWatch(s.ticker)}
                          className="text-xs font-semibold text-rose-600 hover:underline"
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3">
              <span className="text-xs font-medium text-slate-500">Quick-Add:</span>
              {LISTED_SECURITIES.filter((s) => !watchlist.includes(s.ticker))
                .slice(0, 5)
                .map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleToggleWatch(s.ticker)}
                    className="rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    + {s.ticker}
                  </button>
                ))}
            </div>
          </section>

          <section className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
                <TrendingUp className="h-4 w-4 text-emerald-600" /> Projected H1 2027 Dividend Income
              </h2>
              <div className="mt-3 h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={DIVIDEND_PROJECTION}>
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} width={35} />
                    <Tooltip formatter={(val: number) => [`$${val}`, 'Est. Dividend']} />
                    <Bar dataKey="usd" fill="#0f172a" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
                <Bell className="h-4 w-4 text-amber-600" /> Stock Price Alerts
              </h2>
              <form onSubmit={handleAddAlertRule} className="mt-3 flex gap-2">
                <select
                  value={newAlertTicker}
                  onChange={(e) => setNewAlertTicker(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs font-bold"
                >
                  {LISTED_SECURITIES.map((s) => (
                    <option key={s.id} value={s.ticker}>
                      {s.ticker}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={newAlertCond}
                  onChange={(e) => setNewAlertCond(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                />
                <button type="submit" className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white">
                  Add
                </button>
              </form>
              <div className="mt-3 space-y-1.5 text-xs">
                {alertRules.map((r) => (
                  <div key={r.id} className="flex items-center justify-between rounded bg-slate-50 px-3 py-2">
                    <span>
                      <strong className="font-mono">{r.ticker}</strong> · {r.condition}
                    </span>
                    <span className="font-semibold text-emerald-700">Armed</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: 'KYC Identity Verification', desc: 'Verified tier grants direct Primary IPO & Secondary access', action: isAuthenticated ? 'kyc-kyb' : 'auth' },
            { title: 'Portfolio Diversification & Risk', desc: 'Sector, currency & sovereign risk analytics', action: isAuthenticated ? 'performance' : 'auth' },
            { title: 'Multi-Currency Cash & Cards', desc: 'USD, ZAR, NGN, KES & Visa Direct payouts', action: isAuthenticated ? 'wallet' : 'auth' },
            { title: 'Tax & Investment Statements', desc: 'Withholding schedules & downloadable annual reports', action: isAuthenticated ? 'reports' : 'auth' },
          ].map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => setActiveTab(card.action)}
              className="rounded-xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:border-slate-300"
            >
              <div className="flex items-center justify-between text-sm font-bold text-slate-950">
                <span>{card.title}</span>
                <PieIcon className="h-4 w-4 text-amber-600" />
              </div>
              <p className="mt-1.5 text-xs text-slate-600">{card.desc}</p>
            </button>
          ))}
        </section>
      </div>
    );
  }

  if (view === 'esg') {
    const esgIndex = MARKET_INDICES.find((i) => i.symbol === 'AQX-ESG') || MARKET_INDICES[0];
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
        <header className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700">
                ESG & Sustainable Capital Markets Centre
              </div>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                Green Bonds, Sustainability Indexes & Issuer ESG Ratings
              </h1>
              <p className="mt-2 max-w-3xl text-sm text-slate-600">
                Dedicated sustainable finance segment supporting ICMA Green Bonds, Clean Energy AIM listings, and transparent IFRS S1/S2 climate disclosures across Africa.
              </p>
            </div>
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-right">
              <div className="text-xs font-semibold text-emerald-800">{esgIndex.name}</div>
              <div className="font-mono text-xl font-bold tabular-nums text-emerald-950">
                {esgIndex.value.toFixed(2)} <span className="text-sm text-emerald-700">+{esgIndex.changePct}%</span>
              </div>
            </div>
          </div>
        </header>

        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-slate-950">
            <Leaf className="h-4 w-4 text-emerald-600" /> Listed Issuer Sustainability Scorecard
          </h2>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 text-slate-500">
              <tr>
                <th className="py-2 pr-3 font-semibold">Issuer</th>
                <th className="py-2 px-3 font-semibold">Segment</th>
                <th className="py-2 px-3 text-right font-semibold">ESG Score</th>
                <th className="py-2 px-3 text-right font-semibold">Rating</th>
                <th className="py-2 pl-3 text-right font-semibold">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {LISTED_SECURITIES.map((sec) => (
                <tr key={sec.id}>
                  <td className="py-2.5 pr-3 font-semibold text-slate-950">
                    <span className="font-mono font-bold text-emerald-700">{sec.ticker}</span> · {sec.name}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{sec.segment}</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold tabular-nums">{sec.esgScore}/100</td>
                  <td className="py-2.5 px-3 text-right font-mono font-bold text-emerald-700">{sec.esgGrade}</td>
                  <td className="py-2.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        onSelectCompany
                          ? onSelectCompany(sec.id)
                          : setActiveTab('company-profile', { companyId: sec.id })
                      }
                      className="font-semibold text-slate-900 hover:underline"
                    >
                      Inspect Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  if (view === 'developers') {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
        <header className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-600">
            Open Market Data API & Security Architecture
          </div>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
            Exchange Market Data APIs, Brokerage Feeds & Enterprise Security Controls
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-slate-600">
            Programmatic JSON & WebSocket access to AfriQuantX prices, indices, corporate filings, and Visa/VALR settlement infrastructure backed by defense-in-depth controls.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-12">
          <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
              <Code2 className="h-4 w-4 text-amber-600" /> Live Market Data API Explorer
            </h2>
            <div className="mt-3 space-y-2.5">
              {API_ENDPOINTS.map((ep) => (
                <button
                  key={ep.path}
                  type="button"
                  onClick={() => setSelectedEndpoint(ep.path)}
                  className={`flex w-full items-start justify-between rounded-lg border p-3 text-left text-xs transition ${
                    selectedEndpoint === ep.path
                      ? 'border-slate-900 bg-slate-950 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <div>
                    <div className="font-mono font-bold">
                      <span className="text-emerald-400">{ep.method}</span> {ep.path}
                    </div>
                    <div className={`mt-1 ${selectedEndpoint === ep.path ? 'text-slate-300' : 'text-slate-600'}`}>
                      {ep.desc}
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center gap-3">
              <button
                type="button"
                onClick={handleTestEndpoint}
                disabled={apiLoading}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                <Play className="h-3.5 w-3.5" /> {apiLoading ? 'Executing...' : 'Send Live GET Request'}
              </button>
              <span className="font-mono text-xs text-slate-500">Target: {selectedEndpoint}</span>
            </div>
            {apiResponse && (
              <pre className="mt-3 max-h-64 overflow-auto rounded-lg bg-slate-950 p-4 font-mono text-[11px] text-emerald-300">
                {apiResponse}
              </pre>
            )}
          </section>

          <aside className="space-y-4 lg:col-span-5">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
                <ShieldCheck className="h-4 w-4 text-emerald-600" /> Security, Resilience & Trust Stack
              </h2>
              <div className="mt-3 space-y-3 text-xs">
                {[
                  { icon: Lock, title: 'AES-256 & TLS 1.3 mTLS', desc: 'Mutual TLS authentication for Visa Direct & institutional broker gateways.' },
                  { icon: KeyRound, title: 'RBAC & Multi-Factor Auth', desc: 'Strict separation across Investors, Licensed Issuers, Brokers, and Exchange Supervisors.' },
                  { icon: Activity, title: 'DDoS & High-Availability Failover', desc: 'Redis-accelerated caching, multi-zone failover, and automated point-in-time backups.' },
                  { icon: Building2, title: 'KYC/AML & Sanctions Screening', desc: 'Automated counterparty screening aligned with FATF, SEC, FSCA, and CMA standards.' },
                ].map((item) => (
                  <div key={item.title} className="flex gap-3 rounded-lg bg-slate-50 p-3">
                    <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-slate-800" />
                    <div>
                      <div className="font-bold text-slate-950">{item.title}</div>
                      <div className="mt-0.5 text-slate-600">{item.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    );
  }

  // contact view
  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <header className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="text-xs font-semibold uppercase tracking-wider text-amber-600">
          AfriQuantX Regional Exchange Desks
        </div>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
          Contact Listings, Market Operations & Institutional Support
        </h1>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          {[
            { city: 'Johannesburg', addr: '138 West Street, Sandton, Johannesburg', phone: '+27 11 520 7000', email: 'jse-desk@afriquantx.com' },
            { city: 'Lagos', addr: '2/4 Customs Street, Marina, Lagos', phone: '+234 1 463 8333', email: 'ngx-desk@afriquantx.com' },
            { city: 'Nairobi', addr: '55 Westlands Road, Nairobi', phone: '+254 20 283 1000', email: 'nse-desk@afriquantx.com' },
            { city: 'London', addr: '10 Paternoster Square, London EC4M 7LS', phone: '+44 20 7797 1000', email: 'london@afriquantx.com' },
          ].map((office) => (
            <div key={office.city} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm text-xs">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-950">
                <Globe className="h-4 w-4 text-amber-600" /> {office.city} Exchange Office
              </div>
              <div className="mt-2 flex items-center gap-2 text-slate-600">
                <MapPin className="h-3.5 w-3.5" /> {office.addr}
              </div>
              <div className="mt-1 flex items-center gap-2 text-slate-600">
                <Phone className="h-3.5 w-3.5" /> {office.phone}
              </div>
              <div className="mt-1 flex items-center gap-2 text-slate-600">
                <Mail className="h-3.5 w-3.5" /> {office.email}
              </div>
            </div>
          ))}
        </div>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
          <h2 className="text-lg font-bold text-slate-950">Direct Institutional Inquiry</h2>
          {contactSent ? (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
              <CheckCircle2 className="mt-0.5 h-5 w-5 text-emerald-600" />
              <div>
                <div className="font-bold">Inquiry Logged with {contactForm.desk}</div>
                <p className="mt-1 text-xs">Our regional exchange officer will respond within one business session.</p>
                <button
                  type="button"
                  onClick={() => setContactSent(false)}
                  className="mt-3 text-xs font-bold text-emerald-900 underline"
                >
                  Submit Another Request
                </button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setContactSent(true);
              }}
              className="mt-4 space-y-4 text-xs"
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-semibold text-slate-700">Full Name / Institution</label>
                  <input
                    required
                    type="text"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900"
                    placeholder="e.g. Folake Adeyemi · Meridian Capital"
                  />
                </div>
                <div>
                  <label className="font-semibold text-slate-700">Work Email</label>
                  <input
                    required
                    type="email"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900"
                    placeholder="name@institution.com"
                  />
                </div>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Department Desk</label>
                <select
                  value={contactForm.desk}
                  onChange={(e) => setContactForm({ ...contactForm, desk: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900"
                >
                  <option>Listings & IPOs</option>
                  <option>Broker & Trading Member Admission</option>
                  <option>Market Data API & Connectivity</option>
                  <option>Regulatory Surveillance & Disclosures</option>
                </select>
              </div>
              <div>
                <label className="font-semibold text-slate-700">Message</label>
                <textarea
                  required
                  rows={4}
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-900"
                  placeholder="Provide details on your listing enquiry, membership application, or API integration..."
                />
              </div>
              <button
                type="submit"
                className="rounded-lg bg-slate-900 px-5 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Dispatch to Exchange Desk
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  );
};
