import React, { useState, useEffect, useRef } from 'react';
import { Target, TrendingUp, Briefcase, PieChart, Zap, CheckCircle2, ArrowRight, Loader2, AlertTriangle } from 'lucide-react';
import { motion } from 'motion/react';
import { generateInvestmentCopilot } from '../services/geminiService';

export function InvestmentCopilot() {
  const [aiUnavailable, setAiUnavailable] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [riskProfile, setRiskProfile] = useState('Moderate-Aggressive');
  const [showExpandedRecs, setShowExpandedRecs] = useState(false);
  const recsSectionRef = useRef<HTMLDivElement>(null);

  const fetchData = async () => {
    setLoading(true);
    const result = await generateInvestmentCopilot(riskProfile);
    if (result.ok === true) { setData(result.data); setAiUnavailable(null); }
    else { setData(null); setAiUnavailable(result.message); }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [riskProfile]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative animate-in fade-in slide-in-from-bottom-4 duration-500">
      {aiUnavailable && <p role="status" className="py-2 text-sm text-amber-300">{aiUnavailable}</p>}
      
      <div className="py-3 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-4">
          <Target className="w-6 h-6 text-indigo-400"/>
          <div>
            <p className="text-sm text-zinc-400">Personalized recommendations and portfolio optimization.</p>
          </div>
        </div>
        <div className="flex gap-2">
          <select 
            value={riskProfile}
            onChange={(e) => setRiskProfile(e.target.value)}
            className="px-4 py-2 bg-white/10 rounded-xl text-sm font-medium text-white hover:bg-white/15 transition-colors focus:outline-none cursor-pointer"
          >
            <option value="Conservative" className="bg-[#0B1A30]">Conservative</option>
            <option value="Moderate" className="bg-[#0B1A30]">Moderate</option>
            <option value="Moderate-Aggressive" className="bg-[#0B1A30]">Moderate-Aggressive</option>
            <option value="Aggressive" className="bg-[#0B1A30]">Aggressive</option>
          </select>
          <button 
            onClick={fetchData}
            disabled={loading}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-bold transition-colors flex items-center gap-2 disabled:opacity-50 cursor-pointer"
          >
            <Zap className="w-4 h-4"/>
            Generate Thesis
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-3 space-y-6 relative z-10">
        {loading ? (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <Loader2 className="w-8 h-8 text-indigo-500 animate-spin" />
            <p className="text-zinc-400 text-sm">Analyzing portfolio and market conditions...</p>
          </div>
        ) : data ? (
          <>
            {/* "What should I invest in?" Prompt */}
            <div className="py-2 relative">
              <h3 className="text-lg font-bold text-white mb-2 relative z-10">
                "What should I invest in this month?"
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed relative z-10 mb-4">
                {data.recommendation}
              </p>
              <div className="flex gap-3 relative z-10">
                <button
                  type="button"
                  onClick={() => {
                    setShowExpandedRecs(prev => !prev);
                    recsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer"
                >
                  {showExpandedRecs ?'Hide Recommendations':'View Recommendations'} <ArrowRight className="w-4 h-4"/>
                </button>
              </div>
              {showExpandedRecs && data.optimizedAllocation && (
                <div className="mt-4 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 relative z-10">
                  {data.optimizedAllocation.map((alloc: any, i: number) => (
                    <div key={i} className="py-2 flex items-center justify-between text-xs">
                      <span className="text-zinc-200 font-medium">{alloc.sector}</span>
                      <span className="font-mono font-bold text-[#00C896]">{alloc.percentage}%</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Portfolio Optimization */}
            <div ref={recsSectionRef}>
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-indigo-400"/>
                Portfolio Optimization Suggestions
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="py-2 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Current Allocation</span>
                  </div>
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden flex">
                    {data.currentAllocation?.map((alloc: any, idx: number) => (
                      <div key={idx} className={`h-full ${alloc.color}`} style={{ width:`${alloc.percentage}%`}} title={alloc.sector} />
                    ))}
                  </div>
                  <p className="text-xs text-zinc-400">
                    {data.currentAllocation?.map((a: any) => `${a.sector} (${a.percentage}%)`).join(', ')}
                  </p>
                </div>
                <div className="py-2 flex flex-col gap-3 relative">
                  <div className="flex items-center justify-between relative z-10">
                    <span className="text-xs font-medium text-indigo-300 uppercase tracking-wider">AI Optimized Allocation</span>
                    <span className="text-xs font-bold text-[#00C896] flex items-center gap-1"><TrendingUp className="w-3 h-3"/> {data.expectedYield} Expected Yield</span>
                  </div>
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden flex relative z-10">
                    {data.optimizedAllocation?.map((alloc: any, idx: number) => (
                      <div key={idx} className={`h-full ${alloc.color}`} style={{ width:`${alloc.percentage}%`}} title={alloc.sector} />
                    ))}
                  </div>
                  <p className="text-xs text-zinc-400 relative z-10">
                    {data.optimizedAllocation?.map((a: any) => `${a.sector} (${a.percentage}%)`).join(', ')}
                  </p>
                </div>
              </div>
            </div>

            {/* Auto-Generated Investment Thesis */}
            <div>
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <Briefcase className="w-4 h-4 text-zinc-400"/>
                Auto-Generated Investment Thesis
              </h3>
              <div className="space-y-4">
                {data.theses?.map((thesis: any, idx: number) => (
                  <div key={idx} className="py-2 transition-colors cursor-pointer group">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-white font-bold text-md group-hover:text-indigo-400 transition-colors">{thesis.title}</h4>
                      <span className="text-indigo-400 text-[10px] font-bold uppercase tracking-wider">
                        {thesis.confidence} Conviction
                      </span>
                    </div>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-zinc-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-[#00C896]"/> AI Validated
                      </span>
                      <span className="text-xs text-zinc-500">{thesis.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 gap-4">
            <AlertTriangle className="w-8 h-8 text-[#FF3B3B]"/>
            <p className="text-zinc-400 text-sm">Failed to load investment recommendations.</p>
          </div>
        )}
      </div>
    </div>
  );
}
