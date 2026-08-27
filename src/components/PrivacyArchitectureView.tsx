import React from 'react';
import { 
  HeartHandshake, 
  Lock, 
  ShieldCheck, 
  EyeOff, 
  Cpu, 
  FileCheck, 
  Database,
  KeyRound,
  CheckCircle2
} from 'lucide-react';

export const PrivacyArchitectureView: React.FC = () => {
  return (
    <div id="privacy-architecture-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header */}
      <div>
        <div className="flex items-center space-x-2 text-orange-400 font-mono font-semibold text-xs uppercase tracking-widest">
          <HeartHandshake className="h-4 w-4" />
          <span>Security by Design</span>
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight mt-1 uppercase">
          Privacy-by-Design & Zero Raw Biometric Storage
        </h1>
        <p className="text-xs text-zinc-400 mt-1 max-w-3xl">
          SentinelPay AI adheres to strict international financial regulations (GDPR Article 9, DPDP Act, FIDO2 WebAuthn). Raw face photos, fingerprint images, and iris photographs are NEVER stored or transmitted across the wire.
        </p>
      </div>

      {/* 4 Core Pillars */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-[#121214] p-5 rounded-xl border border-zinc-800 shadow-xl space-y-3">
          <div className="h-10 w-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.15)]">
            <EyeOff className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-sm uppercase">No Raw Biometric Storage</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Biometric scans are processed exclusively in volatile client-side memory. Face and fingerprint pixels are discarded immediately after feature extraction.
          </p>
        </div>

        <div className="bg-[#121214] p-5 rounded-xl border border-zinc-800 shadow-xl space-y-3">
          <div className="h-10 w-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.15)]">
            <KeyRound className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-sm uppercase">Irreversible Hashed Embeddings</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Biometric mathematical templates are hashed using SHA-256 with user-specific cryptographic salts. It is mathematically impossible to reconstruct a human face from the hash.
          </p>
        </div>

        <div className="bg-[#121214] p-5 rounded-xl border border-zinc-800 shadow-xl space-y-3">
          <div className="h-10 w-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.15)]">
            <Cpu className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-sm uppercase">Deterministic Separation</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            All transaction authorizations are strictly governed by deterministic mathematical rules. AI LLMs only provide explainability and assistance, never unilateral financial authority.
          </p>
        </div>

        <div className="bg-[#121214] p-5 rounded-xl border border-zinc-800 shadow-xl space-y-3">
          <div className="h-10 w-10 rounded bg-zinc-900 border border-zinc-800 flex items-center justify-center text-orange-400 shadow-[0_0_10px_rgba(249,115,22,0.15)]">
            <FileCheck className="h-5 w-5" />
          </div>
          <h3 className="font-bold text-white text-sm uppercase">Synthetic Demo Data</h3>
          <p className="text-xs text-zinc-400 leading-relaxed">
            All banking accounts, transaction values, and user identities in this application are 100% synthetic, complying with financial sandbox safety standards.
          </p>
        </div>

      </div>

      {/* Cryptographic Workflow Diagram */}
      <div className="bg-[#121214] rounded-xl border border-zinc-800 p-6 text-zinc-100 space-y-6 shadow-xl">
        <div>
          <h3 className="text-base font-bold text-white uppercase font-mono">Biometric Hashing & Verification Pipeline</h3>
          <p className="text-xs text-zinc-400 mt-0.5">How user privacy is preserved from sensor capture to ledger verification</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
          
          <div className="p-4 rounded bg-zinc-900 border border-zinc-800 space-y-2">
            <span className="text-[10px] text-orange-400 font-bold uppercase">Step 1: Capture</span>
            <h4 className="font-bold text-white uppercase">Sensor Acquisition</h4>
            <p className="text-zinc-400 text-[11px] font-sans">
              Webcam or biometric scanner captures transient frame buffer.
            </p>
          </div>

          <div className="p-4 rounded bg-zinc-900 border border-zinc-800 space-y-2">
            <span className="text-[10px] text-orange-400 font-bold uppercase">Step 2: Vectorization</span>
            <h4 className="font-bold text-white uppercase">Feature Extraction</h4>
            <p className="text-zinc-400 text-[11px] font-sans">
              Extracts 128-dimensional Euclidean embedding. Pixels immediately wiped from RAM.
            </p>
          </div>

          <div className="p-4 rounded bg-zinc-900 border border-zinc-800 space-y-2">
            <span className="text-[10px] text-orange-400 font-bold uppercase">Step 3: One-Way Hash</span>
            <h4 className="font-bold text-white uppercase">SHA-256 Salted Hash</h4>
            <p className="text-zinc-400 text-[11px] font-sans">
              Vector is converted into a 64-character irreversible cryptographic digest.
            </p>
          </div>

          <div className="p-4 rounded bg-zinc-900 border border-zinc-800 space-y-2">
            <span className="text-[10px] text-orange-400 font-bold uppercase">Step 4: Verification</span>
            <h4 className="font-bold text-white uppercase">Zero-Knowledge Match</h4>
            <p className="text-zinc-400 text-[11px] font-sans">
              Template hash compared against enrolled FIDO2 credential. Match verified.
            </p>
          </div>

        </div>
      </div>

    </div>
  );
};
