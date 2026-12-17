import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Briefcase,
  Building2,
  Check,
  Shield,
  CheckCircle2,
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { cn } from '../lib/utils';
import {
  COMPANY_POSITIONS,
  INVESTOR_IDENTITIES,
  getCompanyPositionMeta,
  getInvestorIdentityMeta,
  type CompanyPosition,
  type InvestorIdentity,
  type WorkspaceRole,
} from '../lib/roleAccess';
import { useExecutionPlan } from '../lib/executionPlans';
import { PlanCheckoutModal } from './PlanCheckoutModal';

interface AuthPanelProps {
  onComplete: () => void;
  authError?: string | null;
  onAuthAttempt?: () => void;
}

type AuthMode = 'signin' | 'signup';

type ShowcaseSlideId = 'candlestick' | 'analytics' | 'ipos' | 'cta';

const SHOWCASE_SLIDES: ShowcaseSlideId[] = ['candlestick', 'analytics', 'ipos', 'cta'];

const INITIAL_CANDLES = [
  { x: 0, open: 282.0, close: 285.4, high: 287.1, low: 280.8, vol: 42 },
  { x: 1, open: 285.4, close: 283.9, high: 286.8, low: 282.2, vol: 36 },
  { x: 2, open: 283.9, close: 288.2, high: 289.7, low: 283.1, vol: 58 },
  { x: 3, open: 288.2, close: 291.5, high: 293.0, low: 287.4, vol: 64 },
  { x: 4, open: 291.5, close: 289.6, high: 292.8, low: 288.0, vol: 47 },
  { x: 5, open: 289.6, close: 294.1, high: 295.6, low: 288.9, vol: 71 },
  { x: 6, open: 294.1, close: 296.8, high: 298.2, low: 293.0, vol: 66 },
  { x: 7, open: 296.8, close: 295.2, high: 298.5, low: 294.0, vol: 49 },
  { x: 8, open: 295.2, close: 300.4, high: 302.1, low: 294.6, vol: 84 },
  { x: 9, open: 300.4, close: 304.2, high: 305.8, low: 299.5, vol: 91 },
  { x: 10, open: 304.2, close: 302.5, high: 305.9, low: 301.1, vol: 55 },
  { x: 11, open: 302.5, close: 307.9, high: 309.4, low: 301.8, vol: 88 },
  { x: 12, open: 307.9, close: 311.2, high: 313.0, low: 306.7, vol: 94 },
  { x: 13, open: 311.2, close: 309.1, high: 312.6, low: 307.8, vol: 61 },
  { x: 14, open: 309.1, close: 314.8, high: 316.4, low: 308.5, vol: 96 },
  { x: 15, open: 314.8, close: 318.6, high: 320.2, low: 313.9, vol: 99 },
];

const YIELD_CURVE_POINTS = [
  { label: 'Jan', rwa: 104, equity: 98 },
  { label: 'Mar', rwa: 112, equity: 103 },
  { label: 'May', rwa: 121, equity: 109 },
  { label: 'Jul', rwa: 129, equity: 114 },
  { label: 'Sep', rwa: 142, equity: 121 },
  { label: 'Nov', rwa: 156, equity: 128 },
  { label: 'Dec', rwa: 168, equity: 134 },
];

const SECTOR_ALLOCATIONS = [
  { name: 'Clean Energy & Green Hydrogen', share: 36, color: '#00B88A' },
  { name: 'Financial Market Mesh & FinTech', share: 29, color: '#1769FF' },
  { name: 'Telecom & Fiber Infrastructure', share: 21, color: '#38BDF8' },
  { name: 'Sovereign Eurobonds & ESG Debt', share: 14, color: '#D7A94B' },
];

