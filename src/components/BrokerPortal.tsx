import React, { useEffect, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileCheck2,
  MessageSquare,
  Send,
  ShieldCheck,
  TrendingUp,
  Users,
} from 'lucide-react';
import { INITIAL_BROKERS, type BrokerMember, type ListingSegment } from '../lib/exchangeData';

interface BrokerPortalProps {
  onNavigateTab?: (tab: string) => void;
}

const BROKERS_STORAGE_KEY = 'aqx_broker_members_v1';
const BROKER_MESSAGES_STORAGE_KEY = 'aqx_broker_messages_v1';

const DEFAULT_BROKER_MESSAGES = [
  {
    id: 'msg-1',
    sender: 'Exchange Clearing Operations',
    time: '10:05 UTC',
    body: 'FIX 4.4 Drop-Copy and T+0 settlement reconciliation report for December 12 is published.',
  },
  {
    id: 'msg-2',
    sender: 'Market Surveillance Desk',
    time: '11:32 UTC',
    body: 'Reminder: Updated intraday order-to-trade threshold telemetry takes effect next Monday.',
  },
];

const ADMISSION_STEPS = [
  {
    step: '01. Regulatory License & Capital Adequacy',
    desc: 'Provide home regulator broker-dealer authorization (FSCA, SEC Nigeria, CMA Kenya, FCA) and audited Tier-1 net capital proof.',
  },
  {
    step: '02. Clearing & Settlement Rail Onboarding',
    desc: 'Complete CSD/depository custody linking, T+0/T+2 liquidity prefunding checks, and FIX 4.4 / REST API conformance testing.',
  },
  {
    step: '03. Surveillance & Compliance Certification',
    desc: 'Pass automated pre-trade risk limit, AML/KYC client segregation, and spoofing telemetry integration checks.',
  },
  {
    step: '04. Exchange Committee Admission',
    desc: 'Receive Exchange Trading Member code, connect client sub-accounts, and activate live order routing across selected boards.',
  },
];

