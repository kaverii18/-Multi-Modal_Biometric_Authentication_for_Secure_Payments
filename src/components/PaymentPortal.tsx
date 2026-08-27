import React, { useState } from 'react';
import { UserBehaviourProfile, Transaction, RiskAssessment, AuthTier, BiometricResult, DemoScenario } from '../types';
import { calculateRiskAssessment } from '../utils/riskEngine';
import { 
  CreditCard, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  ArrowRight, 
  CheckCircle2, 
  RefreshCw, 
  Smartphone, 
  MapPin, 
  Zap, 
  Layers, 
  Lock, 
  User, 
  TrendingUp, 
  Info,
  Sparkles,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PaymentPortalProps {
  userProfiles: UserBehaviourProfile[];
  onExecuteTransaction: (txData: Partial<Transaction>, results: BiometricResult[]) => Promise<Transaction>;
  onRequestBiometricVerification: (assessment: RiskAssessment, txData: any, forceLivenessFail?: boolean) => void;
  selectedDemoScenario?: DemoScenario | null;
  onClearDemoScenario?: () => void;
}

export const PaymentPortal: React.FC<PaymentPortalProps> = ({
  userProfiles,
  onExecuteTransaction,
  onRequestBiometricVerification,
  selectedDemoScenario,
  onClearDemoScenario,
}) => {
  const [selectedUserIndex, setSelectedUserIndex] = useState(0);
  const currentUser = userProfiles[selectedUserIndex] || userProfiles[0];

  // Transaction form state
  const [amount, setAmount] = useState<number>(1000);
  const [merchant, setMerchant] = useState('Blue Tokai Coffee Roasters');
  const [category, setCategory] = useState('Food & Dining');
  const [isNewDevice, setIsNewDevice] = useState(false);
  const [isUnusualLocation, setIsUnusualLocation] = useState(false);
  const [locationCity, setLocationCity] = useState('Pune, India');
  const [isOffHours, setIsOffHours] = useState(false);
  const [recentBurstCount, setRecentBurstCount] = useState(1);
  const [forceLivenessFail, setForceLivenessFail] = useState(false);

  // Completed transaction notification state
  const [lastCompletedTx, setLastCompletedTx] = useState<Transaction | null>(null);

  // Sync if demo scenario passed
  React.useEffect(() => {
    if (selectedDemoScenario) {
      setAmount(selectedDemoScenario.amount);
      setMerchant(selectedDemoScenario.merchant);
      setCategory(selectedDemoScenario.category);
      setIsNewDevice(selectedDemoScenario.isNewDevice);
      setIsUnusualLocation(selectedDemoScenario.isUnusualLocation);
      setLocationCity(selectedDemoScenario.locationName);
      setForceLivenessFail(Boolean(selectedDemoScenario.forceLivenessFail));
      setRecentBurstCount(selectedDemoScenario.rapidSpikeSequence ? 4 : 1);
    }
  }, [selectedDemoScenario]);

  // Live real-time risk assessment preview
  const liveAssessment = React.useMemo(() => {
    return calculateRiskAssessment({
      transactionId: `TX-LIVE-PREVIEW`,
      userId: currentUser.userId,
      userProfile: currentUser,
      amount: Number(amount) || 0,
      isNewDevice,
      isUnusualLocation,
      locationCity,
      isOffHours,
      recentTxCountIn10Min: recentBurstCount,
      forceLivenessFail,
    });
  }, [currentUser, amount, isNewDevice, isUnusualLocation, locationCity, isOffHours, recentBurstCount, forceLivenessFail]);

  const handleStartAuthentication = () => {
    const txPayload = {
      userId: currentUser.userId,
      userName: currentUser.userName,
      amount: Number(amount),
      currency: 'INR',
      merchant,
      category,
      location: {
        city: locationCity,
        country: isUnusualLocation ? 'Overseas / Non-Home' : 'India',
        isUnusual: isUnusualLocation,
      },
      device: {
        id: isNewDevice ? 'DEV-NEW-SIMULATED' : currentUser.registeredDevices[0].deviceId,
        name: isNewDevice ? 'Unrecognized Mobile Device' : currentUser.registeredDevices[0].deviceName,
        ip: isNewDevice ? '185.220.101.5' : currentUser.registeredDevices[0].ip,
        isNew: isNewDevice,
        userAgent: navigator.userAgent,
      },
      riskScore: liveAssessment.totalScore,
      riskLevel: liveAssessment.riskLevel,
      requiredAuthTier: liveAssessment.requiredTier,
      escalationCount: liveAssessment.requiredTier === 'FACE_LIVENESS' ? 0 : (liveAssessment.requiredTier === 'FACE_FINGERPRINT_LIVENESS' ? 1 : 2),
    };

    onRequestBiometricVerification(liveAssessment, txPayload, forceLivenessFail);
  };

  const getTierDetails = (tier: AuthTier) => {
    switch (tier) {
      case 'FACE_LIVENESS':
        return {
          title: 'Low Risk Tier: Face + Liveness',
          color: 'text-green-400 bg-green-950/20 border-green-500/30',
          badgeColor: 'bg-green-500 shadow-[0_0_8px_#22c55e]',
          desc: 'Known user, trusted device, normal amount. Low friction biometric authentication.',
        };
      case 'FACE_FINGERPRINT_LIVENESS':
        return {
          title: 'Medium Risk Tier: Face + Fingerprint + Liveness',
          color: 'text-orange-400 bg-orange-950/20 border-orange-500/30',
          badgeColor: 'bg-orange-500 shadow-[0_0_8px_#f97316]',
          desc: 'Unusual amount or new device. Step-Up dual biometric verification enforced.',
        };
      case 'FACE_FINGERPRINT_IRIS_LIVENESS':
        return {
          title: 'High Risk Tier: Face + Fingerprint + Iris + Liveness',
          color: 'text-orange-400 bg-orange-950/30 border-orange-500/50',
          badgeColor: 'bg-orange-500 shadow-[0_0_12px_#f97316]',
          desc: 'High value deviation or overseas location. Strongest 3-factor multi-modal biometrics enforced.',
        };
      case 'BLOCKED':
      default:
        return {
          title: 'Critical Risk: Transaction Blocked',
          color: 'text-red-400 bg-red-950/30 border-red-500/40',
          badgeColor: 'bg-red-500 shadow-[0_0_8px_#ef4444]',
          desc: 'Biometric spoofing, velocity burst, or impossible travel. Hard automated block.',
        };
    }
  };

  const currentTierDetails = getTierDetails(liveAssessment.requiredTier);

  // Calculate SVG stroke offset for gauge
  const circumference = 2 * Math.PI * 72; // r=72 -> ~452
  const strokeOffset = circumference - (liveAssessment.totalScore / 100) * circumference;

  return (
    <div id="payment-portal-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Demo Scenario active banner */}
      {selectedDemoScenario && (
        <div id="demo-scenario-active-banner" className="bg-orange-950/20 border border-orange-500/30 rounded-xl p-4 flex items-center justify-between text-zinc-200">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded bg-orange-500 text-black flex items-center justify-center font-bold text-xs uppercase">
              DEMO
            </div>
            <div>
              <h4 className="text-sm font-semibold text-white uppercase tracking-tight">{selectedDemoScenario.title}</h4>
              <p className="text-xs text-zinc-400">{selectedDemoScenario.description}</p>
            </div>
          </div>
          <button
            onClick={onClearDemoScenario}
            className="text-xs px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 rounded text-zinc-300 transition uppercase tracking-wider font-mono text-[10px]"
          >
            Reset Custom Input
          </button>
        </div>
      )}

      {/* Main Grid: Left is Payment Terminal, Right is Real-Time AI Risk Engine HUD */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Transaction Input Controls (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#121214] rounded-xl border border-zinc-800 p-6 space-y-6 relative overflow-hidden shadow-xl">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
              <div className="flex items-center space-x-3">
                <div className="h-10 w-10 rounded-lg bg-orange-500/10 border border-orange-500/20 flex items-center justify-center text-orange-400">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white tracking-tight">Adaptive Payment Terminal</h2>
                  <p className="text-xs text-zinc-500">Simulate financial checkout & observe dynamic risk escalation</p>
                </div>
              </div>

              {/* User Selector */}
              <div className="flex items-center space-x-2">
                <User className="h-3.5 w-3.5 text-zinc-500" />
                <select
                  id="user-profile-select"
                  value={selectedUserIndex}
                  onChange={(e) => setSelectedUserIndex(Number(e.target.value))}
                  className="text-xs font-mono font-medium bg-zinc-900 border border-zinc-800 rounded px-2.5 py-1 text-zinc-200 focus:outline-none focus:border-orange-500"
                >
                  {userProfiles.map((u, i) => (
                    <option key={u.userId} value={i} className="bg-zinc-900 text-zinc-200">
                      {u.userName} ({u.userId})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* User Behavioral Baseline Card */}
            <div className="bg-zinc-900/70 rounded-lg p-3.5 border border-zinc-800 text-xs text-zinc-400 space-y-2">
              <div className="flex items-center justify-between font-medium text-zinc-300">
                <span className="font-mono text-xs">Account: <strong className="text-white">{currentUser.accountNumber}</strong></span>
                <span className="text-green-400 bg-green-950/40 border border-green-500/30 px-2 py-0.5 rounded font-mono text-[10px]">Enrolled: Face + FP + Iris</span>
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-[11px] text-zinc-400 font-mono">
                <div>
                  <span className="block text-zinc-500 text-[10px] uppercase">Normal Range</span>
                  <span className="font-semibold text-zinc-200">₹{currentUser.normalAmountRange.min} - ₹{currentUser.normalAmountRange.max}</span>
                </div>
                <div>
                  <span className="block text-zinc-500 text-[10px] uppercase">Trusted City</span>
                  <span className="font-semibold text-zinc-200">{currentUser.trustedLocations[0]}</span>
                </div>
                <div>
                  <span className="block text-zinc-500 text-[10px] uppercase">Standard Device</span>
                  <span className="font-semibold text-zinc-200">{currentUser.registeredDevices[0]?.deviceName.split(' ')[0]}</span>
                </div>
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              
              {/* Amount input */}
              <div>
                <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">
                  Transaction Amount (₹ INR)
                </label>
                <div className="relative rounded-lg shadow-sm">
                  <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
                    <span className="text-orange-500 font-semibold text-base font-mono">₹</span>
                  </div>
                  <input
                    id="transaction-amount-input"
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    min={10}
                    step={100}
                    className="block w-full rounded-lg bg-zinc-900 border border-zinc-800 pl-8 pr-14 py-2.5 text-white font-mono font-bold text-lg focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30"
                    placeholder="1000"
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <span className="text-[11px] text-zinc-500 uppercase font-mono">INR</span>
                  </div>
                </div>

                {/* Quick amount presets */}
                <div className="flex flex-wrap gap-2 mt-2">
                  {[500, 1000, 35000, 75000, 150000].map((preset) => (
                    <button
                      key={preset}
                      onClick={() => setAmount(preset)}
                      className={`text-[11px] font-mono px-3 py-1 rounded border transition ${
                        amount === preset
                          ? 'bg-orange-500 text-black font-bold border-orange-500 shadow-[0_0_8px_rgba(249,115,22,0.3)]'
                          : 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200'
                      }`}
                    >
                      ₹{preset.toLocaleString()}
                    </button>
                  ))}
                </div>
              </div>

              {/* Merchant & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Merchant / Recipient</label>
                  <input
                    type="text"
                    value={merchant}
                    onChange={(e) => setMerchant(e.target.value)}
                    className="block w-full rounded-lg bg-zinc-900 border border-zinc-800 px-3 py-2 text-xs text-zinc-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono uppercase text-zinc-400 mb-1">Spending Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="block w-full rounded-lg bg-zinc-900 border border-zinc-800 px-3 py-2 text-xs text-zinc-200 focus:border-orange-500 focus:ring-1 focus:ring-orange-500/30"
                  >
                    <option value="Food & Dining" className="bg-zinc-900 text-zinc-200">Food & Dining</option>
                    <option value="Groceries" className="bg-zinc-900 text-zinc-200">Groceries & Essentials</option>
                    <option value="Electronics" className="bg-zinc-900 text-zinc-200">Electronics & Hardware</option>
                    <option value="Luxury & Jewelry" className="bg-zinc-900 text-zinc-200">Luxury & Jewelry Bullion</option>
                    <option value="Financial Services" className="bg-zinc-900 text-zinc-200">Financial & Wire Transfer</option>
                    <option value="Cryptocurrency" className="bg-zinc-900 text-zinc-200">Cryptocurrency Exchange</option>
                  </select>
                </div>
              </div>

              {/* Anomaly & Risk Vector Toggles */}
              <div className="bg-zinc-900/60 rounded-lg p-4 border border-zinc-800 space-y-3">
                <span className="text-xs font-mono uppercase tracking-wider text-zinc-400 block">
                  Simulate Contextual Risk Signals:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  {/* Device toggle */}
                  <label className="flex items-center space-x-2.5 p-2.5 rounded border border-zinc-800 bg-zinc-900 cursor-pointer hover:border-zinc-700 transition">
                    <input
                      id="new-device-toggle"
                      type="checkbox"
                      checked={isNewDevice}
                      onChange={(e) => setIsNewDevice(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-800 text-orange-500 focus:ring-orange-500/30 h-4 w-4"
                    />
                    <div className="flex items-center space-x-1.5">
                      <Smartphone className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-300 font-medium">New Device Signature <span className="text-orange-400 font-mono">(+18)</span></span>
                    </div>
                  </label>

                  {/* Location toggle */}
                  <label className="flex items-center space-x-2.5 p-2.5 rounded border border-zinc-800 bg-zinc-900 cursor-pointer hover:border-zinc-700 transition">
                    <input
                      id="unusual-location-toggle"
                      type="checkbox"
                      checked={isUnusualLocation}
                      onChange={(e) => {
                        setIsUnusualLocation(e.target.checked);
                        if (e.target.checked && locationCity === 'Pune, India') {
                          setLocationCity('London, United Kingdom');
                        } else if (!e.target.checked) {
                          setLocationCity('Pune, India');
                        }
                      }}
                      className="rounded border-zinc-700 bg-zinc-800 text-orange-500 focus:ring-orange-500/30 h-4 w-4"
                    />
                    <div className="flex items-center space-x-1.5">
                      <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                      <span className="text-zinc-300 font-medium">Unusual Location / IP <span className="text-orange-400 font-mono">(+24)</span></span>
                    </div>
                  </label>

                  {/* Off hours toggle */}
                  <label className="flex items-center space-x-2.5 p-2.5 rounded border border-zinc-800 bg-zinc-900 cursor-pointer hover:border-zinc-700 transition">
                    <input
                      type="checkbox"
                      checked={isOffHours}
                      onChange={(e) => setIsOffHours(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-800 text-orange-500 focus:ring-orange-500/30 h-4 w-4"
                    />
                    <span className="text-zinc-300 font-medium">Off-Hours Activity <span className="text-orange-400 font-mono">(+10)</span></span>
                  </label>

                  {/* Anti-spoofing attack toggle */}
                  <label className="flex items-center space-x-2.5 p-2.5 rounded border border-red-500/30 bg-red-950/20 cursor-pointer hover:bg-red-950/30 transition">
                    <input
                      type="checkbox"
                      checked={forceLivenessFail}
                      onChange={(e) => setForceLivenessFail(e.target.checked)}
                      className="rounded border-red-700 bg-zinc-800 text-red-500 focus:ring-red-500/30 h-4 w-4"
                    />
                    <span className="text-red-400 font-medium">Simulate Photo Attack <span className="font-mono">(+50)</span></span>
                  </label>
                </div>
              </div>

            </div>

            {/* Execute Payment Action */}
            <div className="pt-2">
              <button
                id="initiate-adaptive-auth-btn"
                onClick={handleStartAuthentication}
                className={`w-full py-3.5 px-4 rounded font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition active:scale-[0.99] ${
                  liveAssessment.requiredTier === 'BLOCKED'
                    ? 'bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-500/40 shadow-[0_0_12px_rgba(239,68,68,0.25)]'
                    : 'bg-orange-500 hover:bg-orange-400 text-black shadow-[0_0_15px_rgba(249,115,22,0.35)]'
                }`}
              >
                <span>
                  {liveAssessment.requiredTier === 'BLOCKED'
                    ? 'Simulate Hard Block'
                    : `Authenticate with ${liveAssessment.requiredTier.replace(/_/g, ' + ')}`}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

          </div>
        </div>

        {/* Right Column: Real-Time Dynamic Risk & Escalation HUD (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Dynamic Score Card */}
          <div className="bg-[#121214] rounded-xl border border-zinc-800 p-5 text-zinc-100 shadow-xl space-y-5 relative overflow-hidden">
            <div 
              className="absolute inset-0 opacity-10 pointer-events-none" 
              style={{ backgroundImage: 'radial-gradient(#F27D26 1px, transparent 1px)', backgroundSize: '20px 20px' }}
            />
            
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3 relative z-10">
              <div className="flex items-center space-x-2">
                <Zap className="h-4 w-4 text-orange-400" />
                <h3 className="text-xs uppercase tracking-widest text-zinc-400 font-semibold">Real-Time Risk Score</h3>
              </div>
              <span className="text-[10px] font-mono bg-zinc-900 text-zinc-400 px-2 py-0.5 rounded border border-zinc-800">
                LIVE TELEMETRY
              </span>
            </div>

            {/* Circular Risk Gauge with Glowing SVG */}
            <div className="relative flex items-center justify-center py-2 z-10">
              <svg className="w-44 h-44 transform -rotate-90">
                <circle cx="88" cy="88" r="72" stroke="currentColor" strokeWidth="8" fill="transparent" className="text-zinc-900" />
                <circle
                  cx="88"
                  cy="88"
                  r="72"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray="452"
                  strokeDashoffset={strokeOffset}
                  className={`${
                    liveAssessment.totalScore >= 90 ? 'text-red-500 drop-shadow-[0_0_12px_#ef4444]' :
                    liveAssessment.totalScore >= 70 ? 'text-orange-500 drop-shadow-[0_0_12px_#f97316]' :
                    liveAssessment.totalScore >= 31 ? 'text-amber-500 drop-shadow-[0_0_12px_#f59e0b]' :
                    'text-green-500 drop-shadow-[0_0_12px_#22c55e]'
                  } transition-all duration-500`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl font-mono font-bold text-white tracking-tight">{liveAssessment.totalScore}</span>
                <span className={`text-[10px] font-mono uppercase tracking-widest font-semibold mt-[-2px] ${
                  liveAssessment.totalScore >= 90 ? 'text-red-400' :
                  liveAssessment.totalScore >= 70 ? 'text-orange-400' :
                  liveAssessment.totalScore >= 31 ? 'text-amber-400' :
                  'text-green-400'
                }`}>
                  {liveAssessment.riskLevel} Risk
                </span>
              </div>
            </div>

            {/* Enforced Authentication Requirement Card */}
            <div className={`p-3.5 rounded-lg border ${currentTierDetails.color} text-xs space-y-1 relative z-10`}>
              <div className="flex items-center space-x-2 font-bold text-xs uppercase tracking-tight">
                <span className={`h-2 w-2 rounded-full ${currentTierDetails.badgeColor}`} />
                <span>{currentTierDetails.title}</span>
              </div>
              <p className="opacity-90 leading-relaxed text-[11px]">
                {currentTierDetails.desc}
              </p>
            </div>

            {/* Individual Contributors Breakdown with Progress Bars */}
            <div className="space-y-2.5 relative z-10">
              <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-semibold block">
                Anomaly Contributors:
              </span>
              
              <div className="space-y-2">
                {liveAssessment.factors.map((factor) => (
                  <div key={factor.id} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-zinc-400 uppercase text-[10px]">{factor.name}</span>
                      <span className="text-orange-400 font-mono text-[11px]">+{factor.scoreContribution}</span>
                    </div>
                    <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                      <div 
                        className={`h-full ${
                          factor.scoreContribution >= 25 ? 'bg-red-500' : 'bg-orange-500'
                        } transition-all duration-300`} 
                        style={{ width: `${Math.min(100, (factor.scoreContribution / 50) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Reasoning Box */}
            <div className="bg-orange-950/20 border border-orange-500/30 rounded-lg p-3.5 text-xs space-y-1 relative z-10">
              <h4 className="text-[10px] uppercase font-bold text-orange-400 tracking-widest flex items-center gap-1.5">
                <Sparkles className="h-3 w-3" />
                <span>AI Reasoning</span>
              </h4>
              <p className="text-[11px] leading-relaxed text-zinc-300">
                {liveAssessment.aiExplanation}
              </p>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
};
