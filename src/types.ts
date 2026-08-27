export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export type AuthTier = 
  | 'FACE_LIVENESS' 
  | 'FACE_VOICE_LIVENESS'
  | 'FACE_FINGERPRINT_LIVENESS' 
  | 'FACE_FINGERPRINT_IRIS_LIVENESS'
  | 'FACE_FINGERPRINT_IRIS_VOICE_LIVENESS' 
  | 'BLOCKED';

export type TransactionStatus = 'APPROVED' | 'STEP_UP_REQUIRED' | 'HELD_FOR_REVIEW' | 'BLOCKED';

export type BiometricModality = 'FACE' | 'VOICE' | 'FINGERPRINT' | 'IRIS' | 'LIVENESS';

export interface RiskFactor {
  id: string;
  category: 'TRANSACTION' | 'BEHAVIORAL' | 'DEVICE' | 'LOCATION' | 'AUTHENTICATION' | 'LIVENESS';
  name: string;
  description: string;
  scoreContribution: number; // positive adds to risk
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  detectedValue: string;
  baselineValue?: string;
}

export interface RiskAssessment {
  id: string;
  transactionId: string;
  totalScore: number; // 0 to 100
  riskLevel: RiskLevel;
  requiredTier: AuthTier;
  factors: RiskFactor[];
  aiExplanation?: string;
  isAiGenerated: boolean;
  timestamp: string;
}

export interface BiometricResult {
  modality: BiometricModality;
  verified: boolean;
  confidenceScore: number; // 0 - 100
  threshold: number;
  templateHash?: string;
  livenessChallengePassed?: boolean;
  livenessChallengeType?: 'BLINK_TWICE' | 'HEAD_TILT_LEFT' | 'HEAD_TILT_RIGHT' | 'NOD' | 'MOTION_CHECK' | 'VOICE_PASSPHRASE';
  spokenPassphrase?: string;
  voicePassphraseMatched?: boolean;
  acousticMetrics?: {
    pitchHz: number;
    formantF1Hz: number;
    formantF2Hz: number;
    jitterPercent: number;
    snrDb: number;
  };
  audioAcousticMetrics?: {
    pitchHz: number;
    formantF1Hz: number;
    formantF2Hz: number;
    jitterPercent: number;
    snrDb: number;
  };
  spoofDetected?: boolean;
  spoofReason?: string;
  timestamp: string;
  isSimulatedSensor?: boolean;
}

export interface UserBehaviourProfile {
  userId: string;
  userName: string;
  accountNumber: string;
  email: string;
  normalAmountRange: { min: number; max: number; avg: number };
  trustedLocations: string[];
  registeredDevices: { deviceId: string; deviceName: string; ip: string; browser: string }[];
  usualTransactionHours: string; // e.g. "09:00 - 22:00"
  avgTransactionsPerDay: number;
  enrolledBiometrics: {
    face: boolean;
    voice: boolean;
    fingerprint: boolean;
    iris: boolean;
  };
  voicePassphrase?: string;
  faceReferenceId?: string;
}

export interface Transaction {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  currency: string;
  merchant: string;
  category: string;
  location: {
    city: string;
    country: string;
    latitude?: number;
    longitude?: number;
    isUnusual: boolean;
    distanceFromHomeKm?: number;
  };
  device: {
    id: string;
    name: string;
    ip: string;
    isNew: boolean;
    userAgent: string;
  };
  timestamp: string;
  riskScore: number;
  riskLevel: RiskLevel;
  requiredAuthTier: AuthTier;
  status: TransactionStatus;
  biometricResults?: BiometricResult[];
  escalationCount: number;
  incidentId?: string;
  notes?: string;
  cryptographicProof?: string;
}

export type IncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type IncidentStatus = 'PENDING_REVIEW' | 'INVESTIGATING' | 'RESOLVED' | 'OVERRIDDEN_APPROVED';

export interface SecurityIncident {
  id: string;
  transactionId: string;
  userId: string;
  userName?: string;
  riskScore?: number;
  title?: string;
  description?: string;
  severity?: IncidentSeverity;
  status?: IncidentStatus;
  threatType?: 'BIOMETRIC_SPOOFING' | 'IMPOSSIBLE_TRAVEL' | 'VELOCITY_SPIKE' | 'CREDENTIAL_ANOMALY' | 'HIGH_VALUE_DEVIATION';
  detectedSignals: string[];
  authAttempts?: {
    modality: string;
    success: boolean;
    confidence: number;
    timestamp: string;
  }[];
  recommendedAction?: string;
  finalAction?: 'BLOCKED' | 'APPROVED_BY_ANALYST' | 'UNDER_INVESTIGATION' | 'USER_VERIFIED_OUT_OF_BAND';
  aiAnalysisGuidance?: string;
  analystNotes?: string;
  createdAt?: string;
  timestamp?: string;
  resolvedAt?: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  eventType: string;
  actor: string;
  details: string;
  metadata?: Record<string, any>;
  integrityHash: string;
}

export type AuditLog = AuditLogEntry;

export interface DemoScenario {
  id: string;
  title: string;
  subtitle: string;
  amount: number;
  merchant: string;
  category: string;
  isNewDevice: boolean;
  isUnusualLocation: boolean;
  locationName: string;
  expectedRiskScore: number;
  expectedTier: AuthTier;
  expectedResult: TransactionStatus;
  description: string;
  forceLivenessFail?: boolean;
  rapidSpikeSequence?: boolean;
}

export interface SimulatorState {
  amount: number;
  isNewDevice: boolean;
  isUnusualLocation: boolean;
  locationCity: string;
  isOffHours: boolean;
  failedAttempts: number;
  recentTxCountIn10Min: number;
  faceConfidence: number;
  livenessConfidence: number;
  voiceConfidence: number;
  fingerprintConfidence: number;
  irisConfidence: number;
  simulateSpoofing: boolean;
}
