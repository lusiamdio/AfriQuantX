import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  Menu,
  X,
} from 'lucide-react';
import { LandingHome } from './pages/LandingHome';
import { BusinessPage } from './pages/BusinessPage';
import { AboutPage } from './pages/AboutPage';
import { SharedFooter } from './pages/SharedFooter';
import { ExchangeMarketsHub } from './ExchangeMarketsHub';
import { ListedCompaniesDirectory } from './ListedCompaniesDirectory';
import { CompanyProfile } from './CompanyProfile';
import { IPOLaunchHub } from './IPOLaunchHub';
import { BrokerPortal } from './BrokerPortal';
import { ExchangeNewsAnnouncements } from './ExchangeNewsAnnouncements';
import { ExchangeRegulationHub } from './ExchangeRegulationHub';
import { InvestorEducationCenter } from './InvestorEducationCenter';
import { ExchangePortalsHub } from './ExchangePortalsHub';

interface LandingPageProps {
  currentPage?: string;
  selectedCompanyId?: string | null;
  onNavigatePage?: (page: string) => void;
  onNavigateToCompany?: (companyId: string) => void;
  onNavigateToAuth?: () => void;
  onNavigateToDashboard?: () => void;
  onNavigateToAQEI?: () => void;
  isAuthenticated?: boolean;
  canGoBack?: boolean;
  canGoForward?: boolean;
  onGoBack?: () => void;
  onGoForward?: () => void;
}

const EXCHANGE_MORE_MENU = [
  { id: 'investors', label: 'Investor Portal', href: '/investors' },
  { id: 'brokers', label: 'Brokers & Members', href: '/brokers' },
  { id: 'news', label: 'News & Announcements', href: '/news' },
  { id: 'education', label: 'Education & Simulator', href: '/education' },
  { id: 'regulation', label: 'Surveillance & Rulebook', href: '/regulation' },
  { id: 'esg', label: 'ESG & Green Bonds', href: '/esg' },
  { id: 'developers', label: 'Open Market Data API', href: '/developers' },
  { id: 'aqei', label: 'AQEI Index', href: '/aqei' },
  { id: 'business', label: 'Institutional & Business', href: '/business' },
  { id: 'about', label: 'About Us', href: '/about' },
  { id: 'contact', label: 'Contact & Regional Desks', href: '/contact' },
];

