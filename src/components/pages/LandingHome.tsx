import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, ShieldCheck, Zap, ArrowRight, Play, CheckCircle2, 
  Sparkles, Layers, Cpu, Globe, PieChart, Star, ChevronRight, Lock, 
  BarChart3, Activity, UserCheck, DollarSign, Smartphone, CreditCard,
  Building2, Award, Landmark, Wallet, Check, Search, BookOpen, ShieldAlert, Code2
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import {
  EXCHANGE_FX_RATES,
  INTERNATIONAL_BENCHMARKS,
  LISTED_SECURITIES,
  MARKET_INDICES,
  OFFICIAL_EXCHANGE_ANNOUNCEMENTS,
} from '../../lib/exchangeData';
import { AfricanGlobeCanvas } from './AfricanGlobeCanvas';
import { SharedFooter } from './SharedFooter';
import { 
  KineticWordReveal, 
  TextMorph, 
  AnimatedQuoteCarousel, 
  TypewriterText 
} from '../ui/KineticTypography';
import { PanAfricanHeroSection } from '../ui/PanAfricanHeroSection';
import { MaterializeCardSection } from '../ui/MaterializeCardSection';
import { HeroVideoBackground } from '../ui/HeroVideoBackground';
import { 
  SecurityVaultCard, 
  CustomerJourneyFlow 
} from '../ui/InteractiveFintechGraphics';
import { AfriQuantXInvestmentBankSection } from '../ui/AfriQuantXInvestmentBankSection';
import { PlatformVideoPlayerSection } from '../ui/PlatformVideoPlayerSection';
import { AfricanPartnersMarquee } from '../ui/AfricanPartnersMarquee';
import { RealTimePortfolioCommand } from '../ui/RealTimePortfolioCommand';
import { AFRIQUANTX_FAQS } from '../../lib/seoManager';

interface LandingHomeProps {
  onNavigatePage: (page: string) => void;
  onNavigateToAuth: () => void;
  onNavigateToDashboard?: () => void;
}

