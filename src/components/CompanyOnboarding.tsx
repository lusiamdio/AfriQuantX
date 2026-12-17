import React from 'react';

interface CompanyOnboardingProps {
  onBack: () => void;
  setActiveTab: (tab: string) => void;
}

export function CompanyOnboarding(_props: CompanyOnboardingProps) {
  return (
    <section className="w-full p-3.5 text-white" aria-labelledby="company-onboarding-title">
      <span id="company-onboarding-title" className="text-xs font-semibold text-zinc-400">Company onboarding unavailable</span>
      <p className="mt-3 text-xs text-zinc-300">Company verification and document submission are unavailable.</p>
    </section>
  );
}
