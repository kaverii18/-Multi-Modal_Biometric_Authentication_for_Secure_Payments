import React, { useState, useMemo } from 'react';
import { calculateRiskAssessment } from '../utils/riskEngine';
import { UserBehaviourProfile } from '../types';
import { 
  Sliders, 
  Zap, 
  Smartphone, 
  MapPin, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle,
  RotateCcw,
  Sparkles,
  Layers
} from 'lucide-react';

interface RiskSimulatorViewProps {
  userProfiles: UserBehaviourProfile[];
}

export const RiskSimulatorView: React.FC<RiskSimulatorViewProps> = ({ userProfiles }) => {
  const [selectedUserIndex, setSelectedUserIndex] = useState(0);
  const user = userProfiles[selectedUserIndex] || userProfiles[0];

  // Sliders state
  const [amount, setAmount] = useState(1500);
  const [isNewDevice, setIsNewDevice] = useState(false);
  const [isUnusualLocation, setIsUnusualLocation] = useState(false);
  const [isOffHours, setIsOffHours] = useState(false);
  const [velocityBurst, setVelocityBurst] = useState(1);
  const [simulatePhotoAttack, setSimulatePhotoAttack] = useState(false);
  const [failedBiometricAttempts, setFailedBiometricAttempts] = useState(0);

  const resetSandbox = () => {
    setAmount(1500);
    setIsNewDevice(false);
    setIsUnusualLocation(false);
    setIsOffHours(false);
    setVelocityBurst(1);
    setSimulatePhotoAttack(false);
    setFailedBiometricAttempts(0);
  };

  const simulationAssessment = useMemo(() => {
    return calculateRiskAssessment({
      transactionId: 'TX-SIM-SANDBOX',
      userId: user.userId,
      userProfile: user,
      amount,
      isNewDevice,
      isUnusualLocation,
      locationCity: isUnusualLocation ? 'Overseas / VPN Node' : 'Pune, India',
      isOffHours,
      recentTxCountIn10Min: velocityBurst,
      forceLivenessFail: simulatePhotoAttack,
      failedAttempts: failedBiometricAttempts,
    });
  }, [user, amount, isNewDevice, isUnusualLocation, isOffHours, velocityBurst, simulatePhotoAttack, failedBiometricAttempts]);

  return (
    <div id="risk-simulator-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-600 font-semibold text-xs uppercase tracking-wider">
            <Sliders className="h-4 w-4" />
            <span>Interactive Sandbox</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            "What-If" Dynamic Risk & Tier Simulator
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Manipulate independent contextual risk levers (spending volume, hardware novelty, geographic jumps, biometric spoofs) to observe how the adaptive engine transitions between authentication tiers.
          </p>
        </div>

        <button
          onClick={resetSandbox}
          className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium shadow-sm transition"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset All Sliders</span>
        </button>
      </div>

      {/* Main Grid: Left is Sliders Panel, Right is Output Result HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Interactive Levers (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-6">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-semibold text-slate-900">Contextual Parameter Levers</h2>
            <span className="text-xs text-slate-500">Target Profile: <strong>{user.userName}</strong></span>
          </div>

          <div className="space-y-5">
            
            {/* Lever 1: Amount */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label className="font-semibold text-slate-700">Payment Amount (₹ INR):</label>
                <span className="font-bold text-indigo-600 font-mono text-sm">₹{amount.toLocaleString()}</span>
              </div>
              <input
                type="range"
                min={100}
                max={200000}
                step={500}
                value={amount}
                onChange={(e) => setAmount(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>₹100 (Daily spend)</span>
                <span>₹35,000 (Step-up trigger)</span>
                <span>₹200,000 (Severe spike)</span>
              </div>
            </div>

            {/* Lever 2: Velocity Burst in 10 mins */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label className="font-semibold text-slate-700">Consecutive Burst Velocity (Tx within 10 mins):</label>
                <span className="font-bold text-indigo-600 font-mono text-sm">{velocityBurst} transaction{velocityBurst > 1 ? 's' : ''}</span>
              </div>
              <input
                type="range"
                min={1}
                max={8}
                step={1}
                value={velocityBurst}
                onChange={(e) => setVelocityBurst(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
              <div className="flex justify-between text-[10px] text-slate-400 font-mono">
                <span>1 (Normal single tx)</span>
                <span>3 (Velocity warning)</span>
                <span>8 (Card testing attack)</span>
              </div>
            </div>

            {/* Lever 3: Failed Biometric Attempts */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs">
                <label className="font-semibold text-slate-700">Prior Failed Biometric Attempts:</label>
                <span className="font-bold text-indigo-600 font-mono text-sm">{failedBiometricAttempts} fails</span>
              </div>
              <input
                type="range"
                min={0}
                max={3}
                step={1}
                value={failedBiometricAttempts}
                onChange={(e) => setFailedBiometricAttempts(Number(e.target.value))}
                className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Binary Toggles Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              
              <label className="flex items-center space-x-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100/80 transition">
                <input
                  type="checkbox"
                  checked={isNewDevice}
                  onChange={(e) => setIsNewDevice(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <div className="text-xs">
                  <div className="font-semibold text-slate-800">Unrecognized Device</div>
                  <div className="text-[10px] text-slate-500">+18 Risk Points</div>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100/80 transition">
                <input
                  type="checkbox"
                  checked={isUnusualLocation}
                  onChange={(e) => setIsUnusualLocation(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <div className="text-xs">
                  <div className="font-semibold text-slate-800">Unusual Location / IP</div>
                  <div className="text-[10px] text-slate-500">+24 Risk Points</div>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-3 rounded-xl border border-slate-200 bg-slate-50 cursor-pointer hover:bg-slate-100/80 transition">
                <input
                  type="checkbox"
                  checked={isOffHours}
                  onChange={(e) => setIsOffHours(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <div className="text-xs">
                  <div className="font-semibold text-slate-800">Off-Hours Activity (3 AM)</div>
                  <div className="text-[10px] text-slate-500">+10 Risk Points</div>
                </div>
              </label>

              <label className="flex items-center space-x-3 p-3 rounded-xl border border-rose-200 bg-rose-50/50 cursor-pointer hover:bg-rose-50 transition">
                <input
                  type="checkbox"
                  checked={simulatePhotoAttack}
                  onChange={(e) => setSimulatePhotoAttack(e.target.checked)}
                  className="rounded border-rose-300 text-rose-600 focus:ring-rose-500 h-4 w-4"
                />
                <div className="text-xs">
                  <div className="font-semibold text-rose-800">Biometric Photo Attack</div>
                  <div className="text-[10px] text-rose-600">+50 Risk Points (Spoof)</div>
                </div>
              </label>

            </div>

          </div>

        </div>

        {/* Right Column: Dynamic Simulation Outcome HUD (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 text-slate-100 shadow-sm space-y-6">
            
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-indigo-400" />
                <h3 className="text-sm font-semibold text-white">Simulated Engine Output</h3>
              </div>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950 border border-cyan-800 px-2 py-0.5 rounded">
                Dynamic Tier Response
              </span>
            </div>

            {/* Score */}
            <div className="text-center py-2 space-y-1">
              <div className="inline-flex items-baseline space-x-1">
                <span className={`text-6xl font-black tracking-tight ${
                  simulationAssessment.totalScore >= 90 ? 'text-rose-400' :
                  simulationAssessment.totalScore >= 70 ? 'text-orange-400' :
                  simulationAssessment.totalScore >= 31 ? 'text-amber-400' : 'text-emerald-400'
                }`}>
                  {simulationAssessment.totalScore}
                </span>
                <span className="text-slate-500 font-mono text-xl">/100</span>
              </div>
              <div className="text-xs uppercase font-bold tracking-widest text-slate-300">
                {simulationAssessment.riskLevel} Risk State
              </div>
            </div>

            {/* Authentication Tier Card */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">
                Required Security Gateway:
              </span>
              <div className="text-base font-bold text-white flex items-center gap-2">
                <Layers className="h-4 w-4 text-indigo-400" />
                <span>{simulationAssessment.requiredTier.replace(/_/g, ' + ')}</span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {simulationAssessment.aiExplanation}
              </p>
            </div>

            {/* Live Factor Breakdown */}
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {simulationAssessment.factors.map((f) => (
                <div key={f.id} className="flex items-center justify-between p-2 rounded bg-slate-950 text-xs border border-slate-800">
                  <span className="text-slate-300">{f.name}</span>
                  <span className={`font-mono font-bold ${f.scoreContribution > 0 ? 'text-amber-400' : 'text-slate-500'}`}>
                    +{f.scoreContribution}
                  </span>
                </div>
              ))}
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
