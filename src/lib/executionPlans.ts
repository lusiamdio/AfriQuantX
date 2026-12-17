import { useState, useEffect } from 'react';

export type ExecutionPlanId = 'standard' | 'plus' | 'premium' | 'metal' | 'ultra';

export interface PlanEntitlements {
  rank: number;
  fxSpreadBps: number;
  fxLabel: string;
  equityCommissionPct: number;
  maxBlockTradeZeroCommUsd: number;
  dailyWithdrawalLimitUsd: number;
  cashbackPct: number;
  capitalLossProtectionUsd: number;
  medicalPurchaseInsurance: boolean;
  disposableVirtualCards: boolean;
  customVirtualCards: boolean;
  metal18gCard: boolean;
  ultraPlatinumCard: boolean;
  preIpoSeedAccess: boolean;
  seriesBCUnicornAccess: boolean;
  vcSyndicateCoInvest: boolean;
  zeroMarkupEurobondDesk: boolean;
  autoDividendReinvest: boolean;
  algoQuantitativeRebalance: boolean;
  concierge247: boolean;
  airportLoungeUnlimited: boolean;
}

export interface ExecutionPlanMeta {
  id: ExecutionPlanId;
  name: string;
  priceMonthly: number;
  priceLabel: string;
  period: string;
  description: string;
  badge: string;
  popular?: boolean;
  ctaText: string;
  cardTierLabel: string;
  features: string[];
  entitlements: PlanEntitlements;
}

export interface PlanPaymentReceipt {
  receiptId: string;
  planId: ExecutionPlanId;
  planName: string;
  amountPaidUsd: number;
  paymentMethod: 'card' | 'wallet' | 'bank' | 'free';
  last4?: string;
  activatedAt: string;
  status: 'Active';
}

