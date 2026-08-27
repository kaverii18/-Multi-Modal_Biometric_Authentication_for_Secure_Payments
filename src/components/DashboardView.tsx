import React, { useState } from 'react';
import { Transaction, SecurityIncident, UserBehaviourProfile } from '../types';
import { 
  Activity, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  ArrowUpRight, 
  CheckCircle, 
  Layers, 
  TrendingUp, 
  Eye, 
  Fingerprint, 
  Camera, 
  Search, 
  Filter,
  FileText,
  Clock,
  MapPin,
  Smartphone
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from 'recharts';

interface DashboardViewProps {
  transactions: Transaction[];
  incidents: SecurityIncident[];
  userProfiles: UserBehaviourProfile[];
  onSelectTransactionForInspection: (tx: Transaction) => void;
  onNavigateToPortal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  transactions,
  incidents,
  userProfiles,
  onSelectTransactionForInspection,
  onNavigateToPortal,
}) => {
  const [searchFilter, setSearchFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // KPI Calculations
  const totalTxCount = transactions.length;
  const approvedTxCount = transactions.filter((t) => t.status === 'APPROVED').length;
  const blockedTxCount = transactions.filter((t) => t.status === 'BLOCKED').length;
  const stepUpTxCount = transactions.filter((t) => t.escalationCount > 0).length;
  
  const totalVolume = transactions.reduce((acc, t) => acc + t.amount, 0);
  const fraudPreventedValue = transactions
    .filter((t) => t.status === 'BLOCKED')
    .reduce((acc, t) => acc + t.amount, 0);

  const avgRiskScore = totalTxCount > 0
    ? Math.round(transactions.reduce((acc, t) => acc + t.riskScore, 0) / totalTxCount)
    : 0;

  // Filtered transactions
  const filteredTransactions = transactions.filter((t) => {
    const matchesSearch =
      t.id.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.merchant.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.userName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      t.location.city.toLowerCase().includes(searchFilter.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || t.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Chart data: Risk distribution
  const riskDistributionData = [
    { name: 'Low (0-30)', count: transactions.filter((t) => t.riskScore <= 30).length, color: '#10b981' },
    { name: 'Medium (31-70)', count: transactions.filter((t) => t.riskScore > 30 && t.riskScore <= 70).length, color: '#f59e0b' },
    { name: 'High (71-90)', count: transactions.filter((t) => t.riskScore > 70 && t.riskScore <= 90).length, color: '#f97316' },
    { name: 'Critical (91-100)', count: transactions.filter((t) => t.riskScore > 90).length, color: '#f43f5e' },
  ];

  // Timeline volume chart data
  const timelineData = transactions.slice(0, 10).reverse().map((t, idx) => ({
    time: t.timestamp ? new Date(t.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : `T-${idx}`,
    amount: t.amount,
    risk: t.riskScore,
  }));

  return (
    <div id="dashboard-view-container" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Top Banner / Hero Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-orange-400 font-mono text-xs uppercase tracking-widest font-semibold">
            <Activity className="h-3.5 w-3.5" />
            <span>Telemetry Center</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1 uppercase">
            Security Operations & Adaptive Biometrics Overview
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Continuous real-time risk evaluation, multi-factor biometric telemetry, and automated escalation logs.
          </p>
        </div>
        <button
          id="dashboard-new-transaction-btn"
          onClick={onNavigateToPortal}
          className="inline-flex items-center space-x-2 px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black rounded text-xs font-bold uppercase tracking-wider shadow-[0_0_12px_rgba(249,115,22,0.35)] transition active:scale-95"
        >
          <span>Initiate Test Payment</span>
          <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3.5">
        
        {/* Total Transactions */}
        <div className="bg-[#121214] p-4 rounded-xl border border-zinc-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-medium">
            <span className="text-[10px] uppercase font-mono tracking-wider">Total Volume</span>
            <Activity className="h-4 w-4 text-orange-400" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-white">₹{totalVolume.toLocaleString()}</div>
            <p className="text-[11px] text-zinc-500 mt-0.5">{totalTxCount} requests tracked</p>
          </div>
        </div>

        {/* Approved */}
        <div className="bg-[#121214] p-4 rounded-xl border border-zinc-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-medium">
            <span className="text-[10px] uppercase font-mono tracking-wider">Approved</span>
            <CheckCircle className="h-4 w-4 text-green-400" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-green-400">{approvedTxCount}</div>
            <p className="text-[11px] text-zinc-500 mt-0.5">{totalTxCount > 0 ? ((approvedTxCount / totalTxCount) * 100).toFixed(0) : 0}% success rate</p>
          </div>
        </div>

        {/* Step-Up Authentications */}
        <div className="bg-[#121214] p-4 rounded-xl border border-zinc-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-medium">
            <span className="text-[10px] uppercase font-mono tracking-wider">Step-Up Auth</span>
            <Layers className="h-4 w-4 text-orange-400" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-orange-400">{stepUpTxCount}</div>
            <p className="text-[11px] text-zinc-500 mt-0.5">Escalated to FP / Iris</p>
          </div>
        </div>

        {/* Blocked Attacks */}
        <div className="bg-[#121214] p-4 rounded-xl border border-zinc-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-medium">
            <span className="text-[10px] uppercase font-mono tracking-wider">Blocked / Alerts</span>
            <ShieldAlert className="h-4 w-4 text-red-400" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-red-400">{blockedTxCount}</div>
            <p className="text-[11px] text-zinc-500 mt-0.5">Critical anomalies</p>
          </div>
        </div>

        {/* Fraud Prevented */}
        <div className="bg-[#121214] p-4 rounded-xl border border-zinc-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-medium">
            <span className="text-[10px] uppercase font-mono tracking-wider">Fraud Prevented</span>
            <ShieldCheck className="h-4 w-4 text-green-400" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-white">₹{fraudPreventedValue.toLocaleString()}</div>
            <p className="text-[11px] text-zinc-500 mt-0.5">Saved by anti-spoof</p>
          </div>
        </div>

        {/* Average Risk Score */}
        <div className="bg-[#121214] p-4 rounded-xl border border-zinc-800 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 font-medium">
            <span className="text-[10px] uppercase font-mono tracking-wider">Avg Risk Score</span>
            <TrendingUp className="h-4 w-4 text-orange-400" />
          </div>
          <div>
            <div className="text-xl font-bold font-mono text-orange-400">{avgRiskScore} <span className="text-xs text-zinc-500">/ 100</span></div>
            <p className="text-[11px] text-zinc-500 mt-0.5">Platform risk index</p>
          </div>
        </div>

      </div>

      {/* Visual Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Risk Trend Timeline (7 cols) */}
        <div className="lg:col-span-7 bg-[#121214] rounded-xl border border-zinc-800 p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight">Transaction Value & Risk Trajectory</h3>
              <p className="text-xs text-zinc-400">Live timeline showing how amount spikes elevate risk score</p>
            </div>
            <span className="text-[10px] font-mono text-orange-400 bg-orange-950/30 border border-orange-500/30 px-2 py-0.5 rounded">
              LIVE TELEMETRY
            </span>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={timelineData}>
                <defs>
                  <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F27D26" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F27D26" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#71717a' }} stroke="#27272a" />
                <YAxis tick={{ fontSize: 10, fill: '#71717a' }} stroke="#27272a" />
                <Tooltip 
                  formatter={(val: any, name: string) => [
                    name === 'amount' ? `₹${Number(val).toLocaleString()}` : `${val}/100`,
                    name === 'amount' ? 'Amount' : 'Risk Score'
                  ]}
                  contentStyle={{ backgroundColor: '#09090b', borderColor: '#27272a', borderRadius: '8px', color: '#f4f4f5', fontSize: '11px', fontFamily: 'monospace' }}
                />
                <Area type="monotone" dataKey="risk" stroke="#F27D26" strokeWidth={2} fillOpacity={1} fill="url(#riskGrad)" name="risk" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Risk Distribution Breakdown (5 cols) */}
        <div className="lg:col-span-5 bg-[#121214] rounded-xl border border-zinc-800 p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-white tracking-tight">Adaptive Authentication Tiers</h3>
              <p className="text-xs text-zinc-400">Volume distribution by required security level</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {riskDistributionData.map((d) => (
              <div key={d.name} className="p-2.5 rounded border border-zinc-800 bg-zinc-900/80 flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
                  <span className="text-zinc-300 font-medium text-[11px]">{d.name}</span>
                </div>
                <span className="font-mono font-bold text-white">{d.count}</span>
              </div>
            ))}
          </div>

          <div className="p-3 bg-orange-950/20 border border-orange-500/30 rounded-lg text-[11px] text-zinc-300 leading-relaxed">
            <strong className="text-orange-400 font-mono">Σ-ENGINE LOGIC:</strong> 70%+ of normal daily transactions only require low-friction Face + Liveness. Fingerprint & Iris are dynamically requested only when risk rises.
          </div>
        </div>

      </div>

      {/* Live Transaction Feed Table */}
      <div className="bg-[#121214] rounded-xl border border-zinc-800 p-6 space-y-4 shadow-xl">
        
        {/* Table Filters & Search */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white tracking-tight">Live Transaction Feed</h3>
            <p className="text-xs text-zinc-400">Real-time ledger of processed payment authentication attempts</p>
          </div>

          <div className="flex items-center space-x-2">
            {/* Search */}
            <div className="relative">
              <Search className="h-3.5 w-3.5 text-zinc-500 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Search tx, user, merchant..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs font-mono rounded bg-zinc-900 border border-zinc-800 text-zinc-200 placeholder-zinc-600 focus:outline-none focus:border-orange-500 w-52"
              />
            </div>

            {/* Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="text-xs font-mono rounded bg-zinc-900 border border-zinc-800 px-2.5 py-1.5 text-zinc-300 focus:outline-none focus:border-orange-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="APPROVED">Approved</option>
              <option value="BLOCKED">Blocked</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-500 uppercase tracking-widest font-mono text-[10px] bg-zinc-900/60">
                <th className="py-2.5 px-3">Transaction ID</th>
                <th className="py-2.5 px-3">User & Account</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Merchant / City</th>
                <th className="py-2.5 px-3">Risk Score</th>
                <th className="py-2.5 px-3">Auth Tier Enforced</th>
                <th className="py-2.5 px-3">Decision</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60">
              {filteredTransactions.map((tx) => {
                const isBlocked = tx.status === 'BLOCKED';

                return (
                  <tr key={tx.id} className="hover:bg-zinc-900/60 transition-colors group">
                    <td className="py-3 px-3 font-mono font-medium text-orange-400">
                      {tx.id}
                    </td>
                    <td className="py-3 px-3 font-medium text-zinc-200">
                      <div>{tx.userName}</div>
                      <div className="text-[10px] font-mono text-zinc-500">{tx.userId}</div>
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-white">
                      ₹{tx.amount.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-zinc-400">
                      <div className="text-zinc-300">{tx.merchant}</div>
                      <div className="text-[10px] text-zinc-500 flex items-center gap-1 font-mono">
                        <MapPin className="h-2.5 w-2.5 text-zinc-600" />
                        <span>{tx.location.city} {tx.location.isUnusual ? '⚠️' : ''}</span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded font-mono font-bold text-xs ${
                        tx.riskScore >= 90 ? 'bg-red-950/60 text-red-400 border border-red-500/30' :
                        tx.riskScore >= 70 ? 'bg-orange-950/60 text-orange-400 border border-orange-500/30' :
                        tx.riskScore >= 31 ? 'bg-amber-950/60 text-amber-400 border border-amber-500/30' : 'bg-green-950/60 text-green-400 border border-green-500/30'
                      }`}>
                        {tx.riskScore}/100
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[11px] text-zinc-400">
                      <span className="bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded text-zinc-300 font-mono text-[10px]">
                        {tx.requiredAuthTier.replace(/_/g, ' + ')}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded font-mono font-bold text-[10px] uppercase ${
                        isBlocked
                          ? 'bg-red-950/60 text-red-400 border border-red-500/40'
                          : 'bg-green-950/60 text-green-400 border border-green-500/40'
                      }`}>
                        {tx.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => onSelectTransactionForInspection(tx)}
                        className="text-xs font-mono text-orange-400 hover:text-orange-300 px-2 py-1 rounded hover:bg-orange-950/30 transition uppercase font-semibold"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

      </div>

    </div>
  );
};
