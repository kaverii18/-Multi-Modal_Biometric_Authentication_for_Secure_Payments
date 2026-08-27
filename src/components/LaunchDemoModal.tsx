import React from 'react';
import { DEMO_SCENARIOS } from '../data/mockData';
import { DemoScenario } from '../types';
import { Play, ShieldAlert, CheckCircle, ArrowRight, Zap, X, Shield, AlertTriangle } from 'lucide-react';

interface LaunchDemoModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectScenario: (scenario: DemoScenario) => void;
}

export const LaunchDemoModal: React.FC<LaunchDemoModalProps> = ({
  isOpen,
  onClose,
  onSelectScenario,
}) => {
  if (!isOpen) return null;

  return (
    <div id="demo-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
      <div id="demo-modal-card" className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        
        {/* Header */}
        <div className="bg-slate-900 px-6 py-5 text-white flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-400">
              <Zap className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold tracking-tight">Interactive Scenario Demonstrations</h2>
              <p className="text-xs text-slate-300">
                Execute pre-configured test vectors to observe dynamic risk scoring and adaptive multi-factor biometric escalation.
              </p>
            </div>
          </div>
          <button
            id="close-demo-modal-btn"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scenarios Grid */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[75vh] overflow-y-auto">
          {DEMO_SCENARIOS.map((sc, idx) => {
            const isCritical = sc.expectedRiskScore >= 90;
            const isHigh = sc.expectedRiskScore >= 70 && sc.expectedRiskScore < 90;
            const isMedium = sc.expectedRiskScore >= 30 && sc.expectedRiskScore < 70;
            const isLow = sc.expectedRiskScore < 30;

            let badgeColor = "bg-emerald-50 text-emerald-700 border-emerald-200";
            if (isCritical) badgeColor = "bg-rose-50 text-rose-700 border-rose-200";
            else if (isHigh) badgeColor = "bg-orange-50 text-orange-700 border-orange-200";
            else if (isMedium) badgeColor = "bg-amber-50 text-amber-700 border-amber-200";

            return (
              <div
                key={sc.id}
                id={`scenario-card-${sc.id}`}
                className="border border-slate-200 hover:border-indigo-500/50 hover:shadow-md transition-all rounded-xl p-4 flex flex-col justify-between bg-slate-50/50 hover:bg-white group"
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                      Scenario {idx + 1}
                    </span>
                    <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium border ${badgeColor}`}>
                      Risk Score: ~{sc.expectedRiskScore}/100
                    </span>
                  </div>

                  <h3 className="font-medium text-slate-900 text-sm group-hover:text-indigo-600 transition-colors flex items-center space-x-1.5">
                    <span>{sc.title}</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {sc.description}
                  </p>

                  {/* Attributes Summary */}
                  <div className="mt-3.5 pt-3 border-t border-slate-200/80 space-y-1.5 text-xs text-slate-600">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Payment Amount:</span>
                      <span className="font-semibold text-slate-800">₹{sc.amount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Device & Location:</span>
                      <span className="font-medium text-slate-700">
                        {sc.isNewDevice ? '⚠️ New Device' : '✓ Known Device'}, {sc.locationName}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400">Enforced Biometric Tier:</span>
                      <span className="font-medium text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-[11px]">
                        {sc.expectedTier.replace(/_/g, ' + ')}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    {isCritical ? (
                      <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                    ) : isLow ? (
                      <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
                    )}
                    Outcome: <strong className="text-slate-700">{sc.expectedResult}</strong>
                  </span>

                  <button
                    id={`launch-scenario-btn-${sc.id}`}
                    onClick={() => {
                      onSelectScenario(sc);
                      onClose();
                    }}
                    className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-indigo-600 hover:bg-indigo-700 text-white transition shadow-sm"
                  >
                    <span>Execute Test</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Modal Footer Note */}
        <div className="bg-slate-50 px-6 py-3 border-t border-slate-200 text-xs text-slate-500 flex items-center justify-between">
          <span className="flex items-center space-x-1.5">
            <Shield className="h-3.5 w-3.5 text-slate-400" />
            <span>Deterministic mathematical evaluation with AI explainability & zero raw biometric storage.</span>
          </span>
          <span className="text-slate-400 text-[11px]">FIDO2 / Biometric Hash Ready</span>
        </div>

      </div>
    </div>
  );
};
