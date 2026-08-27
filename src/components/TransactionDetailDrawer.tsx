import React from 'react';
import { Transaction } from '../types';
import { X, ShieldCheck, ShieldAlert, AlertTriangle, CheckCircle, Smartphone, MapPin, Lock, FileText } from 'lucide-react';

interface TransactionDetailDrawerProps {
  transaction: Transaction | null;
  onClose: () => void;
}

export const TransactionDetailDrawer: React.FC<TransactionDetailDrawerProps> = ({
  transaction,
  onClose,
}) => {
  if (!transaction) return null;

  const isBlocked = transaction.status === 'BLOCKED';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm overflow-hidden animate-in fade-in duration-150">
      <div className="bg-[#0A0A0B] w-full max-w-xl h-full shadow-2xl flex flex-col border-l border-zinc-800 overflow-hidden">
        
        {/* Drawer Header */}
        <div className="bg-[#121214] text-white p-6 flex items-center justify-between border-b border-zinc-800">
          <div className="flex items-center space-x-3">
            <div className={`h-10 w-10 rounded flex items-center justify-center ${
              isBlocked ? 'bg-red-950/60 text-red-400 border border-red-500/30' : 'bg-green-950/60 text-green-400 border border-green-500/30'
            }`}>
              {isBlocked ? <ShieldAlert className="h-5 w-5" /> : <ShieldCheck className="h-5 w-5" />}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-mono text-sm font-bold text-orange-400">{transaction.id}</span>
                <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase ${
                  isBlocked ? 'bg-red-950 text-red-400 border border-red-500/40' : 'bg-green-950 text-green-400 border border-green-500/40'
                }`}>
                  {transaction.status}
                </span>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5 font-mono">
                {new Date(transaction.timestamp).toLocaleString()}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded hover:bg-zinc-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Drawer Scrollable Content */}
        <div className="flex-1 p-6 overflow-y-auto space-y-6 text-xs text-zinc-300">
          
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 gap-3 font-mono">
            <div className="p-3 bg-zinc-900 rounded border border-zinc-800">
              <span className="text-[10px] text-zinc-500 block uppercase">Payment Amount</span>
              <span className="text-base font-bold text-white font-mono">₹{transaction.amount.toLocaleString()}</span>
            </div>
            <div className="p-3 bg-zinc-900 rounded border border-zinc-800">
              <span className="text-[10px] text-zinc-500 block uppercase">Calculated Risk Score</span>
              <span className={`text-base font-bold font-mono ${
                transaction.riskScore >= 70 ? 'text-red-400' : 'text-green-400'
              }`}>
                {transaction.riskScore}/100 ({transaction.riskLevel})
              </span>
            </div>
          </div>

          {/* User & Merchant Context */}
          <div className="bg-[#121214] p-4 rounded-xl border border-zinc-800 space-y-2.5 font-mono">
            <div className="flex justify-between">
              <span className="text-zinc-500 uppercase">Cardholder:</span>
              <span className="font-semibold text-white">{transaction.userName} ({transaction.userId})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 uppercase">Merchant:</span>
              <span className="font-semibold text-white">{transaction.merchant}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-zinc-500 uppercase">Category:</span>
              <span className="font-medium text-zinc-300">{transaction.category}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-500 uppercase">Location:</span>
              <span className="font-medium text-zinc-200 flex items-center gap-1">
                <MapPin className="h-3 w-3 text-orange-400" />
                <span>{transaction.location.city} {transaction.location.isUnusual ? '(⚠️ Unusual)' : ''}</span>
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-zinc-500 uppercase">Device:</span>
              <span className="font-medium text-zinc-200 flex items-center gap-1">
                <Smartphone className="h-3 w-3 text-orange-400" />
                <span>{transaction.device.name} {transaction.device.isNew ? '(⚠️ New)' : ''}</span>
              </span>
            </div>
          </div>

          {/* Biometric Verification Results */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase flex items-center space-x-1.5 font-mono">
              <Lock className="h-3.5 w-3.5 text-orange-400" />
              <span>Biometric Modal Verifications Executed:</span>
            </h4>

            {transaction.biometricResults && transaction.biometricResults.length > 0 ? (
              <div className="space-y-2">
                {transaction.biometricResults.map((b, idx) => (
                  <div key={idx} className="p-3 bg-[#121214] rounded-lg border border-zinc-800 space-y-1.5 font-mono">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white uppercase">{b.modality}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                        b.verified ? 'bg-green-950 text-green-400 border border-green-500/30' : 'bg-red-950 text-red-400 border border-red-500/30'
                      }`}>
                        {b.verified ? 'PASSED' : 'FAILED'}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400 flex justify-between">
                      <span>Match Confidence: <strong className="text-zinc-200">{b.confidenceScore}%</strong> (Min {b.threshold}%)</span>
                      {b.isSimulatedSensor && <span className="text-orange-400">Demo Sensor</span>}
                    </div>
                    {b.templateHash && (
                      <div className="text-[10px] font-mono text-zinc-500 truncate">
                        Hash: {b.templateHash}
                      </div>
                    )}
                    {b.spoofDetected && (
                      <div className="text-[11px] font-medium text-red-400 bg-red-950/40 p-2 rounded border border-red-500/30">
                        🚨 Spoof Detected: {b.spoofReason}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-zinc-500 italic font-mono">No biometric telemetry attached.</p>
            )}
          </div>

          {/* Cryptographic Proof Hash */}
          {transaction.cryptographicProof && (
            <div className="bg-zinc-950 text-zinc-200 p-4 rounded-lg border border-zinc-800 space-y-1.5">
              <span className="text-[10px] uppercase font-bold text-orange-400 block font-mono">
                Immutable Ledger Audit Hash:
              </span>
              <p className="font-mono text-[10px] text-zinc-400 break-all">
                {transaction.cryptographicProof}
              </p>
            </div>
          )}

        </div>

        {/* Drawer Footer */}
        <div className="p-4 bg-[#121214] border-t border-zinc-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono font-bold uppercase tracking-wider rounded transition"
          >
            Close Forensic View
          </button>
        </div>

      </div>
    </div>
  );
};
