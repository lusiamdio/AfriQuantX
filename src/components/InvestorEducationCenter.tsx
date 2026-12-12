import React, { useMemo, useState } from 'react';
import {
  Award,
  BookOpen,
  Calendar,
  Download,
  GraduationCap,
  HelpCircle,
  Play,
  RotateCcw,
  Search,
  TrendingDown,
  TrendingUp,
  Video,
} from 'lucide-react';
import { LISTED_SECURITIES, MARKET_GLOSSARY } from '../lib/exchangeData';

interface InvestorEducationCenterProps {
  setActiveTab: (tab: string, opts?: { companyId?: string | null }) => void;
}

const COURSES = [
  {
    id: 'crs-1',
    level: 'Beginner',
    duration: '45 mins',
    title: 'Foundations of Pan-African Equities, Bonds & ETFs',
    modules: 5,
    summary: 'How order books, bid-ask spreads, dividends, and T+2/T+0 settlement work across JSE, NGX, and NSE.',
  },
  {
    id: 'crs-2',
    level: 'Intermediate',
    duration: '70 mins',
    title: 'Reading Financial Statements, P/E Multiples & Corporate Actions',
    modules: 7,
    summary: 'Analyze income statements, EBITDA margins, sovereign risk premia, and rights issues for African blue chips.',
  },
  {
    id: 'crs-3',
    level: 'Advanced',
    duration: '90 mins',
    title: 'Tokenized SPVs (ERC-3643), FX Hedging & Sovereign Green Bonds',
    modules: 6,
    summary: 'Institutional mechanics of regulated asset tokenization, ZAR/NGN/KES FX corridors, and ESG fixed income.',
  },
];

const WEBINARS = [
  {
    date: 'Dec 18, 2026 · 14:00 CAT',
    title: '2027 Pan-African Capital Markets Outlook & Sovereign Yield Curves',
    speaker: 'Dr. Kofi Mensah · Chief Economist, AfriQuantX',
  },
  {
    date: 'Jan 07, 2027 · 11:00 CAT',
    title: 'How SMEs List & Raise Growth Equity on the AfriQuantX SME Board',
    speaker: 'Listings Admission Committee · Lagos & Nairobi',
  },
];

const RESEARCH_REPORTS = [
  {
    code: 'AQX-RES-Q4',
    title: 'Q4 2026 Pan-African Liquidity & Multi-Exchange Valuation Quarterly',
    pages: '48 pages · PDF/TXT Summary',
  },
  {
    code: 'AQX-RES-ESG',
    title: 'African Green Bonds & Infrastructure Transition Benchmark 2026',
    pages: '32 pages · ICMA Data Pack',
  },
];

const FAQS = [
  {
    q: 'How do retail and institutional investors buy listed securities on AfriQuantX?',
    a: 'Investors open an account, complete KYC verification, link a licensed trading member broker (or fund via multi-currency wallet), and place Market, Limit, or Stop orders.',
  },
  {
    q: 'What is the Virtual Stock Market Simulator?',
    a: 'Every user starts with $100,000 in virtual capital linked to real AfriQuantX security prices so you can practice order entry and portfolio sizing risk-free.',
  },
  {
    q: 'How are dividends and bond coupons settled?',
    a: 'Confirmed cash dividends and bond coupons are distributed directly on pay date into your multi-currency settlement account with full tax withholding records.',
  },
];

