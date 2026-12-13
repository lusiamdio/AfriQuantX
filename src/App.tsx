/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Marketplace } from './components/Marketplace';
import { Portfolio } from './components/Portfolio';
import { AQEI } from './components/AQEI';
import { Settings } from './components/Settings';
import { CompanyProfile } from './components/CompanyProfile';
import { CompanyOnboarding } from './components/CompanyOnboarding';
import { ActivityCenter } from './components/ActivityCenter';
import { AQXIntelligence } from './components/AQXIntelligence';
import { AQXAssistant } from './components/AQXAssistant';
import { PayoutsCenter } from './components/PayoutsCenter';
import { PerformanceAnalytics } from './components/PerformanceAnalytics';
import { GlobalSearch } from './components/GlobalSearch';
import { Trade } from './components/Trade';
import { SecondaryMarket } from './components/SecondaryMarket';
import { ForexMarket } from './components/ForexMarket';
import { Index } from './components/Index';
import { Wallet } from './components/Wallet';
import { AdminPanel } from './components/AdminPanel';
import { AuthPanel } from './components/AuthPanel';
import { Onboarding } from './components/Onboarding';
import { RoleOnboardingGate } from './components/RoleOnboardingGate';
import { LandingPage } from './components/LandingPage';
import { ReportViewer } from './components/ReportViewer';
import { TaxComplianceModule } from './components/TaxComplianceModule';
import { IPOLaunchHub } from './components/IPOLaunchHub';
import { AlgorithmicTradingDesk } from './components/AlgorithmicTradingDesk';
import { ValuationWorkbench } from './components/ValuationWorkbench';
import { InstitutionalIntegrationsHub } from './components/InstitutionalIntegrationsHub';
import { TokenisationHub } from './components/TokenisationHub';
import { KycKybCenter } from './components/KycKybCenter';
import { IssuerDashboard } from './components/IssuerDashboard';
import { ComplianceGovernanceHub } from './components/ComplianceGovernanceHub';
import { InitialLoader } from './components/InitialLoader';
import { CookieConsentBanner } from './components/CookieConsentBanner';
import { ExchangeMarketsHub } from './components/ExchangeMarketsHub';
import { ListedCompaniesDirectory } from './components/ListedCompaniesDirectory';
import { BrokerPortal } from './components/BrokerPortal';
import { ExchangeNewsAnnouncements } from './components/ExchangeNewsAnnouncements';
import { ExchangeRegulationHub } from './components/ExchangeRegulationHub';
import { InvestorEducationCenter } from './components/InvestorEducationCenter';
import { ExchangePortalsHub } from './components/ExchangePortalsHub';
import { AnimatePresence, MotionConfig } from 'motion/react';
import {
  canRoleAccessTab,
  getCompanyPositionMeta,
  getInvestorIdentityMeta,
  getStoredWorkspaceIdentity,
  type CompanyPosition,
  type InvestorIdentity,
  type WorkspaceRole,
} from './lib/roleAccess';
import { getPathForTab, resolveRouteFromLocation } from './lib/routeConfig';
import { applyRouteSeoClient } from './lib/seoManager';

interface NavEntry {
  tab: string;
  landingPage: string;
  companyId: string | null;
  path: string;
}

const PUBLIC_TABS = new Set([
  'landing',
  'business',
  'about',
  'intro',
  'aqei',
  'auth',
  'markets',
  'trading',
  'companies',
  'company-profile',
  'ipo-listings',
  'investors',
  'brokers',
  'news',
  'education',
  'regulation',
  'esg',
  'developers',
  'contact',
]);

