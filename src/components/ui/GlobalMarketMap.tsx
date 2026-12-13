import React, { useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, Globe2 } from 'lucide-react';

interface GlobalMarketMapProps {
  onNavigatePage: (page: string) => void;
}

interface MarketHub {
  id: string;
  code: string;
  city: string;
  country: string;
  exchange: string;
  indexValue: string;
  changePct: number;
  dailyVolume: string;
  settlementRail: string;
  x: number;
  y: number;
  tier: 'primary' | 'global';
}

const MARKET_HUBS: MarketHub[] = [
  {
    id: 'nyc',
    code: 'NASDAQ / NYSE',
    city: 'New York',
    country: 'United States',
    exchange: 'North American ADR & Liquidity Bridge',
    indexValue: '19,842.10',
    changePct: 0.94,
    dailyVolume: '$4.2B AQX-ADR',
    settlementRail: 'DTCC / USD Wire',
    x: 195,
    y: 165,
    tier: 'global',
  },
  {
    id: 'lon',
    code: 'LSE',
    city: 'London',
    country: 'United Kingdom',
    exchange: 'London Dual-Listed Africa Desk',
    indexValue: '8,412.60',
    changePct: 0.58,
    dailyVolume: '$1.9B Cross-List',
    settlementRail: 'CREST / GBP-USD',
    x: 430,
    y: 118,
    tier: 'global',
  },
  {
    id: 'cas',
    code: 'CSE',
    city: 'Casablanca',
    country: 'Morocco',
    exchange: 'Casablanca Stock Exchange',
    indexValue: '14,225.40',
    changePct: 0.87,
    dailyVolume: '$195M Daily',
    settlementRail: 'Maroclear MAD',
    x: 416,
    y: 192,
    tier: 'primary',
  },
  {
    id: 'cai',
    code: 'EGX',
    city: 'Cairo',
    country: 'Egypt',
    exchange: 'The Egyptian Exchange',
    indexValue: '30,618.20',
    changePct: 1.42,
    dailyVolume: '$340M Daily',
    settlementRail: 'MCDR EGP',
    x: 525,
    y: 205,
    tier: 'primary',
  },
  {
    id: 'los',
    code: 'NGX',
    city: 'Lagos',
    country: 'Nigeria',
    exchange: 'Nigerian Exchange Group',
    indexValue: '98,425.10',
    changePct: 1.94,
    dailyVolume: '$412M Daily',
    settlementRail: 'CSCS T+0 / NGN',
    x: 454,
    y: 280,
    tier: 'primary',
  },
  {
    id: 'nbo',
    code: 'NSE',
    city: 'Nairobi',
    country: 'Kenya',
    exchange: 'Nairobi Securities Exchange',
    indexValue: '1,912.65',
    changePct: 1.15,
    dailyVolume: '$228M Daily',
    settlementRail: 'CDSC KES / M-Pesa',
    x: 545,
    y: 306,
    tier: 'primary',
  },
  {
    id: 'jnb',
    code: 'JSE',
    city: 'Johannesburg',
    country: 'South Africa',
    exchange: 'Johannesburg Stock Exchange',
    indexValue: '86,210.45',
    changePct: 1.38,
    dailyVolume: '$890M Daily',
    settlementRail: 'Strate ZAR T+0',
    x: 505,
    y: 405,
    tier: 'primary',
  },
  {
    id: 'sin',
    code: 'SGX',
    city: 'Singapore',
    country: 'Singapore',
    exchange: 'ASEAN Capital & Sovereign Corridor',
    indexValue: '3,785.90',
    changePct: 0.72,
    dailyVolume: '$1.3B Asia Flow',
    settlementRail: 'CDP SGD / USD',
    x: 745,
    y: 295,
    tier: 'global',
  },
];

const CONNECTIONS: Array<[string, string, string]> = [
  ['los', 'jnb', 'M454,280 Q475,345 505,405'],
  ['los', 'nbo', 'M454,280 Q500,282 545,306'],
  ['nbo', 'jnb', 'M545,306 Q536,365 505,405'],
  ['cai', 'nbo', 'M525,205 Q544,255 545,306'],
  ['cas', 'los', 'M416,192 Q426,238 454,280'],
  ['lon', 'cas', 'M430,118 Q421,154 416,192'],
  ['lon', 'los', 'M430,118 Q434,200 454,280'],
  ['nyc', 'lon', 'M195,165 Q315,105 430,118'],
  ['nyc', 'los', 'M195,165 Q325,220 454,280'],
  ['nbo', 'sin', 'M545,306 Q648,265 745,295'],
  ['jnb', 'sin', 'M505,405 Q645,365 745,295'],
];

