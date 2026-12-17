import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileCheck,
  Gavel,
  Lock,
  PauseCircle,
  PlayCircle,
  Shield,
  ShieldAlert,
} from 'lucide-react';
import {
  INITIAL_BROKERS,
  INITIAL_SURVEILLANCE_ALERTS,
  LISTED_SECURITIES,
  type SurveillanceAlert,
} from '../lib/exchangeData';

interface ExchangeRegulationHubProps {
  setActiveTab: (tab: string, opts?: { companyId?: string | null }) => void;
  onSelectCompany?: (tickerOrId: string) => void;
}

const RULEBOOK_DOCUMENTS = [
  {
    code: 'AQX-RB-2026',
    title: 'AfriQuantX Listing Requirements & Continuous Disclosure Rulebook',
    updated: '2026-11-15',
    scope: 'Main Board · AIM · SME Growth · Corporate & Sovereign Bonds',
  },
  {
    code: 'AQX-SURV-09',
    title: 'Market Surveillance, Wash-Trade & Spoofing Enforcement Directive',
    updated: '2026-12-05',
    scope: 'All Trading Members & Algorithmic Order Flow',
  },
  {
    code: 'AQX-AML-04',
    title: 'FATF & Multi-Jurisdiction KYC/KYB Clearing & Settlement Standards',
    updated: '2026-10-28',
    scope: 'Clearing Members, Custodians & Accredited Issuers',
  },
  {
    code: 'AQX-RWA-02',
    title: 'SPV Insolvency Ring-Fencing & ERC-3643 Allowlist Governance Policy',
    updated: '2026-09-30',
    scope: 'Tokenised Real-World Asset Issuers',
  },
];

