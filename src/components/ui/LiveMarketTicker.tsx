import React, { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowDownRight, ArrowUpRight, PauseCircle } from 'lucide-react';
import { LISTED_SECURITIES, MARKET_INDICES } from '../../lib/exchangeData';

interface LiveMarketTickerProps {
  onNavigatePage?: (page: string) => void;
}

interface TickerEntry {
  id: string;
  symbol: string;
  label: string;
  price: number;
  changePct: number;
  isIndex: boolean;
}

export function LiveMarketTicker({ onNavigatePage }: LiveMarketTickerProps) {
  const shouldReduceMotion = useReducedMotion();
  const [hovered, setHovered] = useState(false);

  const initialItems: TickerEntry[] = useMemo(() => {
    const indices = MARKET_INDICES.slice(0, 4).map((idx) => ({
      id: `idx:${idx.symbol}`,
      symbol: idx.symbol,
      label: idx.name,
      price: idx.value,
      changePct: idx.changePct,
      isIndex: true,
    }));
    const equities = LISTED_SECURITIES.map((sec) => ({
      id: sec.id,
      symbol: sec.ticker,
      label: sec.exchange,
      price: sec.price,
      changePct: sec.changePct,
      isIndex: false,
    }));
    return [...indices, ...equities];
  }, []);

  const [entries, setEntries] = useState<TickerEntry[]>(initialItems);
  const [flashId, setFlashId] = useState<string | null>(null);

  // Periodic realistic quote updates (updates one instrument cleanly every 4.2s when active)
  useEffect(() => {
    if (shouldReduceMotion || hovered) return;
    let pointer = 0;
    const timer = window.setInterval(() => {
      setEntries((prev) => {
        const target = prev[pointer % prev.length];
        if (!target) return prev;
        const stepFactor = ((pointer % 3) - 1) * 0.0014 || 0.0011;
        const updatedPrice = Number((target.price * (1 + stepFactor)).toFixed(2));
        const updatedChange = Number((target.changePct + stepFactor * 100).toFixed(2));
        setFlashId(target.id);
        return prev.map((item) =>
          item.id === target.id
            ? { ...item, price: updatedPrice, changePct: updatedChange }
            : item
        );
      });
      pointer += 1;
    }, 4200);

    return () => window.clearInterval(timer);
  }, [shouldReduceMotion, hovered]);

  useEffect(() => {
    if (!flashId) return;
    const clear = window.setTimeout(() => setFlashId(null), 900);
    return () => window.clearTimeout(clear);
  }, [flashId]);

  const handleSelect = (item: TickerEntry) => {
    if (!onNavigatePage) return;
    if (item.isIndex) {
      onNavigatePage('markets');
    } else {
      onNavigatePage(`company:${item.id}`);
    }
  };

  const trackEntries = shouldReduceMotion ? entries : [...entries, ...entries];

  return (
    <section
      aria-label="Live market price ticker"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="group relative bg-[#071426] text-white shadow-[inset_0_-1px_0_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.06)] overflow-hidden select-none"
    >
      <div className="flex items-center">
        {/* Left Feed Label */}
        <div className="shrink-0 z-20 bg-[#101F35] px-4 py-2.5 flex items-center gap-2 shadow-[4px_0_16px_rgba(7,20,38,0.65)]">
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#1769FF]">
            AQX Tape
          </span>
          <span className="text-[11px] text-[#8B98AA] hidden sm:inline">
            {hovered ? 'Paused' : 'Indicative'}
          </span>
          {hovered && <PauseCircle className="w-3.5 h-3.5 text-[#8B98AA]" aria-hidden="true" />}
        </div>

        {/* Continuous Marquee Track */}
        <div className="flex-1 overflow-hidden">
          <div
            className={`flex items-center whitespace-nowrap ${
              shouldReduceMotion ? 'overflow-x-auto scrollbar-hide' : 'w-max animate-ticker-pauseable'
            }`}
          >
            {trackEntries.map((item, idx) => {
              const isPositive = item.changePct >= 0;
              const isFlashing = flashId === item.id;
              return (
                <a
                  key={`${item.id}-${idx}`}
                  href={item.isIndex ? '/markets' : `/companies/${encodeURIComponent(item.id)}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelect(item);
                  }}
                  className={`inline-flex items-center gap-2.5 px-4 py-2.5 text-xs transition-colors hover:bg-[#101F35]/90 cursor-pointer ${
                    isFlashing ? 'bg-[#1769FF]/15' : ''
                  }`}
                >
                  <span className="font-mono font-bold text-white tracking-tight">
                    {item.symbol}
                  </span>
                  <span className="text-[11px] text-[#8B98AA] hidden md:inline">
                    {item.label}
                  </span>
                  <motion.span
                    key={`${item.id}-${item.price}`}
                    initial={shouldReduceMotion ? false : { opacity: 0.6, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2 }}
                    className="font-mono font-semibold tabular-nums text-slate-100"
                  >
                    {item.isIndex ? item.price.toLocaleString(undefined, { minimumFractionDigits: 2 }) : `$${item.price.toFixed(2)}`}
                  </motion.span>
                  <span
                    className={`font-mono font-semibold tabular-nums inline-flex items-center gap-0.5 ${
                      isPositive ? 'text-[#00B88A]' : 'text-[#E84B55]'
                    }`}
                  >
                    {isPositive ? (
                      <ArrowUpRight className="w-3 h-3" aria-hidden="true" />
                    ) : (
                      <ArrowDownRight className="w-3 h-3" aria-hidden="true" />
                    )}
                    {isPositive ? '+' : ''}
                    {item.changePct.toFixed(2)}%
                  </span>
                  <span className="text-white/15 pl-2" aria-hidden="true">
                    ·
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
