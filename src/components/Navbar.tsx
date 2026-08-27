import React from 'react';
import { 
  Shield, 
  ShieldCheck, 
  Cpu, 
  Zap, 
  Activity, 
  Layers, 
  CreditCard, 
  Lock, 
  AlertTriangle, 
  Sliders, 
  MessageSquare, 
  FileText, 
  HeartHandshake,
  Server
} from 'lucide-react';

export type NavTab = 
  | 'PAYMENT_PORTAL'
  | 'DASHBOARD'
  | 'ADAPTIVE_ENGINE'
  | 'BIOMETRICS_STUDIO'
  | 'BEHAVIORAL_RISK'
  | 'INCIDENTS'
  | 'WHAT_IF_SIMULATOR'
  | 'AI_ASSISTANT'
  | 'AUDIT_LOGS'
  | 'PRIVACY_DESIGN'
  | 'SYSTEM_HEALTH';

interface NavbarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  onOpenDemoModal: () => void;
  isAiActive: boolean;
  onToggleAi: () => void;
  pendingIncidentsCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenDemoModal,
  isAiActive,
  onToggleAi,
  pendingIncidentsCount,
}) => {
  const navItems: { id: NavTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'PAYMENT_PORTAL', label: 'Payment Terminal', icon: <CreditCard className="h-4 w-4" /> },
    { id: 'DASHBOARD', label: 'Dashboard', icon: <Activity className="h-4 w-4" /> },
    { id: 'ADAPTIVE_ENGINE', label: 'Adaptive Engine', icon: <Layers className="h-4 w-4" /> },
    { id: 'BIOMETRICS_STUDIO', label: 'Biometrics Suite', icon: <Lock className="h-4 w-4" /> },
    { id: 'BEHAVIORAL_RISK', label: 'Behaviour Analysis', icon: <Activity className="h-4 w-4" /> },
    { id: 'INCIDENTS', label: 'Incidents', icon: <AlertTriangle className="h-4 w-4" />, badge: pendingIncidentsCount },
    { id: 'WHAT_IF_SIMULATOR', label: 'Risk Simulator', icon: <Sliders className="h-4 w-4" /> },
    { id: 'AI_ASSISTANT', label: 'AI Security Analyst', icon: <MessageSquare className="h-4 w-4" /> },
    { id: 'AUDIT_LOGS', label: 'Audit Logs', icon: <FileText className="h-4 w-4" /> },
    { id: 'PRIVACY_DESIGN', label: 'Privacy & Architecture', icon: <HeartHandshake className="h-4 w-4" /> },
    { id: 'SYSTEM_HEALTH', label: 'System Health', icon: <Server className="h-4 w-4" /> },
  ];

  return (
    <header className="bg-[#0F0F10] border-b border-zinc-800 sticky top-0 z-40 text-zinc-100 shadow-xl shadow-black/40">
      {/* Top Brand Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Title */}
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setActiveTab('DASHBOARD')}>
            <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center font-bold text-black text-base shadow-[0_0_12px_rgba(249,115,22,0.35)] group-hover:scale-105 transition-transform">
              Σ
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-bold text-base tracking-tight text-white uppercase">
                  Adaptive Guard <span className="text-zinc-500 font-normal text-xs lowercase">v2.4</span>
                </span>
                <span className="text-[9px] font-mono uppercase bg-orange-500/10 text-orange-400 border border-orange-500/30 px-1.5 py-0.5 rounded tracking-wider">
                  Σ-Engine
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 font-normal hidden sm:block">
                Dynamic Risk-Based Multi-Modal Biometric Defense
              </p>
            </div>
          </div>

          {/* Right Header Status Badges & Demo Launcher */}
          <div className="flex items-center space-x-4">
            
            {/* AI Status Indicator */}
            <button
              id="ai-mode-toggle-btn"
              onClick={onToggleAi}
              title={isAiActive ? 'Click to simulate AI service outage & test deterministic fallback' : 'Click to re-enable AI Gemini service'}
              className="hidden md:flex items-center space-x-2 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded text-xs transition hover:border-zinc-700"
            >
              <span className={`w-2 h-2 rounded-full ${isAiActive ? 'bg-green-500 shadow-[0_0_8px_#22c55e]' : 'bg-orange-500 shadow-[0_0_8px_#f97316]'}`}></span>
              <span className="text-xs font-mono text-zinc-300">
                {isAiActive ? 'AI ENGINE: ACTIVE' : 'FALLBACK: ACTIVE'}
              </span>
            </button>

            {/* Latency Pill */}
            <div className="hidden lg:flex text-xs font-mono text-zinc-400 px-3 py-1 bg-zinc-900 border border-zinc-800 rounded items-center gap-1.5">
              <span className="text-zinc-500">LATENCY:</span>
              <span className="text-orange-400 font-semibold">14ms</span>
            </div>

            {/* Launch Demo Scenarios Button */}
            <button
              id="launch-demo-scenarios-btn"
              onClick={onOpenDemoModal}
              className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(249,115,22,0.3)] transition active:scale-95"
            >
              <Zap className="h-3.5 w-3.5 fill-black" />
              <span>Launch Demo</span>
            </button>

          </div>
        </div>
      </div>

      {/* Navigation Sub-bar */}
      <div className="bg-[#0A0A0B] border-t border-zinc-800/80 overflow-x-auto no-scrollbar">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex space-x-1.5 py-1.5 min-w-max">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id.toLowerCase()}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center space-x-1.5 px-3 py-1.5 rounded text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-zinc-800 text-orange-400 border border-orange-500/40 shadow-sm font-semibold'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 border border-transparent'
                }`}
              >
                <span className={isActive ? 'text-orange-400' : 'text-zinc-500'}>{item.icon}</span>
                <span>{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="ml-1 px-1.5 py-0.2 rounded text-[9px] font-mono font-bold bg-red-950 text-red-400 border border-red-500/30">
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
