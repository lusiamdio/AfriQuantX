import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Building2, 
  Layers, 
  ShieldCheck, 
  TrendingUp, 
  Users, 
  DollarSign, 
  ArrowRight, 
  CheckCircle2, 
  FileText, 
  Send, 
  Lock, 
  Sparkles, 
  BarChart3,
  Globe2,
  Cpu,
  ArrowUpRight,
  Landmark,
  Coins
} from 'lucide-react';
import { SharedFooter } from './SharedFooter';
import { HeroVideoBackground } from '../ui/HeroVideoBackground';
import { GlobalPaymentMesh } from '../ui/InteractiveFintechGraphics';
import { CapitalAccessPipeline } from '../ui/CapitalAccessPipeline';
import { InstitutionalMetricsDashboard } from '../ui/InstitutionalMetricsDashboard';
import { 
  KineticWordReveal, 
  TextMorph 
} from '../ui/KineticTypography';

interface BusinessPageProps {
  onNavigatePage: (page: string) => void;
  onNavigateToAuth?: () => void;
}

const INSTITUTIONAL_SOLUTIONS = [
  {
    num: '01',
    title: 'Treasury Yield Vaults & FX Shield',
    desc: 'Deploy corporate liquidity into high-yield sovereign Eurobonds, local money market funds, and T+0 dual-currency buffers yielding up to 12.5% APY.',
    metrics: '12.5% APY • Daily Liquidity',
    features: ['Zero FX exposure via automatic forward hedging', 'T+0 instantaneous multi-currency sweep', 'Central bank and tier-1 custodian segregation']
  },
  {
    num: '02',
    title: 'Pre-IPO Syndication & Dual Cross-Listing',
    desc: 'Fast-track corporate capital rounds with direct underwriting and order-book routing across JSE, NGX, London Stock Exchange, and private secondary desks.',
    metrics: '300+ Institutional Funds • 14 Bourses',
    features: ['Real-time algorithmic book building', 'Automated SEC/IFRS compliance prospectus generators', 'Sub-millisecond FIX 4.4 routing to sovereign broker-dealers']
  },
  {
    num: '03',
    title: 'Corporate ESOP & Multi-Sig Treasury Management',
    desc: 'Empower African tech talent with automated equity stock options, institutional payroll distribution, and multi-party cryptographic authorization.',
    metrics: 'AES-256 Multi-Sig • Automated Tax Withholding',
    features: ['Automated cap table and vesting schedules', 'Multi-currency dividend distributions in USD/EUR/ZAR', 'Custom role-based permissions and hardware key support']
  },
  {
    num: '04',
    title: 'Sovereign Debt & Institutional Asset Allocation',
    desc: 'Tailored direct market access (DMA) and liquidity pipelines for family offices, sovereign wealth funds, and private equity firms deploying $10M+ AUM.',
    metrics: '$10M+ Allocations • Dedicated Desk',
    features: ['Bespoke private block trade settlement', 'Custom REST & WebSocket quantitative market feeds', 'Direct access to secondary debt auctions']
  }
];

