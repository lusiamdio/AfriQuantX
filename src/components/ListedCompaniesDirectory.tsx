import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Calendar,
  Download,
  GitCompare,
  Search,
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
import { InteractiveCompanyCard } from './ui/InteractiveCompanyCard';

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

const COMPARE_COLORS = ['#1769FF', '#00B88A', '#D7A94B'];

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
    <div className="min-h-screen bg-[#071426] text-slate-100 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4" style={{ boxShadow: 'inset 0 -1px 0 rgba(255,255,255,0.08)' }}>
          <div className="space-y-1.5">
            <p className="text-xs font-mono uppercase tracking-wider text-[#1769FF]">
              Official Exchange Registry · All 6 Listing Segments
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Listed Companies & Securities Directory
            </h1>
            <p className="text-sm text-[#8B98AA] max-w-2xl">
              Explore Main Board blue chips, AIM infrastructure issuers, SME Growth companies, corporate green bonds, sovereign notes, and ETFs.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleDownloadDirectoryCsv}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Directory CSV
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('ipo-listings')}
              className="px-4 py-2 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] text-xs font-bold text-white cursor-pointer"
            >
              Apply for Listing
            </button>
          </div>
        </div>

        {/* Search & Segment Filters */}
        <div className="space-y-3">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8B98AA] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by company name, stock ticker, country, or industry..."
                className="w-full bg-[#101F35] hairline-dark rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-[#8B98AA] focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
              />
            </div>
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className="bg-[#101F35] hairline-dark rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
            >
              {sectors.map((s) => (
                <option key={s} value={s} className="bg-[#071426]">
                  {s === 'All' ? 'All Sectors' : s}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 bg-[#101F35] hairline-dark rounded-xl">
            {SEGMENTS.map((seg) => (
              <button
                key={seg}
                type="button"
                onClick={() => setSegment(seg)}
                className={`relative px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  segment === seg
                    ? 'text-white font-semibold'
                    : 'text-[#8B98AA] hover:text-white'
                }`}
              >
                {segment === seg && (
                  <motion.span
                    layoutId="directorySegmentTab"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#1769FF]"
                  />
                )}
                <span className="relative z-10">{seg}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Interactive Company Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((sec) => (
            <InteractiveCompanyCard
              key={sec.id}
              security={sec}
              onSelectCompany={onSelectCompany}
              isCompared={compareIds.includes(sec.id)}
              onToggleCompare={toggleCompare}
              variant="dark"
            />
          ))}
        </div>

        {/* Side-by-Side Company & Historical Performance Comparison */}
        {comparedCompanies.length > 0 && (
          <section className="rounded-2xl glass-card-dark p-5 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-white flex items-center gap-2">
                  <GitCompare className="w-4 h-4 text-[#1769FF]" />
                  Multi-Company Ratios & Rebased Historical Performance (Base 100)
                </h2>
                <p className="text-xs text-[#8B98AA]">
                  Select up to 3 securities above to compare valuation multiples, dividend yield, and 30-session return trajectory.
                </p>
              </div>
              <span className="text-xs font-mono text-[#8B98AA]">
                {comparedCompanies.map((c) => c.ticker).join(' vs ')}
              </span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
              <div className="lg:col-span-7 h-[240px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={comparisonSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                    <XAxis dataKey="date" stroke="#8B98AA" fontSize={11} />
                    <YAxis domain={['auto', 'auto']} stroke="#8B98AA" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#071426',
                        border: '1px solid rgba(23,105,255,0.35)',
                        borderRadius: '10px',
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
        <section className="rounded-2xl glass-card-dark p-5 space-y-3">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#1769FF]" />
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
                  <p className="text-[#8B98AA]">{item.details}</p>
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
