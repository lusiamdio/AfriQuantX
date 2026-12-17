import React, { useState } from 'react';
import { InvestorSettings } from './settings/InvestorSettings';
import { CompanySettings } from './settings/CompanySettings';
import { Fingerprint, CheckCircle2, Briefcase, Building2, Check } from 'lucide-react';
import { BiometricAuthModal } from './BiometricAuthModal';
import {
  COMPANY_POSITIONS,
  INVESTOR_IDENTITIES,
  type CompanyPosition,
  type InvestorIdentity,
  type WorkspaceRole,
} from '../lib/roleAccess';
import { EXECUTION_PLANS, useExecutionPlan, type ExecutionPlanId } from '../lib/executionPlans';
import { PlanCheckoutModal } from './PlanCheckoutModal';
import { cn } from '../lib/utils';

interface SettingsProps {
  userRole: WorkspaceRole;
  investorIdentity: InvestorIdentity | null;
  companyPosition: CompanyPosition | null;
  onRoleChange: (role: WorkspaceRole) => void;
  onUpdateSubRole: (sub: {
    investorIdentity?: InvestorIdentity;
    companyPosition?: CompanyPosition;
  }) => void;
  setActiveTab: (tab: string) => void;
}

export function Settings({
  userRole,
  investorIdentity,
  companyPosition,
  onRoleChange,
  onUpdateSubRole,
  setActiveTab,
}: SettingsProps) {
  const [isBiometricModalOpen, setIsBiometricModalOpen] = useState(false);
  const [biometricStatusMsg, setBiometricStatusMsg] = useState<string | null>(null);
  const { plan: activePlan, receipt } = useExecutionPlan();
  const [checkoutPlanId, setCheckoutPlanId] = useState<ExecutionPlanId | null>(null);

  return (
    <div className="w-full space-y-3.5 relative pb-20 text-slate-100">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5">
        <div>
          
          <p className="text-sm text-slate-400 mt-1">
            Manage your workspace classification, compliance readiness, and security controls.
          </p>
        </div>

        {/* FIDO2 Biometrics Button */}
        <div className="flex items-center gap-3 shrink-0">
          {biometricStatusMsg && (
            <span className="text-xs text-emerald-400 font-mono flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" /> {biometricStatusMsg}
            </span>
          )}
          <button
            onClick={() => setIsBiometricModalOpen(true)}
            title="Hardware Biometric Security & Passkey Authentication (WebAuthn / FIDO2)"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 text-white hover:bg-white hover:text-slate-950 transition-colors text-xs font-semibold cursor-pointer whitespace-nowrap"
          >
            <Fingerprint className="w-4 h-4 text-emerald-400" />
            <span>FIDO2 Biometrics</span>
          </button>
        </div>
      </div>

      {/* Role & Sub-Role Workspace Identity Section */}
      <div className="py-2 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <p className="text-xs text-slate-400 mt-0.5">
              Investors and Companies see strictly separated modules tailored to their role.
            </p>
          </div>
          <div className="flex items-center gap-1.5 self-start">
            <button
              type="button"
              onClick={() => onRoleChange('investor')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer',
                userRole === 'investor' ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
              )}
            >
              <Briefcase className="w-3.5 h-3.5" /> Investor
            </button>
            <button
              type="button"
              onClick={() => onRoleChange('company')}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer',
                userRole === 'company' ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
              )}
            >
              <Building2 className="w-3.5 h-3.5" /> Company
            </button>
          </div>
        </div>

        {userRole === 'investor' && (
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-300">Investor Identity</p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {INVESTOR_IDENTITIES.map((item) => {
                const active = investorIdentity === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateSubRole({ investorIdentity: item.id })}
                    className={cn(
                      'p-4 rounded-xl text-left transition-colors cursor-pointer',
                      active
                        ? 'bg-emerald-500/15 text-white'
                        : 'bg-white/[0.05] hover:bg-white/[0.08] text-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{item.label}</span>
                      {active && <Check className="w-4 h-4 text-emerald-400" />}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{item.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {userRole === 'company' && (
          <div className="space-y-2.5">
            <p className="text-xs font-semibold text-slate-300">Company Position</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {COMPANY_POSITIONS.map((item) => {
                const active = companyPosition === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateSubRole({ companyPosition: item.id })}
                    className={cn(
                      'p-4 rounded-xl text-left transition-colors cursor-pointer',
                      active
                        ? 'bg-sky-500/15 text-white'
                        : 'bg-white/[0.05] hover:bg-white/[0.08] text-slate-300'
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{item.label}</span>
                      {active && <Check className="w-4 h-4 text-sky-400" />}
                    </div>
                    <p className="text-xs text-slate-400 mt-1">{item.tagline}</p>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Execution Tier & Billing Management */}
      <div className="py-2 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#00B88A]">
              Execution Tier &amp; Entitlements
            </p>
            <h3 className="text-base font-bold text-white mt-0.5">
              {activePlan.name} Plan ({activePlan.priceLabel}{activePlan.period})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              {receipt
                ? `Receipt ${receipt.receiptId} · Paid via ${receipt.paymentMethod.toUpperCase()}${receipt.last4 ? ` •••• ${receipt.last4}` : ''} · Active`
                : `${activePlan.cardTierLabel} · ${activePlan.entitlements.fxLabel} · Daily limit $${activePlan.entitlements.dailyWithdrawalLimitUsd.toLocaleString()}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCheckoutPlanId(activePlan.id === 'ultra' ? 'ultra' : 'metal')}
            className="px-4 py-2 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] text-white text-xs font-bold cursor-pointer whitespace-nowrap shrink-0 transition-colors"
          >
            {activePlan.id === 'ultra' ? 'Manage Ultra Membership' : 'Upgrade Execution Tier'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {EXECUTION_PLANS.map((tier) => {
            const isCurrent = tier.id === activePlan.id;
            return (
              <div
                key={tier.id}
                className="py-2 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-mono">
                    <span className={isCurrent ? 'text-[#00B88A] font-bold' : 'text-[#1769FF]'}>
                      {isCurrent ? 'ACTIVE' : tier.badge}
                    </span>
                    <span className="text-white font-bold">{tier.priceLabel}</span>
                  </div>
                  <p className="text-sm font-bold text-white">{tier.name}</p>
                  <p className="text-[11px] text-slate-400 leading-snug">{tier.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setCheckoutPlanId(tier.id)}
                  className={cn(
                    'w-full py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors',
                    isCurrent
                      ? 'bg-[#00B88A] text-[#071426]'
                      : 'bg-white/10 hover:bg-[#1769FF] text-white'
                  )}
                >
                  {isCurrent ? 'Current Plan' : `Select ${tier.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Role-Specific Settings */}
      {userRole === 'company' ? (
        <CompanySettings setActiveTab={setActiveTab} />
      ) : (
        <InvestorSettings setActiveTab={setActiveTab} />
      )}

      {/* Hardware Biometric Security Gate Modal */}
      <BiometricAuthModal
        isOpen={isBiometricModalOpen}
        actionTitle="Institutional Passkey & Biometric Enrollment"
        actionDescription="Secure hardware authentication using Web Authentication API (WebAuthn / FIDO2) with biometric sensor or hardware security key."
        onSuccess={(result) => {
          setIsBiometricModalOpen(false);
          setBiometricStatusMsg(`Verified via ${result.methodUsed}`);
        }}
        onCancel={() => setIsBiometricModalOpen(false)}
      />

      <PlanCheckoutModal
        isOpen={checkoutPlanId !== null}
        initialPlanId={checkoutPlanId || activePlan.id}
        onClose={() => setCheckoutPlanId(null)}
        continueLabel="Apply to Workspace"
      />
    </div>
  );
}
