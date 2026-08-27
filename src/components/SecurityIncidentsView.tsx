import React, { useState } from 'react';
import { SecurityIncident } from '../types';
import { 
  AlertTriangle, 
  ShieldAlert, 
  ShieldCheck, 
  CheckCircle, 
  XCircle, 
  Clock, 
  User, 
  FileText, 
  Filter,
  Sparkles,
  ArrowRight
} from 'lucide-react';

interface SecurityIncidentsViewProps {
  incidents: SecurityIncident[];
  onUpdateIncidentStatus: (incidentId: string, newStatus: SecurityIncident['status'], analystNotes: string) => void;
}

export const SecurityIncidentsView: React.FC<SecurityIncidentsViewProps> = ({
  incidents,
  onUpdateIncidentStatus,
}) => {
  const [selectedIncident, setSelectedIncident] = useState<SecurityIncident | null>(incidents[0] || null);
  const [analystNotes, setAnalystNotes] = useState('');
  const [filterSeverity, setFilterSeverity] = useState<string>('ALL');

  const filteredIncidents = incidents.filter((inc) => {
    if (filterSeverity === 'ALL') return true;
    return inc.severity === filterSeverity;
  });

  const handleAction = (status: SecurityIncident['status']) => {
    if (!selectedIncident) return;
    onUpdateIncidentStatus(selectedIncident.id, status, analystNotes || `Incident ${status.toLowerCase()} by analyst.`);
    setAnalystNotes('');
  };

  return (
    <div id="security-incidents-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-red-400 font-mono font-semibold text-xs uppercase tracking-widest">
            <ShieldAlert className="h-4 w-4" />
            <span>Human-in-the-Loop Triage</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1 uppercase">
            Security Incident Center & Forensic Triage
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            Review high-risk biometric spoofing attempts, velocity anomalies, and impossible travel alarms. Human analysts retain final authority to override or confirm automated blocks.
          </p>
        </div>

        {/* Filter */}
        <div className="flex items-center space-x-2 text-xs font-mono">
          <Filter className="h-3.5 w-3.5 text-zinc-500" />
          <select
            value={filterSeverity}
            onChange={(e) => setFilterSeverity(e.target.value)}
            className="bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1.5 text-zinc-300 shadow-sm focus:outline-none focus:border-orange-500"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical Only</option>
            <option value="HIGH">High Only</option>
            <option value="MEDIUM">Medium Only</option>
          </select>
        </div>
      </div>

      {/* Grid: Left is Incident Queue, Right is Forensic Inspector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Queue (5 cols) */}
        <div className="lg:col-span-5 space-y-3 max-h-[700px] overflow-y-auto pr-1">
          {filteredIncidents.length === 0 ? (
            <div className="bg-[#121214] p-8 rounded-xl border border-zinc-800 text-center text-zinc-500 text-xs font-mono">
              No security incidents match the filter.
            </div>
          ) : (
            filteredIncidents.map((inc) => {
              const isSelected = selectedIncident?.id === inc.id;
              const isCritical = inc.severity === 'CRITICAL';
              const isResolved = inc.status === 'RESOLVED' || inc.status === 'OVERRIDDEN_APPROVED';

              return (
                <div
                  key={inc.id}
                  onClick={() => setSelectedIncident(inc)}
                  className={`p-4 rounded-xl border transition cursor-pointer space-y-2 ${
                    isSelected
                      ? 'bg-zinc-900 border-orange-500/70 shadow-[0_0_15px_rgba(249,115,22,0.15)] ring-1 ring-orange-500/30'
                      : 'bg-[#121214] border-zinc-800 hover:border-zinc-700'
                  }`}
                >
                  <div className="flex items-center justify-between font-mono">
                    <span className="text-[11px] font-semibold text-orange-400">
                      {inc.id}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                      isCritical ? 'bg-red-950/60 text-red-400 border border-red-500/30' : 'bg-orange-950/60 text-orange-400 border border-orange-500/30'
                    }`}>
                      {inc.severity}
                    </span>
                  </div>

                  <h3 className="font-semibold text-white text-xs">
                    {inc.title}
                  </h3>

                  <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
                    {inc.description}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-zinc-500 pt-2 border-t border-zinc-800 font-mono">
                    <span>User: {inc.userId}</span>
                    <span className={`font-bold ${isResolved ? 'text-green-400' : 'text-orange-400'}`}>
                      {inc.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Right: Detailed Forensic Dossier (7 cols) */}
        <div className="lg:col-span-7">
          {selectedIncident ? (
            <div className="bg-[#121214] rounded-xl border border-zinc-800 shadow-xl p-6 space-y-6">
              
              {/* Header */}
              <div className="flex items-start justify-between border-b border-zinc-800 pb-4">
                <div>
                  <div className="flex items-center space-x-2 font-mono">
                    <span className="text-xs font-semibold text-orange-400">
                      {selectedIncident.id}
                    </span>
                    <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                      selectedIncident.severity === 'CRITICAL' ? 'bg-red-950/60 text-red-400 border border-red-500/40' : 'bg-orange-950/60 text-orange-400 border border-orange-500/40'
                    }`}>
                      {selectedIncident.severity} SEVERITY
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-white mt-1 uppercase">
                    {selectedIncident.title}
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5 font-mono">
                    Triggered at {new Date(selectedIncident.timestamp || selectedIncident.createdAt || Date.now()).toLocaleString()} • Target Tx: {selectedIncident.transactionId}
                  </p>
                </div>
              </div>

              {/* Description */}
              <div className="p-4 bg-zinc-900/80 rounded-lg border border-zinc-800 text-xs text-zinc-300 leading-relaxed font-mono">
                {selectedIncident.description}
              </div>

              {/* Forensic Evidence Signals */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-widest block font-mono">
                  Forensic Evidence Signals:
                </span>
                <div className="space-y-1.5">
                  {selectedIncident.detectedSignals.map((signal, idx) => (
                    <div key={idx} className="flex items-center justify-between p-2.5 rounded bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 font-mono">
                      <span>• {signal}</span>
                      <span className="text-[10px] font-mono text-red-400 bg-red-950/50 border border-red-500/30 px-1.5 py-0.5 rounded uppercase">
                        ANOMALOUS
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Explainability Triage Guidance */}
              {selectedIncident.aiAnalysisGuidance && (
                <div className="p-4 bg-black text-zinc-100 rounded-lg border border-orange-500/30 text-xs space-y-1.5 shadow-[0_0_15px_rgba(249,115,22,0.1)]">
                  <div className="flex items-center space-x-1.5 text-orange-400 font-mono font-semibold text-[11px] uppercase tracking-wider">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>AI Forensic Triage Note (Gemini 3.7 Flash)</span>
                  </div>
                  <p className="text-zinc-300 text-[11px] leading-relaxed">
                    {selectedIncident.aiAnalysisGuidance}
                  </p>
                </div>
              )}

              {/* Analyst Action Box */}
              <div className="pt-4 border-t border-zinc-800 space-y-3 font-mono">
                <label className="block text-xs font-semibold text-zinc-300 uppercase">
                  Security Analyst Audit Decision & Notes:
                </label>
                <textarea
                  rows={2}
                  value={analystNotes}
                  onChange={(e) => setAnalystNotes(e.target.value)}
                  placeholder="Enter forensic justification for override or closure..."
                  className="w-full text-xs rounded bg-zinc-900 border border-zinc-800 text-zinc-200 p-3 focus:outline-none focus:border-orange-500 placeholder-zinc-600"
                />

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  <button
                    onClick={() => handleAction('RESOLVED')}
                    className="px-3.5 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700 rounded text-xs font-semibold uppercase tracking-wider transition"
                  >
                    Confirm Block & Close Incident
                  </button>
                  <button
                    onClick={() => handleAction('OVERRIDDEN_APPROVED')}
                    className="px-3.5 py-2 bg-green-500 hover:bg-green-400 text-black rounded text-xs font-bold uppercase tracking-wider transition shadow-[0_0_10px_rgba(34,197,94,0.3)] active:scale-95"
                  >
                    Human Override: Approve Transaction
                  </button>
                </div>
              </div>

            </div>
          ) : (
            <div className="bg-[#121214] rounded-xl border border-zinc-800 p-12 text-center text-zinc-500 text-xs font-mono">
              Select an incident from the queue to inspect forensic evidence.
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
