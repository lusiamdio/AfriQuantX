import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowDownRight,
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  FileCheck2,
  Search,
} from 'lucide-react';
import {
  ComposedChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  EXCHANGE_FX_RATES,
  INITIAL_BROKERS,
  LISTED_SECURITIES,
  MARKET_INDICES,
  type ListedSecurity,
} from '../lib/exchangeData';

interface ExchangeMarketsHubProps {
  initialMode?: 'markets' | 'trading';
  onNavigateTab?: (tab: string) => void;
  onSelectCompany?: (companyId: string) => void;
}

interface SubmittedOrder {
  id: string;
  timestamp: string;
  ticker: string;
  side: 'Buy' | 'Sell';
  orderType: 'Market' | 'Limit' | 'Stop';
  quantity: number;
  price: number;
  broker: string;
  status: 'Filled' | 'Working (Resting)' | 'Pending Trigger';
  settlement: 'T+0 Settled' | 'T+2 Clearing';
}

const EXCHANGE_ORDERS_STORAGE_KEY = 'aqx_exchange_orders_v1';

const DEFAULT_ORDERS: SubmittedOrder[] = [
  {
    id: 'ORD-90482',
    timestamp: '12:41:09 UTC',
    ticker: 'NPN',
    side: 'Buy',
    orderType: 'Limit',
    quantity: 250,
    price: 234.65,
    broker: 'SBK-MEM-001',
    status: 'Filled',
    settlement: 'T+0 Settled',
  },
  {
    id: 'ORD-90479',
    timestamp: '11:18:44 UTC',
    ticker: 'DANGCEM',
    side: 'Buy',
    orderType: 'Market',
    quantity: 1200,
    price: 48.6,
    broker: 'CHD-MEM-019',
    status: 'Filled',
    settlement: 'T+2 Clearing',
  },
];

function CandlestickShape(props: any) {
  const { x, y, width, height, payload } = props;
  if (!payload || typeof x !== 'number' || typeof y !== 'number' || typeof width !== 'number' || typeof height !== 'number') {
    return null;
  }
  const { open, close, high, low } = payload;
  const isUp = close >= open;
  const color = isUp ? '#00B88A' : '#E84B55';
  const range = high - low;
  const pxPerUnit = range > 0 ? Math.abs(height) / range : 0;
  const topY = height < 0 ? y + height : y;
  const openY = pxPerUnit > 0 ? topY + (high - open) * pxPerUnit : topY;
  const closeY = pxPerUnit > 0 ? topY + (high - close) * pxPerUnit : topY;
  const bodyTop = Math.min(openY, closeY);
  const bodyHeight = Math.max(2, Math.abs(closeY - openY));
  const candleWidth = Math.max(4, Math.min(12, width * 0.65));
  const centerX = x + width / 2;

  return (
    <g>
      <line
        x1={centerX}
        x2={centerX}
        y1={topY}
        y2={topY + Math.abs(height)}
        stroke={color}
        strokeWidth={1.5}
      />
      <rect
        x={centerX - candleWidth / 2}
        y={bodyTop}
        width={candleWidth}
        height={bodyHeight}
        rx={1}
        fill={color}
      />
    </g>
  );
}