const SUCCESSFUL_IPOS = [
  {
    ticker: 'AFQM',
    name: 'AfriQuantX Liquidity Mesh',
    venue: 'Dual JSE / LSE',
    raised: '$52.4M',
    coverage: 4.5,
    postReturn: '+38.4%',
  },
  {
    ticker: 'KGHY',
    name: 'Kalahari Green Hydrogen',
    venue: 'JSE Main Board',
    raised: '$77.2M',
    coverage: 3.2,
    postReturn: '+29.1%',
  },
  {
    ticker: 'SHTL',
    name: 'Sahara Fiber Corridor',
    venue: 'NGX / BRVM',
    raised: '$118.0M',
    coverage: 5.1,
    postReturn: '+44.6%',
  },
];

interface AuthMarketShowcaseProps {
  onSelectSignup: () => void;
  onOpenPlans: () => void;
  onQuickInvestor: () => void;
}

function AuthMarketShowcase({
  onSelectSignup,
  onOpenPlans,
  onQuickInvestor,
}: AuthMarketShowcaseProps) {
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [candles, setCandles] = useState(INITIAL_CANDLES);
  const [tickCount, setTickCount] = useState(0);

  const activeSlide = SHOWCASE_SLIDES[activeSlideIndex];

  // Auto-rotate between chart types, successful IPOs, and Call to Action
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % SHOWCASE_SLIDES.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [isPaused]);

  // Subtle live tick animation on candlesticks
  useEffect(() => {
    const tickTimer = setInterval(() => {
      setTickCount((c) => c + 1);
      setCandles((prev) => {
        const next = [...prev];
        const last = next[next.length - 1];
        const delta = Math.sin(Date.now() / 1200) * 1.45;
        const updatedClose = Number(Math.max(310, Math.min(326, last.close + delta)).toFixed(2));
        next[next.length - 1] = {
          ...last,
          close: updatedClose,
          high: Math.max(last.high, updatedClose + 0.8),
          low: Math.min(last.low, updatedClose - 0.6),
          vol: Math.min(100, Math.max(60, Math.round(last.vol + delta * 3))),
        };
        return next;
      });
    }, 1800);
    return () => clearInterval(tickTimer);
  }, []);

  const prices = candles.flatMap((c) => [c.high, c.low]);
  const maxPrice = Math.max(...prices);
  const minPrice = Math.min(...prices);
  const priceRange = maxPrice - minPrice || 1;
  const lastClose = candles[candles.length - 1].close;
  const firstOpen = candles[0].open;
  const pctGain = (((lastClose - firstOpen) / firstOpen) * 100).toFixed(2);

  // Build Area & Line SVG paths for Slide 2
  const rwaMax = 180;
  const rwaMin = 90;
  const rwaPoints = YIELD_CURVE_POINTS.map((p, idx) => {
    const x = (idx / (YIELD_CURVE_POINTS.length - 1)) * 100;
    const y = 100 - ((p.rwa - rwaMin) / (rwaMax - rwaMin)) * 88;
    const yEq = 100 - ((p.equity - rwaMin) / (rwaMax - rwaMin)) * 88;
    return { ...p, x, y, yEq };
  });
  const areaLinePath = rwaPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaFillPath = `${areaLinePath} L 100 100 L 0 100 Z`;
  const eqLinePath = rwaPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.yEq}`).join(' ');

  return (
    <div
      className="w-full max-w-xl space-y-6 select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Animated Progress Indicator Bar */}
      <div className="h-[2px] w-full bg-white/[0.06] rounded-full overflow-hidden">
        <motion.div
          key={`${activeSlide}-${isPaused ? 'paused' : 'running'}`}
          initial={{ scaleX: 0 }}
          animate={{ scaleX: isPaused ? (activeSlideIndex + 1) / SHOWCASE_SLIDES.length : 1 }}
          transition={
            isPaused
              ? { duration: 0.25 }
              : { duration: 5.2, ease: 'linear' }
          }
          style={{ transformOrigin: 'left center' }}
          className="h-full w-full bg-gradient-to-r from-[#1769FF] via-[#38BDF8] to-[#00B88A]"
        />
      </div>

      {/* Animated Stage Viewport */}
      <div className="min-h-[340px] flex flex-col justify-between">
        <AnimatePresence mode="wait">
          {activeSlide === 'candlestick' && (
            <motion.div
              key="slide-candlestick"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                  <span>AQX RWA100 Composite</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <motion.span
                    key={tickCount}
                    initial={{ opacity: 0.6, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="font-mono text-[#00B88A] tabular-nums font-semibold"
                  >
                    +{pctGain}%
                  </motion.span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">OHLCV · LIVE FEED</span>
              </div>

              <div className="relative h-48 w-full">
                <div className="absolute right-0 top-0 text-[11px] font-mono text-slate-500 tabular-nums">
                  {maxPrice.toFixed(1)}
                </div>
                <div className="absolute right-0 bottom-7 text-[11px] font-mono text-slate-500 tabular-nums">
                  {minPrice.toFixed(1)}
                </div>
                <svg className="w-full h-40 overflow-visible" preserveAspectRatio="none">
                  {candles.map((c, i) => {
                    const w = 100 / candles.length;
                    const x = c.x * w + w / 2;
                    const yHigh = ((maxPrice - c.high) / priceRange) * 100;
                    const yLow = ((maxPrice - c.low) / priceRange) * 100;
                    const yOpen = ((maxPrice - c.open) / priceRange) * 100;
                    const yClose = ((maxPrice - c.close) / priceRange) * 100;
                    const isUp = c.close >= c.open;
                    const top = Math.min(yOpen, yClose);
                    const h = Math.max(2.5, Math.abs(yOpen - yClose));

                    return (
                      <motion.g
                        key={i}
                        initial={{ opacity: 0, scaleY: 0.15 }}
                        animate={{ opacity: 1, scaleY: 1 }}
                        transition={{ duration: 0.35, delay: i * 0.025, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: `${x}% 100%` }}
                      >
                        <line
                          x1={`${x}%`}
                          y1={`${yHigh}%`}
                          x2={`${x}%`}
                          y2={`${yLow}%`}
                          stroke={isUp ? '#00B88A' : '#E84B55'}
                          strokeWidth={1.3}
                        />
                        <rect
                          x={`${x - w * 0.28}%`}
                          y={`${top}%`}
                          width={`${w * 0.56}%`}
                          height={`${h}%`}
                          fill={isUp ? '#00B88A' : '#E84B55'}
                          fillOpacity={isUp ? 0.9 : 0.75}
                          rx={1.5}
                        />
                      </motion.g>
                    );
                  })}
                </svg>

                {/* Synchronized Volume Histogram Bars */}
                <div className="h-7 w-full flex items-end gap-1 pt-1">
                  {candles.map((c, idx) => (
                    <motion.div
                      key={idx}
                      initial={{ scaleY: 0 }}
                      animate={{ scaleY: c.vol / 100 }}
                      transition={{ duration: 0.35, delay: idx * 0.02 }}
                      style={{ transformOrigin: 'bottom center' }}
                      className={`flex-1 h-full rounded-t-sm ${
                        c.close >= c.open ? 'bg-[#00B88A]/45' : 'bg-[#E84B55]/35'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 pt-2 text-left font-mono">
                <div>
                  <span className="text-[11px] text-slate-400 block font-sans">Index Level</span>
                  <span className="text-base font-bold text-white tabular-nums">{lastClose.toFixed(2)}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block font-sans">Active Markets</span>
                  <span className="text-base font-bold text-white tabular-nums">14 Exchanges</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block font-sans">Settlement</span>
                  <span className="text-base font-bold text-[#00B88A]">T+0 KYC-Gated</span>
                </div>
              </div>
            </motion.div>
          )}

          {activeSlide === 'analytics' && (
            <motion.div
              key="slide-analytics"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                  <span>Multi-Asset Yield Curve &amp; Sector Depth</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono text-[#38BDF8] tabular-nums">+24.6% Alpha</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">AREA + BAR ANALYTICS</span>
              </div>

              {/* Animated Dual-Line + Area Chart */}
              <div className="relative h-32 w-full">
                <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="authAreaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#1769FF" stopOpacity={0.38} />
                      <stop offset="100%" stopColor="#1769FF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <motion.path
                    d={areaFillPath}
                    fill="url(#authAreaFill)"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.6 }}
                  />
                  <motion.path
                    d={eqLinePath}
                    fill="none"
                    stroke="#8B98AA"
                    strokeWidth={1.3}
                    strokeDasharray="2.5 2.5"
                    vectorEffect="non-scaling-stroke"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  />
                  <motion.path
                    d={areaLinePath}
                    fill="none"
                    stroke="#38BDF8"
                    strokeWidth={2.2}
                    vectorEffect="non-scaling-stroke"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
                  />
                </svg>
                <div className="flex justify-between text-[10px] font-mono text-slate-500 mt-1">
                  {YIELD_CURVE_POINTS.map((p) => (
                    <span key={p.label}>{p.label}</span>
                  ))}
                </div>
              </div>

              {/* Animated Horizontal Sector Distribution Bars */}
              <div className="space-y-2.5 pt-2">
                {SECTOR_ALLOCATIONS.map((sector, idx) => (
                  <div key={sector.name} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-300 font-medium">{sector.name}</span>
                      <span className="font-mono text-white tabular-nums font-semibold">{sector.share}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: sector.share / 100 }}
                        transition={{ duration: 0.65, delay: 0.1 + idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
                        style={{ backgroundColor: sector.color, transformOrigin: 'left center' }}
                        className="h-full w-full rounded-full"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeSlide === 'ipos' && (
            <motion.div
              key="slide-ipos"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-slate-300 font-medium">
                  <span>Successful IPOs &amp; Oversubscribed Listings</span>
                  <span aria-hidden="true" className="text-slate-600">·</span>
                  <span className="font-mono text-[#00B88A] tabular-nums">$247.6M Bookbuilt</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">PRIMARY CAPITAL</span>
              </div>

              <div className="space-y-4">
                {SUCCESSFUL_IPOS.map((ipo, idx) => (
                  <motion.div
                    key={ipo.ticker}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.32, delay: idx * 0.09, ease: [0.16, 1, 0.3, 1] }}
                    className="py-2 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono font-bold text-[#38BDF8]">{ipo.ticker}</span>
                          <span className="text-sm font-bold text-white truncate">{ipo.name}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {ipo.venue} · Raised {ipo.raised} · {ipo.coverage.toFixed(1)}x Covered
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-sm font-mono font-bold text-[#00B88A] tabular-nums block">
                          {ipo.postReturn}
                        </span>
                        <span className="text-[10px] text-slate-400">Post-IPO</span>
                      </div>
                    </div>

                    <div className="h-1.5 w-full bg-white/[0.06] rounded-full overflow-hidden">
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: Math.min(1, ipo.coverage / 5.5) }}
                        transition={{ duration: 0.7, delay: 0.15 + idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformOrigin: 'left center' }}
                        className="h-full w-full bg-gradient-to-r from-[#1769FF] to-[#00B88A] rounded-full"
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-4 pt-1 font-mono">
                <div>
                  <span className="text-[11px] text-slate-400 block font-sans">Avg Oversubscription</span>
                  <span className="text-base font-bold text-white tabular-nums">4.27x</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block font-sans">Anchor Institutions</span>
                  <span className="text-base font-bold text-white tabular-nums">42 Funds</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-400 block font-sans">Early Access Tier</span>
                  <span className="text-base font-bold text-[#00B88A]">Plus &amp; Above</span>
                </div>
              </div>
            </motion.div>
          )}

          {activeSlide === 'cta' && (
            <motion.div
              key="slide-cta"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="space-y-6 py-2"
            >
              <div className="space-y-2.5">
                <span className="text-xs font-mono font-semibold text-[#00B88A]">
                  Institutional &amp; Private Capital Access
                </span>
                <h2 className="text-2xl xl:text-3xl font-extrabold tracking-tight text-white leading-tight [text-wrap:balance]">
                  Trade Dual-Listed Equities, Pre-IPO Rounds &amp; Sovereign RWAs.
                </h2>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Complete your workspace setup on the right to unlock multi-currency NXG wallets, sub-second FX conversion, and direct Pan-African exchange order routing.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00B88A] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">0.00% Interbank FX</p>
                    <p className="text-slate-400 mt-0.5">NGN, ZAR, KES, USD clearing</p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#00B88A] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-white">Pre-IPO Syndicate Access</p>
                    <p className="text-slate-400 mt-0.5">Priority tranche allocations</p>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onSelectSignup}
                  className="px-5 py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] text-white text-xs font-bold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>Create Account Now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenPlans}
                  className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Compare Execution Plans
                </button>
                <button
                  type="button"
                  onClick={onQuickInvestor}
                  className="px-3 py-2 text-xs font-semibold text-[#00B88A] hover:text-emerald-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Launch Investor Demo →
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Role Context Footer */}
      <div className="grid grid-cols-2 gap-6 pt-2">
        <div>
          <p className="text-xs font-semibold text-white">For Investors</p>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            Tailored views for Equity Funders, Venture Capital funds, and Private Investors.
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold text-white">For Companies</p>
          <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
            Dedicated issuance &amp; treasury controls for Startups and Hedge Funds.
          </p>
        </div>
      </div>
    </div>
  );
}

