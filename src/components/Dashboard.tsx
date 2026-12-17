import React, { useState, useEffect } from 'react';
import {
  ArrowUpRight,
  DollarSign,
  Store,
  Briefcase,
  ChevronRight,
  Send,
  Globe,
  ArrowRightLeft,
  BarChart3,
  CheckCircle2,
  Bell,
  Settings,
  X,
  Building2,
  Layers,
  Rocket,
  ShieldCheck,
  Calculator,
  Lock,
  Sparkles,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import {
  getCompanyPositionMeta,
  getInvestorIdentityMeta,
  type CompanyPosition,
  type InvestorIdentity,
  type WorkspaceRole,
} from '../lib/roleAccess';
import { useExecutionPlan, type ExecutionPlanId } from '../lib/executionPlans';
import { PlanCheckoutModal } from './PlanCheckoutModal';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  userRole?: WorkspaceRole;
  investorIdentity?: InvestorIdentity | null;
  companyPosition?: CompanyPosition | null;
}

const performanceSeries = [
  { name: 'Jan', value: 42000, investment: 22000 },
  { name: 'Feb', value: 46500, investment: 24000 },
  { name: 'Mar', value: 58200, investment: 32000 },
  { name: 'Apr', value: 64100, investment: 36000 },
  { name: 'May', value: 79400, investment: 45000 },
  { name: 'Jun', value: 94800, investment: 58000 },
  { name: 'Jul', value: 124500, investment: 80000 },
];

const companyCapitalSeries = [
  { name: 'Jan', raised: 380000, target: 500000 },
  { name: 'Feb', raised: 620000, target: 750000 },
  { name: 'Mar', raised: 940000, target: 1100000 },
  { name: 'Apr', raised: 1280000, target: 1400000 },
  { name: 'May', raised: 1620000, target: 1800000 },
  { name: 'Jun', raised: 1980000, target: 2200000 },
  { name: 'Jul', raised: 2450000, target: 2500000 },
];

const initialRecentActivity = [
  { id: 1, type: 'buy', title: 'Allocated Cape Urban Property Fund (AQX-CUPF)', amount: '$60,000.00', meta: 'Primary Allocation · Settled', date: '2h ago' },
  { id: 2, type: 'dividend', title: 'Standard Bank Q2 Distribution', amount: '+$1,240.50', meta: 'Pro-Rata Cash Yield', date: '1d ago' },
  { id: 3, type: 'trade', title: 'Secondary Transfer — SolarGrid Africa', amount: '+$105,250.00', meta: 'Allowlisted Counterparty', date: '2d ago' },
  { id: 4, type: 'invest', title: 'AfriLogistics Senior Secured Tranche', amount: '$22,000.00', meta: 'SPV Note · Verified', date: '3d ago' },
];

