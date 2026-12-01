import React from 'react';
import { LandingPage } from './LandingPage';

interface OnboardingProps {
  onComplete: (tab?: string) => void;
  currentPage?: string;
  onNavigatePage?: (page: string) => void;
  canGoBack?: boolean;
  canGoForward?: boolean;
  onGoBack?: () => void;
  onGoForward?: () => void;
}

export function Onboarding({
  onComplete,
  currentPage,
  onNavigatePage,
  canGoBack,
  canGoForward,
  onGoBack,
  onGoForward,
}: OnboardingProps) {
  return (
    <LandingPage
      currentPage={currentPage}
      onNavigatePage={onNavigatePage}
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
