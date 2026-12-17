import React, { useState, useEffect, useRef } from 'react';
import {
  LayoutDashboard,
  Briefcase,
  Store,
  BrainCircuit,
  Settings,
  LogOut,
  Bell,
  Search,
  User,
  Wallet,
  ArrowRightLeft,
  BarChart3,
  ShieldAlert,
  TrendingUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Rocket,
  Cpu,
  Calculator,
  Layers,
  BellRing,
  CheckCheck,
  Trash2,
  AlertTriangle,
  Zap,
  X,
  Scale,
  Building2,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { getPathForTab } from '../lib/routeConfig';
import { motion, AnimatePresence } from 'motion/react';
import { CommandPalette } from './CommandPalette';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import {
  canRoleAccessTab,
  getCompanyPositionMeta,
  getInvestorIdentityMeta,
  type CompanyPosition,
  type InvestorIdentity,
  type WorkspaceRole,
} from '../lib/roleAccess';
import { useExecutionPlan } from '../lib/executionPlans';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout?: () => void;
  userRole?: WorkspaceRole;
  investorIdentity?: InvestorIdentity | null;
  companyPosition?: CompanyPosition | null;
  searchQuery?: string;
  setSearchQuery?: (query: string) => void;
  isAuthenticated?: boolean;
}

