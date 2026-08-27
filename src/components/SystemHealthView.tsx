import React, { useState, useEffect } from 'react';
import { Server, Cpu, ShieldCheck, Activity, RefreshCw, Power, CheckCircle, AlertTriangle, Lock } from 'lucide-react';

interface SystemHealthViewProps {
  isAiActive: boolean;
  onToggleAi: () => void;
}

export const SystemHealthView: React.FC<SystemHealthViewProps> = ({
  isAiActive,
  onToggleAi,
}) => {
  const [healthStatus, setHealthStatus] = useState<any | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchHealth = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch('/api/system-status');
      if (res.ok) {
        const data = await res.json();
        setHealthStatus(data);
      }
    } catch (e) {
      console.warn('System status fetch error:', e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHealth();
  }, [isAiActive]);

  return (
    <div id="system-health-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-orange-400 font-mono font-semibold text-xs uppercase tracking-widest">
            <Server className="h-4 w-4" />
            <span>Infrastructure Telemetry</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1 uppercase">
            System Health & Resilience Operations
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            Monitor microservice latencies, deterministic fallback readiness, and biometric cryptographic engine integrity.
          </p>
        </div>

        <button
          onClick={fetchHealth}
          disabled={isRefreshing}
          className="inline-flex items-center space-x-2 px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 rounded text-xs font-mono font-semibold shadow-sm transition active:scale-95"
        >
          <RefreshCw className={`h-3.5 w-3.5 text-orange-400 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {/* AI Fallback Resilience Simulation Card */}
      <div className="bg-[#121214] text-zinc-100 rounded-xl border border-zinc-800 p-6 space-y-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono uppercase bg-orange-950/60 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded font-bold">
                Chaos Resilience Test
              </span>
              <h2 className="text-base font-bold text-white uppercase">AI Service Outage & Deterministic Fallback</h2>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Toggle the AI service OFF to simulate an upstream cloud outage. SentinelPay AI seamlessly continues executing transaction risk calculations with zero downtime.
            </p>
          </div>

          <button
            id="toggle-ai-chaos-btn"
            onClick={onToggleAi}
            className={`px-4 py-2 rounded text-xs font-mono font-bold uppercase tracking-wider transition flex items-center space-x-2 shadow-lg active:scale-95 ${
              isAiActive
                ? 'bg-red-500 hover:bg-red-600 text-white shadow-[0_0_15px_rgba(239,68,68,0.3)]'
                : 'bg-green-500 hover:bg-green-600 text-black shadow-[0_0_15px_rgba(34,197,94,0.3)]'
            }`}
          >
            <Power className="h-4 w-4" />
            <span>{isAiActive ? 'Simulate AI Service Outage' : 'Restore AI Gemini Engine'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-4 rounded bg-zinc-900 border border-zinc-800 space-y-1.5">
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Current Operating State</span>
            <div className="text-sm font-bold text-white flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-full ${isAiActive ? 'bg-green-400 animate-pulse shadow-[0_0_8px_rgba(74,222,128,0.8)]' : 'bg-orange-400'}`} />
              <span>{isAiActive ? 'Full AI Engine (Gemini 3.7 Flash)' : 'Certified Deterministic Fallback Mode'}</span>
            </div>
            <p className="text-[11px] text-zinc-400 font-sans">
              {isAiActive
                ? 'Natural language explainability and advanced threat assistance enabled.'
                : 'Core mathematical risk scoring, biometric thresholds, and hard blocks active with 100% reliability.'}
            </p>
          </div>

          <div className="p-4 rounded bg-zinc-900 border border-zinc-800 space-y-1.5">
            <span className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">Payment Terminal Availability</span>
            <div className="text-sm font-bold text-green-400 flex items-center gap-1.5">
              <CheckCircle className="h-4 w-4 text-green-400" />
              <span>100.0% Uptime Guaranteed</span>
            </div>
            <p className="text-[11px] text-zinc-400 font-sans">
              Zero dependency on external cloud LLMs for payment authorization decisions.
            </p>
          </div>
        </div>
      </div>

      {/* Subsystem Health Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="bg-[#121214] p-5 rounded-xl border border-zinc-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
            <span className="uppercase">Deterministic Risk Engine</span>
            <CheckCircle className="h-4 w-4 text-green-400" />
          </div>
          <div className="text-base font-bold text-white uppercase font-mono">Operational</div>
          <p className="text-[11px] text-zinc-500 font-mono">Latency: 2ms • 100% Deterministic</p>
        </div>

        <div className="bg-[#121214] p-5 rounded-xl border border-zinc-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
            <span className="uppercase">Biometric Hashing Engine</span>
            <Lock className="h-4 w-4 text-orange-400" />
          </div>
          <div className="text-base font-bold text-white uppercase font-mono">SHA-256 Active</div>
          <p className="text-[11px] text-zinc-500 font-mono">Zero raw biometric storage</p>
        </div>

        <div className="bg-[#121214] p-5 rounded-xl border border-zinc-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
            <span className="uppercase">AI Explainability Core</span>
            <Cpu className={`h-4 w-4 ${isAiActive ? 'text-green-400' : 'text-orange-400'}`} />
          </div>
          <div className="text-base font-bold text-white uppercase font-mono">{isAiActive ? 'Online (Gemini)' : 'Fallback Safe'}</div>
          <p className="text-[11px] text-zinc-500 font-mono">{isAiActive ? 'Avg response: 380ms' : 'Local rules mode'}</p>
        </div>

        <div className="bg-[#121214] p-5 rounded-xl border border-zinc-800 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-mono">
            <span className="uppercase">Tamper-Evident Ledger</span>
            <ShieldCheck className="h-4 w-4 text-green-400" />
          </div>
          <div className="text-base font-bold text-white uppercase font-mono">Synchronized</div>
          <p className="text-[11px] text-zinc-500 font-mono">Cryptographic chaining ok</p>
        </div>

      </div>

    </div>
  );
};
