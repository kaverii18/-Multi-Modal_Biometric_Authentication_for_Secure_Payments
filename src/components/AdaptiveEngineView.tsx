import React from 'react';
import { 
  Layers, 
  Shield, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Zap, 
  ArrowDown, 
  RefreshCw, 
  Sliders, 
  Lock,
  Cpu,
  Eye,
  Fingerprint,
  Camera,
  Activity
} from 'lucide-react';

export const AdaptiveEngineView: React.FC = () => {
  return (
    <div id="adaptive-engine-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Title */}
      <div>
        <div className="flex items-center space-x-2 text-orange-400 font-mono font-semibold text-xs uppercase tracking-widest">
          <Zap className="h-4 w-4" />
          <span>Core Innovation Architecture</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight mt-1 uppercase">
          Adaptive Authentication & Dynamic Risk Escalation Engine
        </h1>
        <p className="text-xs text-zinc-400 mt-1 max-w-3xl">
          Instead of forcing static 3-factor authentication for every simple coffee purchase or relying on a weak single factor for wire transfers, SentinelPay AI mathematically calculates risk in real-time and demands only the exact biometric friction necessary.
        </p>
      </div>

      {/* 4 Dynamic Security Tiers Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Tier 1: Low Risk */}
        <div className="bg-[#121214] rounded-xl border border-green-500/30 p-5 shadow-xl space-y-4 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-green-400 bg-green-950/40 px-2.5 py-1 rounded border border-green-500/30 uppercase">
                Tier 1: Low (0–30)
              </span>
              <CheckCircle2 className="h-5 w-5 text-green-400" />
            </div>

            <h3 className="font-bold text-white text-sm">
              Face Recognition + Liveness
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Standard everyday transactions. Known device, trusted home location, amount matching baseline.
            </p>

            <div className="space-y-1.5 text-xs text-zinc-300 bg-zinc-900/80 p-3 rounded-lg border border-zinc-800 font-mono">
              <div className="flex items-center space-x-1.5">
                <Camera className="h-3.5 w-3.5 text-green-400" />
                <span>Webcam Face Match (&gt;85%)</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Activity className="h-3.5 w-3.5 text-green-400" />
                <span>Blink / Motion Liveness (&gt;80%)</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs font-mono">
            <span className="text-zinc-500">System Decision:</span>
            <span className="font-bold text-green-400 uppercase">APPROVED</span>
          </div>
        </div>

        {/* Tier 2: Medium Risk */}
        <div className="bg-[#121214] rounded-xl border border-orange-500/30 p-5 shadow-xl space-y-4 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-orange-400 bg-orange-950/40 px-2.5 py-1 rounded border border-orange-500/30 uppercase">
                Tier 2: Medium (31–70)
              </span>
              <AlertTriangle className="h-5 w-5 text-orange-400" />
            </div>

            <h3 className="font-bold text-white text-sm">
              Face + Fingerprint + Liveness
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Elevated risk triggers. Moderate baseline deviation, unrecognized hardware or off-hours checkout.
            </p>

            <div className="space-y-1.5 text-xs text-zinc-300 bg-zinc-900/80 p-3 rounded-lg border border-zinc-800 font-mono">
              <div className="flex items-center space-x-1.5">
                <Camera className="h-3.5 w-3.5 text-orange-400" />
                <span>Webcam Face Match</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Activity className="h-3.5 w-3.5 text-orange-400" />
                <span>Liveness Anti-Spoof</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Fingerprint className="h-3.5 w-3.5 text-orange-400" />
                <span>Fingerprint Minutiae (&gt;90%)</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs font-mono">
            <span className="text-zinc-500">System Decision:</span>
            <span className="font-bold text-orange-400 uppercase">STEP-UP AUTH</span>
          </div>
        </div>

        {/* Tier 3: High Risk */}
        <div className="bg-[#121214] rounded-xl border border-orange-500/50 p-5 shadow-xl space-y-4 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-orange-400 bg-orange-950/60 px-2.5 py-1 rounded border border-orange-500/50 uppercase shadow-[0_0_8px_rgba(249,115,22,0.25)]">
                Tier 3: High (71–90)
              </span>
              <Shield className="h-5 w-5 text-orange-400" />
            </div>

            <h3 className="font-bold text-white text-sm">
              Face + FP + Iris + Liveness
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Substantial risk surge. High-value transfer, overseas travel anomaly, or prior failed verification attempts.
            </p>

            <div className="space-y-1.5 text-xs text-zinc-300 bg-zinc-900/80 p-3 rounded-lg border border-zinc-800 font-mono">
              <div className="flex items-center space-x-1.5">
                <Camera className="h-3.5 w-3.5 text-orange-400" />
                <span>Face + Liveness</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Fingerprint className="h-3.5 w-3.5 text-orange-400" />
                <span>Fingerprint Scan</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <Eye className="h-3.5 w-3.5 text-orange-400" />
                <span>Iris Wavelet Code (&gt;90%)</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs font-mono">
            <span className="text-zinc-500">System Decision:</span>
            <span className="font-bold text-orange-400 uppercase">STRONG MFA</span>
          </div>
        </div>

        {/* Tier 4: Critical Risk */}
        <div className="bg-[#121214] rounded-xl border border-red-500/40 p-5 shadow-xl space-y-4 flex flex-col justify-between relative overflow-hidden">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold text-red-400 bg-red-950/60 px-2.5 py-1 rounded border border-red-500/40 uppercase">
                Tier 4: Critical (91–100)
              </span>
              <ShieldAlert className="h-5 w-5 text-red-400" />
            </div>

            <h3 className="font-bold text-white text-sm">
              Automated Block & Incident
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Biometric presentation spoofing, rapid velocity attack, or impossible travel velocity.
            </p>

            <div className="space-y-1.5 text-xs text-red-300 bg-red-950/30 p-3 rounded-lg border border-red-500/30 font-mono">
              <div>🚫 Immediate Rejection</div>
              <div>🚨 Incident Created</div>
              <div>🛡️ Forensic Audit Stored</div>
            </div>
          </div>

          <div className="pt-3 border-t border-zinc-800 flex items-center justify-between text-xs font-mono">
            <span className="text-zinc-500">System Decision:</span>
            <span className="font-bold text-red-400 uppercase">BLOCKED</span>
          </div>
        </div>

      </div>

      {/* Continuous Authentication & In-Session Escalation Flow */}
      <div className="bg-[#121214] rounded-xl border border-zinc-800 shadow-xl p-6 space-y-6">
        <div>
          <h3 className="text-base font-semibold text-white tracking-tight uppercase">Continuous In-Session Authentication Workflow</h3>
          <p className="text-xs text-zinc-400">
            Authentication is not treated as a one-time gateway. If in-session signals drift, the engine dynamically escalates required biometric friction.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-center text-xs">
          
          <div className="p-3.5 rounded-lg bg-zinc-900/90 border border-zinc-800 space-y-1.5">
            <div className="font-bold text-white font-mono">1. Initial Request</div>
            <p className="text-[11px] text-zinc-400">User initiates payment for ₹1,000.</p>
            <div className="text-green-400 font-mono bg-green-950/40 border border-green-500/30 rounded py-0.5 text-[10px]">Risk: 12 (Face Only)</div>
          </div>

          <div className="p-3.5 rounded-lg bg-zinc-900/90 border border-zinc-800 space-y-1.5">
            <div className="font-bold text-white font-mono">2. In-Session Drift</div>
            <p className="text-[11px] text-zinc-400">Subsequent request for ₹45,000 on new tab.</p>
            <div className="text-orange-400 font-mono bg-orange-950/40 border border-orange-500/30 rounded py-0.5 text-[10px]">Risk Jumps: 64</div>
          </div>

          <div className="p-3.5 rounded-lg bg-zinc-900/90 border border-zinc-800 space-y-1.5">
            <div className="font-bold text-white font-mono">3. Dynamic Escalation</div>
            <p className="text-[11px] text-zinc-400">Engine interrupts session to demand Fingerprint.</p>
            <div className="text-orange-400 font-mono bg-orange-950/60 border border-orange-500/50 rounded py-0.5 text-[10px]">Step-Up Triggered</div>
          </div>

          <div className="p-3.5 rounded-lg bg-zinc-900/90 border border-zinc-800 space-y-1.5">
            <div className="font-bold text-white font-mono">4. Strong Verification</div>
            <p className="text-[11px] text-zinc-400">Fingerprint matches 98.6%. Risk resets.</p>
            <div className="text-green-400 font-mono bg-green-950/40 border border-green-500/30 rounded py-0.5 text-[10px]">Verified & Cleared</div>
          </div>

          <div className="p-3.5 rounded-lg bg-zinc-900/90 border border-zinc-800 space-y-1.5">
            <div className="font-bold text-white font-mono">5. Cryptographic Log</div>
            <p className="text-[11px] text-zinc-400">Tamper-evident audit trail saved to ledger.</p>
            <div className="text-zinc-400 font-mono bg-zinc-800 border border-zinc-700 rounded py-0.5 text-[10px]">Audit Log Stored</div>
          </div>

        </div>
      </div>

      {/* Deterministic Decision Engine vs AI Explainability Division */}
      <div className="bg-[#121214] rounded-xl border border-zinc-800 p-6 text-zinc-100 space-y-4 shadow-xl">
        <div className="flex items-center space-x-2 text-orange-400 font-mono font-semibold text-xs uppercase tracking-widest">
          <Cpu className="h-4 w-4" />
          <span>Architectural Discipline: Rules + ML + AI</span>
        </div>
        <h3 className="text-base font-semibold text-white tracking-tight uppercase">
          Why Final Financial Decisions Never Rely Solely on an LLM
        </h3>
        <p className="text-xs text-zinc-400 leading-relaxed max-w-4xl">
          In financial cybersecurity, LLMs must never be permitted to hallucinate or independently decide whether money is transferred. SentinelPay AI enforces strict segregation of duties:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 text-xs">
          <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2">
            <h4 className="font-bold text-green-400 flex items-center gap-1.5 uppercase font-mono">
              <ShieldCheck className="h-4 w-4" />
              <span>Deterministic Risk & Security Rules Engine</span>
            </h4>
            <ul className="space-y-1.5 text-zinc-400 text-[11px] list-disc list-inside font-mono">
              <li>Calculates transparent mathematical score (0–100)</li>
              <li>Enforces hard biometric matching thresholds (85% face, 90% fp, 90% iris)</li>
              <li>Instantly blocks spoofing and velocity anomalies</li>
              <li>Always operates even during AI service outages (Fallback Mode)</li>
            </ul>
          </div>

          <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2">
            <h4 className="font-bold text-orange-400 flex items-center gap-1.5 uppercase font-mono">
              <Cpu className="h-4 w-4" />
              <span>AI Explainability & Analyst Assistance (Gemini 3.7 Flash)</span>
            </h4>
            <ul className="space-y-1.5 text-zinc-400 text-[11px] list-disc list-inside font-mono">
              <li>Generates natural language risk explanations for end-users and compliance</li>
              <li>Assists security analysts in forensic threat investigations</li>
              <li>Synthesizes multi-factor telemetry into executive audit summaries</li>
              <li>Strictly grounded in factual system logs without hallucination</li>
            </ul>
          </div>
        </div>
      </div>

    </div>
  );
};
