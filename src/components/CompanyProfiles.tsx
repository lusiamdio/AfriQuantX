import React, { useState, useEffect } from 'react';
import { Building2, TrendingUp, AlertTriangle, FileText, Activity, Users, Globe, Database, Shield, Search, Loader2 } from 'lucide-react';
import { motion } from 'motion/react';
import { generateCompanyProfile } from '../services/geminiService';

interface ProfileData {
  overview: string;
  financialHealth: string;
  riskAnalysis: string;
  recentDevelopments: string[];
}

export function CompanyProfiles() {
  const [aiUnavailable, setAiUnavailable] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState('Naspers');
  const [searchInput, setSearchInput] = useState('');
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [watchlist, setWatchlist] = useState<string[]>([]);
  const isWatchlisted = watchlist.includes(companyName);

  const fetchProfile = async (name: string) => {
    setIsLoading(true);
    const data = await generateCompanyProfile(name);
    if (data.ok === true) { setProfile(data.data); setAiUnavailable(null); }
    else setAiUnavailable(data.message);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchProfile(companyName);
  }, [companyName]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setCompanyName(searchInput.trim());
      setSearchInput('');
    }
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden relative animate-in fade-in slide-in-from-bottom-4 duration-500">
      {aiUnavailable && <p role="status" className="py-2 text-sm text-amber-300">{aiUnavailable}</p>}
      
      <div className="py-3 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative z-10">
        <div className="flex items-center gap-3">
          <Building2 className="w-6 h-6 text-[#0066FF]"/>
          <div>
            <span className="text-xs text-zinc-400 font-medium tracking-wide uppercase">Company Profile</span>
          </div>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          <form onSubmit={handleSearch} className="relative flex-1 md:w-64">
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search company..."
              className="w-full bg-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-zinc-400 focus:outline-none"
            />
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2"/>
          </form>
          <button 
            type="button"
            onClick={() => setWatchlist(prev => prev.includes(companyName) ? prev.filter(c => c !== companyName) : [...prev, companyName])}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${ isWatchlisted ?'bg-emerald-600 text-white hover:bg-emerald-500' : 'bg-[#1769FF] hover:bg-blue-500 text-white'}`}
          >
            {isWatchlisted ? 'In Watchlist ✓' : 'Add to Watchlist'}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-3 space-y-6 relative z-10">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center h-64 text-zinc-400">
            <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#0066FF]" />
            <p>Generating comprehensive profile for {companyName}...</p>
          </div>
        ) : profile ? (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="py-2 flex flex-col gap-2">
                <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-[#00C896]"/>
                  Financial Health
                </span>
                <p className="text-sm text-white mt-1 leading-relaxed">{profile.financialHealth}</p>
              </div>
              <div className="py-2 flex flex-col gap-2">
                <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                  <Globe className="w-4 h-4 text-[#0066FF]"/>
                  Market Position
                </span>
                <p className="text-sm text-white mt-1 leading-relaxed">{profile.overview}</p>
              </div>
              <div className="py-2 flex flex-col gap-2">
                <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-[#FF3B3B]"/>
                  Risk Analysis
                </span>
                <p className="text-sm text-white mt-1 leading-relaxed">{profile.riskAnalysis}</p>
              </div>
            </div>

            {/* AI Summary */}
            <div className="py-2 relative">
              <h3 className="text-sm font-bold text-white mb-3 flex items-center gap-2 relative z-10">
                <Database className="w-4 h-4 text-[#0066FF]"/>
                AI Deep-Dive Summary
              </h3>
              <p className="text-sm text-zinc-300 leading-relaxed relative z-10">
                {profile.overview}
              </p>
              <div className="mt-3 flex gap-2 relative z-10">
                <span className="text-[10px] text-zinc-400 flex items-center gap-1">
                  <FileText className="w-3 h-3"/> Source: AI Generated Analysis
                </span>
              </div>
            </div>

            {/* Recent Filings & Transcripts */}
            <div>
              <h3 className="text-sm font-bold text-white mb-4 flex items-center gap-2">
                <FileText className="w-4 h-4 text-zinc-400"/>
                Recent Developments
              </h3>
              <div className="space-y-2">
                {profile.recentDevelopments.map((doc, idx) => (
                  <div key={idx} className="py-2.5 rounded-xl hover:bg-white/5 transition-colors flex items-center justify-between group cursor-pointer">
                    <div className="flex items-center gap-3">
                      <FileText className="w-4 h-4 text-[#0066FF]"/>
                      <div>
                        <div className="text-sm font-medium text-white group-hover:text-[#0066FF] transition-colors">{doc}</div>
                        <div className="text-xs text-zinc-500">Recent</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-zinc-400">
            <p>Failed to load profile. Please try again.</p>
          </div>
        )}
      </div>
    </div>
  );
}