export function GlobalMarketMap({ onNavigatePage }: GlobalMarketMapProps) {
  const shouldReduceMotion = useReducedMotion();
  const [selectedHubId, setSelectedHubId] = useState<string>('los');
  const [hoveredHubId, setHoveredHubId] = useState<string | null>(null);

  const activeHub =
    MARKET_HUBS.find((h) => h.id === (hoveredHubId || selectedHubId)) ?? MARKET_HUBS[4];

  return (
    <section className="py-16 sm:py-20 bg-[#071426] text-white px-4 sm:px-8 relative overflow-hidden">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#1769FF]">
              Cross-Border Liquidity Architecture
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white">
              Global Capital Connectivity Network
            </h2>
            <p className="text-sm text-[#8B98AA]">
              Inspect interconnected Pan-African exchanges and global clearing corridors. Hover or select any exchange hub for live session benchmarks.
            </p>
          </div>
          <a
            href="/markets"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('markets');
            }}
            className="inline-flex items-center gap-2 text-xs font-bold text-[#1769FF] hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Open Multi-Venue Order Book</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive SVG Connectivity World Grid */}
          <div className="lg:col-span-8 rounded-2xl glass-card-dark p-4 sm:p-6 relative overflow-hidden">
            <div className="flex items-center justify-between text-[11px] font-mono text-[#8B98AA] mb-3">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Globe2 className="w-3.5 h-3.5 text-[#1769FF]" />
                Interactive Financial Nodes · Indicative Corridor Flow
              </span>
              <span>8 Connected Venues</span>
            </div>

            <div className="relative w-full aspect-[16/9]">
              <svg
                viewBox="0 0 900 470"
                className="w-full h-full select-none"
                role="img"
                aria-label="Global stock exchange connectivity network map"
              >
                <defs>
                  <linearGradient id="arcElectric" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#1769FF" stopOpacity="0.25" />
                    <stop offset="50%" stopColor="#00B88A" stopOpacity="0.75" />
                    <stop offset="100%" stopColor="#1769FF" stopOpacity="0.25" />
                  </linearGradient>
                  <filter id="hubGlow" x="-40%" y="-40%" width="180%" height="180%">
                    <feGaussianBlur stdDeviation="4" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Subtle Latitude / Longitude Coordinate Mesh */}
                <g stroke="rgba(255,255,255,0.05)" strokeWidth="1">
                  {[90, 180, 270, 360].map((y) => (
                    <line key={`h-${y}`} x1="20" y1={y} x2="880" y2={y} />
                  ))}
                  {[150, 300, 450, 600, 750].map((x) => (
                    <line key={`v-${x}`} x1={x} y1="20" x2={x} y2="450" />
                  ))}
                </g>

                {/* Stylized Continental Silhouettes (Americas, Europe/Africa, Asia-Pacific) */}
                <g fill="rgba(255,255,255,0.045)" stroke="rgba(255,255,255,0.08)" strokeWidth="1">
                  {/* North & South America */}
                  <path d="M110,95 L235,85 L265,155 L210,220 L255,280 L235,405 L185,410 L175,300 L145,235 L95,165 Z" />
                  {/* Europe */}
                  <path d="M395,72 L520,68 L545,135 L465,148 L405,140 Z" />
                  {/* Africa */}
                  <path d="M392,165 L525,162 L578,245 L555,345 L505,425 L462,415 L445,320 L388,262 Z" />
                  {/* Asia / Singapore Corridor */}
                  <path d="M555,95 L815,92 L835,235 L760,315 L695,280 L615,245 L555,180 Z" />
                </g>

                {/* Connection Arcs + Traveling Data Pulses */}
                {CONNECTIONS.map(([from, to, d], idx) => {
                  const isHighlighted =
                    activeHub.id === from || activeHub.id === to;
                  const pathId = `corridor-${idx}`;
                  return (
                    <g key={pathId}>
                      <path
                        id={pathId}
                        d={d}
                        fill="none"
                        stroke={isHighlighted ? '#1769FF' : 'url(#arcElectric)'}
                        strokeWidth={isHighlighted ? 2.1 : 1.1}
                        strokeOpacity={isHighlighted ? 0.95 : 0.45}
                      />
                      {!shouldReduceMotion && (
                        <circle
                          r={isHighlighted ? 3.4 : 2.2}
                          fill={isHighlighted ? '#00B88A' : '#1769FF'}
                          filter="url(#hubGlow)"
                        >
                          <animateMotion
                            dur={`${4.5 + (idx % 4) * 1.1}s`}
                            repeatCount="indefinite"
                            begin={`${(idx * 0.45) % 3}s`}
                          >
                            <mpath href={`#${pathId}`} />
                          </animateMotion>
                        </circle>
                      )}
                    </g>
                  );
                })}

                {/* Interactive Exchange Hub Nodes */}
                {MARKET_HUBS.map((hub) => {
                  const isSelected = hub.id === activeHub.id;
                  const nodeColor =
                    hub.tier === 'primary' ? '#00B88A' : '#1769FF';
                  return (
                    <g
                      key={hub.id}
                      transform={`translate(${hub.x}, ${hub.y})`}
                      onMouseEnter={() => setHoveredHubId(hub.id)}
                      onMouseLeave={() => setHoveredHubId(null)}
                      onClick={() => setSelectedHubId(hub.id)}
                      className="cursor-pointer"
                      role="button"
                      tabIndex={0}
                      aria-label={`${hub.city} ${hub.code} Exchange Hub`}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedHubId(hub.id);
                        }
                      }}
                    >
                      <circle
                        r={isSelected ? 17 : 12}
                        fill={nodeColor}
                        opacity={isSelected ? 0.24 : 0.12}
                      />
                      <circle
                        r={isSelected ? 7.5 : 5.5}
                        fill={nodeColor}
                        filter="url(#hubGlow)"
                      />
                      <circle r={2.5} fill="#071426" />
                      <text
                        x={hub.id === 'cas' || hub.id === 'nyc' ? -12 : 12}
                        y={-10}
                        textAnchor={hub.id === 'cas' || hub.id === 'nyc' ? 'end' : 'start'}
                        fill={isSelected ? '#FFFFFF' : '#CBD5E1'}
                        fontSize="11.5"
                        fontWeight={isSelected ? '700' : '600'}
                        fontFamily="IBM Plex Mono, monospace"
                      >
                        {hub.city} [{hub.code.split(' ')[0]}]
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Right Selected Hub Telemetry Card */}
          <div className="lg:col-span-4 flex flex-col justify-between gap-4">
            <motion.div
              key={activeHub.id}
              initial={shouldReduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="rounded-2xl glass-card-dark p-6 flex-1 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#1769FF]">
                    {activeHub.code} · {activeHub.country}
                  </span>
                  <span className="text-[11px] font-mono text-[#00B88A]">
                    Connected
                  </span>
                </div>

                <div>
                  <h3 className="text-2xl font-extrabold text-white tracking-tight">
                    {activeHub.city}
                  </h3>
                  <p className="text-xs text-[#8B98AA] mt-1">{activeHub.exchange}</p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="rounded-xl bg-[#071426]/80 p-3.5 hairline-dark">
                    <span className="text-[11px] text-[#8B98AA] block">Flagship Benchmark</span>
                    <span className="font-mono font-bold text-base tabular-nums text-white mt-0.5 block">
                      {activeHub.indexValue}
                    </span>
                    <span className="font-mono text-xs font-semibold text-[#00B88A]">
                      +{activeHub.changePct.toFixed(2)}%
                    </span>
                  </div>
                  <div className="rounded-xl bg-[#071426]/80 p-3.5 hairline-dark">
                    <span className="text-[11px] text-[#8B98AA] block">Daily Volume</span>
                    <span className="font-mono font-bold text-base tabular-nums text-white mt-0.5 block">
                      {activeHub.dailyVolume}
                    </span>
                    <span className="text-[11px] text-[#8B98AA]">Indicative Flow</span>
                  </div>
                </div>

                <div className="rounded-xl bg-[#071426]/80 p-3.5 hairline-dark text-xs">
                  <span className="text-[#8B98AA] block">Clearing & Settlement Rail</span>
                  <span className="font-mono font-semibold text-white mt-0.5 block">
                    {activeHub.settlementRail}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <div className="grid grid-cols-4 gap-1.5">
                  {MARKET_HUBS.slice(0, 8).map((hub) => (
                    <button
                      key={hub.id}
                      type="button"
                      onClick={() => setSelectedHubId(hub.id)}
                      className={`py-1.5 rounded-lg text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                        hub.id === activeHub.id
                          ? 'bg-[#1769FF] text-white'
                          : 'bg-white/5 text-slate-300 hover:bg-white/10'
                      }`}
                    >
                      {hub.code.split(' ')[0]}
                    </button>
                  ))}
                </div>

                <a
                  href="/markets"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('markets');
                  }}
                  className="w-full py-3 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] text-white font-bold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Inspect {activeHub.city} Market Data</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