export function BrokerPortal({ onNavigateTab }: BrokerPortalProps) {
  const [brokers, setBrokers] = useState<BrokerMember[]>(() => {
    try {
      const saved = localStorage.getItem(BROKERS_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_BROKERS;
  });
  const [activeTab, setActiveTab] = useState<'directory' | 'workspace' | 'admission' | 'messages'>('directory');

  // Broker onboarding application form
  const [firmName, setFirmName] = useState('');
  const [licenseId, setLicenseId] = useState('');
  const [jurisdiction, setJurisdiction] = useState('South Africa · JSE / FSCA');
  const [tier, setTier] = useState<BrokerMember['tier']>('Broker-Dealer');
  const [contactEmail, setContactEmail] = useState('');
  const [appNotice, setAppNotice] = useState<string | null>(null);

  // Admin communication thread
  const [messageText, setMessageText] = useState('');
  const [messages, setMessages] = useState(() => {
    try {
      const saved = localStorage.getItem(BROKER_MESSAGES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_BROKER_MESSAGES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(BROKERS_STORAGE_KEY, JSON.stringify(brokers));
    } catch {
      // ignore storage errors
    }
  }, [brokers]);

  useEffect(() => {
    try {
      localStorage.setItem(BROKER_MESSAGES_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // ignore storage errors
    }
  }, [messages]);

  const handleSubmitBrokerApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firmName.trim() || !licenseId.trim() || !contactEmail.trim()) return;
    const newBroker: BrokerMember = {
      id: `brk-${Date.now()}`,
      name: firmName.trim(),
      firmCode: `${firmName.trim().slice(0, 3).toUpperCase()}-MEM-${Math.floor(100 + Math.random() * 899)}`,
      licenseNumber: licenseId.trim(),
      jurisdiction,
      tier,
      status: 'Under Review',
      segments: ['Main Board', 'SME Growth Market'] as ListingSegment[],
      monthlyVolumeUsdM: 0,
      settlementRatePct: 100,
      complianceScore: 95,
      activeClients: 0,
      contactEmail: contactEmail.trim(),
    };
    setBrokers((prev) => [newBroker, ...prev]);
    setAppNotice(`Application submitted for ${newBroker.name} (${newBroker.firmCode}). Assigned to Member Admissions Committee.`);
    setFirmName('');
    setLicenseId('');
    setContactEmail('');
    setActiveTab('directory');
  };

  const handleSendAdminMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;
    setMessages((prev) => [
      {
        id: `msg-${Date.now()}`,
        sender: 'Authorised Trading Member',
        time: new Date().toISOString().slice(11, 16) + ' UTC',
        body: messageText.trim(),
      },
      ...prev,
    ]);
    setMessageText('');
  };

  return (
    <div className="min-h-screen bg-[#071426] text-slate-100 pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-4">
          <div className="space-y-1.5">
            <p className="text-xs font-mono text-emerald-400">
              Authorised Trading Members, Investment Firms & Clearing Brokers
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Broker & Trading Member Portal
            </h1>
            <p className="text-sm text-[#8B98AA] max-w-2xl">
              Licensed member verification, client execution supervision, T+0/T+2 settlement reporting, and transparent admission onboarding.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onNavigateTab?.('trading')}
              className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              Order Execution Desk
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('admission')}
              className="px-4 py-2 rounded-lg bg-[#D9A94E] hover:bg-[#e5b75f] text-[#0D0F13] text-xs font-bold cursor-pointer"
            >
              Apply as Trading Member
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg w-fit">
          {[
            { id: 'directory', label: 'Licensed Broker Directory' },
            { id: 'workspace', label: 'Member Dashboard, Settlement & Fees' },
            { id: 'admission', label: 'Member Admission & Onboarding' },
            { id: 'messages', label: 'Exchange Admin Comms' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id as typeof activeTab)}
              className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                activeTab === item.id ? 'bg-white text-slate-950' : 'text-[#8B98AA] hover:text-white'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {appNotice && (
          <div
            role="status"
            className="p-3 rounded-lg text-emerald-300 text-xs flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{appNotice}</span>
          </div>
        )}

        {/* Directory View */}
        {activeTab === 'directory' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {brokers.map((broker) => (
              <div
                key={broker.id}
                className="rounded-xl p-5 space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-mono text-[#8B98AA]">
                      {broker.firmCode} · {broker.licenseNumber}
                    </div>
                    <h2 className="text-base font-bold text-white mt-0.5">{broker.name}</h2>
                    <p className="text-xs text-[#8B98AA]">
                      {broker.tier} · {broker.jurisdiction}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold ${
                      broker.status === 'Active' ? 'text-emerald-400' : 'text-amber-400'
                    }`}
                  >
                    {broker.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-3 text-xs font-mono tabular-nums">
                  <div>
                    <span className="font-sans text-[#8B98AA] block">Monthly Volume</span>
                    <span className="font-bold text-white">${broker.monthlyVolumeUsdM.toFixed(1)}M</span>
                  </div>
                  <div>
                    <span className="font-sans text-[#8B98AA] block">Settlement Rate</span>
                    <span className="font-bold text-emerald-400">{broker.settlementRatePct}%</span>
                  </div>
                  <div>
                    <span className="font-sans text-[#8B98AA] block">Compliance Score</span>
                    <span className="font-bold text-white">{broker.complianceScore}/100</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 text-xs text-[#8B98AA]">
                  <span className="truncate">{broker.segments.join(' · ')}</span>
                  <span className="font-mono text-slate-300 shrink-0">{broker.activeClients} clients</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Trading Member Workspace */}
        {activeTab === 'workspace' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                { label: 'Active Client Sub-Accounts', value: '15,160', note: 'KYC/KYB Verified' },
                { label: '30-Day Routed Turnover', value: '$4.49B', note: 'Multi-Board' },
                { label: 'Clearing Settlement Match', value: '99.96%', note: 'T+0 / T+2 DVP' },
                { label: 'Accrued Member Commission', value: '$1.84M', note: 'Billed Monthly' },
              ].map((m) => (
                <div
                  key={m.label}
                  className="rounded-lg p-4 space-y-1"
                >
                  <span className="text-xs text-[#8B98AA] block">{m.label}</span>
                  <span className="text-xl font-bold font-mono tabular-nums text-white block">
                    {m.value}
                  </span>
                  <span className="text-[11px] font-mono text-emerald-400 block">{m.note}</span>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-emerald-400" />
                  Settlement & Commission Statements
                </h2>
                <div className="text-xs font-mono tabular-nums">
                  {[
                    { id: 'STL-2026-12A', period: 'Dec 01 – Dec 12', volume: '$1,420.5M', fee: '$426,150', status: 'Settled' },
                    { id: 'STL-2026-11B', period: 'Nov 16 – Nov 30', volume: '$1,310.2M', fee: '$393,060', status: 'Settled' },
                    { id: 'STL-2026-11A', period: 'Nov 01 – Nov 15', volume: '$1,185.0M', fee: '$355,500', status: 'Settled' },
                  ].map((s) => (
                    <div key={s.id} className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-white">{s.id}</div>
                        <div className="text-[#8B98AA]">{s.period}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-white">{s.volume}</div>
                        <div className="text-emerald-400">Fee: {s.fee} ({s.status})</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl p-5 space-y-3">
                <h2 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#D9A94E]" />
                  Regulatory Compliance Submissions
                </h2>
                <div className="text-xs">
                  {[
                    { name: 'Monthly Capital Adequacy & Net Liquid Assets', due: '2026-12-31', state: 'Submitted & Verified' },
                    { id: '2', name: 'Client Money Segregation Reconciliation', due: '2026-12-15', state: 'Passed Daily Check' },
                    { name: 'Algorithmic Order-to-Trade Audit Pack', due: '2026-12-20', state: 'Scheduled' },
                  ].map((item) => (
                    <div key={item.name} className="py-3 flex items-center justify-between gap-2">
                      <div>
                        <div className="font-semibold text-white">{item.name}</div>
                        <div className="text-[#8B98AA] font-mono">Due {item.due}</div>
                      </div>
                      <span className="font-mono text-emerald-400 shrink-0">{item.state}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Member Admission & Application */}
        {activeTab === 'admission' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-6 rounded-xl p-5 space-y-4">
              <h2 className="text-base font-bold text-white">
                Trading Member Admission Process
              </h2>
              <div className="space-y-4">
                {ADMISSION_STEPS.map((s) => (
                  <div key={s.step} className="p-3.5 rounded-lg space-y-1">
                    <h3 className="text-xs font-bold text-[#D9A94E]">{s.step}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{s.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <form
              onSubmit={handleSubmitBrokerApp}
              className="lg:col-span-6 rounded-xl p-5 space-y-4"
            >
              <h2 className="text-base font-bold text-white">
                Broker Registration & Licensing Application
              </h2>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="text-[#8B98AA] mb-1 block">Brokerage / Investment Firm Name</label>
                  <input
                    required
                    value={firmName}
                    onChange={(e) => setFirmName(e.target.value)}
                    placeholder="e.g. Horizon Pan-African Securities Ltd"
                    className="w-full bg-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder-[#8B98AA] focus:outline-none focus:ring-2 focus:ring-[#D9A94E]"
                  />
                </div>
                <div>
                  <label className="text-[#8B98AA] mb-1 block">Primary Regulator License Number</label>
                  <input
                    required
                    value={licenseId}
                    onChange={(e) => setLicenseId(e.target.value)}
                    placeholder="e.g. SEC-NG-BD-2026-081 / FSCA-FSP-9910"
                    className="w-full bg-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder-[#8B98AA] font-mono focus:outline-none focus:ring-2 focus:ring-[#D9A94E]"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[#8B98AA] mb-1 block">Jurisdiction</label>
                    <input
                      value={jurisdiction}
                      onChange={(e) => setJurisdiction(e.target.value)}
                      className="w-full bg-white/10 rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#D9A94E]"
                    />
                  </div>
                  <div>
                    <label className="text-[#8B98AA] mb-1 block">Membership Tier</label>
                    <select
                      value={tier}
                      onChange={(e) => setTier(e.target.value as BrokerMember['tier'])}
                      className="w-full bg-white/10 rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#D9A94E]"
                    >
                      <option value="Broker-Dealer" className="bg-[#071426]">Broker-Dealer</option>
                      <option value="Clearing & Execution Member" className="bg-[#071426]">Clearing & Execution Member</option>
                      <option value="Institutional Liquidity Provider" className="bg-[#071426]">Institutional Liquidity Provider</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-[#8B98AA] mb-1 block">Compliance Officer Email</label>
                  <input
                    required
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    placeholder="compliance@brokerage-firm.com"
                    className="w-full bg-white/10 rounded-lg px-3.5 py-2.5 text-white placeholder-[#8B98AA] focus:outline-none focus:ring-2 focus:ring-[#D9A94E]"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-lg bg-[#D9A94E] hover:bg-[#e5b75f] text-[#0D0F13] text-xs font-bold transition-colors cursor-pointer"
              >
                Submit Member Admission Application
              </button>
            </form>
          </div>
        )}

        {/* Secure Communication with Exchange Administrators */}
        {activeTab === 'messages' && (
          <div className="rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#D9A94E]" />
              Secure Dispatch with Exchange Admissions & Clearing Administrators
            </h2>

            <form onSubmit={handleSendAdminMessage} className="flex gap-2">
              <input
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Send settlement query, fee schedule question, or compliance update..."
                className="flex-1 bg-white/10 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-[#8B98AA] focus:outline-none focus:ring-2 focus:ring-[#D9A94E]"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#D9A94E] hover:bg-[#e5b75f] text-[#0D0F13] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                Send
              </button>
            </form>

            <div className="space-y-2">
              {messages.map((m) => (
                <div key={m.id} className="p-3 rounded-lg text-xs space-y-1">
                  <div className="flex justify-between font-mono text-[11px] text-[#8B98AA]">
                    <span className="text-white font-semibold">{m.sender}</span>
                    <span>{m.time}</span>
                  </div>
                  <p className="text-slate-300">{m.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