export const EXECUTION_PLANS: ExecutionPlanMeta[] = [
  {
    id: 'standard',
    name: 'Standard',
    priceMonthly: 0,
    priceLabel: '$0',
    period: '/ month',
    description: 'Zero-commission Pan-African investing & multi-currency account.',
    badge: 'Free Forever',
    popular: false,
    ctaText: 'Get Standard Free',
    cardTierLabel: 'Virtual Debit Card',
    features: [
      'Zero commission on dual-listed equities',
      'NGN, ZAR, KES, USD multi-currency wallet',
      'Basic AQEI Risk Index scores',
      'Instant P2P transfers across Africa',
      'Virtual debit card',
    ],
    entitlements: {
      rank: 0,
      fxSpreadBps: 45,
      fxLabel: '0.45% Standard Spread',
      equityCommissionPct: 0,
      maxBlockTradeZeroCommUsd: 25000,
      dailyWithdrawalLimitUsd: 2500,
      cashbackPct: 0,
      capitalLossProtectionUsd: 0,
      medicalPurchaseInsurance: false,
      disposableVirtualCards: false,
      customVirtualCards: false,
      metal18gCard: false,
      ultraPlatinumCard: false,
      preIpoSeedAccess: false,
      seriesBCUnicornAccess: false,
      vcSyndicateCoInvest: false,
      zeroMarkupEurobondDesk: false,
      autoDividendReinvest: false,
      algoQuantitativeRebalance: false,
      concierge247: false,
      airportLoungeUnlimited: false,
    },
  },
  {
    id: 'plus',
    name: 'Plus',
    priceMonthly: 9.99,
    priceLabel: '$9.99',
    period: '/ month',
    description: 'Priority FX clearing rates and dedicated pre-IPO allocations.',
    badge: 'Smart Saver',
    popular: false,
    ctaText: 'Activate Plus ($9.99/mo)',
    cardTierLabel: 'Custom & Disposable Virtual Cards',
    features: [
      'Everything in Standard',
      'Preferred sub-second FX conversion spreads',
      'Early access to Pre-IPO seed rounds',
      'Custom virtual cards with disposable numbers',
      'Automated monthly dividend reinvestment',
    ],
    entitlements: {
      rank: 1,
      fxSpreadBps: 15,
      fxLabel: '0.15% Preferred Spread',
      equityCommissionPct: 0,
      maxBlockTradeZeroCommUsd: 100000,
      dailyWithdrawalLimitUsd: 10000,
      cashbackPct: 0,
      capitalLossProtectionUsd: 0,
      medicalPurchaseInsurance: false,
      disposableVirtualCards: true,
      customVirtualCards: true,
      metal18gCard: false,
      ultraPlatinumCard: false,
      preIpoSeedAccess: true,
      seriesBCUnicornAccess: false,
      vcSyndicateCoInvest: false,
      zeroMarkupEurobondDesk: false,
      autoDividendReinvest: true,
      algoQuantitativeRebalance: false,
      concierge247: false,
      airportLoungeUnlimited: false,
    },
  },
  {
    id: 'premium',
    name: 'Premium',
    priceMonthly: 19.99,
    priceLabel: '$19.99',
    period: '/ month',
    description: 'Comprehensive algorithmic execution with DeepMind risk hedging.',
    badge: 'High Yield',
    popular: false,
    ctaText: 'Upgrade to Premium ($19.99/mo)',
    cardTierLabel: 'Insured Priority Virtual & Physical Card',
    features: [
      'Everything in Plus',
      'Unlimited sub-second FX exchange at real interbank rates',
      'Autonomous AI quantitative rebalancing',
      'Global medical & purchase insurance',
      'Higher daily ATM & instant wire withdrawal limits',
    ],
    entitlements: {
      rank: 2,
      fxSpreadBps: 0,
      fxLabel: '0.00% Interbank Rate',
      equityCommissionPct: 0,
      maxBlockTradeZeroCommUsd: 500000,
      dailyWithdrawalLimitUsd: 25000,
      cashbackPct: 0.25,
      capitalLossProtectionUsd: 0,
      medicalPurchaseInsurance: true,
      disposableVirtualCards: true,
      customVirtualCards: true,
      metal18gCard: false,
      ultraPlatinumCard: false,
      preIpoSeedAccess: true,
      seriesBCUnicornAccess: false,
      vcSyndicateCoInvest: false,
      zeroMarkupEurobondDesk: false,
      autoDividendReinvest: true,
      algoQuantitativeRebalance: true,
      concierge247: false,
      airportLoungeUnlimited: false,
    },
  },
  {
    id: 'metal',
    name: 'Metal',
    priceMonthly: 34.99,
    priceLabel: '$34.99',
    period: '/ month',
    description: '18g solid steel brushed card, 1.0% cashback & institutional pre-IPOs.',
    badge: 'Most Popular',
    popular: true,
    ctaText: 'Get Metal Account ($34.99/mo)',
    cardTierLabel: '18g Solid Brushed Metal Card',
    features: [
      '18g Solid Brushed Metal Card in Platinum or Black',
      'Up to 1.0% cashback on all stock & merchant purchases',
      'Direct access to Series B/C private unicorn shares',
      'Zero-markup Sovereign Eurobond secondary desk',
      '24/7 dedicated wealth advisory concierge',
    ],
    entitlements: {
      rank: 3,
      fxSpreadBps: 0,
      fxLabel: '0.00% Interbank Rate',
      equityCommissionPct: 0,
      maxBlockTradeZeroCommUsd: 1500000,
      dailyWithdrawalLimitUsd: 100000,
      cashbackPct: 1.0,
      capitalLossProtectionUsd: 50000,
      medicalPurchaseInsurance: true,
      disposableVirtualCards: true,
      customVirtualCards: true,
      metal18gCard: true,
      ultraPlatinumCard: false,
      preIpoSeedAccess: true,
      seriesBCUnicornAccess: true,
      vcSyndicateCoInvest: false,
      zeroMarkupEurobondDesk: true,
      autoDividendReinvest: true,
      algoQuantitativeRebalance: true,
      concierge247: true,
      airportLoungeUnlimited: false,
    },
  },
  {
    id: 'ultra',
    name: 'Ultra',
    priceMonthly: 69.99,
    priceLabel: '$69.99',
    period: '/ month',
    description: 'Platinum-plated luxury card, airport lounge access & syndicate co-investing.',
    badge: 'Platinum Prestige',
    popular: false,
    ctaText: 'Join Ultra Club ($69.99/mo)',
    cardTierLabel: 'Platinum-Plated Laser-Etched Card',
    features: [
      'Platinum-plated precision laser-etched metal card',
      'Unlimited complimentary worldwide airport lounge access',
      'Zero commission on block trades up to $5,000,000',
      'Direct syndicate co-investing with Tier 1 African VCs',
      'Full capital loss protection up to $250,000',
    ],
    entitlements: {
      rank: 4,
      fxSpreadBps: 0,
      fxLabel: '0.00% Interbank Rate',
      equityCommissionPct: 0,
      maxBlockTradeZeroCommUsd: 5000000,
      dailyWithdrawalLimitUsd: 500000,
      cashbackPct: 1.0,
      capitalLossProtectionUsd: 250000,
      medicalPurchaseInsurance: true,
      disposableVirtualCards: true,
      customVirtualCards: true,
      metal18gCard: true,
      ultraPlatinumCard: true,
      preIpoSeedAccess: true,
      seriesBCUnicornAccess: true,
      vcSyndicateCoInvest: true,
      zeroMarkupEurobondDesk: true,
      autoDividendReinvest: true,
      algoQuantitativeRebalance: true,
      concierge247: true,
      airportLoungeUnlimited: true,
    },
  },
];

