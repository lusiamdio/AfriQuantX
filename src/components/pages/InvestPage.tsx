import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  TrendingUp, ShieldCheck, Zap, ArrowRight, CheckCircle2, 
  BarChart3, PieChart, Lock, UserCheck, Wallet, Activity, Compass, Flame
} from 'lucide-react';
import { SharedFooter } from './SharedFooter';
import { HeroVideoBackground } from '../ui/HeroVideoBackground';
import { PlatformVideoPlayerSection } from '../ui/PlatformVideoPlayerSection';
import { 
  KineticWordReveal, 
  TextMorph, 
  AnimatedQuoteCarousel, 
  TypewriterText,
  KineticCharacterStagger 
} from '../ui/KineticTypography';

interface InvestPageProps {
  onNavigatePage: (page: string) => void;
  onNavigateToAuth?: () => void;
}

const JOURNEY_STEPS = [
  { step: '01', title: 'Create Account', desc: 'Register in under 90 seconds with instant mobile verification.', icon: UserCheck },
  { step: '02', title: 'Verify Identity', desc: 'Seamless AI KYC matching passkeys and national credentials.', icon: Lock },
  { step: '03', title: 'Deposit Funds', desc: 'Fund in local currency (NGN, KES, ZAR, EUR, USD) with zero deposit fees.', icon: Wallet },
  { step: '04', title: 'Select Strategy', desc: 'Choose long-term blue chips, pre-IPO tech, or automated AQEI bots.', icon: Compass },
  { step: '05', title: 'Track & Compounding', desc: 'Real-time 410ns tick reporting with automated dividend reinvestment.', icon: Activity }
];

const INVESTMENT_TYPES = [
  {
    title: 'Long-Term Compound Growth',
    target: '12-16% Annual Return',
    desc: 'Diversified baskets of Pan-African banking leaders, telcos, and infrastructure operators.',
    tag: 'Low Volatility',
    color: 'text-[#00C805]'
  },
  {
    title: 'High Yield Dividend Vaults',
    target: '9.4% Quarterly Dividend Yield',
    desc: 'High-payout dividend stocks and Eurobonds distributing passive quarterly cash returns.',
    tag: 'Passive Cash Flow',
    color: 'text-blue-400'
  },
  {
    title: 'Pre-IPO Tech Unicorns',
    target: '35%+ Target Capital Gain',
    desc: 'Secondary share allocations in Paystack, Flutterwave, and Moniepoint prior to NYSE listing.',
    tag: 'High Growth',
    color: 'text-amber-400'
  },
  {
    title: 'AQEI AI Autonomous Bot',
    target: '24/7 Arbitrage Execution',
    desc: 'Self-adjusting high-frequency neural algorithms capitalizing on cross-market pricing deltas.',
    tag: 'Automated AI',
    color: 'text-[#D5FF2F]'
  }
];