export function AuthPanel({ onComplete, authError, onAuthAttempt }: AuthPanelProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRole, setSelectedRole] = useState<WorkspaceRole>('investor');
  const [investorIdentity, setInvestorIdentity] = useState<InvestorIdentity>('EQUITY_FUNDER');
  const [companyPosition, setCompanyPosition] = useState<CompanyPosition>('STARTUP');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPlanModalOpen, setIsPlanModalOpen] = useState(false);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const { plan: activePlan } = useExecutionPlan();

  const persistWorkspaceSelection = (
    role: WorkspaceRole,
    userEmail: string,
    userName: string
  ) => {
    localStorage.setItem('userEmail', userEmail);
    localStorage.setItem('userName', userName);
    localStorage.setItem('userRole', role);
    localStorage.setItem('isUserOnboarded', 'true');

    if (role === 'investor') {
      const meta = getInvestorIdentityMeta(investorIdentity);
      localStorage.setItem('investorIdentity', investorIdentity);
      localStorage.removeItem('companyPosition');
      localStorage.setItem('aqxFineRole', meta.platformRole);
    } else if (role === 'company') {
      const meta = getCompanyPositionMeta(companyPosition);
      localStorage.setItem('companyPosition', companyPosition);
      localStorage.removeItem('investorIdentity');
      localStorage.setItem('aqxFineRole', meta.platformRole);
    } else {
      localStorage.setItem('aqxFineRole', 'SUPER_ADMIN');
    }

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('nxg_auth_state_changed'));
    }
  };

  const handleQuickDemo = (role: WorkspaceRole) => {
    setError(null);
    setNotice(null);
    const invLabel = getInvestorIdentityMeta(investorIdentity).label;
    const compLabel = getCompanyPositionMeta(companyPosition).label;
    const demoConfigs = {
      investor: {
        email: `${investorIdentity.toLowerCase()}@afriquantx.demo`,
        name: `Alex (${invLabel})`,
      },
      company: {
        email: `${companyPosition.toLowerCase()}@issuer-afriquantx.demo`,
        name: `Meridian ${compLabel}`,
      },
      admin: {
        email: 'admin@afriquantx.demo',
        name: 'Platform Administrator',
      },
    };
    const config = demoConfigs[role];
    persistWorkspaceSelection(role, config.email, config.name);
    onComplete();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    onAuthAttempt?.();
    setNotice(null);
    setLoading(true);

    const trimmedEmail = email.trim() || `${selectedRole}@afriquantx.demo`;
    const derivedName = trimmedEmail.split('@')[0] || 'Participant';

    try {
      if (isSupabaseConfigured) {
        try {
          if (mode === 'signup') {
            const { data, error: supaErr } = await supabase.auth.signUp({ email: trimmedEmail, password });
            if (supaErr) throw supaErr;
            setPassword('');
            if (!data.session) {
              setMode('signin');
              setNotice('Check your email to confirm your account, then sign in.');
              return;
            }
          } else {
            const { data, error: supaErr } = await supabase.auth.signInWithPassword({ email: trimmedEmail, password });
            if (supaErr) throw supaErr;
            if (!data.session) throw new Error('No authenticated session was returned.');
            setPassword('');
          }
          persistWorkspaceSelection(selectedRole, trimmedEmail, derivedName);
          onComplete();
          return;
        } catch (supaErr: any) {
          const msg = supaErr?.message || String(supaErr ||'');
          const isNetworkError =
            msg.includes('Failed to fetch') ||
            msg.includes('NetworkError') ||
            msg.includes('fetch failed') ||
            msg.includes('Load failed') ||
            msg.includes('Network request failed');

          if (isNetworkError) {
            console.warn('Supabase remote endpoint unreachable; continuing in prototype mode:', supaErr);
            persistWorkspaceSelection(selectedRole, trimmedEmail, derivedName);
            onComplete();
            return;
          }
          throw supaErr;
        }
      } else {
        persistWorkspaceSelection(selectedRole, trimmedEmail, derivedName);
        onComplete();
        return;
      }
    } catch (err: any) {
      setError(err?.message || 'Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#071426] text-slate-100 font-sans overflow-hidden">
      {/* Left Panel: Institutional Market Context */}
      <div className="hidden lg:flex flex-col w-1/2 p-8 justify-between">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="AfriQuantX Logo" className="w-8 h-8 object-contain"/>
          <span className="font-bold text-lg tracking-tight text-white">AfriQuantX</span>
        </div>

        <div className="flex flex-col items-center justify-center my-6">
          <AuthMarketShowcase
            onSelectSignup={() => {
              setMode('signup');
              setError(null);
              setNotice(null);
              setTimeout(() => emailInputRef.current?.focus(), 120);
            }}
            onOpenPlans={() => setIsPlanModalOpen(true)}
            onQuickInvestor={() => handleQuickDemo('investor')}
          />
        </div>

        <div className="space-y-2 max-w-md">
          <p className="text-xs text-slate-400 leading-relaxed">
            Role-gated Investor desks and Company tokenisation consoles with SPV compliance.
          </p>
        </div>
      </div>

      {/* Right Panel: Role Onboarding + Auth */}
      <div className="flex-1 flex flex-col justify-center items-center p-3.5 md:p-4 overflow-y-auto">
        <AnimatePresence mode="wait">
          <motion.div
            key={mode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
            className="w-full"
          >
            <div className="lg:hidden flex items-center gap-2.5 justify-center mb-3">
              <img src="/logo.svg" alt="AfriQuantX Logo" className="w-9 h-9 object-contain"/>
              <span className="text-xs font-bold text-white">AfriQuantX</span>
            </div>

            <div className="p-2 md:p-4 max-w-xl mx-auto">
              <div className="flex items-center justify-between pb-4 mb-3">
                <div>
                  
                  <p className="text-xs text-slate-400 mt-0.5">
                    Choose your role and participant classification to tailor platform access.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMode(mode === 'signin' ? 'signup' : 'signin');
                    setError(null);
                    setNotice(null);
                    setPassword('');
                  }}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {mode === 'signin' ? 'Create account' : 'Sign in instead'}
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-2.5">
                {notice && <p role="status" className="text-xs text-emerald-300 bg-emerald-500/10 rounded-xl p-3">{notice}</p>}
                {(error || authError) && (
                  <div className="p-3 bg-rose-500/10 rounded-xl space-y-2">
                    <div className="flex items-start gap-2.5">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5"/>
                      <p role="alert" className="text-xs text-slate-100">{error || authError}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleQuickDemo(selectedRole)}
                      className="w-full text-left text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
                    >
                      Continue in Prototype Mode as {selectedRole} →
                    </button>
                  </div>
                )}

                {/* Step 1: Role Switcher */}
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-300">Account Role</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedRole('investor')}
                      className={cn(
                        'py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
                        selectedRole === 'investor'
                          ? 'bg-white text-slate-950'
                          : 'bg-white/[0.06] text-slate-300 hover:text-white'
                      )}
                    >
                      <Briefcase className="w-3.5 h-3.5"/>
                      <span>Investor</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRole('company')}
                      className={cn(
                        'py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
                        selectedRole === 'company'
                          ? 'bg-white text-slate-950'
                          : 'bg-white/[0.06] text-slate-300 hover:text-white'
                      )}
                    >
                      <Building2 className="w-3.5 h-3.5"/>
                      <span>Company</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedRole('admin')}
                      className={cn(
                        'py-2.5 px-3 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer',
                        selectedRole === 'admin'
                          ? 'bg-white text-slate-950'
                          : 'bg-white/[0.06] text-slate-300 hover:text-white'
                      )}
                    >
                      <Shield className="w-3.5 h-3.5"/>
                      <span>Admin</span>
                    </button>
                  </div>
                </div>

                {/* Step 2: Mandatory Sub-Role Choice */}
                {selectedRole === 'investor' && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-300">
                      Identify as (Investor Classification)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {INVESTOR_IDENTITIES.map((item) => {
                        const active = investorIdentity === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setInvestorIdentity(item.id)}
                            className={cn(
                              'p-3 rounded-xl text-left transition-colors cursor-pointer',
                              active
                                ? 'bg-emerald-500/15 text-white'
                                : 'bg-white/[0.05] hover:bg-white/[0.08] text-slate-300'
                            )}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-bold">{item.label}</span>
                              {active && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0"/>}
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">{item.tagline}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {selectedRole === 'company' && (
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-slate-300">
                      Company Position Onboarding
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {COMPANY_POSITIONS.map((item) => {
                        const active = companyPosition === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setCompanyPosition(item.id)}
                            className={cn(
                              'p-3.5 rounded-xl text-left transition-colors cursor-pointer',
                              active
                                ? 'bg-sky-500/15 text-white'
                                : 'bg-white/[0.05] hover:bg-white/[0.08] text-slate-300'
                            )}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xs font-bold">{item.label}</span>
                              {active && <Check className="w-3.5 h-3.5 text-sky-400 shrink-0"/>}
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1">{item.tagline}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Email & Password */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"/>
                      <input
                        ref={emailInputRef}
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full bg-white/10 rounded-xl py-2.5 pl-10 pr-3 text-white placeholder:text-slate-500 focus:outline-none text-sm"
                        placeholder="name@institution.com"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"/>
                      <input
                        type="password"
                        minLength={mode === 'signup' ? 8 : undefined}
                        autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full bg-white/10 rounded-xl py-2.5 pl-10 pr-3 text-white placeholder:text-slate-500 focus:outline-none text-sm"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-white text-slate-950 hover:bg-slate-200 rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  <span>{loading ? 'Authenticating...' : mode === 'signin' ? 'Sign In to Workspace' : 'Create Account'}</span>
                  {!loading && <ArrowRight className="w-4 h-4"/>}
                </button>

                {/* Instant 1-Click Workspace Access matching selected sub-role */}
                <div className="pt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">
                    Prototype quick entry as{' '}
                    <strong className="text-white">
                      {selectedRole === 'investor'
                        ? `Investor · ${getInvestorIdentityMeta(investorIdentity).label}`
                        : selectedRole === 'company'
                          ? `Company · ${getCompanyPositionMeta(companyPosition).label}`
                          : 'Admin'}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => handleQuickDemo(selectedRole)}
                    className="py-2 px-4 bg-white/10 hover:bg-white/20 rounded-xl text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Launch Demo Session →
                  </button>
                </div>
              </form>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <PlanCheckoutModal
        isOpen={isPlanModalOpen}
        initialPlanId={activePlan.id}
        onClose={() => setIsPlanModalOpen(false)}
        continueLabel="Return to Sign In"
      />
    </div>
  );
}
