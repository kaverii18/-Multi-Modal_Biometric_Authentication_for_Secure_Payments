import React, { useState } from 'react';
import { AuditLogEntry } from '../types';
import { FileText, Download, ShieldCheck, Search, Filter, Lock, Check } from 'lucide-react';

interface AuditLogsViewProps {
  logs: AuditLogEntry[];
}

export const AuditLogsView: React.FC<AuditLogsViewProps> = ({ logs }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredLogs = logs.filter((log) => {
    return (
      log.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.eventType.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.actor.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.integrityHash.toLowerCase().includes(searchTerm.toLowerCase())
    );
  });

  const exportLogsAsJson = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(logs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `sentinel_audit_logs_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const copyHash = (hash: string, id: string) => {
    navigator.clipboard.writeText(hash);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div id="audit-logs-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-orange-400 font-mono font-semibold text-xs uppercase tracking-widest">
            <Lock className="h-4 w-4" />
            <span>Immutable Regulatory Ledger</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1 uppercase">
            Tamper-Evident Security & Biometric Audit Trail
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            Every risk scoring outcome, multi-modal biometric evaluation, and human analyst override is cryptographically hashed with SHA-256 integrity chains.
          </p>
        </div>

        <button
          onClick={exportLogsAsJson}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black rounded text-xs font-bold uppercase tracking-wider font-mono shadow-[0_0_12px_rgba(249,115,22,0.35)] transition active:scale-95"
        >
          <Download className="h-4 w-4" />
          <span>Export Ledger (JSON)</span>
        </button>
      </div>

      {/* Ledger Table Container */}
      <div className="bg-[#121214] rounded-xl border border-zinc-800 shadow-xl p-6 space-y-4">
        
        {/* Top Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-2 font-mono">
            <span className="text-xs font-semibold text-zinc-300 uppercase">Audit Ledger:</span>
            <span className="text-xs bg-zinc-900 border border-zinc-800 text-orange-400 px-2 py-0.5 rounded">
              {logs.length} Cryptographic Records
            </span>
          </div>

          <div className="relative">
            <Search className="h-3.5 w-3.5 text-zinc-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by event, actor, or hash..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-8 pr-3 py-1.5 text-xs font-mono rounded bg-zinc-900 border border-zinc-800 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-orange-500 w-64"
            />
          </div>
        </div>

        {/* Ledger Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 uppercase tracking-widest font-mono text-[10px] bg-zinc-900/60">
                <th className="py-2.5 px-3">Log ID & Timestamp</th>
                <th className="py-2.5 px-3">Event Type</th>
                <th className="py-2.5 px-3">Actor / Subsystem</th>
                <th className="py-2.5 px-3">Audit Details</th>
                <th className="py-2.5 px-3">Integrity Hash (SHA-256)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 font-mono text-[11px]">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-zinc-900/60 transition-colors">
                  <td className="py-3 px-3">
                    <div className="font-semibold text-orange-400">{log.id}</div>
                    <div className="text-[10px] text-zinc-500 font-sans">
                      {new Date(log.timestamp).toLocaleString()}
                    </div>
                  </td>
                  <td className="py-3 px-3 font-sans">
                    <span className="bg-zinc-900 border border-zinc-800 text-zinc-300 px-2 py-0.5 rounded font-mono text-[10px]">
                      {log.eventType}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-zinc-400 font-sans">
                    {log.actor}
                  </td>
                  <td className="py-3 px-3 font-sans text-zinc-300 max-w-xs">
                    {log.details}
                  </td>
                  <td className="py-3 px-3">
                    <div className="flex items-center space-x-1.5">
                      <span className="text-[10px] text-zinc-500 truncate max-w-[200px]" title={log.integrityHash}>
                        {log.integrityHash}
                      </span>
                      <button
                        onClick={() => copyHash(log.integrityHash, log.id)}
                        className="p-1 text-zinc-500 hover:text-orange-400 transition"
                        title="Copy Hash"
                      >
                        {copiedId === log.id ? <Check className="h-3 w-3 text-green-400" /> : <ShieldCheck className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
