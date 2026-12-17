import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Check,
  CreditCard,
  Landmark,
  ShieldCheck,
  Wallet,
  X,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';
import {
  EXECUTION_PLANS,
  activateExecutionPlan,
  getExecutionPlanMeta,
  type ExecutionPlanId,
  type PlanPaymentReceipt,
} from '../lib/executionPlans';

interface PlanCheckoutModalProps {
  isOpen: boolean;
  initialPlanId: ExecutionPlanId;
  onClose: () => void;
  onActivated?: (planId: ExecutionPlanId, receipt: PlanPaymentReceipt) => void;
  continueLabel?: string;
  onContinueAction?: () => void;
}

export function PlanCheckoutModal({
  isOpen,
  initialPlanId,
  onClose,
  onActivated,
  continueLabel = 'Enter Platform Experience',
  onContinueAction,
}: PlanCheckoutModalProps) {
  const [selectedPlanId, setSelectedPlanId] = useState<ExecutionPlanId>(initialPlanId);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'wallet' | 'bank'>('card');
  const [cardNumber, setCardNumber] = useState('4532 •••• •••• 4281');
  const [expiry, setExpiry] = useState('12/28');
  const [cvv, setCvv] = useState('842');
  const [billingEmail, setBillingEmail] = useState(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem('userEmail') || '';
  });
  const [isProcessing, setIsProcessing] = useState(false);
  const [receipt, setReceipt] = useState<PlanPaymentReceipt | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedPlanId(initialPlanId);
      setReceipt(null);
      setError(null);
    }
  }, [isOpen, initialPlanId]);

  const plan = getExecutionPlanMeta(selectedPlanId);
  const isFree = plan.priceMonthly === 0;

  const handleConfirmPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isFree && paymentMethod === 'card') {
      const digits = cardNumber.replace(/[^0-9]/g, '');
      if (digits.length < 4 || !expiry.trim() || cvv.trim().length < 3) {
        setError('Please provide valid card authorization details to complete checkout.');
        return;
      }
    }

    setIsProcessing(true);
    setTimeout(() => {
      const last4Digits = cardNumber.replace(/[^0-9]/g, '').slice(-4) || '4281';
      if (billingEmail.trim() && typeof window !== 'undefined' && !localStorage.getItem('userEmail')) {
        localStorage.setItem('userEmail', billingEmail.trim());
      }
      const generatedReceipt = activateExecutionPlan(selectedPlanId, {
        paymentMethod: isFree ? 'free' : paymentMethod,
        last4: isFree ? undefined : last4Digits,
      });
      setIsProcessing(false);
      setReceipt(generatedReceipt);
      onActivated?.(selectedPlanId, generatedReceipt);
    }, 350);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[99999] bg-[#071426]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-labelledby="plan-checkout-title"
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            className="w-full max-w-2xl bg-[#0B1A30] rounded-2xl p-6 sm:p-8 text-white shadow-2xl relative"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close plan checkout"
              className="absolute top-5 right-5 p-2 text-slate-400 hover:text-white rounded-lg cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            {receipt ? (
              <div className="space-y-6 py-2">
                <div className="flex items-start gap-3.5">
                  <CheckCircle2 className="w-8 h-8 text-[#00B88A] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-mono uppercase tracking-wider text-[#00B88A]">
                      Execution Tier Activated
                    </p>
                    <h2 id="plan-checkout-title" className="text-2xl font-extrabold text-white mt-1">
                      {plan.name} Execution Active
                    </h2>
                    <p className="text-sm text-slate-300 mt-1">
                      Your workspace, card tier, FX spreads, and market privileges now reflect {plan.name}.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4">
                  <div>
                    <span className="text-[11px] text-[#8B98AA] block">Receipt ID</span>
                    <span className="text-xs font-mono font-bold text-white mt-0.5 block">
                      {receipt.receiptId}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#8B98AA] block">Monthly Plan</span>
                    <span className="text-xs font-mono font-bold text-white mt-0.5 block tabular-nums">
                      {plan.priceLabel}/mo
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#8B98AA] block">Daily Limit</span>
                    <span className="text-xs font-mono font-bold text-[#00B88A] mt-0.5 block tabular-nums">
                      ${plan.entitlements.dailyWithdrawalLimitUsd.toLocaleString()}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#8B98AA] block">FX Spread</span>
                    <span className="text-xs font-mono font-bold text-white mt-0.5 block">
                      {plan.entitlements.fxLabel}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-semibold text-slate-300">Unlocked Services Now Live:</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-200">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check className="w-3.5 h-3.5 text-[#00B88A] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                  >
                    Stay on Page
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onContinueAction?.();
                    }}
                    className="px-6 py-3 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>{continueLabel}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleConfirmPayment} className="space-y-6">
                <div className="space-y-1.5 pr-8">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#1769FF]">
                    Plan Selection &amp; Settlement
                  </span>
                  <h2 id="plan-checkout-title" className="text-2xl font-extrabold text-white">
                    {plan.name} Execution — {plan.priceLabel}
                    <span className="text-sm font-normal text-slate-400"> {plan.period}</span>
                  </h2>
                  <p className="text-xs text-slate-300">{plan.description}</p>
                </div>

                {/* Quick Tier Switcher */}
                <div className="flex flex-wrap gap-1.5">
                  {EXECUTION_PLANS.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelectedPlanId(item.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        selectedPlanId === item.id
                          ? 'bg-[#1769FF] text-white'
                          : 'text-slate-300 hover:text-white bg-white/10'
                      }`}
                    >
                      {item.name} ({item.priceLabel})
                    </button>
                  ))}
                </div>

                {/* Highlighted Features Included in This Account Type */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-2.5">
                    <p className="text-xs font-semibold text-white">Included Services &amp; Limits</p>
                    <ul className="space-y-2 text-xs text-slate-300">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#00B88A] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <div className="pt-2 space-y-1 text-[11px] font-mono text-[#8B98AA]">
                      <div>Card Tier: {plan.cardTierLabel}</div>
                      <div>Daily Limit: ${plan.entitlements.dailyWithdrawalLimitUsd.toLocaleString()}</div>
                      <div>FX Execution: {plan.entitlements.fxLabel}</div>
                      {plan.entitlements.cashbackPct > 0 && (
                        <div className="text-[#00B88A]">
                          Cashback Rewards: {plan.entitlements.cashbackPct.toFixed(2)}%
                        </div>
                      )}
                      {plan.entitlements.capitalLossProtectionUsd > 0 && (
                        <div className="text-[#D7A94B]">
                          Loss Shield: Up to ${plan.entitlements.capitalLossProtectionUsd.toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Settlement & Billing Inputs */}
                  <div className="space-y-3.5">
                    {!isFree ? (
                      <>
                        <p className="text-xs font-semibold text-white">Payment Method</p>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('card')}
                            className={`py-2 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              paymentMethod === 'card'
                                ? 'bg-[#1769FF] text-white'
                                : 'bg-white/10 text-slate-300 hover:text-white'
                            }`}
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            <span>Card</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('wallet')}
                            className={`py-2 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              paymentMethod === 'wallet'
                                ? 'bg-[#1769FF] text-white'
                                : 'bg-white/10 text-slate-300 hover:text-white'
                            }`}
                          >
                            <Wallet className="w-3.5 h-3.5" />
                            <span>Wallet</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPaymentMethod('bank')}
                            className={`py-2 px-2 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                              paymentMethod === 'bank'
                                ? 'bg-[#1769FF] text-white'
                                : 'bg-white/10 text-slate-300 hover:text-white'
                            }`}
                          >
                            <Landmark className="w-3.5 h-3.5" />
                            <span>Bank Rail</span>
                          </button>
                        </div>

                        {paymentMethod === 'card' && (
                          <div className="space-y-2.5">
                            <div>
                              <label className="text-[11px] text-[#8B98AA] block mb-1">Card Number</label>
                              <input
                                type="text"
                                value={cardNumber}
                                onChange={(e) => setCardNumber(e.target.value)}
                                className="w-full bg-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                                placeholder="4532 0000 0000 4281"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-2.5">
                              <div>
                                <label className="text-[11px] text-[#8B98AA] block mb-1">Expiry</label>
                                <input
                                  type="text"
                                  value={expiry}
                                  onChange={(e) => setExpiry(e.target.value)}
                                  className="w-full bg-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                                  placeholder="12/28"
                                />
                              </div>
                              <div>
                                <label className="text-[11px] text-[#8B98AA] block mb-1">Security Code</label>
                                <input
                                  type="password"
                                  maxLength={4}
                                  value={cvv}
                                  onChange={(e) => setCvv(e.target.value)}
                                  className="w-full bg-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                                  placeholder="842"
                                />
                              </div>
                            </div>
                          </div>
                        )}

                        {paymentMethod === 'wallet' && (
                          <p className="text-xs text-slate-300 leading-relaxed py-2">
                            Debits {plan.priceLabel} directly from your USD Settlement Wallet ($31,800.00 available) with zero processing fee.
                          </p>
                        )}

                        {paymentMethod === 'bank' && (
                          <p className="text-xs text-slate-300 leading-relaxed py-2">
                            Instant direct debit authorization via linked Chase / Pan-African clearing bank account (last4 4567).
                          </p>
                        )}
                      </>
                    ) : (
                      <div className="py-2 space-y-2">
                        <p className="text-xs text-slate-300 leading-relaxed">
                          Standard execution is free forever ($0/month). No card charge is required to unlock multi-currency wallets, basic AQEI scores, and zero-commission equities.
                        </p>
                      </div>
                    )}

                    <div>
                      <label className="text-[11px] text-[#8B98AA] block mb-1">Receipt Email</label>
                      <input
                        type="email"
                        value={billingEmail}
                        onChange={(e) => setBillingEmail(e.target.value)}
                        className="w-full bg-white/10 rounded-xl px-3 py-2 text-xs text-white placeholder:text-slate-500 focus:outline-none"
                        placeholder="investor@afriquantx.com"
                      />
                    </div>
                  </div>
                </div>

                {error && (
                  <p role="alert" className="text-xs text-[#E84B55] font-medium">
                    {error}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <div className="flex items-center gap-2 text-[11px] text-[#8B98AA]">
                    <ShieldCheck className="w-4 h-4 text-[#00B88A]" />
                    <span>Instant feature &amp; limit activation upon confirmation</span>
                  </div>
                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="px-6 py-3 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] disabled:opacity-50 text-white text-xs font-bold flex items-center gap-2 cursor-pointer transition-colors"
                  >
                    <span>
                      {isProcessing
                        ? 'Processing Payment...'
                        : isFree
                          ? 'Activate Standard Free'
                          : `Pay ${plan.priceLabel} & Activate ${plan.name}`}
                    </span>
                    {!isProcessing && <ArrowRight className="w-4 h-4" />}
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