export const ExchangeRegulationHub: React.FC<ExchangeRegulationHubProps> = ({
  setActiveTab,
  onSelectCompany,
}) => {
  const [alerts, setAlerts] = useState<SurveillanceAlert[]>(INITIAL_SURVEILLANCE_ALERTS);
  const [suspendedTickers, setSuspendedTickers] = useState<Record<string, boolean>>({});
  const [auditEntries, setAuditEntries] = useState<
    Array<{ id: string; time: string; actor: string; action: string }>
  >([
    {
      id: 'AUD-901',
      time: '2026-12-12 13:14:22 UTC',
      actor: 'Market Integrity Engine',
      action: 'Flagged abnormal 4.2x pre-announcement turnover in KLHR for officer review',
    },
    {
      id: 'AUD-900',
      time: '2026-12-12 11:46:08 UTC',
      actor: 'D. Falola (Surveillance)',
      action: 'Escalated MNPAY layering alert SURV-8839 to SEC/NGX joint desk',
    },
  ]);

  const appendAudit = (action: string) => {
    setAuditEntries((prev) => [
      {
        id: `AUD-${902 + prev.length}`,
        time: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
        actor: 'Compliance Supervisor',
        action,
      },
      ...prev,
    ]);
  };

  const handleAlertAction = (id: string, nextStatus: SurveillanceAlert['status']) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, status: nextStatus } : a)));
    appendAudit(`Updated case ${id} status to "${nextStatus}"`);
  };

  const handleToggleSuspension = (ticker: string) => {
    setSuspendedTickers((prev) => {
      const next = !prev[ticker];
      appendAudit(
        next
          ? `Placed precautionary regulatory trading halt on ${ticker}`
          : `Lifted trading halt and resumed continuous matching on ${ticker}`
      );
      return { ...prev, [ticker]: next };
    });
  };

  const handleDownloadRulebook = (doc: (typeof RULEBOOK_DOCUMENTS)[number]) => {
    const content = [
      `AFRIQUANTX REGULATORY REPOSITORY`,
      `Document Code: ${doc.code}`,
      `Effective Date: ${doc.updated}`,
      `Jurisdictional Scope: ${doc.scope}`,
      ``,
      `Title: ${doc.title}`,
      ``,
      `Summary: Establishes mandatory pre-trade risk controls, continuous disclosure timelines (within 30 minutes of material event confirmation), insider blackout periods, and immutable settlement audit retention across AfriQuantX markets.`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${doc.code}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const openAlertsCount = alerts.filter((a) => a.status !== 'Resolved').length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <header className="rounded-xl p-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">
              Market Regulation & Automated Surveillance
            </div>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Regulatory Compliance, Market Surveillance & Rulebook
            </h1>
            <p className="mt-2 max-w-3xl text-sm text-[#8B98AA]">
              Real-time anomaly detection, insider-window enforcement, spoofing prevention, precautionary trading halts, and immutable audit trails safeguarding market integrity across all African listing segments.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('news')}
              className="rounded-lg bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15"
            >
              Regulatory Notices
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('brokers')}
              className="rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#071426] hover:bg-slate-200"
            >
              Broker Supervision
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="mt-6 grid grid-cols-2 gap-3 pt-5 sm:grid-cols-4">
          <div className="rounded-lg p-3.5">
            <div className="text-xs text-[#8B98AA]">Orders Monitored (24h)</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-white">1,482,910</div>
          </div>
          <div className="rounded-lg p-3.5">
            <div className="text-xs text-[#8B98AA]">Active Surveillance Cases</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-rose-400">{openAlertsCount}</div>
          </div>
          <div className="rounded-lg p-3.5">
            <div className="text-xs text-[#8B98AA]">Issuer Disclosure SLA</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-400">99.4%</div>
          </div>
          <div className="rounded-lg p-3.5">
            <div className="text-xs text-[#8B98AA]">Active Halted Tickers</div>
            <div className="mt-1 font-mono text-xl font-bold tabular-nums text-white">
              {Object.values(suspendedTickers).filter(Boolean).length}
            </div>
          </div>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Surveillance Cases & Anomaly Queue */}
        <section className="space-y-4 lg:col-span-7">
          <div className="rounded-xl p-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 text-rose-400" />
                <h2 className="text-base font-bold text-white">
                  Real-Time Surveillance Alerts & Anomaly Queue
                </h2>
              </div>
              <span className="text-xs font-medium text-[#8B98AA]">AI Anomaly Detection + Human Sign-Off</span>
            </div>

            <div className="mt-4 space-y-3">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-lg p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-white">{alert.id}</span>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() =>
                          onSelectCompany
                            ? onSelectCompany(alert.ticker)
                            : setActiveTab('company-profile', { companyId: alert.ticker })
                        }
                        className="font-mono font-bold text-amber-400 hover:underline"
                      >
                        {alert.ticker}
                      </button>
                      <span>·</span>
                      <span
                        className={`font-bold ${
                          alert.severity === 'Critical'
                            ? 'text-rose-400'
                            : alert.severity === 'High'
                              ? 'text-amber-400'
                              : 'text-slate-300'
                        }`}
                      >
                        {alert.severity} Severity
                      </span>
                    </div>
                    <span className="font-mono tabular-nums text-[#8B98AA]">{alert.timestamp}</span>
                  </div>

                  <div className="mt-1.5 text-sm font-bold text-white">{alert.type}</div>
                  <p className="mt-1 text-xs leading-relaxed text-[#8B98AA]">{alert.details}</p>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-2 pt-2.5 text-xs">
                    <span className="text-[#8B98AA]">
                      Status: <strong className="text-white">{alert.status}</strong> · {alert.assignedOfficer}
                    </span>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleAlertAction(alert.id, 'Escalated to Regulator')}
                        className="rounded bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                      >
                        Escalate
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAlertAction(alert.id, 'Resolved')}
                        className="rounded bg-white px-2.5 py-1 text-xs font-semibold text-[#071426] hover:bg-slate-200"
                      >
                        Resolve
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Issuer & Broker Supervision Matrix */}
          <div className="rounded-xl p-5">
            <div className="flex items-center gap-2">
              <Gavel className="h-4 w-4 text-slate-300" />
              <h2 className="text-base font-bold text-white">
                Broker & Trading Member Compliance Scorecards
              </h2>
            </div>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[#8B98AA]">
                  <tr>
                    <th className="py-2 pr-3 font-semibold">Member Firm</th>
                    <th className="py-2 px-3 font-semibold">License</th>
                    <th className="py-2 px-3 text-right font-semibold">Settlement Rate</th>
                    <th className="py-2 pl-3 text-right font-semibold">Compliance Score</th>
                  </tr>
                </thead>
                <tbody>
                  {INITIAL_BROKERS.map((b) => (
                    <tr key={b.id}>
                      <td className="py-2.5 pr-3 font-semibold text-white">{b.name}</td>
                      <td className="py-2.5 px-3 font-mono text-[#8B98AA]">{b.licenseNumber}</td>
                      <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-400">
                        {b.settlementRatePct.toFixed(2)}%
                      </td>
                      <td className="py-2.5 pl-3 text-right font-mono font-bold tabular-nums text-white">
                        {b.complianceScore}/100
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Right Column: Trading Suspensions, Audit Trail, Rulebook */}
        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-xl p-5">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-400" />
              <h2 className="text-base font-bold text-white">
                Trading Suspension & Circuit Breaker Control
              </h2>
            </div>
            <p className="mt-1 text-xs text-[#8B98AA]">
              Monitor order book integrity and trigger precautionary halts pending issuer clarifications.
            </p>
            <div className="mt-3">
              {LISTED_SECURITIES.slice(0, 6).map((sec) => {
                const isHalted = Boolean(suspendedTickers[sec.ticker]);
                return (
                  <div key={sec.id} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <span className="font-mono font-bold text-white">{sec.ticker}</span>
                      <span className="ml-2 text-[#8B98AA]">{sec.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleSuspension(sec.ticker)}
                      className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-semibold ${
                        isHalted
                          ? 'bg-rose-600 text-white hover:bg-rose-500'
                          : 'bg-white/10 text-slate-200 hover:bg-white/15'
                      }`}
                    >
                      {isHalted ? (
                        <>
                          <PlayCircle className="h-3.5 w-3.5" /> Resume
                        </>
                      ) : (
                        <>
                          <PauseCircle className="h-3.5 w-3.5" /> Halt
                        </>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-xl p-5">
            <div className="flex items-center gap-2">
              <FileCheck className="h-4 w-4 text-slate-300" />
              <h2 className="text-base font-bold text-white">Regulatory Document Repository</h2>
            </div>
            <div className="mt-3 space-y-2.5">
              {RULEBOOK_DOCUMENTS.map((doc) => (
                <div
                  key={doc.code}
                  className="flex items-start justify-between gap-3 rounded-lg p-3"
                >
                  <div>
                    <div className="font-mono text-xs font-bold text-amber-400">
                      {doc.code} · {doc.updated}
                    </div>
                    <div className="mt-0.5 text-xs font-semibold text-white">{doc.title}</div>
                    <div className="mt-0.5 text-[11px] text-[#8B98AA]">{doc.scope}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDownloadRulebook(doc)}
                    className="shrink-0 rounded bg-white/10 p-1.5 text-slate-200 hover:bg-white/20"
                    aria-label={`Download ${doc.code}`}
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl p-5 text-white">
            <div className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-emerald-400" />
              <h2 className="text-sm font-bold">Immutable Compliance Audit Log</h2>
            </div>
            <div className="mt-3 space-y-2.5 text-xs">
              {auditEntries.slice(0, 5).map((entry) => (
                <div key={entry.id} className="pb-2 last:pb-0">
                  <div className="flex justify-between font-mono text-[11px] text-[#8B98AA]">
                    <span>{entry.id} · {entry.actor}</span>
                    <span>{entry.time}</span>
                  </div>
                  <div className="mt-0.5 text-slate-200">{entry.action}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2 text-[11px] text-[#8B98AA]">
              <Eye className="h-3.5 w-3.5" />
              <span>7-year tamper-evident regulatory retention active</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