export const InvestorEducationCenter: React.FC<InvestorEducationCenterProps> = ({ setActiveTab }) => {
  const [section, setSection] = useState<'simulator' | 'academy' | 'dictionary' | 'research'>('simulator');

  // Virtual Stock Market Simulator State ($100,000 paper capital)
  const [virtualCash, setVirtualCash] = useState(100_000);
  const [holdings, setHoldings] = useState<Record<string, { qty: number; avgCost: number }>>({
    SCOM: { qty: 250, avgCost: 18.9 },
    AQX30: { qty: 120, avgCost: 52.8 },
  });
  const [simTicker, setSimTicker] = useState('NPN');
  const [simSide, setSimSide] = useState<'BUY' | 'SELL'>('BUY');
  const [simQty, setSimQty] = useState('15');
  const [simFeedback, setSimFeedback] = useState<string | null>(null);

  // Dictionary search
  const [termQuery, setTermQuery] = useState('');

  const selectedSec = useMemo(
    () => LISTED_SECURITIES.find((s) => s.ticker === simTicker) ?? LISTED_SECURITIES[0],
    [simTicker]
  );

  const holdingsValue = useMemo(() => {
    return Object.entries(holdings).reduce((sum, [ticker, pos]) => {
      const sec = LISTED_SECURITIES.find((s) => s.ticker === ticker);
      return sum + (sec ? sec.price * pos.qty : pos.avgCost * pos.qty);
    }, 0);
  }, [holdings]);

  const totalSimEquity = virtualCash + holdingsValue;
  const totalSimReturnPct = ((totalSimEquity - 110_641) / 110_641) * 100; // baseline includes initial demo cost basis

  const filteredGlossary = useMemo(() => {
    const q = termQuery.trim().toLowerCase();
    if (!q) return MARKET_GLOSSARY;
    return MARKET_GLOSSARY.filter(
      (g) => g.term.toLowerCase().includes(q) || g.def.toLowerCase().includes(q)
    );
  }, [termQuery]);

  const handlePlaceSimOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Math.max(1, Math.floor(Number(simQty) || 0));
    const notional = qty * selectedSec.price;

    if (simSide === 'BUY') {
      if (notional > virtualCash) {
        setSimFeedback(`Insufficient virtual cash ($${virtualCash.toLocaleString()} available).`);
        return;
      }
      setVirtualCash((c) => Number((c - notional).toFixed(2)));
      setHoldings((prev) => {
        const cur = prev[selectedSec.ticker];
        const nextQty = (cur?.qty || 0) + qty;
        const nextCost =
          ((cur ? cur.qty * cur.avgCost : 0) + notional) / nextQty;
        return {
          ...prev,
          [selectedSec.ticker]: { qty: nextQty, avgCost: Number(nextCost.toFixed(2)) },
        };
      });
      setSimFeedback(`Virtual BUY filled: ${qty} ${selectedSec.ticker} @ $${selectedSec.price.toFixed(2)}`);
    } else {
      const cur = holdings[selectedSec.ticker];
      if (!cur || cur.qty < qty) {
        setSimFeedback(`You hold ${cur?.qty || 0} shares of ${selectedSec.ticker}.`);
        return;
      }
      setVirtualCash((c) => Number((c + notional).toFixed(2)));
      setHoldings((prev) => {
        const remaining = cur.qty - qty;
        const copy = { ...prev };
        if (remaining <= 0) delete copy[selectedSec.ticker];
        else copy[selectedSec.ticker] = { ...cur, qty: remaining };
        return copy;
      });
      setSimFeedback(`Virtual SELL filled: ${qty} ${selectedSec.ticker} @ $${selectedSec.price.toFixed(2)}`);
    }
  };

  const handleResetSimulator = () => {
    setVirtualCash(100_000);
    setHoldings({ SCOM: { qty: 250, avgCost: 18.9 }, AQX30: { qty: 120, avgCost: 52.8 } });
    setSimFeedback('Virtual trading portfolio reset to baseline.');
  };

  const handleDownloadResearch = (r: (typeof RESEARCH_REPORTS)[number]) => {
    const body = `AFRIQUANTX RESEARCH CENTRE\nReport: ${r.code}\nTitle: ${r.title}\n\nExecutive Summary:\nPan-African cross-listed equity liquidity expanded +21.4% YoY led by Financials, Clean Infrastructure, and Sovereign ESG Bonds across JSE, NGX, and NSE corridors.`;
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${r.code}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 text-slate-900 sm:px-6 lg:px-8">
      <header className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-600">
              Investor Education Academy & Research Centre
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Learn African Capital Markets & Practice Risk-Free
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">
              Structured investing courses, live webinar briefings, institutional research papers, searchable stock market dictionary, and our interactive Virtual Stock Market Simulator.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {(
              [
                ['simulator', 'Virtual Simulator'],
                ['academy', 'Courses & Webinars'],
                ['dictionary', 'Market Dictionary'],
                ['research', 'Research & FAQs'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setSection(key)}
                className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                  section === key
                    ? 'bg-slate-900 text-white'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {section === 'simulator' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs text-slate-500">Total Virtual Account Value</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-950">
                  ${totalSimEquity.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs text-slate-500">Available Virtual Cash</div>
                <div className="mt-1 font-mono text-2xl font-bold tabular-nums text-slate-950">
                  ${virtualCash.toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="text-xs text-slate-500">Session Return vs Baseline</div>
                <div
                  className={`mt-1 flex items-center gap-1 font-mono text-2xl font-bold tabular-nums ${
                    totalSimReturnPct >= 0 ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {totalSimReturnPct >= 0 ? <TrendingUp className="h-5 w-5" /> : <TrendingDown className="h-5 w-5" />}
                  {totalSimReturnPct >= 0 ? '+' : ''}
                  {totalSimReturnPct.toFixed(2)}%
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-slate-950">Simulated Portfolio Holdings</h2>
                <button
                  type="button"
                  onClick={handleResetSimulator}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-slate-950"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Reset Virtual Account
                </button>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-slate-200 text-slate-500">
                    <tr>
                      <th className="py-2 pr-3 font-semibold">Security</th>
                      <th className="py-2 px-3 text-right font-semibold">Shares</th>
                      <th className="py-2 px-3 text-right font-semibold">Avg Cost</th>
                      <th className="py-2 px-3 text-right font-semibold">Market Price</th>
                      <th className="py-2 pl-3 text-right font-semibold">Unrealized P&L</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {Object.entries(holdings).map(([ticker, pos]) => {
                      const sec = LISTED_SECURITIES.find((s) => s.ticker === ticker);
                      const mkt = sec ? sec.price : pos.avgCost;
                      const pnl = (mkt - pos.avgCost) * pos.qty;
                      return (
                        <tr key={ticker}>
                          <td className="py-2.5 pr-3">
                            <span className="font-mono font-bold text-slate-950">{ticker}</span>
                            {sec && <span className="ml-2 text-slate-500">{sec.name}</span>}
                          </td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">{pos.qty}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">${pos.avgCost.toFixed(2)}</td>
                          <td className="py-2.5 px-3 text-right font-mono font-semibold tabular-nums">${mkt.toFixed(2)}</td>
                          <td
                            className={`py-2.5 pl-3 text-right font-mono font-bold tabular-nums ${
                              pnl >= 0 ? 'text-emerald-700' : 'text-rose-700'
                            }`}
                          >
                            {pnl >= 0 ? '+' : '-'}${Math.abs(pnl).toFixed(2)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
            <div className="flex items-center gap-2">
              <Play className="h-4 w-4 text-amber-600" />
              <h2 className="text-base font-bold text-slate-950">Paper Trade Order Ticket</h2>
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Execute virtual orders against real listed prices to test position sizing before deploying live capital.
            </p>
            <form onSubmit={handlePlaceSimOrder} className="mt-4 space-y-3">
              <div className="grid grid-cols-2 gap-1.5 rounded-lg bg-slate-100 p-1">
                {(['BUY', 'SELL'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSimSide(s)}
                    className={`rounded-md py-1.5 text-xs font-bold transition ${
                      simSide === s
                        ? s === 'BUY'
                          ? 'bg-emerald-600 text-white'
                          : 'bg-rose-600 text-white'
                        : 'text-slate-700'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Security</label>
                <select
                  value={simTicker}
                  onChange={(e) => setSimTicker(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900"
                >
                  {LISTED_SECURITIES.map((sec) => (
                    <option key={sec.id} value={sec.ticker}>
                      {sec.ticker} · {sec.name} (${sec.price.toFixed(2)})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700">Quantity</label>
                <input
                  type="number"
                  min={1}
                  value={simQty}
                  onChange={(e) => setSimQty(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-sm text-slate-900"
                />
              </div>
              <div className="flex justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs">
                <span className="text-slate-600">Estimated Value</span>
                <span className="font-mono font-bold tabular-nums text-slate-950">
                  ${((Number(simQty) || 0) * selectedSec.price).toLocaleString(undefined, { maximumFractionDigits: 2 })}
                </span>
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
              >
                Submit Virtual {simSide} Order
              </button>
            </form>
            {simFeedback && (
              <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs font-medium text-amber-950">
                {simFeedback}
              </div>
            )}
            <button
              type="button"
              onClick={() => setActiveTab('trading')}
              className="mt-4 w-full rounded-lg border border-slate-200 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Switch to Live Trading Terminal
            </button>
          </aside>
        </div>
      )}

      {section === 'academy' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-950">
              <GraduationCap className="h-5 w-5 text-amber-600" /> Structured Investment Academy Courses
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {COURSES.map((c) => (
                <div key={c.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div>
                    <div className="flex items-center justify-between text-xs font-semibold text-amber-700">
                      <span>{c.level}</span>
                      <span className="font-mono text-slate-500">{c.duration}</span>
                    </div>
                    <h3 className="mt-2 text-sm font-bold text-slate-950">{c.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-slate-600">{c.summary}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <span className="text-slate-500">{c.modules} Lessons</span>
                    <button
                      type="button"
                      onClick={() => setSection('simulator')}
                      className="font-semibold text-slate-900 underline-offset-2 hover:underline"
                    >
                      Practice Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
              <Video className="h-4 w-4 text-amber-600" /> Upcoming Webinars & Seminars
            </h2>
            <div className="mt-3 space-y-4">
              {WEBINARS.map((w) => (
                <div key={w.title} className="rounded-lg bg-slate-50 p-3.5 text-xs">
                  <div className="flex items-center gap-1.5 font-mono font-semibold text-amber-700">
                    <Calendar className="h-3.5 w-3.5" /> {w.date}
                  </div>
                  <div className="mt-1 font-bold text-slate-950">{w.title}</div>
                  <div className="mt-1 text-slate-600">{w.speaker}</div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {section === 'dictionary' && (
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-950">
              <BookOpen className="h-5 w-5 text-amber-600" /> Stock Market Terminology Dictionary
            </h2>
            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={termQuery}
                onChange={(e) => setTermQuery(e.target.value)}
                placeholder="Filter terms (e.g. P/E, ERC-3643)..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-900 outline-none focus:border-slate-900"
              />
            </div>
          </div>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {filteredGlossary.map((item) => (
              <div key={item.term} className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
                <div className="text-sm font-bold text-slate-950">{item.term}</div>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">{item.def}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {section === 'research' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
                <Award className="h-4 w-4 text-amber-600" /> Research Publications & Economic Reports
              </h2>
              <div className="mt-4 space-y-3">
                {RESEARCH_REPORTS.map((r) => (
                  <div
                    key={r.code}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5"
                  >
                    <div>
                      <div className="font-mono text-xs font-bold text-amber-700">{r.code}</div>
                      <div className="text-sm font-bold text-slate-950">{r.title}</div>
                      <div className="text-xs text-slate-500">{r.pages}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadResearch(r)}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
                    >
                      <Download className="h-3.5 w-3.5" /> Download
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-6">
            <h2 className="flex items-center gap-2 text-base font-bold text-slate-950">
              <HelpCircle className="h-4 w-4 text-amber-600" /> Frequently Asked Questions
            </h2>
            <div className="mt-4 divide-y divide-slate-100">
              {FAQS.map((f) => (
                <div key={f.q} className="py-3 first:pt-0 last:pb-0">
                  <div className="text-sm font-bold text-slate-950">{f.q}</div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">{f.a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
