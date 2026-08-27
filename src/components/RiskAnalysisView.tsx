import React, { useState } from 'react';
import { UserBehaviourProfile } from '../types';
import { 
  User, 
  MapPin, 
  Smartphone, 
  Clock, 
  TrendingUp, 
  ShieldCheck, 
  Activity, 
  AlertTriangle,
  ArrowRight,
  Shield
} from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface RiskAnalysisViewProps {
  userProfiles: UserBehaviourProfile[];
}

export const RiskAnalysisView: React.FC<RiskAnalysisViewProps> = ({ userProfiles }) => {
  const [selectedUserIndex, setSelectedUserIndex] = useState(0);
  const user = userProfiles[selectedUserIndex] || userProfiles[0];

  const spendingHistoryData = [
    { merchant: 'Coffee / Bakery', amount: 450, normal: true },
    { merchant: 'Supermarket', amount: 1850, normal: true },
    { merchant: 'Ride Share', amount: 620, normal: true },
    { merchant: 'Dining', amount: 2400, normal: true },
    { merchant: 'Electronics (Spike)', amount: 42000, normal: false },
    { merchant: 'Luxury (Spike)', amount: 150000, normal: false },
  ];

  return (
    <div id="risk-analysis-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-indigo-600 font-semibold text-xs uppercase tracking-wider">
            <Activity className="h-4 w-4" />
            <span>Behavioral Profiling Engine</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">
            User Behavioral Baselines & Anomaly Curves
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Continuous baseline modeling of spending velocity, registered hardware footprints, trusted geographic corridors, and typical temporal activity windows.
          </p>
        </div>

        {/* User Switcher */}
        <div className="flex items-center space-x-2">
          <span className="text-xs text-slate-500 font-medium">Select Profile:</span>
          <select
            value={selectedUserIndex}
            onChange={(e) => setSelectedUserIndex(Number(e.target.value))}
            className="text-xs font-medium bg-white border border-slate-300 rounded-lg px-3 py-1.5 text-slate-700 shadow-sm focus:outline-none focus:ring-1 focus:ring-indigo-500"
          >
            {userProfiles.map((u, i) => (
              <option key={u.userId} value={i}>
                {u.userName} ({u.userId})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Profile Summary Card */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center space-x-4">
            <div className="h-12 w-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-lg">
              {user.userName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-slate-900">{user.userName}</h2>
                <span className="text-xs font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded">
                  {user.userId}
                </span>
              </div>
              <p className="text-xs text-slate-500">{user.email} • Account: {user.accountNumber}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2 text-xs">
            <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-medium flex items-center gap-1">
              <ShieldCheck className="h-3.5 w-3.5" />
              <span>Full Biometric Enrollment (Face, FP, Iris)</span>
            </span>
          </div>
        </div>

        {/* 4 Behavioral Pillars */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* Pillar 1: Amount Velocity */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Financial Baseline</span>
              <TrendingUp className="h-4 w-4 text-indigo-500" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900">
                ₹{user.normalAmountRange.min} - ₹{user.normalAmountRange.max}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Average Spend: ₹{user.normalAmountRange.avg}</p>
            </div>
          </div>

          {/* Pillar 2: Geographic Corridor */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Trusted Locations</span>
              <MapPin className="h-4 w-4 text-indigo-500" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900">
                {user.trustedLocations.join(', ')}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Domestic corridor established</p>
            </div>
          </div>

          {/* Pillar 3: Hardware Registry */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Trusted Devices</span>
              <Smartphone className="h-4 w-4 text-indigo-500" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900">
                {user.registeredDevices.length} Hardware Footprints
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">{user.registeredDevices[0]?.deviceName}</p>
            </div>
          </div>

          {/* Pillar 4: Temporal Window */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 font-medium">
              <span>Active Hours</span>
              <Clock className="h-4 w-4 text-indigo-500" />
            </div>
            <div>
              <div className="text-base font-bold text-slate-900">
                {user.usualTransactionHours}
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">Avg: {user.avgTransactionsPerDay} tx / day</p>
            </div>
          </div>

        </div>

      </div>

      {/* Spending Anomaly Curve Chart */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Historical Spend vs Anomaly Threshold</h3>
          <p className="text-xs text-slate-500">
            Amounts exceeding ₹{user.normalAmountRange.max.toLocaleString()} trigger mathematical risk acceleration.
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={spendingHistoryData}>
              <XAxis dataKey="merchant" tick={{ fontSize: 10, fill: '#64748b' }} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} />
              <Tooltip
                formatter={(val: any) => [`₹${Number(val).toLocaleString()}`, 'Amount']}
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#f8fafc', fontSize: '11px' }}
              />
              <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};
