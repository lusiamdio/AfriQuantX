import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowRight,
  ArrowLeft,
  Menu,
  X,
} from 'lucide-react';
import { LandingHome } from './pages/LandingHome';
import { BusinessPage } from './pages/BusinessPage';
import { AboutPage } from './pages/AboutPage';

interface LandingPageProps {
  currentPage?: string;
  onNavigatePage?: (page: string) => void;
  onNavigateToAuth?: () => void;
  onNavigateToDashboard?: () => void;
  onNavigateToAQEI?: () => void;
  isAuthenticated?: boolean;
  canGoBack?: boolean;
  canGoForward?: boolean;
  onGoBack?: () => void;
  onGoForward?: () => void;
}

export function LandingPage({
  currentPage: controlledPage,
  onNavigatePage: externalNavigatePage,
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

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 20);
      setShowStickyCTA(scrollY > 480);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavigatePage = (page: string) => {
    if (page === 'aqei' && onNavigateToAQEI) {
      setMobileMenuOpen(false);
      onNavigateToAQEI();
      return;
    }
    if (externalNavigatePage) {
      externalNavigatePage(page);
    } else {
      setInternalPage(page);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems = [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'business', label: 'Business', href: '/business' },
    { id: 'about', label: 'About', href: '/about' },
    { id: 'aqei', label: 'AQEI Index', href: '/aqei' },
  ];

  const renderActivePage = () => {
    switch (currentPage) {
      case 'business':
        return <BusinessPage onNavigatePage={handleNavigatePage} onNavigateToAuth={onNavigateToAuth} />;
      case 'about':
        return <AboutPage onNavigatePage={handleNavigatePage} onNavigateToAuth={onNavigateToAuth} />;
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
      {/* GLOBAL TRANSPARENT HEADER NAVBAR */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-[76px] transition-all duration-300 flex items-center ${
          isScrolled ? 'bg-[#0D0F13]/85 backdrop-blur-md shadow-lg' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto w-full px-6 sm:px-8 flex items-center justify-between">
          {/* Left: Back/Forward Controls + Brand Logo */}
          <div className="flex items-center gap-3">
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
              className="flex items-center gap-2 cursor-pointer group"
            >
              <img src="/logo.svg" alt="AfriQuantX Logo" className="w-7 h-7 object-contain shrink-0" />
              <span className="font-extrabold text-2xl tracking-tight text-white drop-shadow-sm">
                AfriQuant<span className="text-[#D9A94E]">X</span>
              </span>
            </a>
          </div>

          {/* Desktop Navigation Links with real href redirect URLs */}
          <nav aria-label="Primary Navigation" className="hidden lg:flex items-center gap-7 text-sm font-semibold text-white/90">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={item.href}
                onClick={(e) => {
                  e.preventDefault();
                  handleNavigatePage(item.id);
                }}
                className={`cursor-pointer transition-all duration-200 relative py-1 px-1 ${
                  currentPage === item.id ? 'text-white font-bold' : 'text-white/75 hover:text-white'
                }`}
              >
                {item.label}
                {currentPage === item.id && (
                  <motion.div
                    layoutId="navIndicator"
                    className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D9A94E] rounded-full"
                  />
                )}
              </a>
            ))}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden lg:flex items-center gap-4">
            {isAuthenticated && onNavigateToDashboard ? (
              <a
                href="/dashboard"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigateToDashboard();
                }}
                className="h-10 px-5 rounded-full bg-[#D9A94E] text-[#0D0F13] hover:bg-[#e5b75f] font-bold text-sm tracking-tight transition-all duration-200 flex items-center gap-1.5 group shadow-md cursor-pointer"
              >
                <span>Open Dashboard</span>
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
                  className="text-sm font-semibold text-white/90 hover:text-[#D9A94E] transition-colors px-3 py-2 cursor-pointer"
                >
                  Log in
                </a>

                <a
                  href="/auth"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateToAuth?.();
                  }}
                  className="h-10 px-5 rounded-full bg-[#D9A94E] text-[#0D0F13] hover:bg-[#e5b75f] font-bold text-sm tracking-tight transition-all duration-200 flex items-center gap-1.5 group shadow-md cursor-pointer"
                >
                  <span>Get the app</span>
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
            className="fixed inset-x-0 top-[76px] z-40 bg-[#0A0A0A] text-white p-3.5 shadow-2xl lg:hidden space-y-4"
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

            <div className="flex flex-col gap-2 font-semibold text-base">
              {navItems.map((item) => (
                <a
                  key={item.id}
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    handleNavigatePage(item.id);
                  }}
                  className={`py-3 px-4 rounded-xl cursor-pointer transition-all ${
                    currentPage === item.id
                      ? 'bg-[#D9A94E] text-[#0D0F13] font-bold'
                      : 'text-zinc-300 hover:bg-white/5'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="pt-4 space-y-3">
              <a
                href="/auth"
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigateToAuth?.();
                }}
                className="block w-full text-center py-4 rounded-full bg-[#D9A94E] text-[#0D0F13] font-bold text-sm tracking-tight shadow-md"
              >
                Sign In / Open Account
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PERSISTENT STICKY BOTTOM CTA */}
      <AnimatePresence>
        {showStickyCTA && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
            className="fixed bottom-6 right-6 z-40"
          >
            <a
              href="/auth"
              onClick={(e) => {
                e.preventDefault();
                onNavigateToAuth?.();
              }}
              className="px-7 py-3.5 rounded-full bg-[#0A0A0A] hover:bg-black text-white text-sm font-bold shadow-[0_10px_30px_rgba(0,0,0,0.25)] flex items-center gap-3 group hover:scale-[1.03] transition-all"
            >
              <div className="w-2 h-2 rounded-full bg-gradient-to-r from-[#0666EB] to-[#7C4DFF] animate-pulse" />
              <span>Get AfriQuantX</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER ACTIVE PAGE CONTENT */}
      <main className="relative z-10">{renderActivePage()}</main>
    </div>
  );
}
