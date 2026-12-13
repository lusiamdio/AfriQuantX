import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ArrowUpRight, Globe2, ShieldCheck } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { LISTED_SECURITIES, MARKET_INDICES } from '../../lib/exchangeData';
import { MagneticButton } from './MagneticButton';

interface PanAfricanHeroSectionProps {
  onNavigateToAuth: () => void;
  onNavigatePage: (page: string) => void;
  onNavigateToDashboard?: () => void;
}

export function PanAfricanHeroSection({
  onNavigateToAuth,
  onNavigatePage,
  onNavigateToDashboard,
}: PanAfricanHeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const heroRef = useRef<HTMLElement>(null);

  const mainIndex = MARKET_INDICES[0];
  const heroSeries = LISTED_SECURITIES[0].priceHistory.slice(-16);

  // Smooth mount count-up for hero market KPIs (no continuous looping)
  const [heroMetrics, setHeroMetrics] = useState({
    indexVal: shouldReduceMotion ? mainIndex.value : 1380,
    volumeB: shouldReduceMotion ? 1.84 : 1.1,
    exchanges: shouldReduceMotion ? 14 : 8,
  });

  useEffect(() => {
    if (shouldReduceMotion) {
      setHeroMetrics({
        indexVal: mainIndex.value,
        volumeB: 1.84,
        exchanges: 14,
      });
      return;
    }

    const duration = 900;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setHeroMetrics({
        indexVal: Number((1380 + (mainIndex.value - 1380) * eased).toFixed(2)),
        volumeB: Number((1.1 + (1.84 - 1.1) * eased).toFixed(2)),
        exchanges: Math.round(8 + 6 * eased),
      });
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [mainIndex.value, shouldReduceMotion]);

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (shouldReduceMotion || !heroRef.current) return;
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const x = (clientX / innerWidth - 0.5) * 14;
    const y = (clientY / innerHeight - 0.5) * 14;
    setParallax({ x: -x, y: -y });
  };

  return (
    <section
      ref={heroRef}
      onMouseMove={handleMouseMove}
      className="relative min-h-[88vh] flex flex-col justify-center bg-[#071426] text-white overflow-hidden selection:bg-[#1769FF] selection:text-white"
    >
      {/* Ambient Midnight Navy & Deep Blue Atmospheric Mesh */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `
            radial-gradient(circle at 76% 36%, rgba(23,105,255,0.18), transparent 52%),
            radial-gradient(circle at 62% 74%, rgba(0,184,138,0.12), transparent 48%),
            radial-gradient(circle at 18% 24%, rgba(215,169,75,0.08), transparent 45%),
            linear-gradient(160deg, #071426 0%, #0B1A30 55%, #101F35 100%)
          `,
        }}
      />

      {/* Precision Coordinate Grid Overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-35"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
          backgroundSize: '42px 42px',
          maskImage: 'radial-gradient(ellipse 90% 80% at 65% 45%, #000 35%, transparent 90%)',
          WebkitMaskImage: 'radial-gradient(ellipse 90% 80% at 65% 45%, #000 35%, transparent 90%)',
        }}
      />

      {/* Hero Split Canvas */}
      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 sm:px-8 pt-28 pb-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
        {/* Left 6 Cols: Authoritative Capital Markets Framing */}
        <div className="lg:col-span-6 space-y-6 text-left">
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.2 }}
            className="flex flex-wrap items-center gap-3 text-xs font-mono uppercase tracking-widest text-[#8B98AA]"
          >
            <span className="text-[#00B88A] font-semibold">Continuous Trading Active</span>
            <span aria-hidden="true">·</span>
            <span>JSE / NGX / NSE / LSE Bridges</span>
          </motion.div>

          <motion.h1
            initial={shouldReduceMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.05 }}
            className="font-extrabold tracking-tight leading-[1.04] text-white"
            style={{ fontSize: 'clamp(2.5rem, 4.5vw, 4.35rem)' }}
          >
            Connecting Capital.{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1769FF] via-[#60A5FA] to-[#00B88A]">
              Creating Opportunity.
            </span>
          </motion.h1>

          <motion.p
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.1 }}
            className="text-base sm:text-lg text-slate-300 font-normal leading-relaxed max-w-xl"
          >
            Direct access to regulated African equities, sovereign Eurobonds, pre-IPO syndicates, and real-time multi-currency settlement infrastructure.
          </motion.p>

          {/* Magnetic CTA Action Row */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.14 }}
            className="flex flex-wrap items-center gap-3.5 pt-2"
          >
            <MagneticButton
              href="/markets"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePage('markets');
              }}
              className="px-7 py-3.5 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] text-white font-bold text-sm sm:text-base tracking-tight transition-all duration-200 shadow-[0_12px_30px_rgba(23,105,255,0.38)] flex items-center justify-center gap-2 group cursor-pointer whitespace-nowrap"
            >
              <span>Explore Markets</span>
              <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
            </MagneticButton>

            <MagneticButton
              href={onNavigateToDashboard ? '/dashboard' : '/auth'}
              onClick={(e) => {
                e.preventDefault();
                if (onNavigateToDashboard) {
                  onNavigateToDashboard();
                } else {
                  onNavigateToAuth();
                }
              }}
              className="px-6 py-3.5 rounded-xl bg-[#101F35]/90 hover:bg-[#152946] text-white font-semibold text-sm sm:text-base tracking-tight hairline-dark transition-colors flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <span>{onNavigateToDashboard ? 'Open Workspace' : 'Become an Investor'}</span>
            </MagneticButton>
          </motion.div>

          {/* Institutional Key Metrics Row (IBM Plex Mono tabular numerals) */}
          <motion.div
            initial={shouldReduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: 0.18 }}
            className="pt-6 grid grid-cols-3 gap-6 max-w-lg"
            style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)' }}
          >
            <div className="pt-5">
              <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
                {heroMetrics.exchanges}
              </div>
              <div className="text-xs text-[#8B98AA] mt-1">Connected Exchanges</div>
            </div>
            <div className="pt-5">
              <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#00B88A]">
                ${heroMetrics.volumeB.toFixed(2)}B
              </div>
              <div className="text-xs text-[#8B98AA] mt-1">24h Cross-Market Vol.</div>
            </div>
            <div className="pt-5">
              <div className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-[#D7A94B]">
                T+0
              </div>
              <div className="text-xs text-[#8B98AA] mt-1">Instant Institutional FX</div>
            </div>
          </motion.div>
        </div>

        {/* Right 6 Cols: Interactive Network Visual + Glassmorphism Live Market Hero Card */}
        <div className="lg:col-span-6 relative flex flex-col items-center justify-center">
          <motion.div
            style={
              shouldReduceMotion
                ? undefined
                : {
                    transform: `translate(${parallax.x}px, ${parallax.y}px)`,
                    transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)',
                  }
            }
            className="w-full max-w-[540px] relative"
          >
            {/* Financial Network Vector Canvas */}
            <svg
              viewBox="0 0 600 420"
              xmlns="http://www.w3.org/2000/svg"
              className="w-full h-auto overflow-visible select-none opacity-95"
              role="img"
              aria-label="Pan-African exchange settlement network"
            >
              <defs>
                <filter id="electricGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <filter id="greenGlow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <g opacity="0.85">
                <path id="hp1" d="M160,195 C255,165 340,210 445,235" fill="none" stroke="rgba(23,105,255,0.42)" strokeWidth="1.6" />
                <path id="hp2" d="M160,195 C240,120 330,75 425,58" fill="none" stroke="rgba(0,184,138,0.42)" strokeWidth="1.6" />
                <path id="hp3" d="M160,195 C120,180 95,180 72,170" fill="none" stroke="rgba(215,169,75,0.38)" strokeWidth="1.4" />
                <path id="hp4" d="M160,195 C200,280 245,335 280,378" fill="none" stroke="rgba(0,184,138,0.42)" strokeWidth="1.6" />
                <path id="hp5" d="M445,235 C455,175 442,115 425,58" fill="none" stroke="rgba(23,105,255,0.4)" strokeWidth="1.5" />
                <path id="hp6" d="M445,235 C385,305 335,345 280,378" fill="none" stroke="rgba(0,184,138,0.4)" strokeWidth="1.5" />
                <path id="hp7" d="M135,55 C240,48 335,48 425,58" fill="none" stroke="rgba(23,105,255,0.35)" strokeWidth="1.4" />
                <path id="hp8" d="M135,55 C142,115 150,152 160,195" fill="none" stroke="rgba(0,184,138,0.35)" strokeWidth="1.4" />
              </g>

              {!shouldReduceMotion && (
                <g>
                  <circle r="3.4" fill="#1769FF" filter="url(#electricGlow)">
                    <animateMotion dur="5.8s" repeatCount="indefinite" begin="0.1s">
                      <mpath href="#hp1" />
                    </animateMotion>
                  </circle>
                  <circle r="3.4" fill="#00B88A" filter="url(#greenGlow)">
                    <animateMotion dur="6.4s" repeatCount="indefinite" begin="0.8s">
                      <mpath href="#hp2" />
                    </animateMotion>
                  </circle>
                  <circle r="3.2" fill="#00B88A" filter="url(#greenGlow)">
                    <animateMotion dur="7.1s" repeatCount="indefinite" begin="1.2s">
                      <mpath href="#hp4" />
                    </animateMotion>
                  </circle>
                  <circle r="3.2" fill="#1769FF" filter="url(#electricGlow)">
                    <animateMotion dur="6.2s" repeatCount="indefinite" begin="0.4s">
                      <mpath href="#hp5" />
                    </animateMotion>
                  </circle>
                  <circle r="3.0" fill="#D7A94B">
                    <animateMotion dur="5.5s" repeatCount="indefinite" begin="1.4s">
                      <mpath href="#hp7" />
                    </animateMotion>
                  </circle>
                </g>
              )}

              {/* Financial Centre Nodes (clean static glow halos, no ping confetti) */}
              <g fontFamily="IBM Plex Mono, monospace" fontSize="11" fontWeight="700" fill="#E2E8F0">
                <g transform="translate(160,195)">
                  <circle r="16" fill="#1769FF" opacity="0.22" />
                  <circle r="6.5" fill="#1769FF" filter="url(#electricGlow)" />
                  <circle r="2.5" fill="#071426" />
                  <text x="12" y="-12" fill="#60A5FA">Lagos [NGX]</text>
                </g>

                <g transform="translate(445,235)">
                  <circle r="16" fill="#00B88A" opacity="0.22" />
                  <circle r="6.5" fill="#00B88A" filter="url(#greenGlow)" />
                  <circle r="2.5" fill="#071426" />
                  <text x="12" y="-12" fill="#00B88A">Nairobi [NSE]</text>
                </g>

                <g transform="translate(280,378)">
                  <circle r="16" fill="#00B88A" opacity="0.22" />
                  <circle r="6.5" fill="#00B88A" filter="url(#greenGlow)" />
                  <circle r="2.5" fill="#071426" />
                  <text x="14" y="4" fill="#00B88A">Johannesburg [JSE]</text>
                </g>

                <g transform="translate(425,58)">
                  <circle r="13" fill="#1769FF" opacity="0.2" />
                  <circle r="5.5" fill="#1769FF" />
                  <text x="12" y="-8">Cairo [EGX]</text>
                </g>

                <g transform="translate(135,55)">
                  <circle r="12" fill="#D7A94B" opacity="0.2" />
                  <circle r="5" fill="#D7A94B" />
                  <text x="-82" y="-8">Casablanca [CSE]</text>
                </g>

                <g transform="translate(72,170)">
                  <circle r="10" fill="#00B88A" opacity="0.2" />
                  <circle r="4.5" fill="#00B88A" />
                  <text x="-48" y="-8">Accra</text>
                </g>
              </g>
            </svg>

            {/* Glassmorphism Market Performance Hero Card */}
            <motion.div
              initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25, delay: 0.16 }}
              className="glass-card-dark rounded-2xl p-5 sm:p-6 mt-2"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-[#8B98AA]">
                    <Globe2 className="w-3.5 h-3.5 text-[#1769FF]" aria-hidden="true" />
                    <span>{mainIndex.symbol} · Main Benchmark</span>
                  </div>
                  <div className="mt-1.5 flex items-baseline gap-3">
                    <span className="font-mono text-2xl sm:text-3xl font-bold tabular-nums text-white">
                      {heroMetrics.indexVal.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                    </span>
                    <span className="font-mono text-xs font-bold tabular-nums text-[#00B88A] inline-flex items-center gap-0.5">
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                      +{mainIndex.changePct.toFixed(2)}%
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-[11px] text-[#8B98AA] block">Daily Volume</span>
                  <span className="font-mono text-sm font-bold tabular-nums text-white">
                    ${heroMetrics.volumeB.toFixed(2)}B
                  </span>
                </div>
              </div>

              {/* Embedded Smooth Performance Sparkline */}
              <div className="h-20 w-full mt-3">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={heroSeries}>
                    <defs>
                      <linearGradient id="heroChartGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1769FF" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#1769FF" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <Area
                      type="monotone"
                      dataKey="close"
                      stroke="#1769FF"
                      strokeWidth={2}
                      fill="url(#heroChartGrad)"
                      isAnimationActive={!shouldReduceMotion}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-3 pt-3 flex items-center justify-between text-[11px] text-[#8B98AA]" style={{ boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.08)' }}>
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00B88A]" aria-hidden="true" />
                  Indicative Benchmark Feed
                </span>
                <a
                  href="/markets"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigatePage('markets');
                  }}
                  className="font-semibold text-[#1769FF] hover:text-white transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Full Terminal</span>
                  <ArrowRight className="w-3 h-3" />
                </a>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