export function BusinessPage({ onNavigatePage, onNavigateToAuth }: BusinessPageProps) {
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [workEmail, setWorkEmail] = useState('');
  const [contactName, setContactName] = useState('');
  const [aumRange, setAumRange] = useState('$1M - $10M');
  const [objective, setObjective] = useState('Treasury Yield & FX Hedging');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormSubmitted(true);
  };

  const handleAuth = () => {
    if (onNavigateToAuth) onNavigateToAuth();
    else onNavigatePage('dashboard');
  };

  return (
    <div className="min-h-screen bg-[#071426] text-white font-sans selection:bg-[#D9A94E] selection:text-[#0D0F13] overflow-x-hidden">
      
      {/* 1. HERO SECTION WITH IPO LAUNCH VIDEO BACKGROUND */}
      <section className="relative min-h-[92vh] flex items-center justify-center text-[#F4F1E8] px-6 sm:px-8 overflow-hidden">
        
        {/* IPO Launch YouTube Background Video */}
        <HeroVideoBackground 
          videoId="t5lO9Z42nZ0" 
          overlayOpacity={0.82} 
          darkMode={true} 
        />

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-6 py-28 sm:py-36">
          
          {/* Kinetic Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.06] text-[#F4F1E8]"
          >
            Institutional Capital &amp;{' '}
            <span className="text-[#D9A94E]">Sovereign Infrastructure.</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="text-base sm:text-lg text-[#F4F1E8]/75 max-w-2xl mx-auto leading-relaxed"
          >Underwrite IPOs, access 300+ syndicates, and clear multi-currency FX.</motion.p>

          {/* Action CTAs */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <a 
              href="#deal-room-inquiry" 
              className="w-full sm:w-auto h-[54px] px-9 rounded-full bg-[#F4F1E8] text-[#0D0F13] hover:bg-[#D9A94E] font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-xl flex items-center justify-center gap-2 hover:scale-[1.02]"
            >
              <span>Request Deal Room Access</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <button
              onClick={handleAuth}
              className="w-full sm:w-auto h-[54px] px-4 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[#F4F1E8] font-mono text-xs tracking-wider uppercase font-semibold transition-all duration-200 backdrop-blur-md flex items-center justify-center gap-2"
            >
              <Cpu className="w-4 h-4 text-[#34A87E]" />
              <span>Launch Institutional Terminal</span>
            </button>
          </motion.div>

        </div>
      </section>

      {/* 2. DYNAMIC INSTITUTIONAL METRICS SECTION */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="py-16 sm:py-20 text-white px-6 sm:px-8 w-full relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto">
          <InstitutionalMetricsDashboard />
        </div>
      </motion.section>

      {/* 3. INTERACTIVE CAPITAL ACCESS PIPELINE */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 sm:py-28 text-white px-6 sm:px-8 w-full relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#34A87E]">
              CAPITAL ACCESS PIPELINE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              From Initial Diagnostic to Multi-Exchange Settlement.
            </h2>
            <p className="text-base sm:text-lg text-[#8B98AA] leading-relaxed">Verified underwriting milestones cleared via institutional ledgers.</p>
          </div>

          <CapitalAccessPipeline onNavigateToAuth={handleAuth} />

        </div>
      </motion.section>

      {/* 4. INSTITUTIONAL SOLUTIONS (FLUID, NON-BOXED) */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 sm:py-28 text-white px-6 sm:px-8 w-full"
      >
        <div className="max-w-7xl mx-auto space-y-16">
          
          <div className="max-w-3xl space-y-4">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9A94E]">
              INVESTMENT BANKING SUITE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Purpose-built infrastructure for Pan-African treasuries.
            </h2>
            <p className="text-base sm:text-lg text-[#8B98AA] leading-relaxed">
              Scale treasury reserves on multi-currency institutional rails.
            </p>
          </div>

          {/* Fluid Solutions Grid - Non-boxed Minimalist List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10 lg:gap-16">
            {INSTITUTIONAL_SOLUTIONS.map((sol, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.1 }}
                className="space-y-3 pt-6"
              >
                <div className="flex items-baseline justify-between">
                  <span className="text-sm font-extrabold font-mono text-[#D9A94E]">
                    {sol.num}
                  </span>
                  <span className="font-mono text-xs font-bold text-[#34A87E]">
                    {sol.metrics}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-white tracking-tight">
                  {sol.title}
                </h3>

                <p className="text-sm sm:text-base text-[#8B98AA] leading-relaxed">
                  {sol.desc}
                </p>

                <ul className="space-y-2.5 pt-2">
                  {sol.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-3 text-sm text-slate-200 font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#1769FF] shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

        </div>
      </motion.section>

      {/* ========================================================================= */}
      {/* 5. GLOBAL PAYMENT & CLEARING MESH VISUALIZER: STRETCHED WORLD-CLASS        */}
      {/* ========================================================================= */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="py-16 sm:py-20 px-6 sm:px-8 max-w-7xl mx-auto w-full"
      >
        <GlobalPaymentMesh />
      </motion.section>

      {/* 6. INSTITUTIONAL CASE STUDY */}
      <motion.section 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 sm:py-28 text-white px-6 sm:px-8 w-full relative overflow-hidden"
      >
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center relative z-10">
          
          <div className="lg:col-span-7 space-y-5">
            <div className="flex items-center gap-3">
              <span className="text-[#34A87E] text-xs font-mono font-bold uppercase tracking-wider">
                TRANSACTION BRIEF • PRE-IPO EXPANSION
              </span>
            </div>

            <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight">
              &ldquo;AfriQuantX preserved $1.4M in treasury yield while syndicating our Series C secondary tranche.&rdquo;
            </h3>

            <p className="text-base sm:text-lg text-[#8B98AA] leading-relaxed">Automated Eurobond routing and order clearing yielded $1.4M+ in treasury gains.</p>

            <div className="pt-4 flex items-center gap-4 text-xs font-mono text-[#8B98AA]">
              <span className="text-white font-bold">CFO &amp; Head of Treasury</span>
              <span>•</span>
              <span>Pan-African Logistics Unicorn</span>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 rounded-xl space-y-3">
              <div className="space-y-1">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#8B98AA]">
                  TREASURY YIELD REALIZED
                </div>
                <div className="text-base font-extrabold text-[#34A87E] font-mono tracking-tight">
                  +$1,420,000
                </div>
                <div className="text-xs font-mono text-[#8B98AA]">
                  Annualized interest on Eurobond vault
                </div>
              </div>

              <div className="pt-4 space-y-1">
                <div className="text-[11px] font-mono uppercase tracking-wider text-[#8B98AA]">
                  SECONDARY TRANCHE OVERSUBSCRIPTION
                </div>
                <div className="text-sm font-extrabold text-[#D9A94E] font-mono tracking-tight">
                  3.2x Book Depth
                </div>
                <div className="text-xs font-mono text-[#8B98AA]">
                  Cleared via FIX 4.4 protocol in 4 business days
                </div>
              </div>
            </div>
          </div>

        </div>
      </motion.section>

      {/* 7. DEAL ROOM & ADVISORY APPLICATION FORM */}
      <motion.section 
        id="deal-room-inquiry"
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        className="py-20 sm:py-28 text-white px-6 sm:px-8 w-full"
      >
        <div className="max-w-4xl mx-auto space-y-8">
          
          <div className="text-center space-y-3">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#D9A94E]">
              DIRECT INSTITUTIONAL INTAKE
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-white">
              Speak with Investment Banking &amp; Treasury.
            </h2>
            <p className="text-base text-[#8B98AA]">Request underwriting, balance sheet audits, or FIX 4.4 clearing setup.</p>
          </div>

          {formSubmitted ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="p-4 rounded-xl text-center space-y-4"
            >
              <div className="w-14 h-14 rounded-full text-[#34A87E] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-sm font-extrabold text-white">
                Deal Room Request Registered
              </h4>
              <p className="text-sm text-[#8B98AA] max-w-md mx-auto">Company profile sent to Quantitative Advisory; response within 2 hours.</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-3 pt-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    CORPORATE / ENTITY NAME
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Flutterwave Group Ltd"
                    value={companyName} 
                    onChange={e => setCompanyName(e.target.value)}
                    className="w-full bg-white/10 rounded-lg px-5 py-4 text-sm text-white placeholder-[#8B98AA] focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    EXECUTIVE LEAD NAME &amp; TITLE
                  </label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Adebayo Ogunlesi, CFO"
                    value={contactName} 
                    onChange={e => setContactName(e.target.value)}
                    className="w-full bg-white/10 rounded-lg px-5 py-4 text-sm text-white placeholder-[#8B98AA] focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    INSTITUTIONAL WORK EMAIL
                  </label>
                  <input 
                    type="email" 
                    required 
                    placeholder="treasury@company.com"
                    value={workEmail} 
                    onChange={e => setWorkEmail(e.target.value)}
                    className="w-full bg-white/10 rounded-lg px-5 py-4 text-sm text-white placeholder-[#8B98AA] focus:outline-none transition-colors"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                    PRIMARY MANDATE
                  </label>
                  <select 
                    value={objective} 
                    onChange={e => setObjective(e.target.value)}
                    className="w-full bg-[#101F35] rounded-lg px-5 py-4 text-sm text-white focus:outline-none transition-colors"
                  >
                    <option>Treasury Yield &amp; FX Hedging</option>
                    <option>Pre-IPO Underwriting &amp; Syndication</option>
                    <option>Dual Cross-Listing (JSE / NGX / LSE)</option>
                    <option>Corporate ESOP &amp; Multi-Sig Accounts</option>
                    <option>Institutional DMA Market Feeds</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-mono font-bold uppercase tracking-wider text-slate-300">
                  TARGET TRANSACTION / TREASURY VOLUME
                </label>
                <select 
                  value={aumRange} 
                  onChange={e => setAumRange(e.target.value)}
                  className="w-full bg-[#101F35] rounded-lg px-5 py-4 text-sm text-white focus:outline-none transition-colors"
                >
                  <option>$500k - $2M</option>
                  <option>$2M - $10M</option>
                  <option>$10M - $50M</option>
                  <option>$50M - $250M</option>
                  <option>$250M+</option>
                </select>
              </div>

              <div className="pt-2">
                <button 
                  type="submit"
                  className="w-full py-5 rounded-full bg-[#1769FF] text-white hover:bg-[#2a77ff] font-bold text-xs uppercase tracking-wider transition-all duration-200 shadow-xl flex items-center justify-center gap-2 hover:scale-[1.01]"
                >
                  <span>Submit Confidential Mandate Inquiry</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center justify-center gap-3 text-[11px] font-mono text-[#8B98AA] pt-2">
                <div className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#34A87E]" />
                  <span>Strict NDA &amp; Non-Disclosure Protected</span>
                </div>
                <span>•</span>
                <div>SEC / Central Bank Compliant</div>
              </div>

            </form>
          )}

        </div>
      </motion.section>

      {/* ========================================================================= */}
      {/* 8. FOOTER                                                                 */}
      {/* ========================================================================= */}
      <SharedFooter onNavigatePage={onNavigatePage} onNavigateToAuth={onNavigateToAuth} />

    </div>
  );
}