const PLAN_STORAGE_KEY = 'aqx_active_plan';
const PLAN_RECEIPT_KEY = 'aqx_plan_receipt';
export const PLAN_CHANGED_EVENT = 'aqx_plan_changed';

export function isValidExecutionPlanId(value: unknown): value is ExecutionPlanId {
  return value === 'standard' || value === 'plus' || value === 'premium' || value === 'metal' || value === 'ultra';
}

export function getExecutionPlanMeta(planId?: string | null): ExecutionPlanMeta {
  return EXECUTION_PLANS.find((p) => p.id === planId) ?? EXECUTION_PLANS[0];
}

export function getStoredExecutionPlan(): ExecutionPlanId {
  if (typeof window === 'undefined') return 'standard';
  const raw = localStorage.getItem(PLAN_STORAGE_KEY);
  return isValidExecutionPlanId(raw) ? raw : 'standard';
}

export function getStoredPlanReceipt(): PlanPaymentReceipt | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(PLAN_RECEIPT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PlanPaymentReceipt;
    if (parsed && isValidExecutionPlanId(parsed.planId)) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function hasPlanEntitlement(activePlan: ExecutionPlanId, requiredPlan: ExecutionPlanId): boolean {
  return getExecutionPlanMeta(activePlan).entitlements.rank >= getExecutionPlanMeta(requiredPlan).entitlements.rank;
}

export function activateExecutionPlan(
  planId: ExecutionPlanId,
  details?: { paymentMethod?: 'card' | 'wallet' | 'bank' | 'free'; last4?: string }
): PlanPaymentReceipt {
  const plan = getExecutionPlanMeta(planId);
  const receipt: PlanPaymentReceipt = {
    receiptId: `AQX-SUB-${Date.now().toString(36).toUpperCase()}`,
    planId: plan.id,
    planName: plan.name,
    amountPaidUsd: plan.priceMonthly,
    paymentMethod: plan.priceMonthly === 0 ? 'free' : details?.paymentMethod || 'card',
    last4: details?.last4 || (plan.priceMonthly === 0 ? undefined : '4281'),
    activatedAt: new Date().toISOString(),
    status: 'Active',
  };

  if (typeof window !== 'undefined') {
    localStorage.setItem(PLAN_STORAGE_KEY, plan.id);
    localStorage.setItem(PLAN_RECEIPT_KEY, JSON.stringify(receipt));
    window.dispatchEvent(new CustomEvent(PLAN_CHANGED_EVENT, { detail: { planId: plan.id, receipt } }));
  }

  return receipt;
}

export function useExecutionPlan(): {
  planId: ExecutionPlanId;
  plan: ExecutionPlanMeta;
  receipt: PlanPaymentReceipt | null;
  isUnlocked: (requiredPlan: ExecutionPlanId) => boolean;
} {
  const [planId, setPlanId] = useState<ExecutionPlanId>(() => getStoredExecutionPlan());
  const [receipt, setReceipt] = useState<PlanPaymentReceipt | null>(() => getStoredPlanReceipt());

  useEffect(() => {
    const sync = () => {
      setPlanId(getStoredExecutionPlan());
      setReceipt(getStoredPlanReceipt());
    };
    window.addEventListener(PLAN_CHANGED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(PLAN_CHANGED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const plan = getExecutionPlanMeta(planId);
  return {
    planId,
    plan,
    receipt,
    isUnlocked: (requiredPlan: ExecutionPlanId) => hasPlanEntitlement(planId, requiredPlan),
  };
}