interface NavItemDef {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroupDef {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: NavItemDef[];
}

const navGroups: NavGroupDef[] = [
  {
    id: 'markets-assets',
    label: 'Markets & Assets',
    icon: BarChart3,
    items: [
      { id: 'markets', label: 'Markets & Indices', icon: BarChart3 },
      { id: 'companies', label: 'Listed Companies', icon: Building2 },
      { id: 'marketplace', label: 'RWA Marketplace', icon: Store },
      { id: 'index', label: 'AQX RWA100 Index', icon: BarChart3 },
      { id: 'esg', label: 'ESG & Green Bonds', icon: Layers },
    ],
  },
  {
    id: 'trading-desk',
    label: 'Trading & Desk',
    icon: ArrowRightLeft,
    items: [
      { id: 'trade', label: 'Execution Desk', icon: ArrowRightLeft },
      { id: 'market-secondary', label: 'Secondary Market', icon: ArrowRightLeft },
      { id: 'market-forex', label: 'Forex Market', icon: TrendingUp },
      { id: 'algo-trading', label: 'Algo Execution', icon: Cpu },
      { id: 'brokers', label: 'Brokers & Members', icon: Building2 },
    ],
  },
  {
    id: 'portfolio-treasury',
    label: 'Portfolio & Treasury',
    icon: Briefcase,
    items: [
      { id: 'portfolio', label: 'Portfolio', icon: Briefcase },
      { id: 'wallet', label: 'NXG Wallet', icon: Wallet },
      { id: 'performance', label: 'Performance', icon: TrendingUp },
      { id: 'payouts', label: 'Distributions', icon: ArrowRightLeft },
    ],
  },
  {
    id: 'issuance-capital',
    label: 'Issuance & Capital',
    icon: Rocket,
    items: [
      { id: 'issuer-dashboard', label: 'Issuer Console', icon: Building2 },
      { id: 'tokenisation-hub', label: 'Tokenisation Hub', icon: Layers },
      { id: 'ipo-launch', label: 'Capital Raise & IPO', icon: Rocket },
      { id: 'valuation-workbench', label: 'Valuation Models', icon: Calculator },
    ],
  },
  {
    id: 'intelligence-learning',
    label: 'Intelligence & Academy',
    icon: BrainCircuit,
    items: [
      { id: 'aqei', label: 'AQEI Intelligence', icon: BrainCircuit },
      { id: 'news', label: 'News & Disclosures', icon: Bell },
      { id: 'education', label: 'Academy & Simulator', icon: BrainCircuit },
    ],
  },
  {
    id: 'compliance-risk',
    label: 'Compliance & Risk',
    icon: ShieldCheck,
    items: [
      { id: 'kyc-kyb', label: 'KYC / KYB Center', icon: ShieldCheck },
      { id: 'regulation', label: 'Surveillance & Rules', icon: ShieldAlert },
      { id: 'tax-compliance', label: 'Tax & Compliance', icon: Scale },
      { id: 'governance-audit', label: 'Governance & Audit', icon: ShieldCheck },
      { id: 'reports', label: 'Reports & Audits', icon: BarChart3 },
    ],
  },
  {
    id: 'system-api',
    label: 'System & API',
    icon: Settings,
    items: [
      { id: 'integrations', label: 'Integrations Hub', icon: Layers },
      { id: 'developers', label: 'Market Data API', icon: Cpu },
      { id: 'activity', label: 'Activity Center', icon: Bell },
      { id: 'settings', label: 'Settings', icon: Settings },
      { id: 'admin', label: 'Admin Console', icon: ShieldAlert },
    ],
  },
];

const allNavItems: NavItemDef[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  ...navGroups.flatMap((g) => g.items),
];

export function Layout({
  children,
  activeTab,
  setActiveTab,
  onLogout,
  userRole = 'investor',
  investorIdentity = null,
  companyPosition = null,
  isAuthenticated,
}: LayoutProps) {
  const { plan: activePlan } = useExecutionPlan();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    return localStorage.getItem('sidebar_collapsed') === 'true';
  });

  const isAuthed = isAuthenticated === true;

  const currentUserName =
    typeof window !== 'undefined'
      ? localStorage.getItem('userName') ||
        (localStorage.getItem('userEmail') ? localStorage.getItem('userEmail')!.split('@')[0] : 'Participant')
      : 'Participant';

  const roleBadgeLabel =
    userRole === 'company'
      ? `Company · ${getCompanyPositionMeta(companyPosition).label}`
      : userRole === 'admin'
        ? 'Platform Administrator'
        : `Investor · ${getInvestorIdentityMeta(investorIdentity).label}`;

  const toggleSidebar = () => {
    setIsSidebarCollapsed((prev) => {
      localStorage.setItem('sidebar_collapsed', (!prev).toString());
      return !prev;
    });
  };

  const searchInputRef = useRef<HTMLInputElement>(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const [toastNotification, setToastNotification] = useState<any | null>(null);

  useEffect(() => {
    if (!isAuthed) {
      setNotifications([]);
      setUnreadCount(0);
      setShowNotifications(false);
      setToastNotification(null);
      return;
    }

    setNotifications([
      {
        id: 'notif-init-1',
        title: 'Compliance Gateway Ready',
        message: 'KYC/KYB identity gates and SPV registries active across priority corridors.',
        time: 'Just now',
        read: false,
        type: 'info',
      },
      {
        id: 'notif-init-2',
        title: 'AQX RWA100 Update',
        message: 'Multi-sector benchmark recalculated across 8 African corridors.',
        time: '2m ago',
        read: false,
        type: 'market',
      },
    ]);
    setUnreadCount(2);

    const liveEventPool = [
      { title: 'Distribution Ledger Sync', message: 'Quarterly pro-rata calculation verified across active unit holders.', type: 'settlement' },
      { title: 'Bookbuilding Telemetry', message: 'Primary institutional allocation tranche updated in issuer vault.', type: 'ipo' },
      { title: 'Pre-Trade Risk Check', message: 'Allowlist & jurisdiction rules passed for settlement window.', type: 'risk' },
    ];

    let eventIdx = 0;
    const interval = setInterval(() => {
      const selected = liveEventPool[eventIdx % liveEventPool.length];
      eventIdx++;

      const newNotif = {
        id: `notif-live-${Date.now()}`,
        title: selected.title,
        message: selected.message,
        time: 'Just now',
        read: false,
        type: selected.type,
      };

      setNotifications((prev) => [newNotif, ...prev.slice(0, 19)]);
      setUnreadCount((prev) => prev + 1);
      setToastNotification(newNotif);
      setTimeout(() => {
        setToastNotification((curr: any) => (curr?.id === newNotif.id ? null : curr));
      }, 4500);
    }, 18000);

    let channel: any = null;
    if (isSupabaseConfigured) {
      try {
        channel = supabase
          .channel('realtime-notifications')
          .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'transactions' }, (payload) => {
            const newNotif = {
              id: payload.new.id,
              title: 'New Transaction',
              message: `A new ${payload.new.type} of ${payload.new.amount} was recorded.`,
              time: 'Just now',
              read: false,
              type: 'trade',
            };
            setNotifications((prev) => [newNotif, ...prev]);
            setUnreadCount((prev) => prev + 1);
            setToastNotification(newNotif);
            setTimeout(() => setToastNotification(null), 4000);
          })
          .subscribe();
      } catch (e) {
        console.warn('Realtime notifications channel unavailable:', e);
      }
    }

    const handlePriceAlert = (e: any) => {
      if (e.detail?.alert) {
        const alert = e.detail.alert;
        const actualPrice = e.detail.actualPrice ?? alert.targetPrice;
        const newNotif = {
          id: `price-alert-${alert.id}-${Date.now()}`,
          title: `Price Alert: ${alert.symbol}`,
          message: `${alert.assetName} crossed ${alert.currency} ${actualPrice.toFixed(2)}.`,
          time: 'Just now',
          read: false,
          type: 'alert',
        };
        setNotifications((prev) => [newNotif, ...prev.slice(0, 24)]);
        setUnreadCount((prev) => prev + 1);
        setToastNotification(newNotif);
        setTimeout(() => {
          setToastNotification((curr: any) => (curr?.id === newNotif.id ? null : curr));
        }, 6000);
      }
    };
    window.addEventListener('nxg_price_alert_triggered', handlePriceAlert);

    return () => {
      clearInterval(interval);
      window.removeEventListener('nxg_price_alert_triggered', handlePriceAlert);
      if (channel) {
        try {
          supabase.removeChannel(channel);
        } catch (e) {}
      }
    };
  }, [isAuthed]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotificationClick = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      setUnreadCount(0);
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setIsCommandPaletteOpen(true);
      } else if (e.key === '/' && document.activeElement !== searchInputRef.current && !isCommandPaletteOpen) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isCommandPaletteOpen]);

  const adaptNavItem = (item: NavItemDef): NavItemDef => {
    if (userRole === 'company' && companyPosition === 'HEDGE_FUND') {
      if (item.id === 'issuer-dashboard') return { ...item, label: 'Fund Console' };
      if (item.id === 'ipo-launch') return { ...item, label: 'Fundraise & LP Books' };
    }
    if (userRole === 'investor' && investorIdentity === 'VENTURE_CAPITAL') {
      if (item.id === 'marketplace') return { ...item, label: 'Venture & RWA Deals' };
    }
    return item;
  };

  const visibleGroups = navGroups
    .map((group) => ({
      ...group,
      items: group.items
        .filter((item) => canRoleAccessTab(userRole, item.id))
        .map(adaptNavItem),
    }))
    .filter((group) => group.items.length > 0);

  const navItems = allNavItems
    .filter((item) => canRoleAccessTab(userRole, item.id))
    .map(adaptNavItem);

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const g of navGroups) {
      if (g.items.some((item) => item.id === activeTab)) {
        initial[g.id] = true;
      }
    }
    if (Object.keys(initial).length === 0) {
      initial['markets-assets'] = true;
    }
    return initial;
  });

  const [collapsedFlyoutGroupId, setCollapsedFlyoutGroupId] = useState<string | null>(null);
  const sidebarNavRef = useRef<HTMLElement>(null);

  // Automatically expand the submenu containing the currently active tab
  useEffect(() => {
    const matchingGroup = navGroups.find((g) => g.items.some((item) => item.id === activeTab));
    if (matchingGroup) {
      setOpenGroups((prev) => (prev[matchingGroup.id] ? prev : { ...prev, [matchingGroup.id]: true }));
    }
    setCollapsedFlyoutGroupId(null);
  }, [activeTab]);

  useEffect(() => {
    if (!collapsedFlyoutGroupId) return;
    const handleOutside = (e: MouseEvent) => {
      if (sidebarNavRef.current && !sidebarNavRef.current.contains(e.target as Node)) {
        setCollapsedFlyoutGroupId(null);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [collapsedFlyoutGroupId]);

  const toggleGroup = (groupId: string) => {
    if (isSidebarCollapsed) {
      setCollapsedFlyoutGroupId((prev) => (prev === groupId ? null : groupId));
      return;
    }
    setOpenGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
  };

  const mobileNavIds =
    userRole === 'company'
      ? ['dashboard', 'issuer-dashboard', 'tokenisation-hub', 'settings']
      : ['dashboard', 'marketplace', 'portfolio', 'settings'];

  const mobileNavItems = navItems.filter((item) => mobileNavIds.includes(item.id));

  return (
    <div className="flex h-screen bg-[#071426] text-slate-100 overflow-hidden font-sans selection:bg-[#1769FF]/30">
      <CommandPalette
        isOpen={isCommandPaletteOpen}
        onClose={() => setIsCommandPaletteOpen(false)}
        onNavigate={setActiveTab}
        userRole={userRole}
      />

      {/* Sidebar (Desktop) */}
      <aside
        className={cn(
          'hidden md:flex flex-col bg-[#071426] relative z-30 transition-all duration-200 shrink-0',
          isSidebarCollapsed ? 'w-14' : 'w-56'
        )}
      >
        <button
          onClick={toggleSidebar}
          aria-label={isSidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className="absolute top-4 -right-2.5 w-5 h-5 bg-white/10 text-slate-200 rounded-full flex items-center justify-center hover:bg-[#1769FF] hover:text-white transition-colors cursor-pointer z-50"
        >
          {isSidebarCollapsed ? <ChevronRight className="w-3 h-3"/> : <ChevronLeft className="w-3 h-3"/>}
        </button>

        {/* Brand */}
        <a
          href="/"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('landing');
          }}
          title="AfriQuantX Home"
          className={cn(
            'flex items-center gap-2 transition-all duration-200 cursor-pointer hover:opacity-90',
            isSidebarCollapsed ? 'justify-center px-2 py-3' : 'px-3.5 py-3'
          )}
        >
          <img src="/logo.svg" alt="AfriQuantX Logo" className="w-6 h-6 object-contain shrink-0" />
          {!isSidebarCollapsed && (
            <span className="font-bold text-sm tracking-tight text-white whitespace-nowrap">AfriQuantX</span>
          )}
        </a>

        {/* Search Bar on top of Dashboard link */}
        <div className={cn('pb-2 shrink-0', isSidebarCollapsed ? 'px-1.5 flex justify-center' : 'px-2.5')}>
          {isSidebarCollapsed ? (
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-8 h-8 flex items-center justify-center bg-white/[0.06] hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors cursor-pointer"
              title="Search or jump to (⌘K)"
            >
              <Search className="w-3.5 h-3.5"/>
            </button>
          ) : (
            <button
              onClick={() => setIsCommandPaletteOpen(true)}
              className="w-full flex items-center gap-2 bg-white/[0.06] hover:bg-white/10 rounded-lg px-2.5 py-1.5 text-slate-400 hover:text-white transition-colors text-[11px] cursor-pointer"
              title="Search or jump to (⌘K)"
            >
              <Search className="w-3 h-3 shrink-0"/>
              <span className="text-[11px] font-medium flex-1 text-left truncate">Search or jump...</span>
              <kbd className="px-1 py-0.5 bg-white/10 rounded text-[9px] font-mono text-slate-400">⌘K</kbd>
            </button>
          )}
        </div>

        {/* Grouped Submenu Navigation with real redirect hrefs */}
        <nav
          ref={sidebarNavRef}
          aria-label="Workspace Navigation"
          className="flex-1 px-2 py-1 space-y-1 overflow-y-auto overflow-x-hidden"
        >
          {/* Standalone Dashboard Link */}
          {canRoleAccessTab(userRole, 'dashboard') && (
            <a
              href={getPathForTab('dashboard')}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                setActiveTab('dashboard');
              }}
              aria-current={activeTab === 'dashboard' ? 'page' : undefined}
              className={cn(
                'w-full flex items-center rounded-lg transition-colors relative group text-xs font-semibold cursor-pointer',
                isSidebarCollapsed ? 'justify-center p-2' : 'px-2.5 py-2 gap-2.5',
                activeTab === 'dashboard'
                  ? 'bg-[#1769FF] text-white'
                  : 'text-slate-300 hover:text-white hover:bg-white/[0.05]'
              )}
              title={isSidebarCollapsed ? 'Dashboard (/dashboard)' : '/dashboard'}
            >
              <LayoutDashboard className={cn('w-3.5 h-3.5 shrink-0', activeTab === 'dashboard' ? 'text-white' : 'text-slate-400 group-hover:text-white')} />
              {!isSidebarCollapsed && <span className="truncate whitespace-nowrap">Dashboard</span>}
            </a>
          )}

          {/* Main Feature Submenus */}
          {visibleGroups.map((group) => {
            const GroupIcon = group.icon;
            const hasActiveChild = group.items.some((item) => item.id === activeTab);
            const isOpen = !!openGroups[group.id];
            const isFlyoutOpen = isSidebarCollapsed && collapsedFlyoutGroupId === group.id;

            return (
              <div key={group.id} className="relative">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={isSidebarCollapsed ? isFlyoutOpen : isOpen}
                  title={isSidebarCollapsed ? group.label : undefined}
                  className={cn(
                    'w-full flex items-center rounded-lg transition-colors text-xs font-semibold cursor-pointer group',
                    isSidebarCollapsed ? 'justify-center p-2' : 'justify-between px-2.5 py-2',
                    hasActiveChild
                      ? 'text-white bg-white/[0.07]'
                      : 'text-slate-300 hover:text-white hover:bg-white/[0.04]'
                  )}
                >
                  <div className={cn('flex items-center min-w-0', isSidebarCollapsed ? '' : 'gap-2.5')}>
                    <GroupIcon
                      className={cn(
                        'w-3.5 h-3.5 shrink-0 transition-colors',
                        hasActiveChild ? 'text-[#1769FF]' : 'text-slate-400 group-hover:text-white'
                      )}
                    />
                    {!isSidebarCollapsed && (
                      <span className="truncate whitespace-nowrap text-left">{group.label}</span>
                    )}
                  </div>

                  {!isSidebarCollapsed && (
                    <ChevronDown
                      className={cn(
                        'w-3.5 h-3.5 shrink-0 text-slate-400 transition-transform duration-150',
                        isOpen ? 'rotate-180 text-slate-200' : ''
                      )}
                    />
                  )}
                </button>

                {/* Expanded Inline Submenu */}
                {!isSidebarCollapsed && (
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="ml-3.5 pl-2.5 py-1 space-y-0.5">
                          {group.items.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            const href = getPathForTab(item.id);
                            return (
                              <a
                                key={item.id}
                                href={href}
                                onClick={(e) => {
                                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                                  e.preventDefault();
                                  setActiveTab(item.id);
                                }}
                                aria-current={isActive ? 'page' : undefined}
                                className={cn(
                                  'w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md transition-colors text-[11px] font-medium cursor-pointer',
                                  isActive
                                    ? 'bg-[#1769FF] text-white font-semibold'
                                    : 'text-slate-400 hover:text-white hover:bg-white/[0.05]'
                                )}
                                title={href}
                              >
                                <Icon className={cn('w-3 h-3 shrink-0', isActive ? 'text-white' : 'text-slate-500')} />
                                <span className="truncate whitespace-nowrap">{item.label}</span>
                              </a>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}

                {/* Collapsed Sidebar Flyout Submenu */}
                {isSidebarCollapsed && (
                  <AnimatePresence>
                    {isFlyoutOpen && (
                      <motion.div
                        initial={{ opacity: 0, x: -6 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -6 }}
                        transition={{ duration: 0.14 }}
                        className="fixed left-16 z-50 w-52 rounded-xl bg-[#0B1A30] p-1.5 shadow-2xl"
                        style={{ marginTop: '-34px' }}
                      >
                        <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[#1769FF]">
                          {group.label}
                        </div>
                        <div className="space-y-0.5">
                          {group.items.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTab === item.id;
                            const href = getPathForTab(item.id);
                            return (
                              <a
                                key={item.id}
                                href={href}
                                onClick={(e) => {
                                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                                  e.preventDefault();
                                  setActiveTab(item.id);
                                  setCollapsedFlyoutGroupId(null);
                                }}
                                aria-current={isActive ? 'page' : undefined}
                                className={cn(
                                  'w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors',
                                  isActive
                                    ? 'bg-[#1769FF] text-white font-semibold'
                                    : 'text-slate-300 hover:text-white hover:bg-white/[0.06]'
                                )}
                              >
                                <Icon className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{item.label}</span>
                              </a>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                )}
              </div>
            );
          })}
        </nav>

        {/* Bottom Section: Role Identity */}
        {isAuthed && (
          <div className="mt-auto flex flex-col shrink-0">
            <div className={cn('p-2', isSidebarCollapsed ? 'flex flex-col items-center gap-1.5' : 'space-y-1.5')}>
              {isSidebarCollapsed ? (
                <button
                  onClick={() => setActiveTab('settings')}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-white hover:bg-white/[0.06] cursor-pointer"
                  title={`${currentUserName} (${roleBadgeLabel} · ${activePlan.name} Plan)`}
                >
                  <User className="w-3.5 h-3.5"/>
                </button>
              ) : (
                <div
                  onClick={() => setActiveTab('settings')}
                  className="p-2 rounded-lg cursor-pointer hover:bg-white/[0.05] transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center shrink-0">
                      {userRole === 'company' ? (
                        <Building2 className="w-3 h-3 text-sky-400"/>
                      ) : (
                        <User className="w-3 h-3 text-emerald-400"/>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold text-white truncate">{currentUserName}</p>
                      <p className="text-[10px] text-slate-400 truncate">{roleBadgeLabel} · {activePlan.name}</p>
                    </div>
                  </div>
                </div>
              )}

              {onLogout && (
                <button
                  onClick={onLogout}
                  className={cn(
                    'flex items-center justify-center bg-white/[0.03] hover:bg-rose-500/10 text-slate-400 hover:text-rose-300 transition-colors text-[11px] font-medium rounded-md cursor-pointer',
                    isSidebarCollapsed ? 'w-8 h-8 p-0' : 'w-full py-1 gap-1.5'
                  )}
                  title={isSidebarCollapsed ? 'Sign Out' : undefined}
                >
                  <LogOut className="w-3 h-3"/>
                  {!isSidebarCollapsed && <span>Sign Out</span>}
                </button>
              )}
            </div>
          </div>
        )}
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden relative bg-[#071426]">
        {isAuthed && (
          <div className="px-2 sm:px-3 pt-2 flex items-center justify-end shrink-0 z-30">
            <div className="relative" ref={notificationsRef}>
              <button
                type="button"
                onClick={handleNotificationClick}
                className="relative p-1.5 rounded-lg bg-transparent text-slate-400 hover:text-white transition-colors cursor-pointer focus:outline-none shadow-none"
                title="Notifications"
                aria-label="Toggle Notifications"
              >
                <Bell className="w-4 h-4"/>
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 inline-flex rounded-full h-1.5 w-1.5 bg-emerald-400"/>
                )}
              </button>

              <AnimatePresence>
                {showNotifications && (
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -4, scale: 0.96 }}
                    transition={{ duration: 0.16 }}
                    className="absolute right-0 top-full mt-2 z-[99999] w-72 sm:w-[340px] bg-[#0B1A30] rounded-xl shadow-2xl overflow-hidden"
                  >
                    <div className="p-2.5 flex justify-between items-center bg-white/5">
                      <h3 className="font-semibold text-white text-xs">Notifications &amp; Alerts</h3>
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-400 font-mono tabular-nums">
                          {notifications.length} items
                        </span>
                        {notifications.length > 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setNotifications([]);
                              setUnreadCount(0);
                            }}
                            title="Clear notifications"
                            className="text-slate-400 hover:text-rose-400 p-1 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3"/>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="max-h-[280px] overflow-y-auto space-y-0.5 bg-[#0B1A30]">
                      {notifications.length > 0 ? (
                        notifications.map((notif) => (
                          <div
                            key={notif.id}
                            onClick={() => {
                              setActiveTab('activity');
                              setShowNotifications(false);
                            }}
                            className={cn(
                              'p-2.5 hover:bg-white/10 transition-colors cursor-pointer',
                              !notif.read ? 'bg-white/5' : ''
                            )}
                          >
                            <div className="flex justify-between items-start mb-0.5 gap-2">
                              <div className="flex items-center gap-1.5 flex-1 min-w-0">
                                {notif.type === 'alert' ? (
                                  <BellRing className="w-3 h-3 text-amber-400 shrink-0"/>
                                ) : notif.type === 'trade' || notif.type === 'settlement' ? (
                                  <ArrowRightLeft className="w-3 h-3 text-emerald-400 shrink-0"/>
                                ) : notif.type === 'signal' ? (
                                  <Zap className="w-3 h-3 text-sky-400 shrink-0"/>
                                ) : notif.type === 'risk' ? (
                                  <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0"/>
                                ) : (
                                  <Bell className="w-3 h-3 text-slate-400 shrink-0"/>
                                )}
                                <h4 className="text-[11px] font-semibold text-white truncate">{notif.title}</h4>
                              </div>
                              <span className="text-[10px] text-slate-500 font-mono shrink-0">{notif.time}</span>
                            </div>
                            <p className="text-[11px] text-slate-300 leading-snug pl-4.5">{notif.message}</p>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 text-center text-slate-400 text-xs">
                          <Bell className="w-5 h-5 text-slate-600 mx-auto mb-1.5"/>
                          No active notifications
                        </div>
                      )}
                    </div>

                    <div
                      className="p-2 bg-[#121826] flex items-center justify-between"
                      style={{ backgroundColor: '#121826' }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setUnreadCount(0);
                          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                        }}
                        className="text-[11px] font-medium text-slate-300 hover:text-white flex items-center gap-1 px-2 py-1 rounded hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        <CheckCheck className="w-3 h-3 text-emerald-400"/>
                        Mark all read
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveTab('activity');
                          setShowNotifications(false);
                        }}
                        className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-white/5 transition-colors cursor-pointer"
                      >
                        View Activity
                        <ChevronRight className="w-3 h-3"/>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}
        <div className="flex-1 overflow-y-auto p-1.5 sm:p-2 pb-14 md:pb-2 z-10 w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={`${userRole}-${activeTab}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.16 }}
              className="w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Real-time Notification Toast (Opaque, High Z-Index) */}
        <AnimatePresence>
          {toastNotification && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="fixed top-4 right-4 z-[99999] max-w-xs w-[calc(100vw-2rem)] md:w-80 bg-[#0B1A30] p-3 rounded-lg shadow-2xl flex items-start gap-2.5"
            >
              <Bell className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5"/>
              <div
                className="flex-1 min-w-0 cursor-pointer"
                onClick={() => {
                  setActiveTab('activity');
                  setToastNotification(null);
                }}
              >
                <div className="flex items-center justify-between gap-2 mb-0.5">
                  <p className="text-[11px] font-semibold text-white truncate">{toastNotification.title}</p>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0">{toastNotification.time}</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug line-clamp-2">{toastNotification.message}</p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setToastNotification(null);
                }}
                className="text-slate-400 hover:text-white p-0.5 rounded hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Dismiss alert"
              >
                <X className="w-3.5 h-3.5"/>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 left-0 right-0 h-12 bg-[#071426] z-50 px-2 flex items-center justify-around">
        {mobileNavItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const href = getPathForTab(item.id);
          return (
            <a
              key={item.id}
              href={href}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
                e.preventDefault();
                setActiveTab(item.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className={cn(
                'flex flex-col items-center justify-center px-2.5 py-1 rounded-md transition-colors cursor-pointer',
                isActive ? 'bg-white text-slate-950' : 'text-slate-400 hover:text-white'
              )}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="text-[9px] font-medium mt-0.5 whitespace-nowrap">{item.label.split(' ')[0]}</span>
            </a>
          );
        })}
        <button
          onClick={() => setIsCommandPaletteOpen(true)}
          className="flex flex-col items-center justify-center px-2.5 py-1 text-slate-400 hover:text-white cursor-pointer"
        >
          <Search className="w-3.5 h-3.5"/>
          <span className="text-[9px] font-medium mt-0.5">Search</span>
        </button>
      </nav>
    </div>
  );
}