export default function App() {
  const initialLocation =
    typeof window !== 'undefined'
      ? resolveRouteFromLocation(window.location.pathname, window.location.search)
      : { tab: 'landing', landingPage: 'home', companyId: null };

  const initialOnboarded =
    typeof window !== 'undefined' && localStorage.getItem('isUserOnboarded') === 'true';

  const resolvedInitialTab = (() => {
    if (PUBLIC_TABS.has(initialLocation.tab)) {
      return initialLocation.tab;
    }
    if (initialOnboarded) {
      return initialLocation.tab;
    }
    return typeof window !== 'undefined' && localStorage.getItem('hasSeenIntro') === 'true'
      ? 'auth'
      : 'landing';
  })();

  const initialPath = getPathForTab(resolvedInitialTab, {
    companyId: initialLocation.companyId,
    landingPage: initialLocation.landingPage,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [hasSeenIntro, setHasSeenIntro] = useState(
    () => typeof window !== 'undefined' && localStorage.getItem('hasSeenIntro') === 'true'
  );

  const [isUserOnboarded, setIsUserOnboarded] = useState(initialOnboarded);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const verifiedUserId = useRef<string | null>(null);

  const [activeTab, setActiveTabState] = useState<string>(resolvedInitialTab);
  const [landingPage, setLandingPage] = useState<string>(initialLocation.landingPage);
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(initialLocation.companyId);
  const [searchQuery, setSearchQuery] = useState('');

  const [navHistory, setNavHistory] = useState<{ stack: NavEntry[]; index: number }>({
    stack: [
      {
        tab: resolvedInitialTab,
        landingPage: initialLocation.landingPage,
        companyId: initialLocation.companyId,
        path: initialPath,
      },
    ],
    index: 0,
  });

  const [userRole, setUserRole] = useState<WorkspaceRole>('investor');
  const [investorIdentity, setInvestorIdentity] = useState<InvestorIdentity | null>(null);
  const [companyPosition, setCompanyPosition] = useState<CompanyPosition | null>(null);

  // Preserve requested deep link when unauthenticated user visits a workspace URL directly
  useEffect(() => {
    if (!initialOnboarded && !PUBLIC_TABS.has(initialLocation.tab) && typeof window !== 'undefined') {
      sessionStorage.setItem(
        'aqx_pending_route',
        JSON.stringify({ tab: initialLocation.tab, companyId: initialLocation.companyId })
      );
    }
    if (typeof window !== 'undefined') {
      window.history.replaceState(
        {
          aqx: true,
          idx: 0,
          tab: resolvedInitialTab,
          landingPage: initialLocation.landingPage,
          companyId: initialLocation.companyId,
          path: initialPath,
        },
        '',
        initialPath
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Dynamically keep document <title>, <meta>, OpenGraph, canonical URL, and JSON-LD synced
  useEffect(() => {
    applyRouteSeoClient(activeTab, {
      landingPage,
      companyId: selectedCompanyId,
    });
  }, [activeTab, landingPage, selectedCompanyId]);

  const navigateTo = useCallback(
    (
      nextTab: string,
      opts?: { companyId?: string | null; landingPage?: string; replace?: boolean }
    ) => {
      const normalizedTab = nextTab === 'intro' ? 'landing' : nextTab;
      const nextLandingPage =
        normalizedTab === 'business'
          ? 'business'
          : normalizedTab === 'about'
            ? 'about'
            : normalizedTab === 'landing'
              ? opts?.landingPage || 'home'
              : opts?.landingPage ?? landingPage;

      const nextCompanyId =
        opts?.companyId !== undefined
          ? opts.companyId
          : normalizedTab === 'company-profile'
            ? selectedCompanyId
            : null;

      const nextPath = getPathForTab(normalizedTab, {
        companyId: nextCompanyId,
        landingPage: nextLandingPage,
      });

      setActiveTabState(normalizedTab);
      setLandingPage(nextLandingPage);
      if (opts?.companyId !== undefined || normalizedTab !== 'company-profile') {
        setSelectedCompanyId(nextCompanyId);
      }

      setNavHistory((prev) => {
        const current = prev.stack[prev.index];
        if (
          !opts?.replace &&
          current &&
          current.tab === normalizedTab &&
          current.landingPage === nextLandingPage &&
          current.companyId === nextCompanyId &&
          current.path === nextPath
        ) {
          return prev;
        }

        const entry: NavEntry = {
          tab: normalizedTab,
          landingPage: nextLandingPage,
          companyId: nextCompanyId,
          path: nextPath,
        };

        if (opts?.replace) {
          const updated = [...prev.stack];
          updated[prev.index] = entry;
          if (typeof window !== 'undefined') {
            window.history.replaceState({ aqx: true, idx: prev.index, ...entry }, '', nextPath);
          }
          return { stack: updated, index: prev.index };
        }

        const sliced = prev.stack.slice(0, prev.index + 1);
        const nextStack = [...sliced, entry];
        const nextIdx = nextStack.length - 1;
        if (typeof window !== 'undefined') {
          window.history.pushState({ aqx: true, idx: nextIdx, ...entry }, '', nextPath);
        }
        return { stack: nextStack, index: nextIdx };
      });
    },
    [landingPage, selectedCompanyId]
  );

  // Sync browser Back and Forward buttons cleanly
  useEffect(() => {
    const handlePopState = (event: PopStateEvent) => {
      const state = event.state;
      if (state?.aqx && typeof state.tab === 'string') {
        setActiveTabState(state.tab);
        setLandingPage(state.landingPage || 'home');
        setSelectedCompanyId(state.companyId ?? null);
        if (typeof state.idx === 'number') {
          setNavHistory((prev) => {
            if (state.idx >= 0 && state.idx < prev.stack.length) {
              return { ...prev, index: state.idx };
            }
            return prev;
          });
        }
        return;
      }

      const resolved = resolveRouteFromLocation(
        window.location.pathname,
        window.location.search
      );
      setActiveTabState(resolved.tab);
      setLandingPage(resolved.landingPage);
      setSelectedCompanyId(resolved.companyId);
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const canGoBack = navHistory.index > 0;
  const canGoForward = navHistory.index < navHistory.stack.length - 1;

  const handleGoBack = useCallback(() => {
    if (!canGoBack) return;
    if (typeof window !== 'undefined') {
      window.history.back();
    }
  }, [canGoBack]);

  const handleGoForward = useCallback(() => {
    if (!canGoForward) return;
    if (typeof window !== 'undefined') {
      window.history.forward();
    }
  }, [canGoForward]);

  const syncFromStorage = () => {
    const identity = getStoredWorkspaceIdentity();
    setUserRole(identity.userRole);
    setInvestorIdentity(identity.investorIdentity);
    setCompanyPosition(identity.companyPosition);
  };

  useEffect(() => {
    const isLocalOnboarded = localStorage.getItem('isUserOnboarded') === 'true';
    if (isLocalOnboarded) {
      setIsUserOnboarded(true);
      syncFromStorage();
    }

    const handleAuthSync = () => syncFromStorage();
    window.addEventListener('nxg_auth_state_changed', handleAuthSync);

    if (!isSupabaseConfigured) {
      setAuthChecked(true);
      return () => window.removeEventListener('nxg_auth_state_changed', handleAuthSync);
    }

    let disposed = false;
    let generation = 0;
    const refreshIdentity = async () => {
      const request = ++generation;
      try {
        const { data, error } = await supabase.auth.getUser();
        if (error || !data?.user) {
          if (!disposed && request === generation) {
            setAuthChecked(true);
          }
          return;
        }
        const user = data.user;
        const { data: profile } = await supabase
          .from('profiles')
          .select('role, full_name')
          .eq('id', user.id)
          .single();
        if (disposed || request !== generation) return;
        verifiedUserId.current = user.id;
        setAuthError(null);
        const role: WorkspaceRole =
          profile?.role === 'admin' || profile?.role === 'company' ? profile.role : 'investor';
        setUserRole(role);
        setIsUserOnboarded(true);
        localStorage.setItem('isUserOnboarded', 'true');
        localStorage.setItem('userRole', role);
        if (user.email) localStorage.setItem('userEmail', user.email);
        if (profile?.full_name) localStorage.setItem('userName', profile.full_name);
        syncFromStorage();
      } catch (error) {
        console.warn('Could not verify remote Supabase session (continuing in prototype mode):', error);
      } finally {
        if (!disposed && request === generation) setAuthChecked(true);
      }
    };

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        generation++;
        verifiedUserId.current = null;
        setIsUserOnboarded(false);
        setUserRole('investor');
        setInvestorIdentity(null);
        setCompanyPosition(null);
        localStorage.removeItem('userEmail');
        localStorage.removeItem('userName');
        localStorage.removeItem('isUserOnboarded');
        localStorage.removeItem('investorIdentity');
        localStorage.removeItem('companyPosition');
        setAuthChecked(true);
      } else if (
        event !== 'TOKEN_REFRESHED' &&
        event !== 'INITIAL_SESSION' &&
        !(event === 'SIGNED_IN' && session?.user?.id === verifiedUserId.current)
      ) {
        setAuthChecked(false);
        setTimeout(() => {
          if (!disposed) void refreshIdentity();
        }, 0);
      }
    });

    void refreshIdentity();
    return () => {
      disposed = true;
      generation++;
      window.removeEventListener('nxg_auth_state_changed', handleAuthSync);
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authChecked) return;

    if (!isUserOnboarded && !PUBLIC_TABS.has(activeTab)) {
      if (activeTab === 'admin' || hasSeenIntro) {
        navigateTo('auth', { replace: true });
      } else {
        navigateTo('landing', { replace: true, landingPage: 'home' });
      }
      return;
    }

    // Strict role-based route guard: redirect if current tab is not permitted for active workspace role
    if (isUserOnboarded && !canRoleAccessTab(userRole, activeTab)) {
      navigateTo('dashboard', { replace: true });
    }
  }, [isUserOnboarded, activeTab, hasSeenIntro, userRole, authChecked, navigateTo]);

  const handleRoleChange = (role: WorkspaceRole) => {
    setUserRole(role);
    localStorage.setItem('userRole', role);
    if (role === 'investor') {
      const nextInv = investorIdentity || 'EQUITY_FUNDER';
      setInvestorIdentity(nextInv);
      localStorage.setItem('investorIdentity', nextInv);
      localStorage.setItem('aqxFineRole', getInvestorIdentityMeta(nextInv).platformRole);
    } else if (role === 'company') {
      const nextComp = companyPosition || 'STARTUP';
      setCompanyPosition(nextComp);
      localStorage.setItem('companyPosition', nextComp);
      localStorage.setItem('aqxFineRole', getCompanyPositionMeta(nextComp).platformRole);
    } else {
      localStorage.setItem('aqxFineRole', 'SUPER_ADMIN');
    }
    if (!canRoleAccessTab(role, activeTab)) {
      navigateTo('dashboard');
    }
  };

  const handleUpdateSubRole = (sub: {
    investorIdentity?: InvestorIdentity;
    companyPosition?: CompanyPosition;
  }) => {
    if (sub.investorIdentity) {
      setInvestorIdentity(sub.investorIdentity);
      localStorage.setItem('investorIdentity', sub.investorIdentity);
      localStorage.setItem('aqxFineRole', getInvestorIdentityMeta(sub.investorIdentity).platformRole);
    }
    if (sub.companyPosition) {
      setCompanyPosition(sub.companyPosition);
      localStorage.setItem('companyPosition', sub.companyPosition);
      localStorage.setItem('aqxFineRole', getCompanyPositionMeta(sub.companyPosition).platformRole);
    }
    window.dispatchEvent(new Event('nxg_auth_state_changed'));
  };

  const handleRoleOnboardingComplete = (selection: {
    role: WorkspaceRole;
    investorIdentity: InvestorIdentity | null;
    companyPosition: CompanyPosition | null;
  }) => {
    setUserRole(selection.role);
    localStorage.setItem('userRole', selection.role);
    if (selection.role === 'investor' && selection.investorIdentity) {
      setInvestorIdentity(selection.investorIdentity);
      setCompanyPosition(null);
      localStorage.setItem('investorIdentity', selection.investorIdentity);
      localStorage.removeItem('companyPosition');
      localStorage.setItem('aqxFineRole', getInvestorIdentityMeta(selection.investorIdentity).platformRole);
    } else if (selection.role === 'company' && selection.companyPosition) {
      setCompanyPosition(selection.companyPosition);
      setInvestorIdentity(null);
      localStorage.setItem('companyPosition', selection.companyPosition);
      localStorage.removeItem('investorIdentity');
      localStorage.setItem('aqxFineRole', getCompanyPositionMeta(selection.companyPosition).platformRole);
    }
    navigateTo('dashboard');
  };

  const handleNavigateToCompany = (companyId: string) => {
    navigateTo('company-profile', { companyId });
  };

  const handleLandingPageChange = (page: string) => {
    if (page.startsWith('company:')) {
      const cid = page.slice('company:'.length);
      navigateTo('company-profile', { companyId: cid });
      return;
    }
    if (page === 'business') {
      navigateTo('business', { landingPage: 'business' });
    } else if (page === 'about') {
      navigateTo('about', { landingPage: 'about' });
    } else if (page === 'home' || page === 'landing') {
      navigateTo('landing', { landingPage: 'home' });
    } else {
      navigateTo(page);
    }
  };

  const handleIntroComplete = (tab?: string) => {
    setIsLoading(true);
    setHasSeenIntro(true);
    localStorage.setItem('hasSeenIntro', 'true');
    if (tab === 'aqei') {
      navigateTo('aqei');
    } else {
      navigateTo('auth');
    }
  };

  const handleNavigateToAuth = () => {
    setIsLoading(true);
    setHasSeenIntro(true);
    localStorage.setItem('hasSeenIntro', 'true');
    navigateTo('auth');
  };

  const handleAuthComplete = () => {
    setIsLoading(true);
    setIsUserOnboarded(true);
    localStorage.setItem('isUserOnboarded', 'true');
    syncFromStorage();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('nxg_auth_state_changed'));
      const pendingRaw = sessionStorage.getItem('aqx_pending_route');
      if (pendingRaw) {
        sessionStorage.removeItem('aqx_pending_route');
        try {
          const parsed = JSON.parse(pendingRaw) as { tab?: string; companyId?: string | null };
          if (parsed?.tab) {
            navigateTo(parsed.tab, { companyId: parsed.companyId ?? null });
            return;
          }
        } catch {
          // ignore malformed pending route
        }
      }
    }
    navigateTo('dashboard');
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch (err) {
        console.warn('Sign out local error:', err);
      }
    }
    setUserRole('investor');
    setInvestorIdentity(null);
    setCompanyPosition(null);
    localStorage.removeItem('userRole');
    localStorage.removeItem('investorIdentity');
    localStorage.removeItem('companyPosition');
    localStorage.removeItem('aqxFineRole');
    setIsUserOnboarded(false);
    setHasSeenIntro(false);
    localStorage.removeItem('isUserOnboarded');
    localStorage.removeItem('hasSeenIntro');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new Event('nxg_auth_state_changed'));
    }
    navigateTo('landing', { landingPage: 'home' });
  };

  const needsSubRoleOnboarding =
    isUserOnboarded &&
    ((userRole === 'investor' && !investorIdentity) || (userRole === 'company' && !companyPosition));

  const isLandingRoute =
    activeTab === 'landing' ||
    activeTab === 'business' ||
    activeTab === 'about' ||
    activeTab === 'intro';

  const isPublicExchangePage =
    PUBLIC_TABS.has(activeTab) && activeTab !== 'auth' && activeTab !== 'aqei';

  const currentPath = getPathForTab(activeTab, {
    companyId: selectedCompanyId,
    landingPage,
  });

  const renderContent = () => {
    if (!isUserOnboarded) {
      if (isPublicExchangePage) {
        const publicPageKey =
          activeTab === 'landing' || activeTab === 'intro' ? landingPage || 'home' : activeTab;
        return (
          <Onboarding
            currentPage={publicPageKey}
            selectedCompanyId={selectedCompanyId}
            onNavigatePage={handleLandingPageChange}
            onNavigateToCompany={handleNavigateToCompany}
            onComplete={handleIntroComplete}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onGoBack={handleGoBack}
            onGoForward={handleGoForward}
          />
        );
      }
      if (activeTab === 'aqei') {
        return <AQEI />;
      }
      return (
        <AuthPanel
          onComplete={handleAuthComplete}
          authError={authError}
          onAuthAttempt={() => setAuthError(null)}
        />
      );
    }

    const effectiveTab = canRoleAccessTab(userRole, activeTab) ? activeTab : 'dashboard';

    if (effectiveTab.startsWith('market-forex-order-')) {
      const orderId = effectiveTab.replace('market-forex-order-', '');
      return <ForexMarket setActiveTab={navigateTo} view="order" orderId={orderId} />;
    }

    switch (effectiveTab) {
      case 'landing':
      case 'business':
      case 'about':
        return (
          <LandingPage
            currentPage={
              effectiveTab === 'business'
                ? 'business'
                : effectiveTab === 'about'
                  ? 'about'
                  : landingPage
            }
            selectedCompanyId={selectedCompanyId}
            onNavigatePage={handleLandingPageChange}
            onNavigateToCompany={handleNavigateToCompany}
            onNavigateToAuth={handleNavigateToAuth}
            onNavigateToDashboard={() => navigateTo('dashboard')}
            onNavigateToAQEI={() => navigateTo('aqei')}
            isAuthenticated={isUserOnboarded}
            canGoBack={canGoBack}
            canGoForward={canGoForward}
            onGoBack={handleGoBack}
            onGoForward={handleGoForward}
          />
        );
      case 'markets':
        return (
          <div className="bg-slate-50 rounded-xl">
            <ExchangeMarketsHub
              initialMode="markets"
              onNavigateTab={navigateTo}
              onSelectCompany={handleNavigateToCompany}
            />
          </div>
        );
      case 'trading':
        return (
          <div className="bg-slate-50 rounded-xl">
            <ExchangeMarketsHub
              initialMode="trading"
              onNavigateTab={navigateTo}
              onSelectCompany={handleNavigateToCompany}
            />
          </div>
        );
      case 'companies':
        return (
          <div className="bg-slate-50 rounded-xl">
            <ListedCompaniesDirectory
              onSelectCompany={handleNavigateToCompany}
              onNavigateTab={navigateTo}
            />
          </div>
        );
      case 'ipo-listings':
        return <IPOLaunchHub setActiveTab={navigateTo} />;
      case 'brokers':
        return (
          <div className="bg-slate-50 rounded-xl">
            <BrokerPortal onNavigateTab={navigateTo} />
          </div>
        );
      case 'news':
        return (
          <div className="bg-slate-50 rounded-xl">
            <ExchangeNewsAnnouncements
              setActiveTab={navigateTo}
              onSelectCompany={handleNavigateToCompany}
            />
          </div>
        );
      case 'regulation':
        return (
          <div className="bg-slate-50 rounded-xl">
            <ExchangeRegulationHub
              setActiveTab={navigateTo}
              onSelectCompany={handleNavigateToCompany}
            />
          </div>
        );
      case 'education':
        return (
          <div className="bg-slate-50 rounded-xl">
            <InvestorEducationCenter setActiveTab={navigateTo} />
          </div>
        );
      case 'investors':
      case 'esg':
      case 'developers':
      case 'contact':
        return (
          <div className="bg-slate-50 rounded-xl">
            <ExchangePortalsHub
              view={effectiveTab}
              isAuthenticated={isUserOnboarded}
              setActiveTab={navigateTo}
              onSelectCompany={handleNavigateToCompany}
            />
          </div>
        );
      case 'dashboard':
        return (
          <Dashboard
            setActiveTab={navigateTo}
            userRole={userRole}
            investorIdentity={investorIdentity}
            companyPosition={companyPosition}
          />
        );
      case 'tokenisation-hub':
        return <TokenisationHub setActiveTab={navigateTo} />;
      case 'kyc-kyb':
        return <KycKybCenter />;
      case 'issuer-dashboard':
        return <IssuerDashboard setActiveTab={navigateTo} />;
      case 'governance-audit':
        return <ComplianceGovernanceHub />;
      case 'integrations':
        return <InstitutionalIntegrationsHub setActiveTab={navigateTo} />;
      case 'wallet':
        return <Wallet setActiveTab={navigateTo} />;
      case 'portfolio':
        return <Portfolio setActiveTab={navigateTo} />;
      case 'marketplace':
        return (
          <Marketplace
            onNavigateToCompany={handleNavigateToCompany}
            onNavigateToOnboarding={() => navigateTo('company-onboarding')}
            setActiveTab={navigateTo}
          />
        );
      case 'trade':
        return <Trade setActiveTab={navigateTo} />;
      case 'ipo-launch':
        return <IPOLaunchHub setActiveTab={navigateTo} />;
      case 'algo-trading':
        return <AlgorithmicTradingDesk setActiveTab={navigateTo} />;
      case 'valuation-workbench':
        return <ValuationWorkbench setActiveTab={navigateTo} />;
      case 'index':
        return <Index setActiveTab={navigateTo} />;
      case 'aqei':
        return <AQEI />;
      case 'reports':
        return <ReportViewer setActiveTab={navigateTo} />;
      case 'tax-compliance':
        return <TaxComplianceModule setActiveTab={navigateTo} />;
      case 'settings':
        return (
          <Settings
            userRole={userRole}
            investorIdentity={investorIdentity}
            companyPosition={companyPosition}
            onRoleChange={handleRoleChange}
            onUpdateSubRole={handleUpdateSubRole}
            setActiveTab={navigateTo}
          />
        );
      case 'company-profile':
        return (
          <CompanyProfile
            companyId={selectedCompanyId}
            onBack={canGoBack ? handleGoBack : () => navigateTo('marketplace')}
            setActiveTab={navigateTo}
          />
        );
      case 'company-onboarding':
        return (
          <CompanyOnboarding
            onBack={canGoBack ? handleGoBack : () => navigateTo('marketplace')}
            setActiveTab={navigateTo}
          />
        );
      case 'activity':
        return <ActivityCenter setActiveTab={navigateTo} />;
      case 'intelligence-ngx':
        return <AQXIntelligence setActiveTab={navigateTo} />;
      case 'intelligence-ngx-assistant':
        return <AQXAssistant setActiveTab={navigateTo} />;
      case 'payouts':
        return <PayoutsCenter setActiveTab={navigateTo} />;
      case 'payouts-q4':
        return <PayoutsCenter setActiveTab={navigateTo} initialView="q4-dividend" />;
      case 'payouts-q3':
        return <PayoutsCenter setActiveTab={navigateTo} initialView="q3-history" />;
      case 'performance':
        return <PerformanceAnalytics setActiveTab={navigateTo} />;
      case 'performance-1M':
        return <PerformanceAnalytics setActiveTab={navigateTo} initialRange="1M" />;
      case 'performance-3M':
        return <PerformanceAnalytics setActiveTab={navigateTo} initialRange="3M" />;
      case 'performance-6M':
        return <PerformanceAnalytics setActiveTab={navigateTo} initialRange="6M" />;
      case 'performance-1Y':
        return <PerformanceAnalytics setActiveTab={navigateTo} initialRange="1Y" />;
      case 'performance-ALL':
        return <PerformanceAnalytics setActiveTab={navigateTo} initialRange="ALL" />;
      case 'search':
        return (
          <GlobalSearch
            setActiveTab={navigateTo}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            onNavigateToCompany={handleNavigateToCompany}
          />
        );
      case 'market-secondary':
        return <SecondaryMarket setActiveTab={navigateTo} initialView="hub" />;
      case 'market-secondary-asset-paystack':
        return <SecondaryMarket setActiveTab={navigateTo} initialView="asset" assetSlug="paystack-payst" />;
      case 'market-secondary-trade-paystack':
        return <SecondaryMarket setActiveTab={navigateTo} initialView="trade" assetSlug="paystack-payst" tradeType="buy" />;
      case 'market-secondary-confirmation':
        return <SecondaryMarket setActiveTab={navigateTo} initialView="confirmation" />;
      case 'market-forex':
        return <ForexMarket setActiveTab={navigateTo} view="hub" />;
      case 'market-forex-confirmation':
        return <ForexMarket setActiveTab={navigateTo} view="confirmation" />;
      case 'market-forex-history':
        return <ForexMarket setActiveTab={navigateTo} view="history" />;
      case 'market-forex-liquidity':
        return <ForexMarket setActiveTab={navigateTo} view="liquidity" />;
      case 'market-forex-positions':
        return <ForexMarket setActiveTab={navigateTo} view="positions" />;
      case 'market-forex-analytics':
        return <ForexMarket setActiveTab={navigateTo} view="analytics" />;
      default:
        if (effectiveTab.startsWith('market-forex-pair-')) {
          const pairSlug = effectiveTab.replace('market-forex-pair-', '');
          return <ForexMarket setActiveTab={navigateTo} view="pair" pairSlug={pairSlug} />;
        }
        if (effectiveTab.startsWith('market-forex-trade-')) {
          const pairSlug = effectiveTab.replace('market-forex-trade-', '');
          return <ForexMarket setActiveTab={navigateTo} view="trade" pairSlug={pairSlug} />;
        }
        if (effectiveTab.startsWith('market-forex-order-')) {
          const orderId = effectiveTab.replace('market-forex-order-', '');
          return <ForexMarket setActiveTab={navigateTo} view="order" orderId={orderId} />;
        }
        return (
          <Dashboard
            setActiveTab={navigateTo}
            userRole={userRole}
            investorIdentity={investorIdentity}
            companyPosition={companyPosition}
          />
        );
    }
  };

  const mainContent = () => {
    if (!authChecked) return <div role="status" className="p-4 text-xs text-white">Checking session...</div>;
    if (needsSubRoleOnboarding) {
      return (
        <RoleOnboardingGate
          initialRole={userRole}
          onComplete={handleRoleOnboardingComplete}
        />
      );
    }
    if (activeTab === 'admin' && isUserOnboarded && userRole === 'admin') {
      return <AdminPanel onExit={canGoBack ? handleGoBack : () => navigateTo('dashboard')} />;
    }

    if (isLandingRoute || (!isUserOnboarded && isPublicExchangePage)) {
      return renderContent();
    }

    return (
      <Layout
        activeTab={activeTab}
        setActiveTab={navigateTo}
        onLogout={handleLogout}
        userRole={userRole}
        investorIdentity={investorIdentity}
        companyPosition={companyPosition}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        isAuthenticated={isUserOnboarded}
        currentPath={currentPath}
        canGoBack={canGoBack}
        canGoForward={canGoForward}
        onGoBack={handleGoBack}
        onGoForward={handleGoForward}
      >
        {renderContent()}
      </Layout>
    );
  };

  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}>
      <AnimatePresence mode="wait">
        {isLoading && (
          <InitialLoader key="initial-loader" onLoaded={() => setIsLoading(false)} />
        )}
      </AnimatePresence>
      <div role="status" className="relative z-[100] bg-amber-300 px-3 py-1 text-center text-[11px] font-semibold text-black">
        Prototype: some data and integrations are simulated. Trading, wallet operations and card funding are unavailable.
      </div>
      {mainContent()}
      <CookieConsentBanner />
    </MotionConfig>
  );
}