export function Dashboard({
  setActiveTab,
  userRole = 'investor',
  investorIdentity = null,
  companyPosition = null,
}: DashboardProps) {
  const [recentActivity, setRecentActivity] = useState<any[]>(initialRecentActivity);
  const [aiTone, setAiTone] = useState<'formal' | 'simplified'>('formal');
  const [askAi, setAskAi] = useState('');
  const [selectedRange, setSelectedRange] = useState<'1M' | '3M' | '6M' | '1Y' | 'ALL'>('6M');
  const [showCustomizeAlerts, setShowCustomizeAlerts] = useState(false);
  const [marketIndices, setMarketIndices] = useState<any[]>([]);
  const [alertSettings, setAlertSettings] = useState({
    priceMovement: 5,
    newsSentiment: 'high',
    insiderActivity: true,
  });
  const [totalBalance, setTotalBalance] = useState(124500);
  const { plan, isUnlocked } = useExecutionPlan();
  const [checkoutPlanId, setCheckoutPlanId] = useState<ExecutionPlanId | null>(null);
  const [planServiceNotice, setPlanServiceNotice] = useState<string | null>(null);

  useEffect(() => {
    const fetchMarketData = async () => {
      try {
        const response = await fetch('/api/market/massive/data');
        if (response.ok) {
          const contentType = response.headers.get('content-type');
          if (contentType && contentType.includes('application/json')) {
            const result = await response.json();
            if (result.data) {
              setMarketIndices(result.data);
            }
          }
        }
      } catch (error) {
        console.warn('Market data polling unavailable:', error);
      }
    };

    fetchMarketData();
    const interval = setInterval(fetchMarketData, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!isSupabaseConfigured) {
        setRecentActivity(initialRecentActivity);
        return;
      }
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) {
          setRecentActivity(initialRecentActivity);
          return;
        }

        const { data: wallets } = await supabase
          .from('wallets')
          .select('balance, currency')
          .eq('profile_id', user.id);

        if (wallets) {
          const usdWallet = wallets.find((w) => w.currency === 'USD');
          if (usdWallet) {
            setTotalBalance(Number(usdWallet.balance));
          }
        }

        const { data: transactions } = await supabase
          .from('transactions')
          .select('*')
          .eq('profile_id', user.id)
          .order('created_at', { ascending: false })
          .limit(4);

        if (transactions && transactions.length > 0) {
          const formatted = transactions.map((t) => ({
            id: t.id,
            type: t.type === 'deposit' || t.type === 'withdrawal' ? 'dividend' : t.type === 'trade' ? 'trade' : 'invest',
            title: t.reference || 'Transaction',
            amount: Number(t.amount).toLocaleString('en-US', { style:'currency', currency:'USD'}),
            meta: 'Recorded Ledger Entry',
            date: new Date(t.created_at).toLocaleDateString(),
          }));
          setRecentActivity(formatted);
        }
      } catch (err) {
        console.warn('Dashboard Supabase fetch error:', err);
      }
    };

    fetchDashboardData();
  }, []);

  // =========================================================================
  // COMPANY WORKSPACE DASHBOARD (Startup / Hedge Fund exclusive surface)
  // =========================================================================
  if (userRole === 'company') {
    const posMeta = getCompanyPositionMeta(companyPosition);
    const isHedgeFund = posMeta.id === 'HEDGE_FUND';

    const activeServices: Array<{
      id: string;
      label: string;
      detail: string;
      requiredPlan: ExecutionPlanId;
      targetTab: string;
    }> = [
      { id: 'fx', label: `FX Execution (${plan.entitlements.fxLabel})`, detail: 'Cross-border settlement', requiredPlan: 'standard', targetTab: 'market-forex' },
      { id: 'cards', label: 'Disposable & Custom Cards', detail: 'Plus+ · Single-use numbers', requiredPlan: 'plus', targetTab: 'wallet' },
      { id: 'preipo', label: 'Pre-IPO Seed Priority', detail: 'Plus+ · Early bookbuilding', requiredPlan: 'plus', targetTab: 'ipo-launch' },
      { id: 'algo', label: 'AI Quant & Algorithmic Desk', detail: 'Premium+ · Smart routing', requiredPlan: 'premium', targetTab: 'algo-trading' },
      { id: 'metal', label: '18g Metal Card & 1.0% Cashback', detail: 'Metal+ · Corporate card & broker routing', requiredPlan: 'metal', targetTab: 'brokers' },
      { id: 'ultra', label: 'Ultra Platinum, Lounge & $250k Shield', detail: 'Ultra · Institutional treasury syndicates', requiredPlan: 'ultra', targetTab: 'issuer-dashboard' },
    ];

    return (
      <div className="space-y-4 text-slate-100 w-full">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-[11px] text-sky-400 font-medium">{posMeta.label}</span>
            <span className="text-[11px] font-mono text-[#00B88A]">
              Execution Tier: {plan.name} ({plan.priceLabel}/mo) · Block Limit ${(plan.entitlements.maxBlockTradeZeroCommUsd / 1000000 >= 1 ? `${(plan.entitlements.maxBlockTradeZeroCommUsd / 1000000).toFixed(1)}M` : `${(plan.entitlements.maxBlockTradeZeroCommUsd / 1000).toFixed(0)}k`)}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setCheckoutPlanId(plan.id)}
              className="px-3 py-1.5 rounded-lg text-sky-400 hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Change Plan
            </button>
            <button
              onClick={() => setActiveTab('tokenisation-hub')}
              className="px-3 py-1.5 rounded-lg bg-white text-slate-950 text-xs font-semibold hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isHedgeFund ? 'Structure Fund Units' : 'New Asset Application'}
            </button>
            <button
              onClick={() => setActiveTab('issuer-dashboard')}
              className="px-3 py-1.5 rounded-lg bg-[#1769FF] text-white text-xs font-semibold hover:bg-[#2a77ff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {isHedgeFund ? 'Open Fund Console' : 'Open Issuer Console'}
            </button>
          </div>
        </div>

        {/* Execution Tier Privileges Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 py-2">
          {activeServices.map((svc) => {
            const unlocked = isUnlocked(svc.requiredPlan);
            return (
              <button
                key={svc.id}
                type="button"
                onClick={() => {
                  if (unlocked) {
                    setActiveTab(svc.targetTab);
                  } else {
                    setCheckoutPlanId(svc.requiredPlan);
                  }
                }}
                className="p-2.5 rounded-lg hover:bg-white/[0.03] transition-colors text-left cursor-pointer flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className={`text-xs font-semibold truncate ${unlocked ? 'text-white' : 'text-slate-400'}`}>{svc.label}</p>
                  <p className="text-[11px] text-[#8B98AA] truncate">{svc.detail}</p>
                </div>
                {unlocked ? (
                  <CheckCircle2 className="w-4 h-4 text-[#00B88A] shrink-0" />
                ) : (
                  <span className="text-[10px] font-mono text-amber-400 flex items-center gap-1 shrink-0">
                    <Lock className="w-3 h-3" /> Unlock
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Key Institutional Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-2">
          <div className="py-2">
            <p className="text-[11px] text-slate-400">{isHedgeFund ?'Fund AUM Committed (DEMO)':'Capital Raised (DEMO)'}</p>
            <p className="text-lg font-bold font-mono text-white tabular-nums mt-1">$2,450,000</p>
            <p className="text-[11px] text-emerald-400 mt-1 font-mono tabular-nums">98.0% of target mandate</p>
          </div>
          <div className="py-2">
            <p className="text-[11px] text-slate-400">{isHedgeFund ?'Verified LP Allocators':'Allowlisted Investors'}</p>
            <p className="text-lg font-bold font-mono text-white tabular-nums mt-1">48</p>
            <p className="text-[11px] text-slate-400 mt-1">KYC Tier 2 & Institutional KYB</p>
          </div>
          <div className="py-2">
            <p className="text-[11px] text-slate-400">Compliance Readiness</p>
            <p className="text-lg font-bold font-mono text-emerald-400 tabular-nums mt-1">92%</p>
            <p className="text-[11px] text-slate-400 mt-1">SPV Deed · UBO Registry Verified</p>
          </div>
          <div className="py-2">
            <p className="text-[11px] text-slate-400">Next Payout Cycle</p>
            <p className="text-lg font-bold font-mono text-white tabular-nums mt-1">$84,200</p>
            <p className="text-[11px] text-slate-400 mt-1">Quarterly Pro-Rata Scheduled</p>
          </div>
        </div>

        {/* Company Quick Workflows */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 py-2">
          <button
            onClick={() => setActiveTab('tokenisation-hub')}
            className="py-2 text-left cursor-pointer group transition-opacity hover:opacity-80"
          >
            <Layers className="w-4 h-4 text-sky-400 mb-2"/>
            <p className="text-xs font-semibold text-white group-hover:text-sky-300 transition-colors">Tokenisation Hub</p>
            <p className="text-[11px] text-slate-400 mt-0.5">13-stage workflow & 14-category vault</p>
          </button>
          <button
            onClick={() => setActiveTab('ipo-launch')}
            className="py-2 text-left cursor-pointer group transition-opacity hover:opacity-80"
          >
            <Rocket className="w-4 h-4 text-emerald-400 mb-2"/>
            <p className="text-xs font-semibold text-white group-hover:text-emerald-300 transition-colors">
              {isHedgeFund ? 'Fundraise & LP Books' : 'IPO & Capital Bookbuilding'}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">Syndicate pricing & tranche allocations</p>
          </button>
          <button
            onClick={() => setActiveTab('kyc-kyb')}
            className="py-2 text-left cursor-pointer group transition-opacity hover:opacity-80"
          >
            <ShieldCheck className="w-4 h-4 text-amber-400 mb-2"/>
            <p className="text-xs font-semibold text-white group-hover:text-amber-300 transition-colors">Corporate KYB Center</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Beneficial owner & licensing verification</p>
          </button>
          <button
            onClick={() => setActiveTab('valuation-workbench')}
            className="py-2 text-left cursor-pointer group transition-opacity hover:opacity-80"
          >
            <Calculator className="w-4 h-4 text-slate-300 mb-2"/>
            <p className="text-xs font-semibold text-white group-hover:text-white transition-colors">Valuation Models</p>
            <p className="text-[11px] text-slate-400 mt-0.5">NAV, DCF & cap-table sensitivity</p>
          </button>
        </div>

        {/* Capital Trajectory Chart + Recent Issuance Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3.5">
          <div className="lg:col-span-2 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-white">
                {isHedgeFund ? 'Fund Commitment Curve' : 'Capital Raised vs. Target'}
              </span>
              <button
                onClick={() => setActiveTab('issuer-dashboard')}
                className="text-xs font-medium text-sky-400 hover:text-sky-300 flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                Distributions <ChevronRight className="w-3.5 h-3.5"/>
              </button>
            </div>
            <div className="h-[210px] w-full">
              <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
                <AreaChart data={companyCapitalSeries} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                  <defs>
                    <linearGradient id="compRaised" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"stopColor="#38BDF8"stopOpacity={0.3} />
                      <stop offset="95%"stopColor="#38BDF8"stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(v) => `$${(v / 1000000).toFixed(1)}M`} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#071426', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                  />
                  <Area type="monotone" dataKey="target" stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={0} />
                  <Area type="monotone" dataKey="raised" stroke="#38BDF8" strokeWidth={2} fillOpacity={1} fill="url(#compRaised)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="py-3 flex flex-col justify-between">
            <div>
              <div className="space-y-3">
                <div className="flex items-start gap-2.5 py-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"/>
                  <div>
                    <p className="text-xs font-semibold text-white">SPV Legal Entity & Deed Linked</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Passport metadata verified in vault</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 py-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"/>
                  <div>
                    <p className="text-xs font-semibold text-white">Corporate KYB & UBO Registry</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">All beneficial owners &gt;25% screened</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 py-1.5">
                  <Building2 className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5"/>
                  <div>
                    <p className="text-xs font-semibold text-white">Q4 Pro-Rata Payout Ready</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Execute deterministically from Issuer Console</p>
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setActiveTab('reports')}
              className="mt-3 w-full py-2 px-3 rounded-lg bg-white text-slate-950 hover:bg-slate-200 text-xs font-semibold transition-colors cursor-pointer"
            >
              View Regulatory & Audit Reports
            </button>
          </div>
        </div>
        <PlanCheckoutModal
          isOpen={Boolean(checkoutPlanId)}
          initialPlanId={checkoutPlanId || plan.id}
          onClose={() => setCheckoutPlanId(null)}
          onActivated={(activatedId) => {
            setPlanServiceNotice(`Execution tier updated to ${activatedId.toUpperCase()} — company privileges refreshed.`);
          }}
        />
      </div>
    );
  }

  // =========================================================================
  // INVESTOR WORKSPACE DASHBOARD (Equity Funder / VC / Private Investor)
  // =========================================================================
  const invMeta = getInvestorIdentityMeta(investorIdentity);
  const investorPrivileges: Array<{
    id: string;
    label: string;
    detail: string;
    requiredPlan: ExecutionPlanId;
    targetTab: string;
  }> = [
    { id: 'fx', label: `FX (${plan.entitlements.fxLabel})`, detail: `Daily limit $${plan.entitlements.dailyWithdrawalLimitUsd.toLocaleString()}`, requiredPlan: 'standard', targetTab: 'market-forex' },
    { id: 'cards', label: 'Disposable Virtual Cards', detail: 'Plus+ · Single-use numbers', requiredPlan: 'plus', targetTab: 'wallet' },
    { id: 'preipo', label: 'Pre-IPO Seed Priority', detail: 'Plus+ · Early tranche access', requiredPlan: 'plus', targetTab: 'ipo-listings' },
    { id: 'drip', label: 'Auto-Dividend DRIP', detail: 'Plus+ · Automated compounding', requiredPlan: 'plus', targetTab: 'payouts' },
    { id: 'algo', label: 'AI Quant Rebalance', detail: 'Premium+ · Smart Algo Desk', requiredPlan: 'premium', targetTab: 'algo-trading' },
    { id: 'insurance', label: 'Medical & Purchase Cover', detail: 'Premium+ · Global protection', requiredPlan: 'premium', targetTab: 'settings' },
    { id: 'metal', label: '18g Metal Card · 1.0% Cashback', detail: 'Metal+ · Unicorns & Eurobonds', requiredPlan: 'metal', targetTab: 'market-secondary' },
    { id: 'concierge', label: '24/7 Wealth Advisory', detail: 'Metal+ · Private desk', requiredPlan: 'metal', targetTab: 'settings' },
    { id: 'ultra', label: 'Ultra Platinum · Lounge & VC', detail: 'Ultra · $250k Loss Shield', requiredPlan: 'ultra', targetTab: 'marketplace' },
  ];

  return (
    <div className="space-y-4 text-slate-100 w-full">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-[11px] text-emerald-400 font-medium">{invMeta.label}</span>
          <span className="text-[11px] font-mono text-white">
            Active Tier: <strong className="text-[#00B88A]">{plan.name}</strong> ({plan.priceLabel}/mo) · Cashback {plan.entitlements.cashbackPct.toFixed(2)}%
            {plan.entitlements.capitalLossProtectionUsd > 0 && ` · Loss Shield $${plan.entitlements.capitalLossProtectionUsd.toLocaleString()}`}
          </span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => setCheckoutPlanId(plan.id)}
            className="px-3 py-1.5 rounded-lg text-[#1769FF] hover:text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Manage Plan
          </button>
          <button
            onClick={() => setActiveTab('marketplace')}
            className="px-3 py-1.5 rounded-lg bg-white text-slate-950 text-xs font-semibold hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Browse RWA Offerings
          </button>
          <button
            onClick={() => setActiveTab('portfolio')}
            className="px-3 py-1.5 rounded-lg bg-[#1769FF] text-white text-xs font-semibold hover:bg-[#2a77ff] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Holdings
          </button>
        </div>
      </div>

      {planServiceNotice && (
        <p role="status" className="text-xs text-[#00B88A] font-medium">
          {planServiceNotice}
        </p>
      )}

      {/* Account Execution Privileges Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 py-1">
        {investorPrivileges.map((priv) => {
          const unlocked = isUnlocked(priv.requiredPlan);
          return (
            <button
              key={priv.id}
              type="button"
              onClick={() => {
                if (unlocked) {
                  setActiveTab(priv.targetTab);
                } else {
                  setCheckoutPlanId(priv.requiredPlan);
                }
              }}
              className="p-2.5 rounded-lg hover:bg-white/[0.03] transition-colors text-left cursor-pointer flex items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <p className={`text-xs font-semibold truncate ${unlocked ? 'text-white' : 'text-slate-400'}`}>
                  {priv.label}
                </p>
                <p className="text-[11px] text-[#8B98AA] truncate">{priv.detail}</p>
              </div>
              {unlocked ? (
                <CheckCircle2 className="w-4 h-4 text-[#00B88A] shrink-0" />
              ) : (
                <span className="text-[10px] font-mono text-amber-400 flex items-center gap-1 shrink-0">
                  <Lock className="w-3 h-3" /> {priv.requiredPlan.toUpperCase()}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Top Row: Portfolio Summary & Intelligence */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 py-2">
        <div className="lg:col-span-1 py-2 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span className="flex items-center gap-1.5 font-medium">
                <Globe className="w-3.5 h-3.5 text-emerald-400"/>
                Portfolio Balance
              </span>
              <span className="font-mono text-emerald-400 tabular-nums">+12.5% YTD</span>
            </div>
            <p className="text-lg font-bold font-mono text-white tracking-tight tabular-nums">
              ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <p className="text-[11px] text-slate-400">Active Positions</p>
              <p className="text-base font-bold font-mono text-white tabular-nums mt-0.5">5</p>
            </div>
            <div>
              <p className="text-[11px] text-slate-400">Q3 Distributions</p>
              <p className="text-base font-bold font-mono text-emerald-400 tabular-nums mt-0.5">$1,240</p>
            </div>
          </div>
        </div>

        {/* Portfolio Intelligence Panel */}
        <div className="lg:col-span-2 py-2 flex flex-col justify-between gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-white">
              <span>AQX Intelligence Brief</span>
              <span aria-hidden="true"className="text-slate-600">·</span>
              <span className="text-slate-400 font-normal">Low Portfolio Concentration Risk</span>
            </div>

            <div className="flex items-center gap-1 p-0.5 rounded-md">
              <button
                onClick={() => setAiTone('formal')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${ aiTone ==='formal'?'bg-white text-slate-950':'text-slate-400 hover:text-white'}`}
              >
                Institutional
              </button>
              <button
                onClick={() => setAiTone('simplified')}
                className={`px-2.5 py-1 text-[11px] font-medium rounded transition-colors cursor-pointer ${ aiTone ==='simplified'?'bg-white text-slate-950':'text-slate-400 hover:text-white'}`}
              >
                Summary
              </button>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-snug">
            {aiTone === 'formal'
              ? 'Exposure balanced across Real Estate, Energy, and Healthcare RWA notes; Q4 record closes month-end.'
              : 'Your RWA allocations are on track for quarterly distributions.'}
          </p>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
            <div className="relative flex-1 flex items-center">
              <input
                type="text"
                value={askAi}
                onChange={(e) => setAskAi(e.target.value)}
                onFocus={() => setActiveTab('intelligence-ngx-assistant')}
                placeholder="Ask portfolio research assistant..."
                className="w-full bg-white/10 rounded-lg pl-3 pr-9 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none"
              />
              <button
                onClick={() => setActiveTab('intelligence-ngx-assistant')}
                aria-label="Open Assistant"
                className="absolute right-1 p-1.5 bg-white text-slate-950 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
              >
                <Send className="w-3 h-3"/>
              </button>
            </div>
            <button
              onClick={() => setActiveTab('intelligence-ngx')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Deep Analysis <ChevronRight className="w-3.5 h-3.5"/>
            </button>
          </div>
        </div>
      </div>

      {/* Quick Actions (Strictly Investor Features) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-2">
        <button
          onClick={() => setActiveTab('marketplace')}
          className="py-2 flex items-center gap-2.5 text-left cursor-pointer group hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 flex items-center justify-center shrink-0 text-emerald-400">
            <Store className="w-4 h-4"/>
          </div>
          <div>
            <p className="text-xs font-semibold text-white">RWA Marketplace</p>
            <p className="text-[10px] text-slate-400">Primary offerings</p>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('market-secondary')}
          className="py-2 flex items-center gap-2.5 text-left cursor-pointer group hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 flex items-center justify-center shrink-0 text-sky-400">
            <ArrowRightLeft className="w-4 h-4"/>
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Secondary Desk</p>
            <p className="text-[10px] text-slate-400">Allowlisted transfers</p>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('index')}
          className="py-2 flex items-center gap-2.5 text-left cursor-pointer group hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 flex items-center justify-center shrink-0 text-amber-400">
            <BarChart3 className="w-4 h-4"/>
          </div>
          <div>
            <p className="text-xs font-semibold text-white">AQX RWA100</p>
            <p className="text-[10px] text-slate-400">Pan-African index</p>
          </div>
        </button>

        <button
          onClick={() => setActiveTab('payouts')}
          className="py-2 flex items-center gap-2.5 text-left cursor-pointer group hover:opacity-80 transition-opacity"
        >
          <div className="w-8 h-8 flex items-center justify-center shrink-0 text-slate-200">
            <Briefcase className="w-4 h-4"/>
          </div>
          <div>
            <p className="text-xs font-semibold text-white">Distributions</p>
            <p className="text-[10px] text-slate-400">Yield & tax records</p>
          </div>
        </button>
      </div>

      {/* Live Global Markets Strip if available */}
      {marketIndices.length > 0 && (
        <div className="py-2">
          <div className="flex justify-between items-center mb-2.5">
            <span className="text-[11px] text-slate-400">Market Snapshot</span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {marketIndices.map((idxItem) => (
              <div key={idxItem.id} className="py-2 flex justify-between items-center">
                <div>
                  <p className="text-[11px] text-slate-400">{idxItem.name}</p>
                  <p className="text-sm font-bold font-mono text-white tabular-nums mt-0.5">
                    {idxItem.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <span className="text-[11px] font-mono font-semibold text-emerald-400 tabular-nums">{idxItem.change}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Performance Chart */}
      <div className="p-3">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-2 gap-2">
          <span className="text-xs font-semibold text-white">Valuation vs. Capital Deployed (USD)</span>
          <div className="flex p-0.5 rounded-md">
            {(['1M', '3M', '6M', '1Y', 'ALL'] as const).map((period) => (
              <button
                key={period}
                onClick={() => setSelectedRange(period)}
                className={`px-2.5 py-1 rounded text-[11px] font-medium transition-colors cursor-pointer ${ selectedRange === period ?'bg-white text-slate-950':'text-slate-400 hover:text-white'}`}
              >
                {period}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%" minWidth={1} minHeight={1}>
            <AreaChart data={performanceSeries} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <defs>
                <linearGradient id="colorValue"x1="0"y1="0"x2="0"y2="1">
                  <stop offset="5%"stopColor="#10B981"stopOpacity={0.3} />
                  <stop offset="95%"stopColor="#10B981"stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} />
              <YAxis stroke="#94A3B8" fontSize={10} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value / 1000}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: '#071426', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
              />
              <Area type="monotone" dataKey="investment" stroke="rgba(255,255,255,0.35)" strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={0} />
              <Area type="monotone" dataKey="value" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Bottom Grid: Activity & Upcoming Payouts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 py-2">
        <div className="py-2">
          <div className="flex justify-between items-center mb-2.5">
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setShowCustomizeAlerts(true)}
                className="text-[11px] font-medium text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <Settings className="w-3 h-3"/> Alert Rules
              </button>
              <button
                onClick={() => setActiveTab('activity')}
                className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 cursor-pointer"
              >
                View All <ChevronRight className="w-3 h-3"/>
              </button>
            </div>
          </div>

          <div className="space-y-2">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="py-1.5 transition-opacity hover:opacity-80 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-7 h-7 flex items-center justify-center shrink-0 text-slate-300">
                    {activity.type === 'buy' ? (
                      <Store className="w-3.5 h-3.5 text-emerald-400"/>
                    ) : activity.type === 'dividend' ? (
                      <DollarSign className="w-3.5 h-3.5 text-emerald-400"/>
                    ) : activity.type === 'trade' ? (
                      <ArrowRightLeft className="w-3.5 h-3.5 text-sky-400"/>
                    ) : (
                      <Briefcase className="w-3.5 h-3.5 text-slate-300"/>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-white truncate">{activity.title}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      {activity.meta} · {activity.date}
                    </p>
                  </div>
                </div>
                <p className="text-xs font-mono font-semibold text-white tabular-nums shrink-0">{activity.amount}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="py-2 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-2.5">
              <button
                onClick={() => setActiveTab('payouts')}
                className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-0.5 cursor-pointer"
              >
                Distribution Schedule <ChevronRight className="w-3 h-3"/>
              </button>
            </div>

            <div className="py-2 mb-2.5">
              <p className="text-[11px] text-slate-400">Estimated Q4 Cash Entitlement (Illustrative)</p>
              <p className="text-xs font-bold font-mono text-white tabular-nums mt-1">$450.00</p>
              <div className="w-full bg-white/10 rounded-full h-1.5 my-2 overflow-hidden">
                <div className="bg-emerald-400 h-full rounded-full w-[75%]"/>
              </div>
              <p className="text-[11px] text-slate-400">Record snapshot in 14 days</p>
            </div>
          </div>

          <div
            onClick={() => setActiveTab('payouts-q3')}
            className="py-2 transition-opacity hover:opacity-80 cursor-pointer flex items-center justify-between"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0"/>
              <div>
                <p className="text-xs font-medium text-white">Q3 Settled Distribution</p>
                <p className="text-[11px] text-slate-400">Jul 31, 2026</p>
              </div>
            </div>
            <span className="text-xs font-mono font-semibold text-emerald-400 tabular-nums">+$320.00</span>
          </div>
        </div>
      </div>

      {/* Customize Alerts Modal */}
      {showCustomizeAlerts && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 bg-[#071426]/80 backdrop-blur-md">
          <div className="bg-[#0B1A30] rounded-xl p-4 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-3 pb-1">
              <h3 className="text-sm font-semibold text-white flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-emerald-400"/>
                Portfolio Alert Preferences
              </h3>
              <button onClick={() => setShowCustomizeAlerts(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-3.5 h-3.5"/>
              </button>
            </div>

            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <div className="flex justify-between text-[11px] text-slate-300">
                  <span>Price Movement Threshold</span>
                  <span className="font-mono text-white tabular-nums">{alertSettings.priceMovement}%</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="20"
                  value={alertSettings.priceMovement}
                  onChange={(e) => setAlertSettings({ ...alertSettings, priceMovement: parseInt(e.target.value, 10) })}
                  className="w-full accent-emerald-400"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] text-slate-300 block">Research Alert Sensitivity</label>
                <select
                  value={alertSettings.newsSentiment}
                  onChange={(e) => setAlertSettings({ ...alertSettings, newsSentiment: e.target.value })}
                  className="w-full bg-white/10 rounded-lg px-2.5 py-1.5 text-xs text-white outline-none"
                >
                  <option value="all">All Material Filings</option>
                  <option value="medium">Medium & High Impact</option>
                  <option value="high">High Impact Only</option>
                </select>
              </div>

              <button
                onClick={() => setShowCustomizeAlerts(false)}
                className="w-full py-2 rounded-lg bg-white text-slate-950 font-semibold text-xs hover:bg-slate-200 transition-colors cursor-pointer"
              >
                Save Preferences
              </button>
            </div>
          </div>
        </div>
      )}
      <PlanCheckoutModal
        isOpen={Boolean(checkoutPlanId)}
        initialPlanId={checkoutPlanId || plan.id}
        onClose={() => setCheckoutPlanId(null)}
        onActivated={(activatedId) => {
          setPlanServiceNotice(`Execution tier updated to ${activatedId.toUpperCase()} — all workspace benefits unlocked.`);
        }}
      />
    </div>
  );
}
