import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Mail,
  Phone,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { LISTED_SECURITIES, type ListedSecurity } from '../lib/exchangeData';

interface CompanyProfileProps {
  companyId: string | null;
  onBack: () => void;
  setActiveTab: (tab: string) => void;
}

export function CompanyProfile({ companyId, onBack, setActiveTab }: CompanyProfileProps) {
  const security: ListedSecurity = useMemo(() => {
    if (!companyId) return LISTED_SECURITIES[0];
    const clean = companyId.toLowerCase();
    return (
      LISTED_SECURITIES.find(
        (s) =>
          s.id.toLowerCase() === clean ||
          s.ticker.toLowerCase() === clean ||
          s.name.toLowerCase().includes(clean)
      ) ?? LISTED_SECURITIES[0]
    );
  }, [companyId]);

  const [tab, setTab] = useState<'overview' | 'financials' | 'governance' | 'reports'>('overview');
  const [downloadNote, setDownloadNote] = useState<string | null>(null);
  const [following, setFollowing] = useState(false);

  const downloadReport = (label: string, ext: string) => {
    const content = [
      `AFRIQUANTX OFFICIAL ISSUER REPORT — ${security.name} (${security.ticker})`,
      `Document: ${label}`,
      `Exchange: ${security.exchange} · Segment: ${security.segment}`,
      `Sector: ${security.sector} (${security.industry})`,
      `Listing Date: ${security.listingDate}`,
      `Current Share Price: $${security.price.toFixed(2)}`,
      `Market Capitalization: $${security.marketCapUsdB.toFixed(2)}B`,
      `Issued Shares: ${security.issuedSharesM.toFixed(1)}M`,
      `P/E Ratio: ${security.peRatio}x · Dividend Yield: ${security.dividendYieldPct}%`,
      `ESG Score: ${security.esgScore}/100 (Grade ${security.esgGrade})`,
      '',
      'Financial Statements Summary (USD Millions):',
      ...security.financials.map(
        (f) =>
          `${f.year}: Revenue $${f.revenueUsdM}M | EBITDA $${f.ebitdaUsdM}M | Net Income $${f.netIncomeUsdM}M | EPS $${f.epsUsd}`
      ),
      '',
      `Investor Relations Contact: ${security.irContact.officer} (${security.irContact.email})`,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${security.ticker}_${label.toLowerCase().replace(/[^a-z0-9]+/g, '_')}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setDownloadNote(`Downloaded ${label} for ${security.ticker}.`);
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Breadcrumb & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-xs font-medium text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Listed Companies Directory</span>
          </button>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setFollowing((f) => !f)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                following
                  ? 'bg-emerald-500/20 text-emerald-300'
                  : 'bg-white/5 hover:bg-white/10 text-white'
              }`}
            >
              {following ? 'On Watchlist & Alerts Active' : 'Add to Watchlist'}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('trading')}
              className="px-4 py-2 rounded-lg bg-[#D9A94E] hover:bg-[#e5b75f] text-[#0D0F13] text-xs font-bold transition-colors cursor-pointer"
            >
              Trade {security.ticker}
            </button>
          </div>
        </div>

        {/* Company Identity Header */}
        <div className="rounded-xl bg-[#0D111A] border border-white/[0.07] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/10 flex items-center justify-center font-mono font-extrabold text-base text-[#D9A94E] shrink-0">
              {security.ticker}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-slate-400">
                <span>{security.exchange}</span>
                <span aria-hidden="true">·</span>
                <span>{security.segment}</span>
                <span aria-hidden="true">·</span>
                <span>{security.sector}</span>
                <span aria-hidden="true">·</span>
                <span>Listed {security.listingDate}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                {security.name}
              </h1>
              <p className="text-sm text-slate-400 max-w-2xl">{security.description}</p>
            </div>
          </div>

          <div className="text-left lg:text-right shrink-0 space-y-1">
            <div className="text-3xl font-extrabold font-mono tabular-nums text-white">
              ${security.price.toFixed(2)}
            </div>
            <div
              className={`text-xs font-mono tabular-nums font-semibold ${
                security.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {security.changePct >= 0 ? '+' : ''}
              {security.changePct.toFixed(2)}% Session Change · Status: {security.status}
            </div>
          </div>
        </div>

        {/* Key Market Statistics */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Market Capitalization', value: `$${security.marketCapUsdB.toFixed(2)}B` },
            { label: 'Issued Shares', value: `${security.issuedSharesM.toFixed(1)}M` },
            { label: 'Bid / Ask', value: `${security.bid.toFixed(2)} / ${security.ask.toFixed(2)}` },
            { label: 'P/E Ratio', value: security.peRatio > 0 ? `${security.peRatio.toFixed(1)}x` : 'Fixed' },
            { label: 'Dividend Yield', value: `${security.dividendYieldPct.toFixed(2)}%` },
            { label: 'ESG Rating', value: `${security.esgGrade} (${security.esgScore}/100)` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-lg bg-[#0D111A] border border-white/[0.06] p-3.5 space-y-1"
            >
              <span className="text-[11px] text-slate-400 block">{stat.label}</span>
              <span className="text-sm font-bold font-mono tabular-nums text-white block">
                {stat.value}
              </span>
            </div>
          ))}
        </div>

        {/* Section Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#0D111A] border border-white/[0.06] rounded-lg w-fit">
          {[
            { id: 'overview', label: 'Performance & Shareholding' },
            { id: 'financials', label: 'Financial Statements & Dividends' },
            { id: 'governance', label: 'Board, Governance & IR Contact' },
            { id: 'reports', label: 'Annual Reports & Announcements' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id as typeof tab)}
              className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                tab === item.id ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {downloadNote && (
          <div
            role="status"
            className="p-3 rounded-lg bg-emerald-500/10 text-emerald-300 text-xs flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{downloadNote}</span>
          </div>
        )}

        {/* Tab 1: Historical Share Performance & Shareholding Structure */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-8 rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Historical Share Performance (30 Sessions)
              </h2>
              <div className="h-[260px]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={security.priceHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                    <YAxis domain={['auto', 'auto']} stroke="#64748b" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0A0D14',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="close"
                      stroke="#10b981"
                      fill="rgba(16,185,129,0.15)"
                      strokeWidth={2}
                      name="Close ($)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-4">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-[#D9A94E]" />
                Shareholding Structure
              </h2>
              <div className="space-y-3">
                {security.shareholding.map((row) => (
                  <div key={row.holder} className="space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-300">{row.holder}</span>
                      <span className="font-mono font-bold tabular-nums text-white">
                        {row.pct.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#D9A94E]"
                        style={{ width: `${row.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Financial Statements, Quarterly Results & Dividend History */}
        {tab === 'financials' && (
          <div className="space-y-5">
            <div className="rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-3">
              <h2 className="text-sm font-bold text-white">Annual Financial Statements (USD Millions)</h2>
              {security.financials.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono tabular-nums">
                    <thead className="text-slate-400 border-b border-white/[0.08]">
                      <tr>
                        <th className="py-2 pr-4 font-sans">Fiscal Year</th>
                        <th className="py-2 pr-4 text-right">Revenue</th>
                        <th className="py-2 pr-4 text-right">EBITDA</th>
                        <th className="py-2 pr-4 text-right">Net Income</th>
                        <th className="py-2 pr-4 text-right">EPS</th>
                        <th className="py-2 text-right">Debt / Equity</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.05]">
                      {security.financials.map((row) => (
                        <tr key={row.year}>
                          <td className="py-2.5 pr-4 font-bold text-white">{row.year}</td>
                          <td className="py-2.5 pr-4 text-right text-slate-200">${row.revenueUsdM.toLocaleString()}M</td>
                          <td className="py-2.5 pr-4 text-right text-slate-200">${row.ebitdaUsdM.toLocaleString()}M</td>
                          <td className="py-2.5 pr-4 text-right text-emerald-400">${row.netIncomeUsdM.toLocaleString()}M</td>
                          <td className="py-2.5 pr-4 text-right text-white">${row.epsUsd.toFixed(2)}</td>
                          <td className="py-2.5 text-right text-slate-300">{row.debtToEquity.toFixed(2)}x</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-xs text-slate-400">Fixed-income or index instrument — coupon/distribution schedule below.</p>
              )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-3">
                <h2 className="text-sm font-bold text-white">Quarterly Financial Results</h2>
                {security.quarterlyResults.length > 0 ? (
                  <div className="divide-y divide-white/[0.05] text-xs font-mono tabular-nums">
                    {security.quarterlyResults.map((q) => (
                      <div key={q.quarter} className="py-2.5 flex items-center justify-between">
                        <span className="font-bold text-white">{q.quarter}</span>
                        <span className="text-slate-300">Rev ${q.revenueUsdM}M</span>
                        <span className="text-slate-300">Net ${q.netProfitUsdM}M</span>
                        <span className={q.yoyGrowthPct >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                          {q.yoyGrowthPct >= 0 ? '+' : ''}
                          {q.yoyGrowthPct}% YoY
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Quarterly earnings do not apply to sovereign or ETF instruments.</p>
                )}
              </div>

              <div className="rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-3">
                <h2 className="text-sm font-bold text-white">Dividend & Coupon History</h2>
                {security.dividends.length > 0 ? (
                  <div className="divide-y divide-white/[0.05] text-xs font-mono tabular-nums">
                    {security.dividends.map((d) => (
                      <div key={d.exDate} className="py-2.5 flex items-center justify-between">
                        <span className="text-white font-semibold">{d.type} · Ex {d.exDate}</span>
                        <span className="text-slate-400">Pay {d.payDate}</span>
                        <span className="text-emerald-400 font-bold">
                          ${d.amountUsd.toFixed(2)} ({d.yieldPct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400">Growth issuer reinvests operating cash flows into expansion.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Board of Directors, Governance & IR Contact */}
        {tab === 'governance' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Board of Directors & Governance Oversight
              </h2>
              <div className="divide-y divide-white/[0.05] text-xs">
                {security.board.map((member) => (
                  <div key={member.name} className="py-3 flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-white">{member.name}</div>
                      <div className="text-slate-400">{member.role}</div>
                    </div>
                    <div className="text-right font-mono text-slate-300">
                      <div>{member.independent ? 'Independent' : 'Executive / Non-Indep'}</div>
                      <div className="text-slate-500">Tenure: {member.tenure}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-5 rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-4">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-[#D9A94E]" />
                Investor Relations Contact
              </h2>
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="font-semibold text-white">{security.irContact.officer}</div>
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{security.irContact.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono">{security.irContact.phone}</span>
                </div>
                <div className="text-slate-400 pt-1">{security.irContact.office}</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: Downloadable Reports & Official Announcements */}
        {tab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-[#D9A94E]" />
                Downloadable Annual Reports & Governance Filings
              </h2>
              <div className="space-y-2">
                {[
                  'FY2026 Audited Annual Financial Report',
                  'Q3 2026 Interim Disclosure & Ratio Pack',
                  'Corporate Governance Charter & King IV Audit',
                  'ESG Sustainability & Carbon Assurance Report',
                ].map((doc) => (
                  <button
                    key={doc}
                    type="button"
                    onClick={() => downloadReport(doc, 'txt')}
                    className="w-full p-3 rounded-lg bg-black/30 hover:bg-white/[0.06] border border-white/[0.05] flex items-center justify-between text-xs text-left transition-colors cursor-pointer"
                  >
                    <span className="font-medium text-white">{doc}</span>
                    <span className="text-[#D9A94E] inline-flex items-center gap-1 font-mono shrink-0">
                      <Download className="w-3.5 h-3.5" />
                      Download
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-3">
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                Company Announcements
              </h2>
              <div className="divide-y divide-white/[0.05] text-xs">
                {security.announcements.map((ann) => (
                  <div key={ann.id} className="py-3 space-y-1">
                    <div className="text-slate-400 font-mono text-[11px]">
                      {ann.date} · {ann.category}
                    </div>
                    <div className="font-semibold text-white">{ann.title}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
