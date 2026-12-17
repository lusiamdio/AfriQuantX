import React, { useMemo, useState } from 'react';
import {
  Bell,
  BellRing,
  Building2,
  CheckCircle2,
  Download,
  FileText,
  Filter,
  Mail,
  Newspaper,
  Search,
  ShieldAlert,
} from 'lucide-react';
import {
  CORPORATE_ACTIONS_CALENDAR,
  OFFICIAL_EXCHANGE_ANNOUNCEMENTS,
  type ExchangeAnnouncement,
} from '../lib/exchangeData';

interface ExchangeNewsAnnouncementsProps {
  setActiveTab: (tab: string, opts?: { companyId?: string | null }) => void;
  onSelectCompany?: (tickerOrId: string) => void;
}

const CATEGORIES: Array<'All' | ExchangeAnnouncement['category']> = [
  'All',
  'Exchange Announcement',
  'Company Disclosure',
  'Financial Results',
  'Dividend',
  'Suspension & Resumption',
  'Corporate Action',
  'IPO Notice',
  'Regulatory Notice',
  'Market Update',
];

export const ExchangeNewsAnnouncements: React.FC<ExchangeNewsAnnouncementsProps> = ({
  setActiveTab,
  onSelectCompany,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | ExchangeAnnouncement['category']>('All');
  const [query, setQuery] = useState('');
  const [onlyMaterial, setOnlyMaterial] = useState(false);
  const [alertEmail, setAlertEmail] = useState('');
  const [subscribedTickers, setSubscribedTickers] = useState<string[]>(['NPN', 'SCOM', 'KLHR']);
  const [alertsEnabled, setAlertsEnabled] = useState(true);
  const [subscriptionNotice, setSubscriptionNotice] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFICIAL_EXCHANGE_ANNOUNCEMENTS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (onlyMaterial && !item.material) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        (item.ticker || '').toLowerCase().includes(q) ||
        (item.issuer || '').toLowerCase().includes(q)
      );
    });
  }, [selectedCategory, query, onlyMaterial]);

  const handleToggleAlertTicker = (ticker: string) => {
    setSubscribedTickers((prev) =>
      prev.includes(ticker) ? prev.filter((t) => t !== ticker) : [...prev, ticker]
    );
  };

  const handleSubscribeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertEmail.includes('@')) return;
    setSubscriptionNotice(
      `Real-time material disclosure alerts activated for ${alertEmail} across ${subscribedTickers.length || 'all'} monitored tickers.`
    );
    setAlertEmail('');
  };

  const handleDownloadBulletin = (item: ExchangeAnnouncement) => {
    const text = [
      `AFRIQUANTX OFFICIAL EXCHANGE BULLETIN`,
      `Notice ID: ${item.id}`,
      `Date: ${item.date}`,
      `Category: ${item.category}`,
      `Material Disclosure: ${item.material ? 'YES (PRICE-SENSITIVE)' : 'STANDARD'}`,
      item.ticker ? `Ticker: ${item.ticker} (${item.issuer || ''})` : '',
      ``,
      `Headline: ${item.title}`,
      ``,
      item.summary,
    ]
      .filter(Boolean)
      .join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `AQX-Notice-${item.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <header className="rounded-xl p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Official Exchange SENS & Market Wire
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Market News, Corporate Disclosures & Exchange Notices
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-[#8B98AA]">
              Verified regulatory filings, audited financial results, dividend declarations, volatility halts, and Pan-African macro briefings published with immutable timestamping.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('companies')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              <Building2 className="h-3.5 w-3.5" /> Listed Directory
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('regulation')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#071426] hover:bg-slate-200"
            >
              <ShieldAlert className="h-3.5 w-3.5" /> Surveillance Desk
            </button>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Main News & Disclosures Stream */}
        <div className="space-y-4 lg:col-span-8">
          <div className="rounded-xl p-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B98AA]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search disclosures by ticker, issuer, or keyword..."
                  className="w-full rounded-lg bg-white/10 py-2 pl-9 pr-3 text-sm text-white placeholder-[#8B98AA] outline-none focus:bg-white/15"
                />
              </div>
              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-300">
                <input
                  type="checkbox"
                  checked={onlyMaterial}
                  onChange={(e) => setOnlyMaterial(e.target.checked)}
                  className="h-4 w-4 rounded text-[#00B88A]"
                />
                Material Price-Sensitive Only
              </label>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                    selectedCategory === cat
                      ? 'bg-white text-[#071426]'
                      : 'text-[#8B98AA] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            {filtered.length === 0 ? (
              <div className="rounded-xl p-10 text-center text-sm text-[#8B98AA]">
                No announcements match your active filter criteria.
              </div>
            ) : (
              filtered.map((item) => (
                <article
                  key={item.id}
                  className="rounded-xl p-5 transition"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#8B98AA]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-amber-400">{item.category}</span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">{item.date}</span>
                      {item.ticker && (
                        <>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() =>
                              onSelectCompany
                                ? onSelectCompany(item.ticker!)
                                : setActiveTab('company-profile', { companyId: item.ticker })
                            }
                            className="font-mono font-bold text-white underline-offset-2 hover:underline"
                          >
                            {item.ticker}
                          </button>
                        </>
                      )}
                      {item.material && (
                        <>
                          <span>·</span>
                          <span className="font-semibold text-rose-400">Material Disclosure</span>
                        </>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadBulletin(item)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-300 hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5" /> Bulletin PDF/TXT
                    </button>
                  </div>
                  <h2 className="mt-2 text-base font-bold text-white">{item.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#8B98AA]">{item.summary}</p>
                </article>
              ))
            )}
          </div>
        </div>

        {/* Sidebar: Automated Alerts + Corporate Action Calendar */}
        <aside className="space-y-6 lg:col-span-4">
          <section className="rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <BellRing className="h-4 w-4 text-amber-400" />
                <h2 className="text-sm font-bold text-white">Automated Material Alerts</h2>
              </div>
              <button
                type="button"
                onClick={() => setAlertsEnabled((v) => !v)}
                className={`rounded-md px-2 py-1 text-xs font-semibold ${
                  alertsEnabled ? 'bg-emerald-600 text-white' : 'bg-white/10 text-slate-300'
                }`}
              >
                {alertsEnabled ? 'Active' : 'Paused'}
              </button>
            </div>
            <p className="mt-2 text-xs text-[#8B98AA]">
              Receive instant webhooks & email alerts the moment a monitored issuer files a price-sensitive disclosure, dividend notice, or suspension bulletin.
            </p>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {['NPN', 'DANGCEM', 'SCOM', 'SBK', 'KLHR', 'MNPAY', 'OCPB30'].map((tk) => {
                const active = subscribedTickers.includes(tk);
                return (
                  <button
                    key={tk}
                    type="button"
                    onClick={() => handleToggleAlertTicker(tk)}
                    className={`rounded px-2 py-1 font-mono text-xs font-semibold transition ${
                      active
                        ? 'bg-white text-[#071426]'
                        : 'text-[#8B98AA] hover:text-white'
                    }`}
                  >
                    {tk}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubscribeSubmit} className="mt-4 space-y-2">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B98AA]" />
                <input
                  type="email"
                  required
                  value={alertEmail}
                  onChange={(e) => setAlertEmail(e.target.value)}
                  placeholder="desk@institution.com"
                  className="w-full rounded-lg bg-white/10 py-2 pl-8 pr-3 text-xs text-white placeholder-[#8B98AA] outline-none focus:bg-white/15"
                />
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-500 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                <Bell className="h-3.5 w-3.5" /> Subscribe to Disclosure Wire
              </button>
            </form>

            {subscriptionNotice && (
              <div className="mt-3 flex items-start gap-2 rounded-lg p-3 text-xs text-emerald-400">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                <span>{subscriptionNotice}</span>
              </div>
            )}
          </section>

          <section className="rounded-xl p-5">
            <div className="flex items-center gap-2">
              <Newspaper className="h-4 w-4 text-slate-300" />
              <h2 className="text-sm font-bold text-white">Upcoming Corporate Actions</h2>
            </div>
            <div className="mt-3">
              {CORPORATE_ACTIONS_CALENDAR.map((act) => (
                <div key={act.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-bold text-white">{act.ticker}</span>
                    <span className="font-mono tabular-nums text-[#8B98AA]">{act.date}</span>
                  </div>
                  <div className="mt-0.5 text-xs font-semibold text-amber-400">{act.actionType}</div>
                  <p className="mt-0.5 text-xs text-[#8B98AA]">{act.details}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl p-5 text-white">
            <div className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-amber-400" />
              <h2 className="text-sm font-bold">Research Briefings & Publications</h2>
            </div>
            <p className="mt-2 text-xs text-slate-300">
              Access quarterly Pan-African Equity Liquidity Reviews, Sovereign Debt Yield Curves, and Investor Education primers.
            </p>
            <button
              type="button"
              onClick={() => setActiveTab('education')}
              className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-slate-200"
            >
              Open Research & Academy
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
};