export function InvestPage({ onNavigatePage, onNavigateToAuth }: InvestPageProps) {
  // Compound Calculator State
  const [monthlyContribution, setMonthlyContribution] = useState<number>(300);
  const [years, setYears] = useState<number>(5);
  const [expectedRate, setExpectedRate] = useState<number>(14);

  // Math for Compound Growth
  const calculateTotal = () => {
    const r = expectedRate / 100 / 12;
    const n = years * 12;
    let balance = 0;
    for (let i = 0; i < n; i++) {
      balance = (balance + monthlyContribution) * (1 + r);
    }
    return Math.round(balance);
  };

  return (
    <div className="min-h-screen bg-[#071426] text-white font-sans selection:bg-[#D5FF2F] selection:text-[#071426]">
      
      {/* 1. HERO SECTION WITH YOUTUBE VIDEO BACKGROUND */}
      <section className="relative pt-32 pb-20 px-3.5 lg:px-5 max-w-[1280px] mx-auto text-center space-y-4 overflow-hidden">
        <HeroVideoBackground videoId="LXb3EKWsInQ" overlayOpacity={0.88} darkMode={true} />

        

        <p className="text-xs text-[#8B98AA] w-full leading-relaxed">
          Build long-term wealth across African markets with automated risk controls.
        </p>

        <div className="pt-4 flex justify-center gap-4">
          <button 
            onClick={onNavigateToAuth}
            className="h-[52px] px-9 rounded-full bg-white text-[#071426] hover:bg-[#D5FF2F] hover:text-black font-semibold text-base transition-all flex items-center gap-2 group"
          >
            <span>Start Investing</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        {/* Platform Video Showcase */}
        <div className="pt-6 w-full">
          <PlatformVideoPlayerSection title="Investment Platform Video Tour" />
        </div>
      </section>

      {/* 2. INVESTMENT JOURNEY TIMELINE */}
      <section className="py-8 px-3.5 lg:px-5">
        <div className="max-w-[1280px] mx-auto space-y-5">
          <div className="text-center w-full space-y-3">
            <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#8B98AA]">FIVE SIMPLE STEPS</span>
            
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
            {JOURNEY_STEPS.map((step, idx) => {
              const Icon = step.icon;
              return (
                <div 
                  key={idx} 
                  className="rounded-lg p-3.5 hover:-translate-y-2 transition-all duration-300 space-y-4 relative"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-[#00C805] px-2.5 py-1 rounded-full">
                      STEP {step.step}
                    </span>
                    <Icon className="w-5 h-5 text-[#8B98AA]" />
                  </div>
                  <h3 className="text-lg font-bold text-white">{step.title}</h3>
                  <p className="text-xs text-[#8B98AA] leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. INVESTMENT TYPES CARDS */}
      <section className="py-6 sm:py-8 px-3.5 lg:px-5 max-w-[1280px] mx-auto space-y-14">
        <div className="text-center w-full space-y-3">
          <span className="text-xs font-mono font-bold uppercase tracking-widest text-[#8B98AA]">DIVERSIFIED STRATEGIES</span>
          
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {INVESTMENT_TYPES.map((inv, idx) => (
            <div 
              key={idx} 
              className="rounded-xl p-4 transition-all duration-300 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className={`font-mono font-bold text-xs uppercase tracking-wider ${inv.color}`}>
                  {inv.tag}
                </span>
                <span className="text-sm font-mono font-bold text-[#00C805]">{inv.target}</span>
              </div>
              <h3 className="text-sm font-bold text-white">{inv.title}</h3>
              <p className="text-sm text-[#8B98AA] leading-relaxed">{inv.desc}</p>
              <div className="pt-2">
                <button 
                  onClick={onNavigateToAuth}
                  className="inline-flex items-center gap-2 text-sm font-bold text-white hover:text-[#00C805] transition-colors"
                >
                  <span>Select Strategy</span> <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. PORTFOLIO COMPOUNDING CALCULATOR */}
      <section className="py-8 text-white px-3.5 lg:px-5">
        <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          
          <div className="lg:col-span-6 space-y-3">
            <span className="text-xs font-mono font-bold text-[#D5FF2F] uppercase tracking-widest">COMPOUND CALCULATOR</span>
            
            <p className="text-[#8B98AA] text-base leading-relaxed">
              Consistent deposits into African assets compound long-term returns.
            </p>

            <div className="space-y-3 pt-4 font-mono text-sm">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#8B98AA]">MONTHLY CONTRIBUTION</span>
                  <span className="text-[#D5FF2F] font-bold">${monthlyContribution}/mo</span>
                </div>
                <input 
                  type="range" min="50" max="2500" step="50" 
                  value={monthlyContribution} 
                  onChange={(e) => setMonthlyContribution(Number(e.target.value))}
                  className="w-full accent-[#00C805] bg-white/20 h-2 rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#8B98AA]">TIME HORIZON (YEARS)</span>
                  <span className="text-white font-bold">{years} Years</span>
                </div>
                <input 
                  type="range" min="1" max="15" step="1" 
                  value={years} 
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full accent-[#00C805] bg-white/20 h-2 rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-[#8B98AA]">EXPECTED ANNUAL RETURN</span>
                  <span className="text-[#00C805] font-bold">{expectedRate}% APY</span>
                </div>
                <input 
                  type="range" min="6" max="24" step="1" 
                  value={expectedRate} 
                  onChange={(e) => setExpectedRate(Number(e.target.value))}
                  className="w-full accent-[#00C805] bg-white/20 h-2 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 rounded-xl p-4 text-center space-y-3">
            <span className="text-xs font-mono text-[#8B98AA] uppercase tracking-widest">PROJECTED FUTURE PORTFOLIO</span>
            <div className="text-base font-extrabold text-[#D5FF2F] font-mono tracking-tight">
              ${calculateTotal().toLocaleString()}
            </div>
            <p className="text-xs text-[#8B98AA] font-mono">
              Total Principal Invested: ${ (monthlyContribution * years * 12).toLocaleString() } • Interest Gained: ${ (calculateTotal() - (monthlyContribution * years * 12)).toLocaleString() }
            </p>
            <div className="pt-4">
              <button 
                onClick={onNavigateToAuth}
                className="w-full py-4 rounded-full bg-[#00C805] hover:bg-[#D5FF2F] text-black font-bold text-sm uppercase tracking-wider transition-all"
              >
                Start This Plan Now
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* FOOTER */}
      <SharedFooter onNavigatePage={onNavigatePage} onNavigateToAuth={onNavigateToAuth} />

    </div>
  );
}
