import React, { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ArrowRightLeft, TrendingUp, CheckCircle2, AlertCircle } from 'lucide-react';
import { rwaFetch } from '../lib/rwaApi';

interface ValrStatus {
  configured: boolean;
  connected: boolean;
  mode: string;
  host: string;
  keyLabel: string | null;
  permissions: string[];
  latencyMs: number;
}

interface ValrMarket {
  currencyPair: string;
  askPrice: string;
  bidPrice: string;
  lastTradedPrice: string;
  changeFromPrevious: string;
  baseVolume: string;
}

interface ValrBalance {
  currency: string;
  available: string;
  reserved: string;
  total: string;
}

interface ValrSubaccount {
  id: string;
  label: string;
}

export function ValrExchangeHub() {
  const [status, setStatus] = useState<ValrStatus | null>(null);
  const [markets, setMarkets] = useState<ValrMarket[]>([]);
  const [balances, setBalances] = useState<ValrBalance[]>([]);
  const [subaccounts, setSubaccounts] = useState<ValrSubaccount[]>([]);
  const [openOrders, setOpenOrders] = useState<any[]>([]);
  const [selectedPair, setSelectedPair] = useState('BTCZAR');
  const [orderBook, setOrderBook] = useState<{ asks: any[]; bids: any[] }>({ asks: [], bids: [] });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Order ticket state
  const [orderType, setOrderType] = useState<'LIMIT' | 'MARKET'>('LIMIT');
  const [side, setSide] = useState<'BUY' | 'SELL'>('BUY');
  const [quantity, setQuantity] = useState('0.001');
  const [price, setPrice] = useState('');
  const [quoteAmount, setQuoteAmount] = useState('500');

  // Internal transfer state
  const [fromId, setFromId] = useState('0');
  const [toId, setToId] = useState('');
  const [transferCurrency, setTransferCurrency] = useState('ZAR');
  const [transferAmount, setTransferAmount] = useState('100');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [stRes, mkRes, obRes] = await Promise.all([
        rwaFetch<ValrStatus>('/valr/status'),
        rwaFetch<{ markets: ValrMarket[] }>('/valr/markets'),
        rwaFetch<{ asks: any[]; bids: any[] }>(`/valr/orderbook/${selectedPair}`),
      ]);
      setStatus(stRes);
      setMarkets(mkRes.markets || []);
      setOrderBook({ asks: obRes.asks || [], bids: obRes.bids || [] });

      if (stRes?.connected) {
        const [balRes, subRes, ordRes] = await Promise.all([
          rwaFetch<{ balances: ValrBalance[] }>('/valr/balances', {}, 'INSTITUTIONAL_INVESTOR'),
          rwaFetch<{ subaccounts: ValrSubaccount[] }>('/valr/subaccounts', {}, 'INSTITUTIONAL_INVESTOR'),
          rwaFetch<{ orders: any[] }>('/valr/orders/open', {}, 'INSTITUTIONAL_INVESTOR'),
        ]);
        setBalances(balRes.balances || []);
        const subs = subRes.subaccounts || [];
        setSubaccounts(subs);
        if (subs.length > 0 && !toId) {
          const nonPrimary = subs.find((s) => s.id !== '0') || subs[0];
          setToId(nonPrimary.id);
        }
        setOpenOrders(ordRes.orders || []);
      }
    } catch (err) {
      setNotice({ type: 'err', text: (err as Error).message });
    } finally {
      setLoading(false);
    }
  }, [selectedPair, toId]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const activeMarket = markets.find((m) => m.currencyPair === selectedPair);

  useEffect(() => {
    if (activeMarket?.lastTradedPrice && !price) {
      setPrice(activeMarket.lastTradedPrice);
    }
  }, [activeMarket, price]);

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setBusy(true);
    try {
      if (orderType === 'LIMIT') {
        const res = await rwaFetch<any>(
          '/valr/orders/limit',
          {
            method: 'POST',
            body: JSON.stringify({
              pair: selectedPair,
              side,
              quantity: quantity.trim(),
              price: price.trim(),
              timeInForce: 'GTC',
            }),
          },
          'INSTITUTIONAL_INVESTOR'
        );
        setNotice({
          type: 'ok',
          text: `VALR Limit ${side} ${quantity} ${selectedPair} @ ${price} submitted (${res.customerOrderId}).`,
        });
      } else {
        const res = await rwaFetch<any>(
          '/valr/orders/market',
          {
            method: 'POST',
            body: JSON.stringify({
              pair: selectedPair,
              side,
              ...(side === 'BUY' ? { quoteAmount: quoteAmount.trim() } : { baseAmount: quantity.trim() }),
            }),
          },
          'INSTITUTIONAL_INVESTOR'
        );
        setNotice({
          type: 'ok',
          text: `VALR Market ${side} ${selectedPair} submitted (${res.customerOrderId}).`,
        });
      }
      await loadAll();
    } catch (err) {
      setNotice({ type: 'err', text: `Order rejected: ${(err as Error).message}` });
    } finally {
      setBusy(false);
    }
  };

  const handleInternalTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    setNotice(null);
    setBusy(true);
    try {
      const res = await rwaFetch<any>(
        '/valr/transfers/internal',
        {
          method: 'POST',
          body: JSON.stringify({
            fromId: fromId.trim(),
            toId: toId.trim(),
            currencyCode: transferCurrency.trim().toUpperCase(),
            amount: transferAmount.trim(),
          }),
        },
        'SUPER_ADMIN'
      );
      setNotice({
        type: 'ok',
        text: `Internal transfer of ${res.amount} ${res.currencyCode} completed.`,
      });
      await loadAll();
    } catch (err) {
      setNotice({ type: 'err', text: `Transfer failed: ${(err as Error).message}` });
    } finally {
      setBusy(false);
    }
  };

  const handleCancelOrder = async (orderId: string, pair: string) => {
    setNotice(null);
    setBusy(true);
    try {
      await rwaFetch<any>(
        '/valr/orders/order',
        {
          method: 'DELETE',
          body: JSON.stringify({ orderId, pair }),
        },
        'INSTITUTIONAL_INVESTOR'
      );
      setNotice({ type: 'ok', text: `Cancelled order ${orderId}.` });
      await loadAll();
    } catch (err) {
      setNotice({ type: 'err', text: `Cancel failed: ${(err as Error).message}` });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 text-white">
      {/* Status Strip */}
      <div className="bg-neutral-950 rounded-lg p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 text-xs">
          <span
            className={`inline-flex items-center gap-1.5 font-mono font-semibold ${
              status?.connected ? 'text-emerald-400' : 'text-amber-300'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                status?.connected ? 'bg-emerald-400' : 'bg-amber-400'
              }`}
            />
            {status?.connected ? `VALR LIVE (${status.keyLabel || 'API'})` : status?.mode || 'CONNECTING'}
          </span>
          {status?.permissions && status.permissions.length > 0 && (
            <span className="text-[11px] font-mono text-zinc-400">
              {status.permissions.join(' · ')}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={() => void loadAll()}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-200 inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          Sync VALR
        </button>
      </div>

      {notice && (
        <div
          role="status"
          className={`p-3 rounded-lg text-xs font-mono flex items-center justify-between ${
            notice.type === 'ok' ? 'bg-emerald-500/10 text-emerald-300' : 'bg-red-500/10 text-red-300'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {notice.type === 'ok' ? <CheckCircle2 className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
            {notice.text}
          </span>
          <button type="button" onClick={() => setNotice(null)} className="text-zinc-400 hover:text-white cursor-pointer">
            Dismiss
          </button>
        </div>
      )}

      {/* Pair selector + live market prices */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {markets.slice(0, 8).map((mk) => {
          const selected = mk.currencyPair === selectedPair;
          const chg = Number(mk.changeFromPrevious || 0);
          return (
            <button
              key={mk.currencyPair}
              type="button"
              onClick={() => {
                setSelectedPair(mk.currencyPair);
                setPrice(mk.lastTradedPrice);
              }}
              className={`p-3 rounded-lg text-left transition-colors cursor-pointer ${
                selected ? 'bg-white text-black' : 'bg-neutral-950 hover:bg-white/[0.06] text-white'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-bold">
                <span>{mk.currencyPair}</span>
                <span className={chg >= 0 ? (selected ? 'text-emerald-700' : 'text-emerald-400') : 'text-red-400'}>
                  {chg >= 0 ? `+${chg.toFixed(2)}%` : `${chg.toFixed(2)}%`}
                </span>
              </div>
              <div className="text-sm font-mono font-bold mt-1">{mk.lastTradedPrice}</div>
              <div className={`text-[10px] font-mono ${selected ? 'text-zinc-700' : 'text-zinc-500'}`}>
                Bid {mk.bidPrice} · Ask {mk.askPrice}
              </div>
            </button>
          );
        })}
      </div>

      {/* Main Grid: Spot Trade Ticket + Live Orderbook + Balances & Internal Transfer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        {/* Order Ticket */}
        <form onSubmit={handlePlaceOrder} className="lg:col-span-4 bg-neutral-950 rounded-lg p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white inline-flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4 text-emerald-400" />
              {selectedPair} Spot Order
            </span>
            <div className="flex gap-1 bg-white/5 p-0.5 rounded-md">
              {(['LIMIT', 'MARKET'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setOrderType(t)}
                  className={`px-2 py-1 rounded text-[11px] font-mono cursor-pointer ${
                    orderType === t ? 'bg-white text-black font-bold' : 'text-zinc-400'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-1.5 bg-white/5 p-1 rounded-lg">
            {(['BUY', 'SELL'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSide(s)}
                className={`py-1.5 rounded-md text-xs font-bold cursor-pointer ${
                  side === s
                    ? s === 'BUY'
                      ? 'bg-emerald-500 text-black'
                      : 'bg-red-500 text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {orderType === 'LIMIT' ? (
            <>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Limit Price</label>
                <input
                  type="text"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full bg-white/5 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] text-zinc-400 mb-1">Base Quantity</label>
                <input
                  type="text"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full bg-white/5 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none"
                />
              </div>
            </>
          ) : (
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">
                {side === 'BUY' ? 'Quote Spend Amount' : 'Base Sell Quantity'}
              </label>
              <input
                type="text"
                value={side === 'BUY' ? quoteAmount : quantity}
                onChange={(e) => (side === 'BUY' ? setQuoteAmount(e.target.value) : setQuantity(e.target.value))}
                className="w-full bg-white/5 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={busy || !status?.connected}
            className="w-full py-2.5 rounded-lg bg-white text-black text-xs font-bold hover:bg-zinc-200 cursor-pointer disabled:opacity-50"
          >
            Submit {side} {orderType} Order
          </button>
        </form>

        {/* Live Order Book */}
        <div className="lg:col-span-4 bg-neutral-950 rounded-lg p-3.5 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white">{selectedPair} Order Book</span>
            <span className="text-[11px] font-mono text-zinc-400">Top Levels</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            <div className="space-y-1">
              <div className="text-zinc-500 flex justify-between px-1">
                <span>Bid Price</span>
                <span>Qty</span>
              </div>
              {orderBook.bids.slice(0, 6).map((b, i) => (
                <div key={i} className="flex justify-between px-1.5 py-1 rounded bg-emerald-500/10 text-emerald-300">
                  <span>{b.price}</span>
                  <span>{b.quantity}</span>
                </div>
              ))}
            </div>
            <div className="space-y-1">
              <div className="text-zinc-500 flex justify-between px-1">
                <span>Ask Price</span>
                <span>Qty</span>
              </div>
              {orderBook.asks.slice(0, 6).map((a, i) => (
                <div key={i} className="flex justify-between px-1.5 py-1 rounded bg-red-500/10 text-red-300">
                  <span>{a.price}</span>
                  <span>{a.quantity}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Internal Subaccount Transfer */}
        <form onSubmit={handleInternalTransfer} className="lg:col-span-4 bg-neutral-950 rounded-lg p-3.5 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-white inline-flex items-center gap-1.5">
              <ArrowRightLeft className="w-4 h-4 text-sky-400" />
              Internal Subaccount Transfer
            </span>
            <span className="text-[11px] font-mono text-zinc-400">{subaccounts.length} Accts</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">From ID</label>
              <input
                type="text"
                value={fromId}
                onChange={(e) => setFromId(e.target.value)}
                placeholder="0 (Primary)"
                className="w-full bg-white/5 rounded-lg px-2.5 py-2 font-mono text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">To Subaccount ID</label>
              <input
                type="text"
                value={toId}
                onChange={(e) => setToId(e.target.value)}
                placeholder="Subaccount ID"
                className="w-full bg-white/5 rounded-lg px-2.5 py-2 font-mono text-white focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Currency</label>
              <input
                type="text"
                value={transferCurrency}
                onChange={(e) => setTransferCurrency(e.target.value)}
                className="w-full bg-white/5 rounded-lg px-2.5 py-2 font-mono text-white uppercase focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-zinc-400 mb-1">Amount</label>
              <input
                type="text"
                value={transferAmount}
                onChange={(e) => setTransferAmount(e.target.value)}
                className="w-full bg-white/5 rounded-lg px-2.5 py-2 font-mono text-white focus:outline-none"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={busy || !status?.connected || !toId.trim()}
            className="w-full py-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
          >
            Execute Internal Transfer
          </button>
        </form>
      </div>

      {/* Account Balances & Open Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-6 bg-neutral-950 rounded-lg p-3.5 overflow-x-auto">
          <div className="text-xs font-semibold text-white mb-2">VALR Account Balances</div>
          <table className="w-full text-left text-xs font-mono">
            <thead className="text-zinc-500">
              <tr>
                <th className="py-1.5 px-3">Currency</th>
                <th className="py-1.5 px-3">Available</th>
                <th className="py-1.5 px-3">Reserved</th>
                <th className="py-1.5 px-3">Total</th>
              </tr>
            </thead>
            <tbody>
              {balances.map((b) => (
                <tr key={b.currency} className="text-zinc-200">
                  <td className="py-1.5 px-3 font-bold text-white">{b.currency}</td>
                  <td className="py-1.5 px-3">{b.available}</td>
                  <td className="py-1.5 px-3 text-zinc-400">{b.reserved}</td>
                  <td className="py-1.5 px-3">{b.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-6 bg-neutral-950 rounded-lg p-3.5 overflow-x-auto">
          <div className="text-xs font-semibold text-white mb-2">Open VALR Orders ({openOrders.length})</div>
          {openOrders.length === 0 ? (
            <p className="text-xs text-zinc-500 py-3">No open spot orders on this account.</p>
          ) : (
            <table className="w-full text-left text-xs font-mono">
              <thead className="text-zinc-500">
                <tr>
                  <th className="py-1.5 px-3">Pair</th>
                  <th className="py-1.5 px-3">Side</th>
                  <th className="py-1.5 px-3">Price</th>
                  <th className="py-1.5 px-3">Remaining</th>
                  <th className="py-1.5 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {openOrders.map((ord) => (
                  <tr key={ord.orderId} className="text-zinc-200">
                    <td className="py-1.5 px-3 font-bold">{ord.currencyPair}</td>
                    <td className="py-1.5 px-3">{ord.side}</td>
                    <td className="py-1.5 px-3">{ord.price}</td>
                    <td className="py-1.5 px-3">{ord.remainingQuantity}</td>
                    <td className="py-1.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => void handleCancelOrder(ord.orderId, ord.currencyPair)}
                        className="px-2 py-1 rounded bg-red-500/20 text-red-300 text-[11px] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
}