export function ExchangeMarketsHub({
  initialMode = 'markets',
  onNavigateTab,
  onSelectCompany,
}: ExchangeMarketsHubProps) {
  const [search, setSearch] = useState('');
  const [selectedSegment, setSelectedSegment] = useState<string>('All');
  const [selectedTicker, setSelectedTicker] = useState<string>(LISTED_SECURITIES[0].ticker);
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y' | 'ALL'>('1M');

  // Order Ticket State
  const [side, setSide] = useState<'Buy' | 'Sell'>('Buy');
  const [orderType, setOrderType] = useState<'Market' | 'Limit' | 'Stop'>('Market');
  const [quantity, setQuantity] = useState<string>('100');
  const [limitPrice, setLimitPrice] = useState<string>('');
  const [executionVenue, setExecutionVenue] = useState<string>(INITIAL_BROKERS[0].firmCode);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const [orders, setOrders] = useState<SubmittedOrder[]>(() => {
    try {
      const saved = localStorage.getItem(EXCHANGE_ORDERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_ORDERS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(EXCHANGE_ORDERS_STORAGE_KEY, JSON.stringify(orders.slice(0, 50)));
    } catch {
      // ignore storage errors
    }
  }, [orders]);

  const activeSecurity: ListedSecurity = useMemo(
    () => LISTED_SECURITIES.find((s) => s.ticker === selectedTicker) ?? LISTED_SECURITIES[0],
    [selectedTicker]
  );

  const filteredSecurities = useMemo(() => {
    const q = search.trim().toLowerCase();
    return LISTED_SECURITIES.filter((sec) => {
      const segmentMatch = selectedSegment === 'All' || sec.segment === selectedSegment;
      const queryMatch =
        !q ||
        sec.ticker.toLowerCase().includes(q) ||
        sec.name.toLowerCase().includes(q) ||
        sec.sector.toLowerCase().includes(q);
      return segmentMatch && queryMatch;
    });
  }, [search, selectedSegment]);

  // Slice / transform chart according to timeframe
  const chartSeries = useMemo(() => {
    const base = activeSecurity.priceHistory;
    const count =
      timeframe === '1D' ? 8 : timeframe === '1W' ? 12 : timeframe === '1M' ? 30 : base.length;
    return base.slice(-count).map((pt) => ({
      ...pt,
      hlRange: [pt.low, pt.high],
      candleColor: pt.close >= pt.open ? '#10b981' : '#f43f5e',
    }));
  }, [activeSecurity, timeframe]);

  // Level 2 Order Book derived from live Bid / Ask
  const orderBook = useMemo(() => {
    const asks = Array.from({ length: 5 }, (_, i) => ({
      price: Number((activeSecurity.ask + i * 0.12).toFixed(2)),
      size: 1200 + (i + 1) * 450,
      venue: i % 2 === 0 ? 'JSE/AQX' : 'NGX-L2',
    })).reverse();
    const bids = Array.from({ length: 5 }, (_, i) => ({
      price: Number((activeSecurity.bid - i * 0.12).toFixed(2)),
      size: 1450 + (i + 1) * 520,
      venue: i % 2 === 0 ? 'AQX-DOM' : 'NSE-KE',
    }));
    return { asks, bids };
  }, [activeSecurity]);

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const qty = Number(quantity);
    if (!Number.isFinite(qty) || qty <= 0) {
      setOrderNotice('Enter a valid positive share or unit quantity.');
      return;
    }
    const execPrice =
      orderType === 'Market'
        ? side === 'Buy'
          ? activeSecurity.ask
          : activeSecurity.bid
        : Number(limitPrice) || activeSecurity.price;

    if (orderType !== 'Market' && (!Number.isFinite(execPrice) || execPrice <= 0)) {
      setOrderNotice(`Specify a valid ${orderType.toLowerCase()} trigger price.`);
      return;
    }

    const nextOrder: SubmittedOrder = {
      id: `ORD-${Math.floor(90500 + Math.random() * 9000)}`,
      timestamp: new Date().toISOString().slice(11, 19) + ' UTC',
      ticker: activeSecurity.ticker,
      side,
      orderType,
      quantity: qty,
      price: Number(execPrice.toFixed(2)),
      broker: executionVenue,
      status:
        orderType === 'Market'
          ? 'Filled'
          : orderType === 'Limit'
            ? 'Working (Resting)'
            : 'Pending Trigger',
      settlement: orderType === 'Market' ? 'T+0 Settled' : 'T+2 Clearing',
    };

    setOrders((prev) => [nextOrder, ...prev]);
    setOrderNotice(
      `Order ${nextOrder.id}: ${side} ${qty} ${activeSecurity.ticker} @ $${nextOrder.price.toFixed(2)} routed via ${executionVenue}.`
    );
  };

  return (
    <div className="min-h-screen bg-[#071426] text-slate-100 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono uppercase tracking-wider text-[#00B88A]">
              {initialMode === 'trading'
                ? 'Electronic Trading & Licensed Broker Routing'
                : 'Real-Time Market Intelligence & Order Book'}
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {initialMode === 'trading'
                ? 'Exchange Order Execution & Settlement'
                : 'Pan-African Stock Market Data & Indices'}
            </h1>
            <p className="text-sm text-[#8B98AA] max-w-2xl">
              Live equities, corporate bonds, sovereign notes, and ETFs with multi-venue order book visibility and broker-routed settlement.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab?.('companies')}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
            >
              Listed Companies Directory
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('brokers')}
              className="px-4 py-2 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] text-xs font-bold text-white transition-colors cursor-pointer"
            >
              Licensed Broker Desk
            </button>
          </div>
        </div>

        {/* Benchmark Indices Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {MARKET_INDICES.map((idx) => (
            <div
              key={idx.symbol}
              className="rounded-xl p-3 space-y-1"
            >
              <div className="flex items-center justify-between text-[11px] font-mono">
                <span className="font-bold text-white">{idx.symbol}</span>
                <span className="text-[#00B88A]">{idx.status}</span>
              </div>
              <div className="text-base font-bold text-white font-mono tabular-nums">
                {idx.value.toLocaleString()}
              </div>
              <div className="flex items-center justify-between text-[11px] font-mono tabular-nums">
                <span className={idx.changePct >= 0 ? 'text-[#00B88A]' : 'text-[#E84B55]'}>
                  {idx.changePct >= 0 ? '+' : ''}
                  {idx.changePct.toFixed(2)}%
                </span>
                <span className="text-[#8B98AA]">${idx.volumeUsdM.toFixed(0)}M vol</span>
              </div>
            </div>
          ))}
        </div>

        {/* Main Workspace Split: Chart + Order Book + Execution Ticket */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left 8 Cols: Active Instrument Quote & Interactive OHLC/Volume Chart */}
          <div className="lg:col-span-8 space-y-4">
            <div className="rounded-2xl p-4 sm:p-5 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-3">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#8B98AA] font-mono">
                    <span>{activeSecurity.exchange}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeSecurity.segment}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeSecurity.sector}</span>
                  </div>
                  <div className="flex items-baseline gap-3 mt-1">
                    <h2 className="text-xl font-bold text-white">
                      {activeSecurity.name} ({activeSecurity.ticker})
                    </h2>
                    <button
                      type="button"
                      onClick={() => onSelectCompany?.(activeSecurity.id)}
                      className="text-xs font-medium text-[#1769FF] hover:underline cursor-pointer"
                    >
                      View Company Profile
                    </button>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <div className="text-2xl font-extrabold font-mono tabular-nums text-white">
                    ${activeSecurity.price.toFixed(2)}
                  </div>
                  <div
                    className={`text-xs font-mono tabular-nums inline-flex items-center gap-1 ${
                      activeSecurity.changePct >= 0 ? 'text-[#00B88A]' : 'text-[#E84B55]'
                    }`}
                  >
                    {activeSecurity.changePct >= 0 ? (
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    ) : (
                      <ArrowDownRight className="w-3.5 h-3.5" />
                    )}
                    {activeSecurity.changePct >= 0 ? '+' : ''}
                    {activeSecurity.changePct.toFixed(2)}% Today
                  </div>
                </div>
              </div>

              {/* Key Trading Ratios & Statistics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 text-xs">
                <div>
                  <span className="text-slate-400 block">Bid / Ask</span>
                  <span className="font-mono tabular-nums font-semibold text-white">
                    {activeSecurity.bid.toFixed(2)} / {activeSecurity.ask.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Day Range</span>
                  <span className="font-mono tabular-nums font-semibold text-white">
                    {activeSecurity.low.toFixed(2)} – {activeSecurity.high.toFixed(2)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Volume</span>
                  <span className="font-mono tabular-nums font-semibold text-white">
                    {activeSecurity.volume.toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Market Cap</span>
                  <span className="font-mono tabular-nums font-semibold text-white">
                    ${activeSecurity.marketCapUsdB.toFixed(2)}B
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">P/E Ratio</span>
                  <span className="font-mono tabular-nums font-semibold text-white">
                    {activeSecurity.peRatio > 0 ? `${activeSecurity.peRatio.toFixed(1)}x` : 'Fixed'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block">Dividend Yield</span>
                  <span className="font-mono tabular-nums font-semibold text-emerald-400">
                    {activeSecurity.dividendYieldPct.toFixed(2)}%
                  </span>
                </div>
              </div>

              {/* Timeframe Switcher */}
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#8B98AA]">
                  Price Action & Intraday Turnover
                </span>
                <div className="flex items-center gap-1 p-1 rounded-xl">
                  {(['1D', '1W', '1M', '1Y', 'ALL'] as const).map((tf) => (
                    <button
                      key={tf}
                      type="button"
                      onClick={() => setTimeframe(tf)}
                      className={`relative px-2.5 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                        timeframe === tf
                          ? 'text-white font-bold'
                          : 'text-[#8B98AA] hover:text-white'
                      }`}
                    >
                      {timeframe === tf && (
                        <motion.span
                          layoutId="chartTimeframeTab"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-lg bg-[#1769FF]"
                        />
                      )}
                      <span className="relative z-10">{tf}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* OHLC Candlestick + Volume Chart */}
              <div className="h-[290px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartSeries}>
                    <XAxis dataKey="date" stroke="#8B98AA" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis
                      yAxisId="price"
                      domain={['auto', 'auto']}
                      stroke="#8B98AA"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v) => `$${v}`}
                    />
                    <YAxis yAxisId="vol" orientation="right" hide />
                    <Tooltip
                      content={({ active, payload }) => {
                        if (!active || !payload?.length) return null;
                        const pt = payload[0]?.payload;
                        if (!pt) return null;
                        const isUp = pt.close >= pt.open;
                        return (
                          <div className="rounded-xl bg-[#071426] p-3 text-xs font-mono tabular-nums space-y-1 shadow-xl">
                            <div className="text-white font-semibold">{pt.date}</div>
                            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 text-[11px]">
                              <span className="text-[#8B98AA]">Open</span>
                              <span className="text-right text-white">${Number(pt.open).toFixed(2)}</span>
                              <span className="text-[#8B98AA]">High</span>
                              <span className="text-right text-[#00B88A]">${Number(pt.high).toFixed(2)}</span>
                              <span className="text-[#8B98AA]">Low</span>
                              <span className="text-right text-[#E84B55]">${Number(pt.low).toFixed(2)}</span>
                              <span className="text-[#8B98AA]">Close</span>
                              <span className={`text-right font-bold ${isUp ? 'text-[#00B88A]' : 'text-[#E84B55]'}`}>
                                ${Number(pt.close).toFixed(2)}
                              </span>
                              <span className="text-[#8B98AA]">Volume</span>
                              <span className="text-right text-sky-400">{Number(pt.volume).toLocaleString()}</span>
                            </div>
                          </div>
                        );
                      }}
                    />
                    <Bar
                      yAxisId="vol"
                      dataKey="volume"
                      fill="rgba(23, 105, 255, 0.16)"
                      name="Volume"
                      radius={[2, 2, 0, 0]}
                    />
                    <Bar
                      yAxisId="price"
                      dataKey="hlRange"
                      shape={<CandlestickShape />}
                      isAnimationActive={false}
                      name="OHLC"
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Level 2 Order Book Depth */}
            <div className="rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-[#1769FF]" />
                  Live Level-2 Market Depth — {activeSecurity.ticker}
                </h3>
                <span className="text-xs font-mono text-slate-400">
                  Spread: ${(activeSecurity.ask - activeSecurity.bid).toFixed(2)}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono tabular-nums">
                <div>
                  <div className="flex justify-between text-slate-400 pb-1.5">
                    <span>Bid Price</span>
                    <span>Size</span>
                    <span>Venue</span>
                  </div>
                  <div>
                    {orderBook.bids.map((row, idx) => (
                      <div key={idx} className="flex justify-between py-1.5 text-emerald-400">
                        <span>${row.price.toFixed(2)}</span>
                        <span className="text-white">{row.size.toLocaleString()}</span>
                        <span className="text-slate-400">{row.venue}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-slate-400 pb-1.5">
                    <span>Ask Price</span>
                    <span>Size</span>
                    <span>Venue</span>
                  </div>
                  <div>
                    {orderBook.asks.map((row, idx) => (
                      <div key={idx} className="flex justify-between py-1.5 text-rose-400">
                        <span>${row.price.toFixed(2)}</span>
                        <span className="text-white">{row.size.toLocaleString()}</span>
                        <span className="text-slate-400">{row.venue}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right 4 Cols: Order Ticket & FX Snapshot */}
          <div className="lg:col-span-4 space-y-4">
            <form
              onSubmit={handlePlaceOrder}
              className="rounded-2xl p-4 sm:p-5 space-y-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Order Execution Ticket</h3>
                <span className="text-[11px] font-mono text-[#00B88A]">Direct / Broker</span>
              </div>

              {/* Buy / Sell Segmented Toggle */}
              <div className="grid grid-cols-2 gap-1 p-1 rounded-xl">
                {(['Buy', 'Sell'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSide(s)}
                    className={`py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                      side === s
                        ? s === 'Buy'
                          ? 'bg-[#00B88A] text-[#071426]'
                          : 'bg-[#E84B55] text-white'
                        : 'text-[#8B98AA] hover:text-white'
                    }`}
                  >
                    {s} {activeSecurity.ticker}
                  </button>
                ))}
              </div>

              {/* Market / Limit / Stop */}
              <div className="space-y-1.5">
                <label className="text-xs text-[#8B98AA] block">Order Type</label>
                <div className="grid grid-cols-3 gap-1 p-1 rounded-xl">
                  {(['Market', 'Limit', 'Stop'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setOrderType(t)}
                      className={`py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        orderType === t
                          ? 'bg-[#1769FF] text-white'
                          : 'text-[#8B98AA] hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-[#8B98AA] mb-1 block">Quantity</label>
                  <input
                    type="number"
                    min="1"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full bg-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
                  />
                </div>
                <div>
                  <label className="text-xs text-[#8B98AA] mb-1 block">
                    {orderType === 'Market' ? 'Indicative Price' : `${orderType} Price ($)`}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    disabled={orderType === 'Market'}
                    value={
                      orderType === 'Market'
                        ? (side === 'Buy' ? activeSecurity.ask : activeSecurity.bid).toFixed(2)
                        : limitPrice
                    }
                    placeholder={activeSecurity.price.toFixed(2)}
                    onChange={(e) => setLimitPrice(e.target.value)}
                    className="w-full bg-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs text-[#8B98AA] mb-1 block">
                  Licensed Broker / Execution Member
                </label>
                <select
                  value={executionVenue}
                  onChange={(e) => setExecutionVenue(e.target.value)}
                  className="w-full bg-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:ring-2 focus:ring-[#1769FF]"
                >
                  {INITIAL_BROKERS.map((b) => (
                    <option key={b.id} value={b.firmCode} className="bg-[#071426]">
                      {b.name} ({b.firmCode})
                    </option>
                  ))}
                </select>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs font-mono">
                <span className="text-[#8B98AA]">Est. Order Value</span>
                <span className="text-white font-bold tabular-nums">
                  $
                  {(
                    (Number(quantity) || 0) *
                    (orderType === 'Market'
                      ? side === 'Buy'
                        ? activeSecurity.ask
                        : activeSecurity.bid
                      : Number(limitPrice) || activeSecurity.price)
                  ).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] text-white font-bold text-xs transition-colors cursor-pointer"
              >
                Submit {orderType} {side} Order
              </button>

              {orderNotice && (
                <div
                  role="status"
                  className="p-2.5 rounded-xl text-[#00B88A] text-xs flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{orderNotice}</span>
                </div>
              )}

              <p className="text-[11px] text-[#8B98AA] leading-relaxed">
                Orders execute through regulated trading members with pre-trade KYC, AML, and settlement verification.
              </p>
            </form>

            {/* Currency Exchange Rates Table */}
            <div className="rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-white">Currency Exchange Rates</h3>
                <button
                  type="button"
                  onClick={() => onNavigateTab?.('market-forex')}
                  className="text-xs text-[#1769FF] hover:underline cursor-pointer"
                >
                  Full FX Desk
                </button>
              </div>
              <div className="text-xs font-mono tabular-nums">
                {EXCHANGE_FX_RATES.map((fx) => (
                  <div key={fx.pair} className="py-2 flex items-center justify-between">
                    <span className="text-white font-semibold">{fx.pair}</span>
                    <span className="text-slate-300">{fx.rate.toFixed(fx.rate > 10 ? 2 : 4)}</span>
                    <span className={fx.changePct >= 0 ? 'text-[#00B88A]' : 'text-[#E84B55]'}>
                      {fx.changePct >= 0 ? '+' : ''}
                      {fx.changePct.toFixed(2)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* All Listed Securities Board + Order Blotter */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-sm font-bold text-white">Market Quote Board</h3>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter ticker or company..."
                    className="bg-white/10 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-[#8B98AA] focus:outline-none focus:ring-2 focus:ring-[#D9A94E]"
                  />
                </div>
                <select
                  value={selectedSegment}
                  onChange={(e) => setSelectedSegment(e.target.value)}
                  className="bg-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none"
                >
                  <option value="All" className="bg-[#071426]">All Segments</option>
                  <option value="Main Board" className="bg-[#071426]">Main Board</option>
                  <option value="Alternative Investment Market" className="bg-[#071426]">Alternative Investment Market</option>
                  <option value="SME Growth Market" className="bg-[#071426]">SME Growth Market</option>
                  <option value="Corporate Bonds" className="bg-[#071426]">Corporate Bonds</option>
                  <option value="Government Securities" className="bg-[#071426]">Government Securities</option>
                  <option value="ETFs" className="bg-[#071426]">ETFs</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-slate-400">
                  <tr>
                    <th className="py-2 pr-3 font-medium">Ticker</th>
                    <th className="py-2 pr-3 font-medium">Instrument</th>
                    <th className="py-2 pr-3 font-medium">Segment</th>
                    <th className="py-2 pr-3 font-medium text-right">Last</th>
                    <th className="py-2 pr-3 font-medium text-right">24h</th>
                    <th className="py-2 font-medium text-right">Yield</th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums">
                  {filteredSecurities.map((sec) => {
                    const isSelected = sec.ticker === activeSecurity.ticker;
                    return (
                      <tr
                        key={sec.id}
                        onClick={() => setSelectedTicker(sec.ticker)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-white/10' : 'hover:bg-white/5'
                        }`}
                      >
                        <td className="py-2.5 pr-3 font-bold text-white">{sec.ticker}</td>
                        <td className="py-2.5 pr-3 font-sans text-slate-200">{sec.name}</td>
                        <td className="py-2.5 pr-3 font-sans text-slate-400">{sec.segment}</td>
                        <td className="py-2.5 pr-3 text-right text-white">${sec.price.toFixed(2)}</td>
                        <td
                          className={`py-2.5 pr-3 text-right ${
                            sec.changePct >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {sec.changePct >= 0 ? '+' : ''}
                          {sec.changePct.toFixed(2)}%
                        </td>
                        <td className="py-2.5 text-right text-slate-300">
                          {sec.dividendYieldPct.toFixed(2)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Order Execution Tracking & Settlement Status */}
          <div className="lg:col-span-5 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-400" />
                Order Confirmations & Settlement Log
              </h3>
              <span className="text-xs font-mono text-slate-400">{orders.length} records</span>
            </div>

            <div className="space-y-2 max-h-[360px] overflow-y-auto">
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3 rounded-lg text-xs space-y-1"
                >
                  <div className="flex items-center justify-between font-mono">
                    <span className="font-bold text-white">
                      {ord.id} · {ord.side} {ord.quantity} {ord.ticker}
                    </span>
                    <span className="text-emerald-400">{ord.status}</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-400 font-mono text-[11px]">
                    <span>
                      {ord.orderType} @ ${ord.price.toFixed(2)} · Broker {ord.broker}
                    </span>
                    <span>{ord.settlement}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