export function LandingPage({
  currentPage: controlledPage,
  selectedCompanyId = null,
  onNavigatePage: externalNavigatePage,
  onNavigateToCompany,
  onNavigateToAuth,
  onNavigateToDashboard,
  onNavigateToAQEI,
  isAuthenticated = false,
  canGoBack = false,
  canGoForward = false,
  onGoBack,
  onGoForward,
}: LandingPageProps) {
  const [internalPage, setInternalPage] = useState<string>('home');
  const currentPage = controlledPage ?? internalPage;
  const [isScrolled, setIsScrolled] = useState(false);
  const [showStickyCTA, setShowStickyCTA] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [exchangeMenuOpen, setExchangeMenuOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 20);
      setShowStickyCTA(scrollY > 480);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setExchangeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleNavigatePage = (page: string) => {
    setExchangeMenuOpen(false);
    setMobileMenuOpen(false);
    if (page.startsWith('company:')) {
      const cid = page.slice('company:'.length);
      if (onNavigateToCompany) {
        onNavigateToCompany(cid);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
    }
    if (page === 'aqei' && onNavigateToAQEI) {
      onNavigateToAQEI();
      return;
    }
    if (externalNavigatePage) {
      externalNavigatePage(page);
    } else {
      setInternalPage(page);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCompany = (id: string) => {
    setExchangeMenuOpen(false);
    setMobileMenuOpen(false);
    if (onNavigateToCompany) {
      onNavigateToCompany(id);
    } else if (externalNavigatePage) {
      externalNavigatePage(`company:${id}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems = [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'markets', label: 'Markets', href: '/markets' },
    { id: 'companies', label: 'Listed Companies', href: '/companies' },
    { id: 'trading', label: 'Trading', href: '/trading' },
    { id: 'ipo-listings', label: 'IPO & Listings', href: '/ipo-listings' },
  ];

  const isHeroPage = currentPage === 'home' || currentPage === 'business' || currentPage === 'about';
  const solidHeader = !isHeroPage || isScrolled;

  const renderActivePage = () => {
    switch (currentPage) {
      case 'business':
        return <BusinessPage onNavigatePage={handleNavigatePage} onNavigateToAuth={onNavigateToAuth} />;
      case 'about':
        return <AboutPage onNavigatePage={handleNavigatePage} onNavigateToAuth={onNavigateToAuth} />;
      case 'markets':
        return (
          <ExchangeMarketsHub
            initialMode="markets"
            onNavigateTab={handleNavigatePage}
            onSelectCompany={handleSelectCompany}
          />
        );
      case 'trading':
        return (
          <ExchangeMarketsHub
            initialMode="trading"
            onNavigateTab={handleNavigatePage}
            onSelectCompany={handleSelectCompany}
          />
        );
      case 'companies':
        return (
          <ListedCompaniesDirectory
            onSelectCompany={handleSelectCompany}
            onNavigateTab={handleNavigatePage}
          />
        );
      case 'company-profile':
        return (
          <CompanyProfile
            companyId={selectedCompanyId}
            onBack={canGoBack && onGoBack ? onGoBack : () => handleNavigatePage('companies')}
            setActiveTab={(tab) => handleNavigatePage(tab)}
          />
        );
      case 'ipo-listings':
        return (
          <div className="bg-[#07090E] min-h-[calc(100vh-76px)] px-4 py-6 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-7xl">
              <IPOLaunchHub setActiveTab={handleNavigatePage} />
            </div>
          </div>
        );
      case 'brokers':
        return <BrokerPortal onNavigateTab={handleNavigatePage} />;
      case 'news':
        return (
          <ExchangeNewsAnnouncements
            setActiveTab={(tab, opts) => {
              if (tab === 'company-profile' && opts?.companyId) {
                handleSelectCompany(opts.companyId);
              } else {
                handleNavigatePage(tab);
              }
            }}
            onSelectCompany={handleSelectCompany}
          />
        );
      case 'regulation':
        return (
          <ExchangeRegulationHub
            setActiveTab={(tab, opts) => {
              if (tab === 'company-profile' && opts?.companyId) {
                handleSelectCompany(opts.companyId);
              } else {
                handleNavigatePage(tab);
              }
            }}
            onSelectCompany={handleSelectCompany}
          />
        );
      case 'education':
        return <InvestorEducationCenter setActiveTab={(tab) => handleNavigatePage(tab)} />;
      case 'investors':
      case 'esg':
      case 'developers':
      case 'contact':
        return (
          <ExchangePortalsHub
            view={currentPage}
            isAuthenticated={isAuthenticated}
            setActiveTab={(tab, opts) => {
              if (tab === 'auth') {
                onNavigateToAuth?.();
              } else if (tab === 'company-profile' && opts?.companyId) {
                handleSelectCompany(opts.companyId);
              } else {
                handleNavigatePage(tab);
              }
            }}
            onSelectCompany={handleSelectCompany}
          />
        );
      case 'home':
      default:
        return (
          <LandingHome
            onNavigatePage={handleNavigatePage}
            onNavigateToAuth={onNavigateToAuth || (() => {})}
            onNavigateToDashboard={onNavigateToDashboard}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#191C1F] font-sans selection:bg-[#0666EB] selection:text-white relative">
      {/* GLOBAL HEADER NAVBAR */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-[76px] transition-all duration-200 flex items-center ${
          solidHeader
            ? 'bg-[#071426]/92 backdrop-blur-md shadow-[inset_0_-1px_0_rgba(255,255,255,0.08),0_10px_30px_rgba(3,10,22,0.45)]'
            : 'bg-[#071426]/55 backdrop-blur-sm'
        }`}
      >
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 flex items-center justify-between gap-3">
          {/* Left: Back/Forward Controls + Brand Logo */}
          <div className="flex items-center gap-2.5 shrink-0">
            {(canGoBack || canGoForward) && (
              <div className="hidden sm:flex items-center gap-1 mr-1">
                <button
                  type="button"
                  onClick={onGoBack}
                  disabled={!canGoBack}
                  aria-label="Go back"
                  title="Go back"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={onGoForward}
                  disabled={!canGoForward}
                  aria-label="Go forward"
                  title="Go forward"
                  className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:pointer-events-none text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                handleNavigatePage('home');
              }}
              className="flex items-center gap-2 cursor-pointer group whitespace-nowrap shrink-0"
            >
              <img src="/logo.svg" alt="AfriQuantX Logo" className="w-7 h-7 object-contain shrink-0" />
              <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-white drop-shadow-sm">
                AfriQuant<span className="text-[#1769FF]">X</span>
              </span>
            </a>
          </div>

          {/* Desktop Primary Exchange Navigation + Exchange Menu */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-5 text-sm font-semibold text-white/90">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigatePage(item.id);
                }}
                className={`cursor-pointer whitespace-nowrap shrink-0 transition-all duration-200 relative py-1.5 px-0.5 ${
                  currentPage === item.id ? 'text-white font-bold' : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
                {currentPage === item.id && (
                  <motion.div
                    layoutId="navIndicator"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#1769FF] rounded-full"
                  />
                )}
              </a>
            ))}

            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setExchangeMenuOpen((o) => !o)}
                className="flex items-center gap-1 whitespace-nowrap shrink-0 py-1.5 px-1 text-slate-300 hover:text-white cursor-pointer"
                aria-expanded={exchangeMenuOpen}
              >
                <span>Portals</span>
                <ChevronDown className={`w-4 h-4 transition-transform duration-200 ${exchangeMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              <AnimatePresence>
                {exchangeMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-10 w-64 rounded-xl bg-[#0B1A30]/98 backdrop-blur-md hairline-dark p-2 shadow-2xl z-50"
                  >
                    {EXCHANGE_MORE_MENU.map((sub) => (
                      <a
                        key={sub.id}
                        href={sub.href}
                        onClick={(e) => {
                          e.preventDefault();
                          handleNavigatePage(sub.id);
                        }}
                        className={`block rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                          currentPage === sub.id
                            ? 'bg-[#1769FF] text-white font-bold'
                            : 'text-slate-300 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {sub.label}
                      </a>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-3 shrink-0">
            {isAuthenticated && onNavigateToDashboard ? (
              <a
                href="/dashboard"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateToDashboard();
                }}
                className="h-10 px-4 whitespace-nowrap shrink-0 rounded-xl bg-[#1769FF] text-white hover:bg-[#2a77ff] font-bold text-sm tracking-tight transition-all duration-200 flex items-center gap-1.5 group shadow-md cursor-pointer"
              >
                <span>Open Workspace</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
              </a>
            ) : (
              <>
                <a
                  href="/auth"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateToAuth?.();
                  }}
                  className="text-sm font-semibold text-slate-200 hover:text-[#1769FF] transition-colors px-2.5 py-2 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Log in
                </a>

                <a
                  href="/auth"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateToAuth?.();
                  }}
                  className="h-10 px-4 whitespace-nowrap shrink-0 rounded-xl bg-[#1769FF] text-white hover:bg-[#2a77ff] font-bold text-sm tracking-tight transition-all duration-200 flex items-center gap-1.5 group shadow-[0_6px_20px_rgba(23,105,255,0.35)] cursor-pointer"
                >
                  <span>Open Account</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </a>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 text-white hover:bg-white/10 rounded-full transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* MOBILE DROPDOWN MENU */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-x-0 top-[76px] z-40 max-h-[80vh] overflow-y-auto bg-[#0A0A0A] text-white p-4 shadow-2xl lg:hidden space-y-4"
          >
            {(canGoBack || canGoForward) && (
              <div className="flex items-center gap-2 pb-1">
                <button
                  type="button"
                  onClick={() => {
                    onGoBack?.();
                    setMobileMenuOpen(false);
                  }}
                  disabled={!canGoBack}
                  className="flex-1 py-2 px-3 rounded-xl bg-white/10 disabled:opacity-30 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onGoForward?.();
                    setMobileMenuOpen(false);
                  }}
                  disabled={!canGoForward}
                  className="flex-1 py-2 px-3 rounded-xl bg-white/10 disabled:opacity-30 text-xs font-semibold flex items-center justify-center gap-1.5"
                >
                  <span>Forward</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex flex-col gap-1.5 font-semibold text-sm">
              {[...navItems, ...EXCHANGE_MORE_MENU].map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigatePage(item.id);
                  }}
                  className={`py-2.5 px-4 rounded-xl cursor-pointer transition-all ${
                    currentPage === item.id
                      ? 'bg-[#D9A94E] text-[#0D0F13] font-bold'
                      : 'text-zinc-300 hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="pt-2">
              <a
                href="/auth"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigateToAuth?.();
                }}
                className="block w-full text-center py-3.5 rounded-xl bg-[#1769FF] text-white font-bold text-sm tracking-tight shadow-md"
              >
                Sign In / Open Account
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PERSISTENT STICKY BOTTOM CTA on Hero pages */}
      <AnimatePresence>
        {showStickyCTA && isHeroPage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.18 }}
            className="fixed bottom-6 right-6 z-40"
          >
            <a
              href="/auth"
              onClick={(e) => {
                e.preventDefault();
                onNavigateToAuth?.();
              }}
              className="px-6 py-3.5 rounded-xl bg-[#1769FF] hover:bg-[#2a77ff] text-white text-sm font-bold shadow-[0_12px_30px_rgba(23,105,255,0.4)] flex items-center gap-3 group hover:-translate-y-0.5 transition-all"
            >
              <span>Open AfriQuantX Account</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER ACTIVE PAGE CONTENT WITH FAST TRANSITION */}
      <main className={`relative z-10 ${isHeroPage ? '' : 'pt-[76px] bg-slate-50 min-h-screen'}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={`${currentPage}:${selectedCompanyId ?? ''}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderActivePage()}
          </motion.div>
        </AnimatePresence>
      </main>
      {!isHeroPage && (
        <SharedFooter onNavigatePage={handleNavigatePage} onNavigateToAuth={onNavigateToAuth} />
      )}
    </div>
  );
}
