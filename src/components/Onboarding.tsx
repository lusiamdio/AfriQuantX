import React from 'react';
import { LandingPage } from './LandingPage';

interface OnboardingProps {
  onComplete: (tab?: string) => void;
  currentPage?: string;
  selectedCompanyId?: string | null;
  onNavigatePage?: (page: string) => void;
  onNavigateToCompany?: (companyId: string) => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
  onGoBack?: () => void;
  onGoForward?: () => void;
}

export function Onboarding({
  onComplete,
  currentPage,
  selectedCompanyId,
  onNavigatePage,
  onNavigateToCompany,
  canGoBack,
  canGoForward,
  onGoBack,
  onGoForward,
}: OnboardingProps) {
  return (
    <LandingPage
      currentPage={currentPage}
      selectedCompanyId={selectedCompanyId}
      onNavigatePage={onNavigatePage}
      onNavigateToCompany={onNavigateToCompany}
      onNavigateToAuth={() => onComplete('auth')}
      onNavigateToDashboard={() => onComplete('auth')}
      onNavigateToAQEI={() => onComplete('aqei')}
      canGoBack={canGoBack}
      canGoForward={canGoForward}
      onGoBack={onGoBack}
      onGoForward={onGoForward}
    />
  );
}
