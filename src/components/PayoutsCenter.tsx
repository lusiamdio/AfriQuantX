import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  Download, 
  Bell, 
  RefreshCw, 
  TrendingUp, 
  Calendar, 
  CheckCircle2, 
  Sparkles,
  ChevronRight,
  PieChart as PieChartIcon,
  FileText,
  FileSpreadsheet,
  Lock
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { rwaFetch } from '../lib/rwaApi';
import { useExecutionPlan, type ExecutionPlanId } from '../lib/executionPlans';
import { PlanCheckoutModal } from './PlanCheckoutModal';

interface PayoutsCenterProps {
  setActiveTab: (tab: string) => void;
  initialView?: 'overview' | 'q4-dividend' | 'q3-history';
}

const growthData = [
  { name: 'Q1', amount: 250 },
  { name: 'Q2', amount: 290 },
  { name: 'Q3', amount: 320 },
  { name: 'Q4 (Est)', amount: 450 },
];

const assetContribution = [
  { name: 'Naspers', value: 45, color: '#00FFB2' },
  { name: 'Standard Bank', value: 30, color: '#0066FF' },
  { name: 'Dangote Cement', value: 15, color: '#A1A1AA' },
  { name: 'Others', value: 10, color: '#52525B' },
];

export function PayoutsCenter({ setActiveTab, initialView = 'overview' }: PayoutsCenterProps) {
  const [view, setView] = useState(initialView);
  const [timeLeft, setTimeLeft] = useState({ days: 14, hours: 5, minutes: 23 });
  const [notifyEnabled, setNotifyEnabled] = useState(true);
  const { plan, isUnlocked } = useExecutionPlan();
  const [checkoutPlanId, setCheckoutPlanId] = useState<ExecutionPlanId | null>(null);
  const [autoReinvest, setAutoReinvest] = useState(() => isUnlocked('plus'));
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showAllHistory, setShowAllHistory] = useState(false);
  const [payoutNotice, setPayoutNotice] = useState<string | null>(null);
  const [visaStatus, setVisaStatus] = useState<{ configured?: boolean; mtlsConfigured?: boolean; connected?: boolean; host?: string; mode?: string } | null>(null);
  const [visaPan, setVisaPan] = useState('');
  const [visaAmountUsd, setVisaAmountUsd] = useState('125.00');
  const [visaCurrency, setVisaCurrency] = useState('USD');
  const [visaSubmitting, setVisaSubmitting] = useState(false);
  const [visaRailMode, setVisaRailMode] = useState<'push' | 'account_wallet' | 'fx' | 'tools'>('push');
  const [awRecipientName, setAwRecipientName] = useState('');
  const [awAccountOrWallet, setAwAccountOrWallet] = useState('');
  const [awMethod, setAwMethod] = useState<'B' | 'W'>('W');
  const [fxDestCurrency, setFxDestCurrency] = useState('ZAR');
  const [lookupTxOrPayoutId, setLookupTxOrPayoutId] = useState('');
  const [aliasInput, setAliasInput] = useState('');

  useEffect(() => {
    void rwaFetch<any>('/visa/status')
      .then((res) => setVisaStatus(res))
      .catch(() => null);
  }, []);

  const handleVisaPushPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(visaAmountUsd);
    if (!visaPan.trim() || !Number.isFinite(amountNum) || amountNum <= 0) {
      setPayoutNotice('Enter a valid destination Visa card number and positive amount.');
      return;
    }
    setVisaSubmitting(true);
    try {
      const res = await rwaFetch<any>('/visa/payouts/push', {
        method: 'POST',
        body: JSON.stringify({
          recipientCardNumber: visaPan.trim(),
          amountMinorUnits: Math.round(amountNum * 100),
          currency: visaCurrency,
          senderName: 'AfriQuantX Payouts',
        }),
      });
      setPayoutNotice(`Visa Direct payout sent to ${res.recipientMasked} (${res.amount} ${res.currency}).`);
      setVisaPan('');
    } catch (err) {
      setPayoutNotice(`Visa Direct error: ${(err as Error).message}`);
    } finally {
      setVisaSubmitting(false);
    }
  };

  const handleAccountWalletPayout = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(visaAmountUsd);
    if (!awRecipientName.trim() || !awAccountOrWallet.trim() || !Number.isFinite(amountNum) || amountNum <= 0) {
      setPayoutNotice('Enter recipient name, account/wallet ID, and positive amount.');
      return;
    }
    setVisaSubmitting(true);
    try {
      const res = await rwaFetch<any>('/visa/payouts/account-wallet', {
        method: 'POST',
        body: JSON.stringify({
          payoutMethod: awMethod,
          senderName: 'AfriQuantX Payouts',
          senderCountryCode: 'ZAF',
          recipientName: awRecipientName.trim(),
          recipientCountryCode: 'ZAF',
          accountOrWalletId: awAccountOrWallet.trim(),
          currency: visaCurrency,
          amountMinorUnits: Math.round(amountNum * 100),
        }),
      });
      setPayoutNotice(`Account/Wallet v3 payout queued (${res.payoutId}) to ${res.destinationMasked}.`);
    } catch (err) {
      setPayoutNotice(`Visa Account & Wallet error: ${(err as Error).message}`);
    } finally {
      setVisaSubmitting(false);
    }
  };

  const handleManagedFxQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(visaAmountUsd);
    if (!Number.isFinite(amountNum) || amountNum <= 0) {
      setPayoutNotice('Enter a valid quote amount.');
      return;
    }
    setVisaSubmitting(true);
    try {
      const res = await rwaFetch<any>('/visa/payouts/fx-quotes', {
        method: 'POST',
        body: JSON.stringify({
          sourceCurrencyCode: visaCurrency,
          destinationCurrencyCode: fxDestCurrency,
          sourceAmountMinorUnits: Math.round(amountNum * 100),
        }),
      });
      setPayoutNotice(`FX Quote ${res.quoteId || 'Ready'}: ${res.sourceCurrencyCode} -> ${res.destinationCurrencyCode} @ ${res.conversionRate || 'quoted'}.`);
    } catch (err) {
      setPayoutNotice(`Visa FX Quote error: ${(err as Error).message}`);
    } finally {
      setVisaSubmitting(false);
    }
  };

  const handleQueryOrAlias = async (action: 'payout_status' | 'tx_query' | 'alias') => {
    setVisaSubmitting(true);
    try {
      if (action === 'alias') {
        const res = await rwaFetch<any>('/visa/alias/inquiry', {
          method: 'POST',
          body: JSON.stringify({ alias: aliasInput.trim(), aliasType: aliasInput.includes('@') ? '02' : '01' }),
        });
        setPayoutNotice(`Alias resolved: ${res.recipientName || 'Found'} (${res.recipientPrimaryAccountNumberMasked || 'masked'}).`);
      } else if (action === 'payout_status') {
        const res = await rwaFetch<any>(`/visa/payouts/${encodeURIComponent(lookupTxOrPayoutId.trim())}`);
        setPayoutNotice(`Payout ${res.payoutId}: ${res.status}`);
      } else {
        const res = await rwaFetch<any>('/visa/direct/transaction-query', {
          method: 'POST',
          body: JSON.stringify({ transactionIdentifier: lookupTxOrPayoutId.trim() }),
        });
        setPayoutNotice(`Transaction query complete (${res.provider}).`);
      }
    } catch (err) {
      setPayoutNotice(`Visa query error: ${(err as Error).message}`);
    } finally {
      setVisaSubmitting(false);
    }
  };

  const downloadBlob = (content: string, filename: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Simulate countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59 };
        return prev;
      });
    }, 60000);
    return () => clearInterval(timer);
  }, []);

  if (view === 'q4-dividend') {
    return (
      <div className="p-3.5 md:p-4 w-full space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {([
            { id: 'overview', label: 'Payouts Overview' },
            { id: 'q4-dividend', label: 'Q4 Forecast' },
            { id: 'q3-history', label: 'Q3 Distribution' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setView(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                view === t.id ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div>
          <p className="text-zinc-400">Estimated breakdown and contributing assets for your upcoming payout.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 space-y-4">
            <div className="py-3">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">Total Estimated Payout</p>
                  <p className="text-base font-bold text-white tracking-tight">$450.00</p>
                </div>
                <div className="text-right">
                  <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">Expected Date</p>
                  <p className="text-white font-medium">Oct 31, 2026</p>
                </div>
              </div>

              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Contributing Assets</h3>
              <div className="space-y-3">
                {[
                  { name: 'Naspers', shares: 1500, yield: '4.2%', amount: 202.50, color: '#00FFB2' },
                  { name: 'Standard Bank', shares: 800, yield: '3.8%', amount: 135.00, color: '#0066FF' },
                  { name: 'Dangote Cement', shares: 2000, yield: '5.1%', amount: 67.50, color: '#A1A1AA' },
                  { name: 'EduTech NG', shares: 500, yield: '2.9%', amount: 45.00, color: '#888888' },
                ].map((asset) => (
                  <div key={asset.name} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full" style={{ backgroundColor: asset.color }} />
                      <div>
                        <p className="text-white font-medium">{asset.name}</p>
                        <p className="text-xs text-zinc-500">{asset.shares} shares • {asset.yield} yield</p>
                      </div>
                    </div>
                    <p className="text-white font-bold">${asset.amount.toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="py-3 relative overflow-hidden">
              <div className="flex items-center gap-2 mb-4 relative z-10">
                <Sparkles className="w-5 h-5 text-white" />
                <h3 className="text-sm font-bold text-white uppercase tracking-wider">AI Forecast Adjustments</h3>
              </div>
              <p className="text-sm text-zinc-300 leading-relaxed relative z-10">
                Naspers payout adjusted +1.2%; standard 10% withholding applies.
              </p>
            </div>

            <div className="py-3">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Tax Implications</h3>
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2">
                  <span className="text-sm text-zinc-400">Gross Dividend</span>
                  <span className="text-sm text-white font-medium">$500.00</span>
                </div>
                <div className="flex justify-between items-center pb-2">
                  <span className="text-sm text-zinc-400">Withholding Tax (10%)</span>
                  <span className="text-sm text-[#FF3B3B] font-medium">-$50.00</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm font-bold text-white">Net Payout</span>
                  <span className="text-sm font-bold text-[#00FFB2]">$450.00</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'q3-history') {
    return (
      <div className="p-3.5 md:p-4 w-full space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          {([
            { id: 'overview', label: 'Payouts Overview' },
            { id: 'q4-dividend', label: 'Q4 Forecast' },
            { id: 'q3-history', label: 'Q3 Distribution' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setView(t.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                view === t.id ? 'bg-white text-black font-semibold' : 'text-zinc-400 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div>
          <p className="text-zinc-400">Historical breakdown of your Q3 2026 dividend payout.</p>
        </div>
        <div className="py-4 text-center">
          <CheckCircle2 className="w-16 h-16 text-[#00FFB2] mx-auto mb-4" />
          
          <p className="text-zinc-400 mb-3">Your Q3 dividend of $320.00 was deposited on Jul 31, 2026.</p>
          <button
            onClick={() => {
              downloadBlob(
                'AfriQuantX Dividend Receipt\nPeriod: Q3 2026\nNet Paid: $320.00\nSettlement Date: Jul 31, 2026\nStatus: Completed\n',
                'AQX_Q3_Dividend_Receipt.txt',
                'text/plain;charset=utf-8;'
              );
              setPayoutNotice('Downloaded Q3 2026 dividend receipt.');
            }}
            className="px-4 py-3 bg-white text-black hover:bg-zinc-200 rounded-xl font-medium transition-colors cursor-pointer"
          >
            Download Receipt
          </button>
          {payoutNotice && <p className="text-xs text-emerald-400 mt-3">{payoutNotice}</p>}
        </div>
      </div>
    );
  }

  return (
    <div className="p-3.5 md:p-4 w-full space-y-4">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          
          <p className="text-zinc-400">Track your upcoming earnings, dividend schedules, and payout history.</p>
        </div>
        <div className="flex items-center gap-3 relative">
          <button 
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 rounded-xl text-sm font-medium text-white transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            Export
          </button>
          
          {showExportMenu && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute top-full right-0 mt-2 w-48 bg-[#0B1A30] rounded-xl shadow-2xl overflow-hidden z-50"
            >
              <button
                onClick={() => {
                  downloadBlob(
                    'AfriQuantX Payout Statement FY 2026\nQ3: +$320.00 (Jul 31, 2026)\nQ2: +$290.00 (Apr 30, 2026)\nQ1: +$250.00 (Jan 31, 2026)\nYTD Total: $860.00\n',
                    'AQX_Payout_Statement_2026.txt',
                    'text/plain;charset=utf-8;'
                  );
                  setShowExportMenu(false);
                  setPayoutNotice('Statement downloaded.');
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-zinc-300 hover:text-white transition-colors text-left cursor-pointer"
              >
                <FileText className="w-4 h-4" /> PDF Statement
              </button>
              <button
                onClick={() => {
                  downloadBlob(
                    'Period,AmountUSD,Date,Status\nQ3,320.00,2026-07-31,Completed\nQ2,290.00,2026-04-30,Completed\nQ1,250.00,2026-01-31,Completed\n',
                    'AQX_Payout_History_2026.csv',
                    'text/csv;charset=utf-8;'
                  );
                  setShowExportMenu(false);
                  setPayoutNotice('CSV payout report downloaded.');
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-zinc-300 hover:text-white transition-colors text-left cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" /> CSV Report
              </button>
            </motion.div>
          )}
        </div>
      </div>
      {payoutNotice && (
        <p role="status" className="text-xs text-emerald-400 py-1">
          {payoutNotice}
        </p>
      )}

      {/* Section 1: Upcoming Payouts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={() => setView('q4-dividend')}
            className="py-3 cursor-pointer transition-all group relative overflow-hidden"
          >
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-[#00FFB2] animate-pulse" />
                  <p className="text-zinc-400 text-xs font-bold uppercase tracking-wider">Estimated Q4 Dividend</p>
                </div>
                <p className="text-base font-bold text-white tracking-tight">$450.00</p>
              </div>
              <div className="text-right">
                <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-1">Date</p>
                <p className="text-white font-medium flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-zinc-400" />
                  Oct 31, 2026
                </p>
              </div>
            </div>

            {/* Smart Countdown */}
            <div className="py-2 mb-3 relative z-10">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <p className="text-zinc-500 text-xs font-bold uppercase tracking-wider mb-2">Countdown</p>
                  <div className="flex items-baseline gap-2 font-mono">
                    <span className="text-sm font-bold text-white">{timeLeft.days}</span><span className="text-zinc-500 text-sm">d</span>
                    <span className="text-sm font-bold text-white">{timeLeft.hours}</span><span className="text-zinc-500 text-sm">h</span>
                    <span className="text-sm font-bold text-white">{timeLeft.minutes}</span><span className="text-zinc-500 text-sm">m</span>
                  </div>
                </div>
                <p className="text-[#00FFB2] text-sm font-medium">82% complete</p>
              </div>
              <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '82%' }}
                  transition={{ duration: 1, ease: "easeOut" }}
                  className="bg-gradient-to-r from-[#00FFB2]/50 to-[#00FFB2] h-full rounded-full" 
                />
              </div>
            </div>

            {/* AI Insight */}
            <div className="flex items-start gap-3 py-2 relative z-10">
              <Sparkles className="w-5 h-5 text-[#0066FF] shrink-0 mt-0.5" />
              <p className="text-sm text-sky-300">
                <strong className="text-white">AI Insight:</strong> Your Q4 dividend is projected to increase by <span className="text-[#00C896]">6.2%</span> compared to Q3 based on current portfolio performance.
              </p>
            </div>
          </motion.div>

          <div className="mt-3 py-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-semibold text-white mr-1">Visa Direct</span>
                {(
                  [
                    { id: 'push', label: 'Card Push' },
                    { id: 'account_wallet', label: 'Account / Wallet v3' },
                    { id: 'fx', label: 'FX Quote' },
                    { id: 'tools', label: 'Query & Alias' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setVisaRailMode(tab.id)}
                    className={`px-2 py-1 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                      visaRailMode === tab.id ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <span className={`font-mono text-[11px] ${visaStatus?.connected ? 'text-emerald-400' : 'text-amber-300'}`}>
                {visaStatus?.connected
                  ? 'VISA MTLS CONNECTED'
                  : visaStatus?.configured
                    ? 'KEYS LOADED · MTLS PEM REQUIRED'
                    : 'UNCONFIGURED'}
              </span>
            </div>

            {visaRailMode === 'push' && (
              <form onSubmit={handleVisaPushPayout} className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
                <input
                  type="password"
                  autoComplete="off"
                  value={visaPan}
                  onChange={(e) => setVisaPan(e.target.value)}
                  placeholder="Destination Visa PAN"
                  className="bg-white/5 rounded-lg px-3 py-2 text-white font-mono placeholder:text-zinc-500 focus:outline-none"
                />
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={visaAmountUsd}
                  onChange={(e) => setVisaAmountUsd(e.target.value)}
                  placeholder="Amount"
                  className="bg-white/5 rounded-lg px-3 py-2 text-white font-mono focus:outline-none"
                />
                <div className="flex gap-2">
                  <select
                    value={visaCurrency}
                    onChange={(e) => setVisaCurrency(e.target.value)}
                    className="bg-white/5 rounded-lg px-2.5 py-2 text-white font-mono focus:outline-none"
                  >
                    <option value="USD">USD</option>
                    <option value="ZAR">ZAR</option>
                    <option value="NGN">NGN</option>
                    <option value="KES">KES</option>
                    <option value="EUR">EUR</option>
                    <option value="GBP">GBP</option>
                  </select>
                  <button
                    type="submit"
                    disabled={visaSubmitting}
                    className="flex-1 px-3 py-2 rounded-lg bg-white text-black font-semibold hover:bg-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
                  >
                    {visaSubmitting ? 'Sending...' : 'Push Payout'}
                  </button>
                </div>
              </form>
            )}

            {visaRailMode === 'account_wallet' && (
              <form onSubmit={handleAccountWalletPayout} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                <input
                  type="text"
                  value={awRecipientName}
                  onChange={(e) => setAwRecipientName(e.target.value)}
                  placeholder="Recipient Name"
                  className="bg-white/5 rounded-lg px-3 py-2 text-white placeholder:text-zinc-500 focus:outline-none"
                />
                <input
                  type="text"
                  value={awAccountOrWallet}
                  onChange={(e) => setAwAccountOrWallet(e.target.value)}
                  placeholder="Bank Acct / Wallet ID"
                  className="bg-white/5 rounded-lg px-3 py-2 text-white font-mono placeholder:text-zinc-500 focus:outline-none"
                />
                <div className="flex gap-2">
                  <select
                    value={awMethod}
                    onChange={(e) => setAwMethod(e.target.value === 'B' ? 'B' : 'W')}
                    className="bg-white/5 rounded-lg px-2 py-2 text-white font-mono focus:outline-none"
                  >
                    <option value="W">Wallet</option>
                    <option value="B">Bank</option>
                  </select>
                  <input
                    type="number"
                    step="0.01"
                    min="1"
                    value={visaAmountUsd}
                    onChange={(e) => setVisaAmountUsd(e.target.value)}
                    className="w-full bg-white/5 rounded-lg px-2.5 py-2 text-white font-mono focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={visaSubmitting}
                  className="px-3 py-2 rounded-lg bg-white text-black font-semibold hover:bg-zinc-200 cursor-pointer disabled:opacity-50"
                >
                  Send v3 Payout
                </button>
              </form>
            )}

            {visaRailMode === 'fx' && (
              <form onSubmit={handleManagedFxQuote} className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
                <select
                  value={visaCurrency}
                  onChange={(e) => setVisaCurrency(e.target.value)}
                  className="bg-white/5 rounded-lg px-2.5 py-2 text-white font-mono focus:outline-none"
                >
                  <option value="USD">From USD</option>
                  <option value="EUR">From EUR</option>
                  <option value="GBP">From GBP</option>
                </select>
                <select
                  value={fxDestCurrency}
                  onChange={(e) => setFxDestCurrency(e.target.value)}
                  className="bg-white/5 rounded-lg px-2.5 py-2 text-white font-mono focus:outline-none"
                >
                  <option value="ZAR">To ZAR</option>
                  <option value="NGN">To NGN</option>
                  <option value="KES">To KES</option>
                  <option value="USD">To USD</option>
                </select>
                <input
                  type="number"
                  step="0.01"
                  min="1"
                  value={visaAmountUsd}
                  onChange={(e) => setVisaAmountUsd(e.target.value)}
                  className="bg-white/5 rounded-lg px-2.5 py-2 text-white font-mono focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={visaSubmitting}
                  className="px-3 py-2 rounded-lg bg-white text-black font-semibold hover:bg-zinc-200 cursor-pointer disabled:opacity-50"
                >
                  Get FX Quote
                </button>
              </form>
            )}

            {visaRailMode === 'tools' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={lookupTxOrPayoutId}
                    onChange={(e) => setLookupTxOrPayoutId(e.target.value)}
                    placeholder="Payout ID / Tx ID"
                    className="flex-1 bg-white/5 rounded-lg px-2.5 py-2 text-white font-mono placeholder:text-zinc-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={visaSubmitting || !lookupTxOrPayoutId.trim()}
                    onClick={() => void handleQueryOrAlias('payout_status')}
                    className="px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold cursor-pointer disabled:opacity-50"
                  >
                    v2 Status
                  </button>
                  <button
                    type="button"
                    disabled={visaSubmitting || !lookupTxOrPayoutId.trim()}
                    onClick={() => void handleQueryOrAlias('tx_query')}
                    className="px-2.5 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-white font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Tx Query
                  </button>
                </div>
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    value={aliasInput}
                    onChange={(e) => setAliasInput(e.target.value)}
                    placeholder="Phone or email alias"
                    className="flex-1 bg-white/5 rounded-lg px-2.5 py-2 text-white placeholder:text-zinc-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={visaSubmitting || !aliasInput.trim()}
                    onClick={() => void handleQueryOrAlias('alias')}
                    className="px-3 py-2 rounded-lg bg-white text-black font-semibold hover:bg-zinc-200 cursor-pointer disabled:opacity-50"
                  >
                    Alias Lookup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Settings & Elite Upgrade */}
        <div className="space-y-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="py-3 relative overflow-hidden"
          >
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1.5 text-white text-[10px] font-bold uppercase tracking-wider mb-3">
                <Sparkles className="w-3 h-3 text-white" /> Elite Upgrade
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Automated Dividend Reinvestment</h3>
              <p className="text-sm text-zinc-300 mb-4 leading-relaxed">
                $450 payout arriving in 14 days. Plus+ DRIP auto-reinvestment adds an estimated <strong className="text-white">$78 annually</strong>.
                {plan.entitlements.cashbackPct > 0 && ` Active Cashback Boost: ${plan.entitlements.cashbackPct.toFixed(2)}%.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  if (!isUnlocked('plus')) {
                    setCheckoutPlanId('plus');
                    return;
                  }
                  setAutoReinvest((prev) => !prev);
                  setPayoutNotice(!autoReinvest ? 'Auto-reinvest DRIP enabled for upcoming Q4 dividends.' : 'Auto-reinvest DRIP paused.');
                }}
                className={`w-full py-3 font-bold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer ${ autoReinvest ? 'bg-emerald-500 hover:bg-emerald-400 text-black' : 'bg-white hover:bg-zinc-200 text-black' }`}
              >
                {isUnlocked('plus') ? <RefreshCw className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {!isUnlocked('plus')
                  ? 'Unlock Auto-Reinvest (Plus $9.99/mo)'
                  : autoReinvest
                    ? 'Auto-Reinvest Enabled'
                    : 'Enable Auto-Reinvest'}
              </button>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="py-3"
          >
            <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-4">Preferences</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Bell className="w-4 h-4 text-zinc-400" />
                  <span className="text-sm text-white">Notify 3 days before</span>
                </div>
                <button 
                  onClick={() => setNotifyEnabled(!notifyEnabled)}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${notifyEnabled ? 'bg-[#00FFB2]' : 'bg-white/15'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${notifyEnabled ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <RefreshCw className="w-4 h-4 text-zinc-400" />
                  <span className="text-sm text-white">Auto-reinvest dividends</span>
                </div>
                <button 
                  onClick={() => {
                    if (!isUnlocked('plus')) {
                      setCheckoutPlanId('plus');
                      return;
                    }
                    setAutoReinvest(!autoReinvest);
                  }}
                  className={`w-11 h-6 rounded-full transition-colors relative cursor-pointer ${autoReinvest && isUnlocked('plus') ? 'bg-[#0066FF]' : 'bg-white/15'}`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${autoReinvest && isUnlocked('plus') ? 'translate-x-6' : 'translate-x-1'}`} />
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Section 2 & 3: History & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Payout History */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="py-3"
        >
          <div className="flex justify-between items-center mb-3">
            
            <button
              type="button"
              onClick={() => setShowAllHistory((prev) => !prev)}
              className="text-xs text-[#0066FF] hover:text-[#0044AA] font-bold uppercase tracking-wider transition-colors"
            >
              {showAllHistory ? 'Show Recent' : 'View All'}
            </button>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr>
                  <th className="pb-3 text-xs font-bold text-zinc-500 uppercase tracking-wider">Period</th>
                  <th className="pb-3 text-xs font-bold text-zinc-500 uppercase tracking-wider">Amount</th>
                  <th className="pb-3 text-xs font-bold text-zinc-500 uppercase tracking-wider">Date</th>
                  <th className="pb-3 text-xs font-bold text-zinc-500 uppercase tracking-wider text-right">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr 
                  onClick={() => setView('q3-history')}
                  className="transition-opacity hover:opacity-80 cursor-pointer group"
                >
                  <td className="py-1.5 text-xs text-white font-medium group-hover:text-[#0066FF] transition-colors">Q3</td>
                  <td className="py-1.5 text-xs font-bold text-[#00FFB2]">+$320.00</td>
                  <td className="py-1.5 text-xs text-zinc-400">Jul 31, 2026</td>
                  <td className="py-1.5 text-right">
                    <span className="inline-flex items-center gap-1.5 text-[#00FFB2] text-[10px] font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3" /> Completed
                    </span>
                  </td>
                </tr>
                <tr className="transition-opacity hover:opacity-80 cursor-pointer">
                  <td className="py-1.5 text-xs text-white font-medium">Q2</td>
                  <td className="py-1.5 text-xs font-bold text-[#00FFB2]">+$290.00</td>
                  <td className="py-1.5 text-xs text-zinc-400">Apr 30, 2026</td>
                  <td className="py-1.5 text-right">
                    <span className="inline-flex items-center gap-1.5 text-[#00FFB2] text-[10px] font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3" /> Completed
                    </span>
                  </td>
                </tr>
                <tr className="transition-opacity hover:opacity-80 cursor-pointer">
                  <td className="py-1.5 text-xs text-white font-medium">Q1</td>
                  <td className="py-1.5 text-xs font-bold text-[#00FFB2]">+$250.00</td>
                  <td className="py-1.5 text-xs text-zinc-400">Jan 31, 2026</td>
                  <td className="py-1.5 text-right">
                    <span className="inline-flex items-center gap-1.5 text-[#00FFB2] text-[10px] font-bold uppercase tracking-wider">
                      <CheckCircle2 className="w-3 h-3" /> Completed
                    </span>
                  </td>
                </tr>
                {showAllHistory && (
                  <>
                    <tr className="transition-opacity hover:opacity-80">
                      <td className="py-1.5 text-xs text-white font-medium">Q4 2025</td>
                      <td className="py-1.5 text-xs font-bold text-[#00FFB2]">+$235.00</td>
                      <td className="py-1.5 text-xs text-zinc-400">Oct 31, 2025</td>
                      <td className="py-1.5 text-right">
                        <span className="inline-flex items-center gap-1.5 text-[#00FFB2] text-[10px] font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3" /> Completed
                        </span>
                      </td>
                    </tr>
                    <tr className="transition-opacity hover:opacity-80">
                      <td className="py-1.5 text-xs text-white font-medium">Q3 2025</td>
                      <td className="py-1.5 text-xs font-bold text-[#00FFB2]">+$210.00</td>
                      <td className="py-1.5 text-xs text-zinc-400">Jul 31, 2025</td>
                      <td className="py-1.5 text-right">
                        <span className="inline-flex items-center gap-1.5 text-[#00FFB2] text-[10px] font-bold uppercase tracking-wider">
                          <CheckCircle2 className="w-3 h-3" /> Completed
                        </span>
                      </td>
                    </tr>
                  </>
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Earnings Analytics */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="py-3"
        >
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div className="py-2">
              <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-1">Total YTD</p>
              <p className="text-sm font-bold text-white">$860.00</p>
            </div>
            <div className="py-2">
              <p className="text-zinc-500 text-[10px] font-bold uppercase tracking-wider mb-1">Avg Yield</p>
              <p className="text-sm font-bold text-[#00FFB2]">4.6%</p>
            </div>
          </div>

          <div className="h-[200px] w-full mb-3">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#ffffff40" fontSize={10} tickLine={false} axisLine={false} dx={-10} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                  contentStyle={{ backgroundColor: '#071426', border: 'none', borderRadius: '12px' }}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {growthData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === growthData.length - 1 ? '#0066FF' : '#ffffff20'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          
          <div className="flex items-center justify-between pt-4">
            <div className="flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-zinc-400" />
              <span className="text-sm text-zinc-300">Top Contributor: <strong className="text-white">Naspers (45%)</strong></span>
            </div>
            <button
              type="button"
              onClick={() => setView('q4-dividend')}
              className="text-xs text-[#0066FF] hover:text-[#0044AA] font-bold uppercase tracking-wider transition-colors"
            >
              Details
            </button>
          </div>
        </motion.div>
      </div>
      <PlanCheckoutModal
        isOpen={Boolean(checkoutPlanId)}
        initialPlanId={checkoutPlanId || 'plus'}
        onClose={() => setCheckoutPlanId(null)}
        onActivated={() => {
          setAutoReinvest(true);
          setPayoutNotice('Plus+ Automated Dividend Reinvestment (DRIP) activated.');
        }}
      />
    </div>
  );
}
