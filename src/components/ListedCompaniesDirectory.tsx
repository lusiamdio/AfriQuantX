import React, { useMemo, useState } from 'react';
import {
  Building2,
  Calendar,
  Download,
  GitCompare,
  Search,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import {
  CORPORATE_ACTIONS_CALENDAR,
  LISTED_SECURITIES,
  type ListingSegment,
} from '../lib/exchangeData';

interface ListedCompaniesDirectoryProps {
  onSelectCompany: (companyId: string) => void;
  onNavigateTab?: (tab: string) => void;
}

const SEGMENTS: Array<'All' | ListingSegment> = [
  'All',
  'Main Board',
  'Alternative Investment Market',
  'SME Growth Market',
  'Corporate Bonds',
  'Government Securities',
  'ETFs',
];

const COMPARE_COLORS = ['#D9A94E', '#10b981', '#38bdf8'];

export function ListedCompaniesDirectory({
  onSelectCompany,
  onNavigateTab,
}: ListedCompaniesDirectoryProps) {
  const [query, setQuery] = useState('');
  const [segment, setSegment] = useState<'All' | ListingSegment>('All');
  const [sector, setSector] = useState<string>('All');
  const [compareIds, setCompareIds] = useState<string[]>(['naspers-npn', 'dangote-dangcem']);

  const sectors = useMemo(
    () => ['All', ...Array.from(new Set(LISTED_SECURITIES.map((s) => s.sector)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return LISTED_SECURITIES.filter((item) => {
      const segOk = segment === 'All' || item.segment === segment;
      const secOk = sector === 'All' || item.sector === sector;
      const qOk =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.ticker.toLowerCase().includes(q) ||
        item.industry.toLowerCase().includes(q) ||
        item.country.toLowerCase().includes(q);
      return segOk && secOk && qOk;
    });
  }, [query, segment, sector]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return [...prev.slice(1), id];
      return [...prev, id];
    });
  };

  const comparedCompanies = useMemo(
    () => LISTED_SECURITIES.filter((s) => compareIds.includes(s.id)),
    [compareIds]
  );

  // Normalized 100-base historical comparison series across compared companies
  const comparisonSeries = useMemo(() => {
    if (comparedCompanies.length === 0) return [];
    const baseLength = comparedCompanies[0].priceHistory.length;
    return Array.from({ length: baseLength }, (_, idx) => {
      const point: Record<string, string | number> = {
        date: comparedCompanies[0].priceHistory[idx].date,
      };
      for (const comp of comparedCompanies) {
        const start = comp.priceHistory[0]?.close || 1;
        const val = comp.priceHistory[idx]?.close || start;
        point[comp.ticker] = Number(((val / start) * 100).toFixed(2));
      }
      return point;
    });
  }, [comparedCompanies]);

  const handleDownloadDirectoryCsv = () => {
    const header = 'Ticker,Company,Exchange,Segment,Sector,PriceUSD,ChangePct,MarketCapUSDB,PERatio,DividendYieldPct,ESGGrade';
    const rows = filtered.map(
      (s) =>
        `${s.ticker},"${s.name}",${s.exchange},"${s.segment}","${s.sector}",${s.price.toFixed(2)},${s.changePct.toFixed(2)},${s.marketCapUsdB.toFixed(2)},${s.peRatio},${s.dividendYieldPct},${s.esgGrade}`
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'afriquantx_listed_companies_directory.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-[#07090E] text-slate-100 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-[#D9A94E]">
              Official Exchange Registry · All 6 Listing Segments
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Listed Companies & Securities Directory
            </h1>
            <p className="text-sm text-slate-400 max-w-2xl">
              Explore Main Board blue chips, AIM infrastructure issuers, SME Growth companies, corporate green bonds, sovereign notes, and ETFs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadDirectoryCsv}
              className="px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Directory CSV
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('ipo-launch')}
              className="px-4 py-2 rounded-lg bg-[#D9A94E] hover:bg-[#e5b75f] text-xs font-bold text-[#0D0F13] cursor-pointer"
            >
              Apply for Listing
            </button>
          </div>
        </div>

        {/* Search & Segment Filters */}
        <div className="space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by company name, stock ticker, country, or industry..."
                className="w-full bg-[#0D111A] border border-white/10 rounded-lg pl-10 pr-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#D9A94E]"
              />
            </div>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="bg-[#0D111A] border border-white/10 rounded-lg px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#D9A94E]"
            >
              {sectors.map((s) => (
                <option key={s} value={s} className="bg-[#0D111A]">
                  {s === 'All' ? 'All Sectors' : s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-[#0D111A] border border-white/[0.06] rounded-lg">
            {SEGMENTS.map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setSegment(seg)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  segment === seg
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {seg}
              </button>
            ))}
          </div>
        </div>

        {/* Company Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((sec) => {
            const isCompared = compareIds.includes(sec.id);
            return (
              <article
                key={sec.id}
                className="rounded-xl bg-[#0D111A] border border-white/[0.07] p-4 flex flex-col justify-between space-y-4 hover:border-white/20 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-white/10 flex items-center justify-center font-mono font-bold text-xs text-[#D9A94E] shrink-0">
                        {sec.ticker}
                      </div>
                      <div className="min-w-0">
                        <h2 className="text-sm font-bold text-white truncate">{sec.name}</h2>
                        <p className="text-xs text-slate-400 truncate">
                          {sec.exchange} · {sec.sector} · {sec.country}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleCompare(sec.id)}
                      className={`px-2 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer shrink-0 ${
                        isCompared
                          ? 'bg-[#D9A94E] text-[#0D0F13] font-bold'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {isCompared ? 'Comparing' : 'Compare'}
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                    {sec.description}
                  </p>

                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/[0.06] text-xs font-mono tabular-nums">
                    <div>
                      <span className="text-[11px] font-sans text-slate-500 block">Share Price</span>
                      <span className="font-bold text-white">${sec.price.toFixed(2)}</span>
                    </div>
                    <div>
                      <span className="text-[11px] font-sans text-slate-500 block">Day Change</span>
                      <span
                        className={`font-bold inline-flex items-center gap-0.5 ${
                          sec.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {sec.changePct >= 0 ? (
                          <TrendingUp className="w-3 h-3" />
                        ) : (
                          <TrendingDown className="w-3 h-3" />
                        )}
                        {sec.changePct >= 0 ? '+' : ''}
                        {sec.changePct.toFixed(2)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[11px] font-sans text-slate-500 block">Market Cap</span>
                      <span className="font-bold text-white">${sec.marketCapUsdB.toFixed(2)}B</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/[0.06] text-xs">
                  <span className="text-slate-400">
                    {sec.segment} · ESG {sec.esgGrade}
                  </span>
                  <a
                    href={`/companies/${encodeURIComponent(sec.id)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onSelectCompany(sec.id);
                    }}
                    className="font-semibold text-[#D9A94E] hover:underline cursor-pointer"
                  >
                    Open Profile
                  </a>
                </div>
              </article>
            );
          })}
        </div>

        {/* Side-by-Side Company & Historical Performance Comparison */}
        {comparedCompanies.length > 0 && (
          <section className="rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-[#D9A94E]" />
                  Multi-Company Ratios & Rebased Historical Performance (Base 100)
                </h2>
                <p className="text-xs text-slate-400">
                  Select up to 3 securities above to compare valuation multiples, dividend yield, and 30-session return trajectory.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400">
                {comparedCompanies.map((c) => c.ticker).join(' vs ')}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7 h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={comparisonSeries}>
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
                    <Legend />
                    {comparedCompanies.map((comp, idx) => (
                      <Line
                        key={comp.id}
                        type="monotone"
                        dataKey={comp.ticker}
                        stroke={COMPARE_COLORS[idx % COMPARE_COLORS.length]}
                        strokeWidth={2}
                        dot={false}
                      />
                    ))}
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="lg:col-span-5 overflow-x-auto">
                <table className="w-full text-left text-xs font-mono tabular-nums">
                  <thead className="text-slate-400 border-b border-white/[0.08]">
                    <tr>
                      <th className="py-2 pr-2 font-sans">Metric</th>
                      {comparedCompanies.map((c) => (
                        <th key={c.id} className="py-2 px-2 text-right text-white">
                          {c.ticker}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    <tr>
                      <td className="py-2 pr-2 font-sans text-slate-400">Share Price</td>
                      {comparedCompanies.map((c) => (
                        <td key={c.id} className="py-2 px-2 text-right text-white">
                          ${c.price.toFixed(2)}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-2 font-sans text-slate-400">Market Cap</td>
                      {comparedCompanies.map((c) => (
                        <td key={c.id} className="py-2 px-2 text-right text-white">
                          ${c.marketCapUsdB.toFixed(2)}B
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-2 font-sans text-slate-400">P/E Ratio</td>
                      {comparedCompanies.map((c) => (
                        <td key={c.id} className="py-2 px-2 text-right text-slate-300">
                          {c.peRatio > 0 ? `${c.peRatio.toFixed(1)}x` : 'N/A'}
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-2 font-sans text-slate-400">Dividend Yield</td>
                      {comparedCompanies.map((c) => (
                        <td key={c.id} className="py-2 px-2 text-right text-emerald-400">
                          {c.dividendYieldPct.toFixed(2)}%
                        </td>
                      ))}
                    </tr>
                    <tr>
                      <td className="py-2 pr-2 font-sans text-slate-400">ESG Grade</td>
                      {comparedCompanies.map((c) => (
                        <td key={c.id} className="py-2 px-2 text-right text-[#D9A94E]">
                          {c.esgGrade} ({c.esgScore})
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Corporate Action Calendar */}
        <section className="rounded-xl bg-[#0D111A] border border-white/[0.06] p-5 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#D9A94E]" />
            Upcoming Corporate Action Calendar
          </h2>
          <div className="divide-y divide-white/[0.05] text-xs">
            {CORPORATE_ACTIONS_CALENDAR.map((item) => (
              <div
                key={item.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
              >
                <div className="space-y-0.5">
                  <div className="font-semibold text-white">
                    {item.companyName} ({item.ticker}) — {item.actionType}
                  </div>
                  <p className="text-slate-400">{item.details}</p>
                </div>
                <span className="font-mono text-slate-300 shrink-0">{item.date}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
