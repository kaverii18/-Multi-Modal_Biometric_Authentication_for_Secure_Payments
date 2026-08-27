import React, { useState, useEffect } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { PaymentPortal } from './components/PaymentPortal';
import { DashboardView } from './components/DashboardView';
import { AdaptiveEngineView } from './components/AdaptiveEngineView';
import { BiometricsStudioView } from './components/BiometricsStudioView';
import { RiskAnalysisView } from './components/RiskAnalysisView';
import { SecurityIncidentsView } from './components/SecurityIncidentsView';
import { RiskSimulatorView } from './components/RiskSimulatorView';
import { AiSecurityAssistantView } from './components/AiSecurityAssistantView';
import { AuditLogsView } from './components/AuditLogsView';
import { PrivacyArchitectureView } from './components/PrivacyArchitectureView';
import { SystemHealthView } from './components/SystemHealthView';
import { LaunchDemoModal } from './components/LaunchDemoModal';
import { BiometricVerificationModal } from './components/BiometricVerificationModal';
import { TransactionDetailDrawer } from './components/TransactionDetailDrawer';

import { 
  MOCK_USER_PROFILES, 
  INITIAL_TRANSACTIONS, 
  INITIAL_SECURITY_INCIDENTS, 
  INITIAL_AUDIT_LOGS 
} from './data/mockData';
import { 
  Transaction, 
  SecurityIncident, 
  AuditLogEntry, 
  UserBehaviourProfile, 
  DemoScenario, 
  RiskAssessment,
  BiometricResult,
  AuthTier 
} from './types';
import confetti from 'canvas-confetti';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('PAYMENT_PORTAL');

  // Application Data States
  const [userProfiles] = useState<UserBehaviourProfile[]>(MOCK_USER_PROFILES);
  const [transactions, setTransactions] = useState<Transaction[]>(INITIAL_TRANSACTIONS);
  const [incidents, setIncidents] = useState<SecurityIncident[]>(INITIAL_SECURITY_INCIDENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [isAiActive, setIsAiActive] = useState(true);

  // Modals and Drawers
  const [isDemoModalOpen, setIsDemoModalOpen] = useState(false);
  const [selectedDemoScenario, setSelectedDemoScenario] = useState<DemoScenario | null>(null);
  
  const [isBiometricModalOpen, setIsBiometricModalOpen] = useState(false);
  const [activeBiometricPayload, setActiveBiometricPayload] = useState<{
    assessment: RiskAssessment;
    txData: any;
    forceLivenessFail?: boolean;
  } | null>(null);

  const [inspectedTransaction, setInspectedTransaction] = useState<Transaction | null>(null);
  const [toastNotification, setToastNotification] = useState<{ title: string; message: string; type: 'success' | 'error' | 'info' } | null>(null);

  const showToast = (title: string, message: string, type: 'success' | 'error' | 'info' = 'info') => {
    setToastNotification({ title, message, type });
    setTimeout(() => {
      setToastNotification(null);
    }, 4500);
  };

  // Toggle AI mode via backend endpoint and local fallback
  const handleToggleAi = async () => {
    try {
      const res = await fetch('/api/system-status/toggle-ai', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setIsAiActive(data.isAiActive);
        showToast(
          data.isAiActive ? 'AI Engine Activated' : 'Fallback Engine Activated',
          data.isAiActive
            ? 'Gemini 3.7 Flash connected for natural language risk explainability.'
            : 'Simulated AI outage. Full deterministic rules active with zero downtime.',
          data.isAiActive ? 'success' : 'info'
        );
      }
    } catch (e) {
      setIsAiActive((prev) => !prev);
    }
  };

  // Request Biometric verification from payment portal
  const handleRequestBiometricVerification = (
    assessment: RiskAssessment,
    txData: any,
    forceLivenessFail?: boolean
  ) => {
    if (assessment.requiredTier === 'BLOCKED') {
      // Hard block without modal
      handleCompleteTransaction(txData, [], false, assessment);
      return;
    }

    setActiveBiometricPayload({ assessment, txData, forceLivenessFail });
    setIsBiometricModalOpen(true);
  };

  // Complete a transaction after biometrics or immediate block
  const handleCompleteTransaction = async (
    txData: any,
    biometricResults: BiometricResult[],
    allBiometricsPassed: boolean,
    overrideAssessment?: RiskAssessment
  ) => {
    const assessment = overrideAssessment || activeBiometricPayload?.assessment;
    const isApproved = allBiometricsPassed && assessment?.requiredTier !== 'BLOCKED';

    const txId = `TX-${Math.floor(1000 + Math.random() * 9000)}`;
    const timestamp = new Date().toISOString();

    const newTx: Transaction = {
      id: txId,
      userId: txData.userId,
      userName: txData.userName,
      amount: txData.amount,
      currency: 'INR',
      merchant: txData.merchant,
      category: txData.category,
      timestamp,
      status: isApproved ? 'APPROVED' : 'BLOCKED',
      riskScore: txData.riskScore,
      riskLevel: txData.riskLevel,
      requiredAuthTier: txData.requiredAuthTier,
      escalationCount: txData.escalationCount,
      device: txData.device,
      location: txData.location,
      biometricResults,
      cryptographicProof: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
    };

    // Update transactions
    setTransactions((prev) => [newTx, ...prev]);

    // Create Audit Log
    const newLog: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp,
      eventType: isApproved ? 'TRANSACTION_APPROVED' : 'TRANSACTION_BLOCKED',
      actor: txData.userId,
      details: `${isApproved ? 'Approved' : 'Blocked'} ₹${txData.amount} at ${txData.merchant} (Risk: ${txData.riskScore}/100, Tier: ${txData.requiredAuthTier})`,
      integrityHash: newTx.cryptographicProof || `0x${Date.now()}`,
    };
    setAuditLogs((prev) => [newLog, ...prev]);

    // If blocked or spoofing detected, create Security Incident
    if (!isApproved) {
      const isSpoof = biometricResults.some((b) => b.spoofDetected);
      const newInc: SecurityIncident = {
        id: `INC-${Math.floor(100 + Math.random() * 900)}`,
        transactionId: txId,
        userId: txData.userId,
        severity: isSpoof || txData.riskScore >= 90 ? 'CRITICAL' : 'HIGH',
        status: 'PENDING_REVIEW',
        title: isSpoof
          ? `Biometric Spoof Presentation Attack on ${txData.merchant}`
          : `High-Risk Transaction Blocked (Risk: ${txData.riskScore}/100)`,
        description: isSpoof
          ? `Anti-spoofing liveness challenge detected static 2D screen presentation attack for ₹${txData.amount}.`
          : `Automated rule engine triggered hard block due to contextual risk score ${txData.riskScore}/100.`,
        detectedSignals: isSpoof
          ? ['2D Screen Presentation Attack', 'Zero Saccadic Eye Pulse', 'Baseline Deviation']
          : ['Rapid Velocity Surge', 'Unusual Geography', 'Baseline Spending Anomaly'],
        aiAnalysisGuidance: `Immediate mitigation recommended. Verify device footprint and notify account holder.`,
        timestamp,
      };
      setIncidents((prev) => [newInc, ...prev]);
      
      showToast(
        'Transaction Blocked & Incident Logged',
        `Risk score ${txData.riskScore}/100. Security Incident ${newInc.id} created for triage.`,
        'error'
      );
    } else {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
      showToast(
        'Transaction Approved',
        `₹${txData.amount.toLocaleString()} authorized via ${txData.requiredAuthTier.replace(/_/g, ' + ')}.`,
        'success'
      );
    }

    // Try posting to backend
    try {
      await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newTx),
      });
    } catch (err) {
      // client-side state is already updated
    }

    return newTx;
  };

  // Handle analyst incident status update
  const handleUpdateIncidentStatus = async (
    incidentId: string,
    newStatus: SecurityIncident['status'],
    analystNotes: string
  ) => {
    setIncidents((prev) =>
      prev.map((inc) => (inc.id === incidentId ? { ...inc, status: newStatus } : inc))
    );

    const logEntry: AuditLogEntry = {
      id: `LOG-${Date.now()}`,
      timestamp: new Date().toISOString(),
      eventType: 'INCIDENT_TRIAGED',
      actor: 'SecOps Analyst',
      details: `${incidentId} updated to ${newStatus}. Notes: ${analystNotes}`,
      integrityHash: `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`,
    };
    setAuditLogs((prev) => [logEntry, ...prev]);

    showToast('Incident Updated', `${incidentId} status changed to ${newStatus}.`, 'info');
  };

  const pendingIncidentsCount = incidents.filter((i) => i.status === 'PENDING_REVIEW' || i.status === 'INVESTIGATING').length;

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E0E0E0] flex flex-col font-sans selection:bg-orange-500 selection:text-black">
      
      {/* Toast Notification */}
      {toastNotification && (
        <div className="fixed bottom-5 right-5 z-50 animate-in slide-in-from-bottom-5 duration-200">
          <div className={`p-4 rounded-xl shadow-2xl border flex items-start space-x-3 max-w-md ${
            toastNotification.type === 'success'
              ? 'bg-zinc-900/95 text-zinc-100 border-green-500/40 shadow-green-500/10'
              : toastNotification.type === 'error'
              ? 'bg-zinc-900/95 text-zinc-100 border-red-500/40 shadow-red-500/10'
              : 'bg-zinc-900/95 text-zinc-100 border-orange-500/40 shadow-orange-500/10'
          }`}>
            <div className="text-xs">
              <h4 className="font-bold tracking-tight text-white">{toastNotification.title}</h4>
              <p className="text-zinc-400 mt-0.5">{toastNotification.message}</p>
            </div>
          </div>
        </div>
      )}

      {/* Main Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenDemoModal={() => setIsDemoModalOpen(true)}
        isAiActive={isAiActive}
        onToggleAi={handleToggleAi}
        pendingIncidentsCount={pendingIncidentsCount}
      />

      {/* Active View Container */}
      <main className="flex-1 pb-16">
        {activeTab === 'PAYMENT_PORTAL' && (
          <PaymentPortal
            userProfiles={userProfiles}
            onExecuteTransaction={async (txData, results) => {
              return handleCompleteTransaction(txData, results, true);
            }}
            onRequestBiometricVerification={handleRequestBiometricVerification}
            selectedDemoScenario={selectedDemoScenario}
            onClearDemoScenario={() => setSelectedDemoScenario(null)}
          />
        )}

        {activeTab === 'DASHBOARD' && (
          <DashboardView
            transactions={transactions}
            incidents={incidents}
            userProfiles={userProfiles}
            onSelectTransactionForInspection={(tx) => setInspectedTransaction(tx)}
            onNavigateToPortal={() => setActiveTab('PAYMENT_PORTAL')}
          />
        )}

        {activeTab === 'ADAPTIVE_ENGINE' && <AdaptiveEngineView />}

        {activeTab === 'BIOMETRICS_STUDIO' && <BiometricsStudioView />}

        {activeTab === 'BEHAVIORAL_RISK' && <RiskAnalysisView userProfiles={userProfiles} />}

        {activeTab === 'INCIDENTS' && (
          <SecurityIncidentsView
            incidents={incidents}
            onUpdateIncidentStatus={handleUpdateIncidentStatus}
          />
        )}

        {activeTab === 'WHAT_IF_SIMULATOR' && <RiskSimulatorView userProfiles={userProfiles} />}

        {activeTab === 'AI_ASSISTANT' && (
          <AiSecurityAssistantView
            transactions={transactions}
            incidents={incidents}
            isAiActive={isAiActive}
          />
        )}

        {activeTab === 'AUDIT_LOGS' && <AuditLogsView logs={auditLogs} />}

        {activeTab === 'PRIVACY_DESIGN' && <PrivacyArchitectureView />}

        {activeTab === 'SYSTEM_HEALTH' && (
          <SystemHealthView
            isAiActive={isAiActive}
            onToggleAi={handleToggleAi}
          />
        )}
      </main>

      {/* Launch Demo Scenarios Modal */}
      <LaunchDemoModal
        isOpen={isDemoModalOpen}
        onClose={() => setIsDemoModalOpen(false)}
        onSelectScenario={(scenario) => {
          setSelectedDemoScenario(scenario);
          setActiveTab('PAYMENT_PORTAL');
        }}
      />

      {/* Biometric Verification Modal */}
      {activeBiometricPayload && (
        <BiometricVerificationModal
          isOpen={isBiometricModalOpen}
          requiredTier={activeBiometricPayload.assessment.requiredTier}
          amount={activeBiometricPayload.txData.amount}
          merchant={activeBiometricPayload.txData.merchant}
          riskScore={activeBiometricPayload.assessment.totalScore}
          forceLivenessFailDefault={activeBiometricPayload.forceLivenessFail}
          onComplete={(results, allPassed) => {
            setIsBiometricModalOpen(false);
            handleCompleteTransaction(activeBiometricPayload.txData, results, allPassed);
          }}
          onCancel={() => {
            setIsBiometricModalOpen(false);
          }}
        />
      )}

      {/* Transaction Forensic Inspector Drawer */}
      <TransactionDetailDrawer
        transaction={inspectedTransaction}
        onClose={() => setInspectedTransaction(null)}
      />

    </div>
  );
};

export default App;
