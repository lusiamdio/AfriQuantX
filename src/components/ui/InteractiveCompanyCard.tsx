import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, TrendingDown, TrendingUp } from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import type { ListedSecurity } from '../../lib/exchangeData';

interface InteractiveCompanyCardProps {
  security: ListedSecurity;
  onSelectCompany: (companyId: string) => void;
  isCompared?: boolean;
  onToggleCompare?: (companyId: string) => void;
  variant?: 'dark' | 'light';
}

/**
 * Interactive Listed Company Card:
 * - Subtle lift + border illumination on hover
 * - Stock price emphasis in IBM Plex Mono tabular numerals
 * - Animated inline Recharts mini-sparkline
 * - Hover reveal of P/E, Dividend Yield, and Market Cap metrics
 * - Forward arrow motion on hover
 */
export function InteractiveCompanyCard({
  security,
  onSelectCompany,
  isCompared = false,
  onToggleCompare,
  variant = 'dark',
}: InteractiveCompanyCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const isPositive = security.changePct >= 0;
  const strokeColor = isPositive ? '#00B88A' : '#E84B55';
  const sparkData = security.priceHistory.slice(-14);

  const isDark = variant === 'dark';

  return (
    <motion.article
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      className={`group rounded-2xl p-5 flex flex-col justify-between space-y-4 ${
        isDark
          ? 'glass-card-dark text-white'
          : 'glass-card-light text-[#071426]'
      }`}
    >
      {/* Top Row: Ticker Identity + Optional Compare Button */}
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono font-bold text-xs shrink-0 transition-colors ${
                isDark
                  ? 'bg-[#1769FF]/15 text-[#1769FF] group-hover:bg-[#1769FF] group-hover:text-white'
                  : 'bg-[#071426] text-white group-hover:bg-[#1769FF]'
              }`}
            >
              {security.ticker.slice(0, 5)}
            </div>
            <div className="min-w-0">
              <h3
                className={`text-sm font-bold truncate ${
                  isDark ? 'text-white' : 'text-[#071426]'
                }`}
              >
                {security.name}
              </h3>
              <p className="text-xs text-[#8B98AA] truncate">
                {security.exchange} · {security.sector} · {security.country}
              </p>
            </div>
          </div>

          {onToggleCompare && (
            <button
              type="button"
              onClick={() => onToggleCompare(security.id)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors cursor-pointer shrink-0 ${
                isCompared
                  ? 'bg-[#1769FF] text-white'
                  : isDark
                    ? 'bg-white/5 text-slate-300 hover:bg-white/10'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {isCompared ? 'Comparing' : 'Compare'}
            </button>
          )}
        </div>

        {/* Highlighted Price + Mini Sparkline */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div>
            <div
              className={`text-2xl font-bold font-mono tabular-nums transition-colors ${
                isHovered
                  ? 'text-[#1769FF]'
                  : isDark
                    ? 'text-white'
                    : 'text-[#071426]'
              }`}
            >
              ${security.price.toFixed(2)}
            </div>
            <div
              className={`text-xs font-mono font-semibold tabular-nums inline-flex items-center gap-1 mt-0.5 ${
                isPositive ? 'text-[#00B88A]' : 'text-[#E84B55]'
              }`}
            >
              {isPositive ? (
                <TrendingUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              {isPositive ? '+' : ''}
              {security.changePct.toFixed(2)}% Today
            </div>
          </div>

          <div className="w-28 h-12 shrink-0 opacity-85 group-hover:opacity-100 transition-opacity">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData}>
                <Area
                  type="monotone"
                  dataKey="close"
                  stroke={strokeColor}
                  strokeWidth={isHovered ? 2.4 : 1.75}
                  fill={strokeColor}
                  fillOpacity={isHovered ? 0.22 : 0.1}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Summary Description */}
        <p
          className={`text-xs leading-relaxed line-clamp-2 ${
            isDark ? 'text-slate-300/80' : 'text-slate-600'
          }`}
        >
          {security.description}
        </p>

        {/* Fundamentals Strip (highlights cleanly on hover) */}
        <div
          className={`grid grid-cols-3 gap-2 pt-3 text-xs font-mono tabular-nums transition-opacity duration-200 ${
            isHovered ? 'opacity-100' : 'opacity-80'
          }`}
          style={{
            boxShadow: isDark
              ? 'inset 0 1px 0 rgba(255,255,255,0.06)'
              : 'inset 0 1px 0 rgba(7,20,38,0.07)',
          }}
        >
          <div>
            <span className="text-[11px] font-sans text-[#8B98AA] block">Market Cap</span>
            <span className={`font-bold ${isDark ? 'text-white' : 'text-[#071426]'}`}>
              ${security.marketCapUsdB.toFixed(2)}B
            </span>
          </div>
          <div>
            <span className="text-[11px] font-sans text-[#8B98AA] block">P/E Ratio</span>
            <span className={`font-bold ${isDark ? 'text-white' : 'text-[#071426]'}`}>
              {security.peRatio > 0 ? `${security.peRatio.toFixed(1)}x` : 'Fixed'}
            </span>
          </div>
          <div>
            <span className="text-[11px] font-sans text-[#8B98AA] block">Div Yield</span>
            <span className="font-bold text-[#00B88A]">
              {security.dividendYieldPct.toFixed(2)}%
            </span>
          </div>
        </div>
      </div>

      {/* Footer Link with Forward Arrow Slide */}
      <div
        className="flex items-center justify-between pt-3 text-xs"
        style={{
          boxShadow: isDark
            ? 'inset 0 1px 0 rgba(255,255,255,0.06)'
            : 'inset 0 1px 0 rgba(7,20,38,0.07)',
        }}
      >
        <span className="text-[#8B98AA] font-mono text-[11px]">
          {security.segment} · ESG {security.esgGrade}
        </span>
        <a
          href={`/companies/${encodeURIComponent(security.id)}`}
          onClick={(e) => {
            e.preventDefault();
            onSelectCompany(security.id);
          }}
          className="inline-flex items-center gap-1 font-bold text-[#1769FF] hover:underline cursor-pointer"
        >
          <span>Company Profile</span>
          <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
        </a>
      </div>
    </motion.article>
  );
}