export function LandingHome({ onNavigatePage, onNavigateToAuth, onNavigateToDashboard }: LandingHomeProps) {
  // Plan/Account Tier selection tab state (Revolut style: Standard, Plus, Premium, Metal, Ultra)
  const [selectedPlan, setSelectedPlan] = useState<'standard' | 'plus' | 'premium' | 'metal' | 'ultra'>('metal');
  
  // Interactive Product Toggle: Physical / Virtual / Sovereign Vault
  const [activeAssetMode, setActiveAssetMode] = useState<'equities' | 'preipo' | 'eurobonds' | 'forex'>('equities');

  // Interactive AQEI Score State in Preview Section
  const [selectedAsset, setSelectedAsset] = useState('PAYST');
  const [marketSearch, setMarketSearch] = useState('');
  const [moverTab, setMoverTab] = useState<'gainers' | 'losers' | 'active' | 'ipos' | 'news'>('gainers');

  const mainIndex = MARKET_INDICES[0];
  const totalCapUsdB = LISTED_SECURITIES.reduce((sum, s) => sum + s.marketCapUsdB, 0);
  const dailyVolUsdM = LISTED_SECURITIES.reduce((sum, s) => sum + s.volumeUsdM, 0);

  const searchMatches = marketSearch.trim()
    ? LISTED_SECURITIES.filter(
        (s) =>
          s.ticker.toLowerCase().includes(marketSearch.toLowerCase()) ||
          s.name.toLowerCase().includes(marketSearch.toLowerCase())
      )
    : [];

  const gainers = [...LISTED_SECURITIES].sort((a, b) => b.changePct - a.changePct).slice(0, 5);
  const losers = [...LISTED_SECURITIES].sort((a, b) => a.changePct - b.changePct).slice(0, 5);
  const mostActive = [...LISTED_SECURITIES].sort((a, b) => b.volumeUsdM - a.volumeUsdM).slice(0, 5);

  const plans = [
    {
      id: 'standard',
      name: 'Standard',
      price: '$0',
      period: '/ month',
      description: 'Zero-commission Pan-African investing & multi-currency account.',
      badge:'Free Forever',
      badgeColor:'bg-zinc-100 text-zinc-700',
      features: [
        'Zero commission on dual-listed equities',
        'NGN, ZAR, KES, USD multi-currency wallet',
        'Basic AQEI Risk Index scores',
        'Instant P2P transfers across Africa',
        'Virtual debit card'
      ],
      popular: false,
      ctaText: 'Get Standard Free'
    },
    {
      id: 'plus',
      name: 'Plus',
      price: '$9.99',
      period: '/ month',
      description:'Priority FX clearing rates and dedicated pre-IPO allocations.',
      badge:'Smart Saver',
      badgeColor:'bg-blue-50 text-blue-700',
      features: [
        'Everything in Standard',
        'Preferred sub-second FX conversion spreads',
        'Early access to Pre-IPO seed rounds',
        'Custom virtual cards with disposable numbers',
        'Automated monthly dividend reinvestment'
      ],
      popular: false,
      ctaText: 'Start 30-Day Free Trial'
    },
    {
      id: 'premium',
      name: 'Premium',
      price: '$19.99',
      period: '/ month',
      description: 'Comprehensive algorithmic execution with DeepMind risk hedging.',
      badge:'High Yield',
      badgeColor:'bg-purple-50 text-purple-700',
      features: [
        'Everything in Plus',
        'Unlimited sub-second FX exchange at real interbank rates',
        'Autonomous AI quantitative rebalancing',
        'Global medical & purchase insurance',
        'Higher daily ATM & instant wire withdrawal limits'
      ],
      popular: false,
      ctaText: 'Upgrade to Premium'
    },
    {
      id: 'metal',
      name: 'Metal',
      price: '$34.99',
      period: '/ month',
      description: '18g solid steel brushed card, 1.0% cashback & institutional pre-IPOs.',
      badge:'Most Popular',
      badgeColor:'bg-[#0A0A0A] text-white',
      accentGlow:'shadow-[0_8px_32px_rgba(0,0,0,0.12)]',
      features: [
        '18g Solid Brushed Metal Card in Platinum or Black',
        'Up to 1.0% cashback on all stock & merchant purchases',
        'Direct access to Series B/C private unicorn shares',
        'Zero-markup Sovereign Eurobond secondary desk',
        '24/7 dedicated wealth advisory concierge'
      ],
      popular: true,
      ctaText: 'Get Metal Account'
    },
    {
      id: 'ultra',
      name: 'Ultra',
      price: '$69.99',
      period: '/ month',
      description: 'Platinum-plated luxury card, airport lounge access & syndicate co-investing.',
      badge:'Platinum Prestige',
      badgeColor:'bg-amber-100 text-amber-900 border',
      features: [
        'Platinum-plated precision laser-etched metal card',
        'Unlimited complimentary worldwide airport lounge access',
        'Zero commission on block trades up to $5,000,000',
        'Direct syndicate co-investing with Tier 1 African VCs',
        'Full capital loss protection up to $250,000'
      ],
      popular: false,
      ctaText: 'Join Ultra Club'
    }
  ];

  return (
    <div className="min-h-screen bg-white text-[#191C1F] font-sans selection:bg-[#0666EB] selection:text-white overflow-x-hidden">
      
      {/* 1. HERO SECTION */}
      <PanAfricanHeroSection 
        onNavigateToAuth={onNavigateToAuth}
        onNavigatePage={onNavigatePage}
        onNavigateToDashboard={onNavigateToDashboard}
      />

      {/* 2. HOMEPAGE LIVE STOCK EXCHANGE MARKET OVERVIEW */}
      <section className="py-12 sm:py-16 bg-slate-950 text-white px-4 sm:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-amber-400">
                Market Status: {mainIndex.status} · {mainIndex.hours}
              </div>
              <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                AfriQuantX Exchange — Live Market Overview
              </h2>
            </div>
            <div className="relative w-full lg:w-96">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={marketSearch}
                onChange={(e) => setMarketSearch(e.target.value)}
                placeholder="Search listed stocks, bonds, ETFs (e.g. NPN, SCOM)..."
                className="w-full rounded-xl bg-slate-900 border border-slate-700 pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-400 outline-none focus:border-amber-400"
              />
              {searchMatches.length > 0 && (
                <div className="absolute left-0 right-0 top-12 z-30 rounded-xl border border-slate-700 bg-slate-900 shadow-2xl divide-y divide-slate-800">
                  {searchMatches.slice(0, 5).map((item) => (
                    <a
                      key={item.id}
                      href={`/companies/${item.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigatePage(`company:${item.id}`);
                      }}
                      className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-slate-800"
                    >
                      <div>
                        <span className="font-mono font-bold text-amber-400">{item.ticker}</span>
                        <span className="ml-2 text-white">{item.name}</span>
                      </div>
                      <span className="font-mono tabular-nums text-emerald-400">${item.price.toFixed(2)}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Main Dashboard Strip: Main Index, Market Cap, Daily Volume, Market Status */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Main Index ({mainIndex.symbol})</div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-mono text-xl font-bold tabular-nums">{mainIndex.value.toLocaleString()}</span>
                <span className="font-mono text-xs font-bold text-emerald-400">+{mainIndex.changePct}%</span>
              </div>
            </div>
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Listed Market Capitalisation</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums">${totalCapUsdB.toFixed(1)}B</div>
            </div>
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Daily Trading Volume</div>
              <div className="mt-1 font-mono text-xl font-bold tabular-nums">${dailyVolUsdM.toFixed(1)}M</div>
            </div>
            <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-4">
              <div className="text-xs text-slate-400">Settlement & Surveillance</div>
              <div className="mt-1 text-base font-bold text-emerald-400">T+0 Active · Continuous</div>
            </div>
          </div>

          {/* Chart + Movers Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-5 rounded-xl bg-slate-900/80 border border-slate-800 p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">AQX Pan-African Benchmark Performance</h3>
                  <a
                    href="/markets"
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePage('markets');
                    }}
                    className="text-xs font-semibold text-amber-400 hover:underline"
                  >
                    Full Market Terminal
                  </a>
                </div>
                <div className="mt-3 h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={LISTED_SECURITIES[0].priceHistory}>
                      <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} />
                      <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10, fill: '#94a3b8' }} tickLine={false} axisLine={false} width={36} />
                      <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', fontSize: '12px' }} />
                      <Area type="monotone" dataKey="close" stroke="#fbbf24" strokeWidth={2} fill="#fbbf24" fillOpacity={0.14} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
              {/* Currency FX Rates Strip */}
              <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
                {EXCHANGE_FX_RATES.slice(0, 6).map((fx) => (
                  <div key={fx.pair} className="rounded bg-slate-950/70 px-2.5 py-1.5 flex items-center justify-between">
                    <span className="font-mono text-slate-400">{fx.pair}</span>
                    <span className="font-mono font-semibold tabular-nums text-white">{fx.rate}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 rounded-xl bg-slate-900/80 border border-slate-800 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-800">
                <div className="flex flex-wrap gap-1.5">
                  {(
                    [
                      ['gainers', 'Top Gainers'],
                      ['losers', 'Top Losers'],
                      ['active', 'Most Active'],
                      ['ipos', 'Upcoming IPOs'],
                      ['news', 'News & Notices'],
                    ] as const
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setMoverTab(key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        moverTab === key ? 'bg-amber-400 text-slate-950' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <a
                  href="/companies"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('companies');
                  }}
                  className="text-xs font-semibold text-amber-400 hover:underline"
                >
                  All Companies
                </a>
              </div>

              {(moverTab === 'gainers' || moverTab === 'losers' || moverTab === 'active') && (
                <div className="mt-3 overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="py-2 pr-3">Ticker</th>
                        <th className="py-2 px-3">Security</th>
                        <th className="py-2 px-3 text-right">Last Price</th>
                        <th className="py-2 px-3 text-right">Change</th>
                        <th className="py-2 pl-3 text-right">Turnover</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/80">
                      {(moverTab === 'gainers' ? gainers : moverTab === 'losers' ? losers : mostActive).map((sec) => (
                        <tr key={sec.id} className="hover:bg-slate-800/40">
                          <td className="py-2.5 pr-3">
                            <a
                              href={`/companies/${sec.id}`}
                              onClick={(e) => {
                                e.preventDefault();
                                onNavigatePage(`company:${sec.id}`);
                              }}
                              className="font-mono font-bold text-amber-400 hover:underline"
                            >
                              {sec.ticker}
                            </a>
                          </td>
                          <td className="py-2.5 px-3 text-slate-200">{sec.name}</td>
                          <td className="py-2.5 px-3 text-right font-mono tabular-nums">${sec.price.toFixed(2)}</td>
                          <td
                            className={`py-2.5 px-3 text-right font-mono font-bold tabular-nums ${
                              sec.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                            }`}
                          >
                            {sec.changePct >= 0 ? '+' : ''}
                            {sec.changePct.toFixed(2)}%
                          </td>
                          <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-slate-400">
                            ${sec.volumeUsdM.toFixed(1)}M
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {moverTab === 'ipos' && (
                <div className="mt-3 space-y-2.5 text-xs">
                  {[
                    { ticker: 'AFQM', name: 'AfriQuantX Liquidity Mesh Ltd', track: 'Dual JSE/LSE Main Board', raise: 'ZAR 950M · 4.5x Booked' },
                    { ticker: 'KGHY', name: 'Kalahari Green Hydrogen & Lithium', track: 'JSE Main Board', raise: 'ZAR 1.40B · Bookbuilding' },
                    { ticker: 'SHTL', name: 'Sahara Telecom Fiber Mesh NG', track: 'NGX Main Board', raise: 'NGN 45B · Allotment Live' },
                  ].map((ipo) => (
                    <div key={ipo.ticker} className="flex items-center justify-between rounded-lg bg-slate-950/70 p-3">
                      <div>
                        <span className="font-mono font-bold text-amber-400">{ipo.ticker}</span>
                        <span className="ml-2 font-semibold text-white">{ipo.name}</span>
                        <div className="text-slate-400 mt-0.5">{ipo.track}</div>
                      </div>
                      <a
                        href="/ipo-listings"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigatePage('ipo-listings');
                        }}
                        className="font-mono font-semibold text-emerald-400 hover:underline"
                      >
                        {ipo.raise}
                      </a>
                    </div>
                  ))}
                </div>
              )}

              {moverTab === 'news' && (
                <div className="mt-3 space-y-2.5 text-xs">
                  {OFFICIAL_EXCHANGE_ANNOUNCEMENTS.slice(0, 4).map((ann) => (
                    <div key={ann.id} className="rounded-lg bg-slate-950/70 p-3">
                      <div className="flex items-center justify-between text-slate-400">
                        <span className="font-semibold text-amber-400">{ann.category}</span>
                        <span className="font-mono">{ann.date}</span>
                      </div>
                      <a
                        href="/news"
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigatePage('news');
                        }}
                        className="mt-1 block font-semibold text-white hover:underline"
                      >
                        {ann.title}
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 2B. SIX CORE EXCHANGE PILLARS & GLOBAL BENCHMARKS */}
      <section className="py-12 sm:py-16 bg-white px-4 sm:px-8 border-b border-slate-200">
        <div className="max-w-7xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-600">Exchange Architecture</span>
              <h2 className="mt-1 text-2xl sm:text-4xl font-extrabold text-slate-950 tracking-tight">
                Six Core Stock Exchange Pillars
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-xl">
              Every capability required for transparent capital formation, institutional brokerage, listed company disclosures, and regulated clearing.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              { num: '01', title: 'Market Intelligence', desc: 'Live indices, Level-2 order books, historical OHLCV charts, FX rates, and corporate actions.', page: 'markets', icon: BarChart3 },
              { num: '02', title: 'Trading & Investment', desc: 'Market, Limit, and Stop orders routed through licensed trading members with T+0/T+2 settlement.', page: 'trading', icon: TrendingUp },
              { num: '03', title: 'Listed Companies & IPOs', desc: '6 listing segments, financial statements, downloadable reports, and interactive IPO bookbuilding.', page: 'companies', icon: Building2 },
              { num: '04', title: 'Investor & Education Portal', desc: 'Watchlists, dividend projections, tax reports, terminology dictionary, and $100k Virtual Simulator.', page: 'education', icon: BookOpen },
              { num: '05', title: 'Market Regulation & Surveillance', desc: 'AI-assisted anomaly & spoofing detection, insider window monitoring, trading halts, and rulebooks.', page: 'regulation', icon: ShieldAlert },
              { num: '06', title: 'Digital Infrastructure & Open API', desc: 'Broker member portals, ESG centre, Open Market Data APIs, MFA/RBAC, and high-availability rails.', page: 'developers', icon: Code2 },
            ].map((pillar) => (
              <a
                key={pillar.num}
                href={`/${pillar.page}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage(pillar.page);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-5 hover:bg-white hover:border-slate-300 hover:shadow-md transition flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-600">
                    <span>PILLAR {pillar.num}</span>
                    <pillar.icon className="w-4 h-4 text-slate-700" />
                  </div>
                  <h3 className="mt-2 text-lg font-bold text-slate-950">{pillar.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{pillar.desc}</p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-slate-900">
                  Open {pillar.title} <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </a>
            ))}
          </div>

          <div className="rounded-xl bg-slate-950 text-white p-5">
            <div className="text-xs font-mono uppercase tracking-wider text-amber-400 mb-3">
              Engineered Against Global Stock Exchange Standards
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
              {INTERNATIONAL_BENCHMARKS.map((bm) => (
                <div key={bm.code} className="rounded-lg bg-slate-900 p-3 border border-slate-800">
                  <div className="font-mono font-bold text-white">{bm.name} ({bm.code})</div>
                  <p className="mt-1 text-slate-400">{bm.strength}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. PARTNER & UNICORN LOGOS SECTION */}
      <section className="w-full space-y-0">
        <PlatformVideoPlayerSection videoId="M-QFGiwUCPA" />
        <AfricanPartnersMarquee />
      </section>

      {/* 4. RHYTHMIC FULL-BLEED SECTION 1: STATS & CLEARING METRICS (SOFT LIGHT GREY #F5F5F7) */}
      <section className="py-16 sm:py-24 bg-[#F5F5F7] px-6 sm:px-8 w-full">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#0666EB]">
              INSTITUTIONAL CLEARING SCALE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0A0A0A] tracking-tight">
              Built for speed, security, and institutional scale.
            </h2>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <div className="p-6 rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-2">
              <span className="text-3xl sm:text-4xl font-black text-[#0A0A0A] tracking-tight">$42.8B+</span>
              <span className="text-xs font-semibold text-[#6E737B] block uppercase tracking-wider">ASSETS UNDER MANAGEMENT</span>
            </div>
            <div className="p-6 rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-2">
              <span className="text-3xl sm:text-4xl font-black text-[#10B981] tracking-tight">300k+</span>
              <span className="text-xs font-semibold text-[#6E737B] block uppercase tracking-wider">ACTIVE INVESTORS</span>
            </div>
            <div className="p-6 rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-2">
              <span className="text-3xl sm:text-4xl font-black text-[#0666EB] tracking-tight">14</span>
              <span className="text-xs font-semibold text-[#6E737B] block uppercase tracking-wider">AFRICAN EXCHANGES</span>
            </div>
            <div className="p-6 rounded-2xl bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-2">
              <span className="text-3xl sm:text-4xl font-black text-[#0A0A0A] tracking-tight">99.99%</span>
              <span className="text-xs font-semibold text-[#6E737B] block uppercase tracking-wider">CLEARING UPTIME</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WHY AFRIQUANTX — 3 EQUAL-WIDTH FEATURE CARDS (WHITE SECTION) */}
      <section className="py-16 sm:py-24 px-6 sm:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0A0A0A] tracking-tight">
            Every tool you need to build serious wealth.
          </h2>
          <p className="text-base sm:text-lg text-[#6E737B]">
            Built for institutional execution across global and African markets.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-[#F5F5F7] rounded-2xl p-6 sm:p-8 shadow-[0_4px_24px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all duration-300 space-y-5 group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-xl bg-[#0A0A0A] text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                <Cpu className="w-7 h-7 text-[#0666EB]"/>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-[#0A0A0A] tracking-tight">Quantitative Intelligence</h3>
                <p className="text-sm text-[#6E737B] leading-relaxed">
                  Models process 1.4B daily signals across NGX, JSE, NSE, and LSE.
                </p>
              </div>
            </div>
            <button 
              onClick={onNavigateToAuth}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#0A0A0A] group-hover:text-[#0666EB] transition-colors pt-4"
            >
              <span>Get Started</span> <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform"/>
            </button>
          </div>

          <div className="bg-[#F5F5F7] rounded-2xl p-6 sm:p-8 shadow-[0_4px_24px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all duration-300 space-y-5 group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-xl bg-[#0A0A0A] text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                <PieChart className="w-7 h-7 text-[#10B981]"/>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-[#0A0A0A] tracking-tight">Fractional Pre-IPOs</h3>
                <p className="text-sm text-[#6E737B] leading-relaxed">
                  Fractional private equity in top African tech companies from $10.
                </p>
              </div>
            </div>
            <button 
              onClick={onNavigateToAuth}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#0A0A0A] group-hover:text-[#10B981] transition-colors pt-4"
            >
              <span>View Opportunities</span> <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform"/>
            </button>
          </div>

          <div className="bg-[#F5F5F7] rounded-2xl p-6 sm:p-8 shadow-[0_4px_24px_rgba(0,0,0,0.04)] hover:shadow-xl transition-all duration-300 space-y-5 group flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-14 h-14 rounded-xl bg-[#0A0A0A] text-white flex items-center justify-center group-hover:scale-110 transition-transform">
                <Globe className="w-7 h-7 text-[#7C4DFF]"/>
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-bold text-[#0A0A0A] tracking-tight">Multi-Currency Wallet</h3>
                <p className="text-sm text-[#6E737B] leading-relaxed">
                  Hold, convert, and settle NGN, ZAR, KES, EUR, GBP, and USD instantly.
                </p>
              </div>
            </div>
            <button 
              onClick={onNavigateToAuth}
              className="inline-flex items-center gap-2 text-sm font-bold text-[#0A0A0A] group-hover:text-[#7C4DFF] transition-colors pt-4"
            >
              <span>Explore Multi-Currency</span> <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform"/>
            </button>
          </div>

        </div>
      </section>

      {/* 6. REAL-TIME PORTFOLIO COMMAND */}
      <RealTimePortfolioCommand onNavigateToAuth={onNavigateToAuth} />

      {/* 7. PLAN TIERS GRID (STANDARD, PLUS, PREMIUM, METAL, ULTRA — REVOLUT ARCHETYPE) */}
      <section id="account-plans" className="py-16 sm:py-24 px-6 sm:px-8 max-w-7xl mx-auto space-y-12">
        
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0A0A0A] tracking-tight">
            Choose your level of execution.
          </h2>
          <p className="text-base sm:text-lg text-[#6E737B]">
            Accounts ranging from retail access to institutional syndicates.
          </p>
        </div>

        {/* 5-Column Grid on Desktop, Clean Stack on Mobile */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {plans.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <div
                key={plan.id}
                onClick={() => setSelectedPlan(plan.id as any)}
                className={`rounded-2xl p-5 transition-all duration-300 cursor-pointer flex flex-col justify-between relative ${plan.popular ?'bg-black text-white shadow-2xl scale-100 lg:scale-[1.03] z-20' : 'bg-[#F5F5F7] text-[#191C1F] hover:bg-[#EBEBEF] '}`}
              >
                {/* Tier Top Header */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold tracking-tight ${plan.badgeColor}`}>
                      {plan.badge}
                    </span>
                    {plan.popular && (
                      <Star className="w-4 h-4 fill-[#F5A623] text-[#F5A623]"/>
                    )}
                  </div>

                  <div>
                    <h3 className={`text-lg font-extrabold tracking-tight ${plan.popular ?'text-white' : 'text-[#0A0A0A]'}`}>
                      {plan.name}
                    </h3>
                    <p className={`text-xs mt-1 leading-relaxed ${plan.popular ?'text-zinc-400' : 'text-[#6E737B]'}`}>
                      {plan.description}
                    </p>
                  </div>

                  <div className="pt-2">
                    <span className={`text-2xl font-black tracking-tight ${plan.popular ?'text-white' : 'text-[#0A0A0A]'}`}>
                      {plan.price}
                    </span>
                    <span className={`text-xs ${plan.popular ?'text-zinc-400' : 'text-[#6E737B]'}`}>
                      {plan.period}
                    </span>
                  </div>

                  {/* Feature Checklist */}
                  <ul className="space-y-2.5 pt-4 text-xs">
                    {plan.features.map((feat, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2 leading-tight">
                        <Check className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${plan.popular ?'text-[#10B981]' : 'text-[#0666EB]'}`} />
                        <span className={plan.popular ?'text-zinc-300' : 'text-[#4A4D52]'}>
                          {feat}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom CTA Button */}
                <div className="pt-6">
                  <button
                    onClick={onNavigateToAuth}
                    className={`w-full py-3.5 px-4 rounded-full font-bold text-xs tracking-tight transition-all duration-200 hover:scale-[1.02] ${plan.popular ?'bg-white text-black hover:bg-zinc-100 shadow-md' : 'bg-[#0A0A0A] text-white hover:bg-black shadow-sm'}`}
                  >
                    {plan.ctaText}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

      </section>

      {/* 8. AFRIQUANTX INVESTMENT BANK SERVICES SPOTLIGHT */}
      <AfriQuantXInvestmentBankSection onNavigateToAuth={onNavigateToAuth} />

      {/* 9. INTERACTIVE FINTECH GRAPHICS (SECURITY VAULT & CUSTOMER JOURNEY) */}
      <section className="py-16 sm:py-24 px-6 sm:px-8 max-w-7xl mx-auto space-y-12">
        <CustomerJourneyFlow />
        <SecurityVaultCard />
      </section>

      {/* 10. MATERIALIZE / DEMATERIALIZE CARD EXPERIENCE */}
      <MaterializeCardSection onNavigateToAuth={onNavigateToAuth} />

      {/* 11. INVESTOR TESTIMONIALS */}
      <section className="py-16 sm:py-24 px-6 sm:px-8 max-w-7xl mx-auto space-y-12">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-[#0A0A0A] tracking-tight">
            Trusted by 300,000+ investors &amp; funds.
          </h2>
        </div>

        <AnimatedQuoteCarousel 
          quotes={[
            {
              author: 'Tariq Al-Mansoor',
              role: 'Managing Partner',
              company: 'Sahara Capital Dubai',
              quote:'AfriQuantX provided our fund with instant FX clearing and secondary access to Flutterwave pre-IPO equity that was previously unreachable in GCC markets.',
              roi: '+48.2% ROI'
            },
            {
              author: 'Dr. Chioma Nwachukwu',
              role: 'Private Investor',
              company: 'Lagos Tech Angels',
              quote:'The algorithmic quantitative engine auto-rebalanced my portfolio into high-yield sovereign Eurobonds right before interest rate adjustments. Absolute quantitative masterclass.',
              roi: '+22.4% APY'
            },
            {
              author: 'Kofi Mensah',
              role: 'Tech Lead & Angel Investor',
              company: 'Accra Capital',
              quote:'Fractional dual-listed shares across JSE and NGX from a single app. The typography, smooth animations, and kinetic interface polish are world-class.',
              roi: '+34.8% ROI'
            },
            {
              author: 'Elena Rostova',
              role: 'Global Emerging Markets Lead',
              company: 'Helios Fund London',
              quote: 'Executing $10M+ block trades in Pan-African sovereign debt with zero counterparty settlement risk and live quantitative execution metrics.',
              roi: '+19.6% APY'
            }
          ]} 
          autoPlayInterval={5000}
        />
      </section>

      {/* 12. REAL-WORLD ASSET TOKENISATION & COMPLIANCE ARCHITECTURE */}
      <section className="py-16 sm:py-24 bg-[#080A0F] text-white px-6 sm:px-8 w-full">
        <div className="max-w-7xl mx-auto space-y-10">
          <div className="max-w-3xl space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Compliance-First Asset Tokenisation &amp; Digital Capital Markets
            </h2>
            <p className="text-sm sm:text-base text-zinc-400">Separates on-chain registries from legal SPVs across ERC-3643 and L2 rails.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
            <div className="p-6 rounded-2xl bg-neutral-950 space-y-3">
              <h3 className="text-lg font-bold text-white">01. AQX Digital Asset Passports</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">13-stage asset verification covering legal structure, valuation, and data rooms.</p>
            </div>
            <div className="p-6 rounded-2xl bg-neutral-950 space-y-3">
              <h3 className="text-lg font-bold text-white">02. Deterministic &amp; Auditable Math</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">Fixed-point accounting, idempotent subscriptions, payouts, and maker-checker governance.</p>
            </div>
            <div className="p-6 rounded-2xl bg-neutral-950 space-y-3">
              <h3 className="text-lg font-bold text-white">03. Controlled Secondary Transfers</h3>
              <p className="text-sm text-zinc-400 leading-relaxed">Order Book, RFQ, Allowlisted P2P, and admin-approved transfer controls.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 12B. INSTITUTIONAL RWA & PLATFORM FAQ (INDEXABLE RICH SNIPPETS) */}
      <section className="py-16 sm:py-20 bg-white text-[#0A0A0A] px-6 sm:px-8 w-full">
        <div className="max-w-5xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Frequently Asked Questions
            </h2>
            <p className="text-zinc-600 text-sm sm:text-base">
              Everything institutions and private investors need to know about AfriQuantX.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {AFRIQUANTX_FAQS.map((faq) => (
              <article key={faq.question} className="p-6 rounded-2xl bg-zinc-50 space-y-2">
                <h3 className="text-base font-bold text-[#0A0A0A]">{faq.question}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{faq.answer}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 13. FINAL CONTRAST BLACK CTA SECTION */}
      <section className="py-20 sm:py-28 bg-[#000000] text-white px-6 sm:px-8 w-full text-center relative overflow-hidden">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-gradient-to-r from-[#0666EB]/20 to-[#7C4DFF]/20 rounded-full blur-[160px] pointer-events-none"/>

        <div className="max-w-4xl mx-auto space-y-6 relative z-10">
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Tokenise Real-World Value. Invest in Africa&apos;s Real Economy.
          </h2>
          <p className="text-zinc-400 text-sm sm:text-base font-normal">
            AI Intelligence · Digital Assets · Private Markets · Real-World Assets · African Capital.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-4">
            <button 
              onClick={onNavigateToAuth}
              className="w-full sm:w-auto h-[56px] px-8 rounded-full bg-white text-black hover:bg-zinc-100 font-extrabold text-base tracking-tight transition-all duration-200 shadow-[0_4px_30px_rgba(255,255,255,0.2)] hover:scale-[1.02] flex items-center justify-center gap-3"
            >
              <span>Open your account in 3 minutes</span>
              <ArrowRight className="w-5 h-5"/>
            </button>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <SharedFooter onNavigatePage={onNavigatePage} onNavigateToAuth={onNavigateToAuth} />

    </div>
  );
}
