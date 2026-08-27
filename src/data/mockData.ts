import { UserBehaviourProfile, Transaction, SecurityIncident, AuditLog, DemoScenario } from '../types';

export const INITIAL_USER_PROFILES: UserBehaviourProfile[] = [
  {
    userId: 'USR-001',
    userName: 'Kaveri Sharma',
    accountNumber: 'ACC-8839-4412-9901',
    email: 'kaveri.sharma@securepay.demo',
    normalAmountRange: { min: 500, max: 3000, avg: 1450 },
    trustedLocations: ['Pune, India', 'Mumbai, India'],
    registeredDevices: [
      { deviceId: 'DEV-TRUSTED-01', deviceName: 'MacBook Pro 16 (Work)', ip: '103.21.58.42', browser: 'Chrome 124' },
      { deviceId: 'DEV-TRUSTED-02', deviceName: 'iPhone 15 Pro (Personal)', ip: '103.21.58.99', browser: 'Mobile Safari 17' },
    ],
    usualTransactionHours: '09:00 - 22:00 IST',
    avgTransactionsPerDay: 3.5,
    enrolledBiometrics: {
      face: true,
      voice: true,
      fingerprint: true,
      iris: true,
    },
    voicePassphrase: 'My voice is my secure cryptographic payment token',
    faceReferenceId: 'FACE-REF-001-DEMO',
  },
  {
    userId: 'USR-002',
    userName: 'Vikram Rao',
    accountNumber: 'ACC-5521-7788-3304',
    email: 'vikram.rao@fintech.demo',
    normalAmountRange: { min: 1000, max: 8000, avg: 3200 },
    trustedLocations: ['Bengaluru, India'],
    registeredDevices: [
      { deviceId: 'DEV-TRUSTED-03', deviceName: 'Dell XPS 15 (Corporate)', ip: '182.74.92.11', browser: 'Firefox 125' },
    ],
    usualTransactionHours: '10:00 - 20:00 IST',
    avgTransactionsPerDay: 2.1,
    enrolledBiometrics: {
      face: true,
      voice: true,
      fingerprint: true,
      iris: true,
    },
    voicePassphrase: 'Authorize SentinelPay payment transfer code seven-four-two',
    faceReferenceId: 'FACE-REF-002-DEMO',
  }
];

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'scenario-1',
    title: 'Scenario 1: Low-Risk Everyday Payment',
    subtitle: 'Known device, typical amount, trusted home location',
    amount: 1000,
    merchant: 'Blue Tokai Coffee Roasters',
    category: 'Food & Dining',
    isNewDevice: false,
    isUnusualLocation: false,
    locationName: 'Pune, India',
    expectedRiskScore: 12,
    expectedTier: 'FACE_LIVENESS',
    expectedResult: 'APPROVED',
    description: 'Amount is within typical baseline (₹500-₹3,000). System computes low risk and requests low-friction Face + Liveness authentication only.',
  },
  {
    id: 'scenario-2',
    title: 'Scenario 2: Medium-Risk Step-Up Payment',
    subtitle: 'High amount + Unrecognized iPad device',
    amount: 35000,
    merchant: 'Croma Electronics',
    category: 'Electronics',
    isNewDevice: true,
    isUnusualLocation: false,
    locationName: 'Pune, India',
    expectedRiskScore: 64,
    expectedTier: 'FACE_FINGERPRINT_LIVENESS',
    expectedResult: 'STEP_UP_REQUIRED',
    description: 'Transaction exceeds 10x baseline + novel device detected. Risk escalates to medium tier requiring Face + Fingerprint + Liveness.',
  },
  {
    id: 'scenario-3',
    title: 'Scenario 3: High-Risk Strong Auth Payment',
    subtitle: 'High-value transfer + Overseas London IP location',
    amount: 150000,
    merchant: 'Tanishq Jewellers & Bullion',
    category: 'Luxury & Jewelry',
    isNewDevice: true,
    isUnusualLocation: true,
    locationName: 'London, United Kingdom',
    expectedRiskScore: 86,
    expectedTier: 'FACE_FINGERPRINT_IRIS_VOICE_LIVENESS',
    expectedResult: 'STEP_UP_REQUIRED',
    description: 'Major deviation (100x baseline), overseas travel anomaly, and unregistered device. Engine enforces maximum multi-modal tier (Face + Voice + Fingerprint + Iris + Liveness).',
  },
  {
    id: 'scenario-4',
    title: 'Scenario 4: Biometric Spoofing & Photo Attack',
    subtitle: 'Static image presented / Liveness challenge failure',
    amount: 25000,
    merchant: 'CryptoPay Direct Exchange',
    category: 'Cryptocurrency',
    isNewDevice: true,
    isUnusualLocation: true,
    locationName: 'Bucharest, Romania',
    expectedRiskScore: 98,
    expectedTier: 'BLOCKED',
    expectedResult: 'BLOCKED',
    forceLivenessFail: true,
    description: 'Anti-spoofing engine detects static photo replay attack or failure to respond to randomized blink challenge. Immediately blocked with high-priority security incident.',
  },
  {
    id: 'scenario-5',
    title: 'Scenario 5: High Velocity & Behavioural Anomaly',
    subtitle: 'Surge in spending velocity (₹80,000 off-hours)',
    amount: 80000,
    merchant: 'Global Luxury Forex Vault',
    category: 'Financial Services',
    isNewDevice: true,
    isUnusualLocation: true,
    locationName: 'Dubai, UAE',
    expectedRiskScore: 91,
    expectedTier: 'BLOCKED',
    expectedResult: 'BLOCKED',
    rapidSpikeSequence: true,
    description: 'Rapid consecutive high-value requests in under 3 minutes outside normal transaction hours. Triggers continuous anomaly block and generates risk investigation report.',
  }
];

export const INITIAL_TRANSACTIONS: Transaction[] = [
  {
    id: 'TX-1048',
    userId: 'USR-001',
    userName: 'Kaveri Sharma',
    amount: 1250,
    currency: 'INR',
    merchant: 'Nature\'s Basket Supermarket',
    category: 'Groceries',
    location: { city: 'Pune', country: 'India', isUnusual: false },
    device: { id: 'DEV-TRUSTED-01', name: 'MacBook Pro 16', ip: '103.21.58.42', isNew: false, userAgent: 'Chrome/124.0.0' },
    timestamp: '2026-08-27T06:45:00Z',
    riskScore: 14,
    riskLevel: 'LOW',
    requiredAuthTier: 'FACE_LIVENESS',
    status: 'APPROVED',
    escalationCount: 0,
    biometricResults: [
      { modality: 'FACE', verified: true, confidenceScore: 97.2, threshold: 85, timestamp: '2026-08-27T06:45:05Z' },
      { modality: 'LIVENESS', verified: true, confidenceScore: 96.0, threshold: 80, livenessChallengePassed: true, livenessChallengeType: 'BLINK_TWICE', timestamp: '2026-08-27T06:45:08Z' }
    ]
  },
  {
    id: 'TX-1047',
    userId: 'USR-001',
    userName: 'Kaveri Sharma',
    amount: 42000,
    currency: 'INR',
    merchant: 'Apple Store BKC',
    category: 'Electronics',
    location: { city: 'Mumbai', country: 'India', isUnusual: false },
    device: { id: 'DEV-NEW-88', name: 'iPad Pro 12.9', ip: '157.34.12.89', isNew: true, userAgent: 'Safari/17.4' },
    timestamp: '2026-08-27T05:12:00Z',
    riskScore: 68,
    riskLevel: 'MEDIUM',
    requiredAuthTier: 'FACE_FINGERPRINT_LIVENESS',
    status: 'APPROVED',
    escalationCount: 1,
    biometricResults: [
      { modality: 'FACE', verified: true, confidenceScore: 95.8, threshold: 85, timestamp: '2026-08-27T05:12:10Z' },
      { modality: 'LIVENESS', verified: true, confidenceScore: 98.4, threshold: 80, livenessChallengePassed: true, livenessChallengeType: 'HEAD_TILT_LEFT', timestamp: '2026-08-27T05:12:14Z' },
      { modality: 'FINGERPRINT', verified: true, confidenceScore: 98.6, threshold: 90, isSimulatedSensor: true, timestamp: '2026-08-27T05:12:22Z' }
    ]
  },
  {
    id: 'TX-1046',
    userId: 'USR-001',
    userName: 'Kaveri Sharma',
    amount: 185000,
    currency: 'INR',
    merchant: 'Royal Diamonds Ltd',
    category: 'Luxury & Jewelry',
    location: { city: 'Singapore', country: 'Singapore', isUnusual: true, distanceFromHomeKm: 3900 },
    device: { id: 'DEV-NEW-99', name: 'Linux Workstation', ip: '118.200.45.12', isNew: true, userAgent: 'Firefox/124.0' },
    timestamp: '2026-08-26T22:30:00Z',
    riskScore: 88,
    riskLevel: 'HIGH',
    requiredAuthTier: 'FACE_FINGERPRINT_IRIS_VOICE_LIVENESS',
    status: 'APPROVED',
    escalationCount: 3,
    biometricResults: [
      { modality: 'FACE', verified: true, confidenceScore: 96.1, threshold: 85, timestamp: '2026-08-26T22:30:15Z' },
      { modality: 'LIVENESS', verified: true, confidenceScore: 97.5, threshold: 80, livenessChallengePassed: true, livenessChallengeType: 'BLINK_TWICE', timestamp: '2026-08-26T22:30:20Z' },
      { modality: 'VOICE', verified: true, confidenceScore: 96.8, threshold: 88, spokenPassphrase: 'My voice is my secure cryptographic payment token', audioAcousticMetrics: { pitchHz: 142.4, formantF1Hz: 630, formantF2Hz: 1850, jitterPercent: 0.45, snrDb: 28.2 }, timestamp: '2026-08-26T22:30:28Z' },
      { modality: 'FINGERPRINT', verified: true, confidenceScore: 99.1, threshold: 90, isSimulatedSensor: true, timestamp: '2026-08-26T22:30:35Z' },
      { modality: 'IRIS', verified: true, confidenceScore: 95.4, threshold: 90, isSimulatedSensor: true, timestamp: '2026-08-26T22:30:45Z' }
    ]
  },
  {
    id: 'TX-1045',
    userId: 'USR-001',
    userName: 'Kaveri Sharma',
    amount: 95000,
    currency: 'INR',
    merchant: 'BitInstant Transfer ATM',
    category: 'Cryptocurrency',
    location: { city: 'Kyiv', country: 'Ukraine', isUnusual: true, distanceFromHomeKm: 5400 },
    device: { id: 'DEV-UNKNOWN-00', name: 'Unknown Android Device', ip: '91.214.77.10', isNew: true, userAgent: 'Dalvik/2.1.0' },
    timestamp: '2026-08-26T18:15:00Z',
    riskScore: 98,
    riskLevel: 'CRITICAL',
    requiredAuthTier: 'BLOCKED',
    status: 'BLOCKED',
    escalationCount: 0,
    incidentId: 'INC-1042',
    biometricResults: [
      { modality: 'FACE', verified: true, confidenceScore: 88.0, threshold: 85, timestamp: '2026-08-26T18:15:05Z' },
      { modality: 'LIVENESS', verified: false, confidenceScore: 22.4, threshold: 80, livenessChallengePassed: false, spoofDetected: true, spoofReason: 'Static screen 2D presentation attack detected; zero optical pulse disparity', timestamp: '2026-08-26T18:15:10Z' }
    ]
  },
  {
    id: 'TX-1044',
    userId: 'USR-002',
    userName: 'Vikram Rao',
    amount: 2800,
    currency: 'INR',
    merchant: 'Amazon India Retail',
    category: 'Shopping',
    location: { city: 'Bengaluru', country: 'India', isUnusual: false },
    device: { id: 'DEV-TRUSTED-03', name: 'Dell XPS 15', ip: '182.74.92.11', isNew: false, userAgent: 'Firefox/125.0' },
    timestamp: '2026-08-26T14:10:00Z',
    riskScore: 8,
    riskLevel: 'LOW',
    requiredAuthTier: 'FACE_LIVENESS',
    status: 'APPROVED',
    escalationCount: 0,
    biometricResults: [
      { modality: 'FACE', verified: true, confidenceScore: 98.4, threshold: 85, timestamp: '2026-08-26T14:10:05Z' },
      { modality: 'LIVENESS', verified: true, confidenceScore: 99.0, threshold: 80, livenessChallengePassed: true, livenessChallengeType: 'BLINK_TWICE', timestamp: '2026-08-26T14:10:09Z' }
    ]
  }
];

export const INITIAL_INCIDENTS: SecurityIncident[] = [
  {
    id: 'INC-1042',
    transactionId: 'TX-1045',
    userId: 'USR-001',
    userName: 'Kaveri Sharma',
    riskScore: 98,
    threatType: 'BIOMETRIC_SPOOFING',
    detectedSignals: [
      'Failed randomized liveness challenge: blink not confirmed within 4000ms window',
      '2D flat screen pixel moiré pattern detected on video frame analyzer',
      'Location anomaly: Kyiv, Ukraine (5,400 km from registered home base Pune)',
      'Transaction amount ₹95,000 is 65x above user typical average (₹1,450)'
    ],
    authAttempts: [
      { modality: 'Face Recognition', success: true, confidence: 88.0, timestamp: '2026-08-26 18:15:05' },
      { modality: 'Liveness Detection', success: false, confidence: 22.4, timestamp: '2026-08-26 18:15:10' }
    ],
    recommendedAction: 'Keep transaction blocked, temporarily lock account credentials, and dispatch SMS/Email push challenge.',
    finalAction: 'BLOCKED',
    analystNotes: 'Automated block confirmed by Anti-Spoofing engine. Confirmed 2D photo replay attack from foreign IP address.',
    createdAt: '2026-08-26T18:15:12Z'
  },
  {
    id: 'INC-1041',
    transactionId: 'TX-1039',
    userId: 'USR-002',
    userName: 'Vikram Rao',
    riskScore: 94,
    threatType: 'IMPOSSIBLE_TRAVEL',
    detectedSignals: [
      'Impossible travel velocity: Bengaluru (10:00 AM) to Frankfurt (10:35 AM) - Speed > 12,000 km/h required',
      'Tor Exit Node IP address: 185.220.101.5',
      'Device footprint mismatch: TorBrowser on Linux vs trusted Dell XPS'
    ],
    authAttempts: [
      { modality: 'Face Recognition', success: false, confidence: 42.1, timestamp: '2026-08-25 10:35:12' }
    ],
    recommendedAction: 'Block transaction immediately and enforce hardware token security key reset.',
    finalAction: 'BLOCKED',
    analystNotes: 'High-confidence automated bot network spoofing transaction metadata. Block maintained.',
    createdAt: '2026-08-25T10:35:18Z'
  }
];

export const MOCK_USER_PROFILES = INITIAL_USER_PROFILES;
export const INITIAL_SECURITY_INCIDENTS = INITIAL_INCIDENTS.map((inc) => ({
  ...inc,
  title: inc.threatType === 'BIOMETRIC_SPOOFING' ? 'Biometric Spoof Presentation Attack' : 'Impossible Travel Anomaly',
  description: inc.detectedSignals[0],
  severity: inc.riskScore >= 90 ? ('CRITICAL' as const) : ('HIGH' as const),
  status: 'PENDING_REVIEW' as const,
  timestamp: inc.createdAt || new Date().toISOString(),
  aiAnalysisGuidance: 'High-confidence automated detection. Human triage recommended.',
}));

export const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: 'AUD-901',
    timestamp: '2026-08-27T06:45:10Z',
    eventType: 'TRANSACTION_INIT',
    actor: 'User: Kaveri Sharma',
    details: 'Initiated checkout for ₹1,250 at Nature Basket. Device: DEV-TRUSTED-01.',
    metadata: { amount: 1250, merchant: "Nature's Basket", deviceId: 'DEV-TRUSTED-01' },
    integrityHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'
  },
  {
    id: 'AUD-902',
    timestamp: '2026-08-27T06:45:11Z',
    eventType: 'RISK_CALCULATED',
    actor: 'System Risk Engine v3.4',
    details: 'Risk score evaluated at 14/100 (Tier: FACE_LIVENESS). Low anomaly baseline.',
    metadata: { score: 14, tier: 'FACE_LIVENESS', factorsCount: 1 },
    integrityHash: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4'
  },
  {
    id: 'AUD-903',
    timestamp: '2026-08-27T06:45:16Z',
    eventType: 'BIOMETRIC_VERIFIED',
    actor: 'Biometric Gateway',
    details: 'Face match: 97.2%, Liveness (Blink): 96.0%. Transaction TX-1048 APPROVED.',
    metadata: { txId: 'TX-1048', faceConfidence: 97.2, livenessConfidence: 96.0 },
    integrityHash: 'ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb'
  },
  {
    id: 'AUD-904',
    timestamp: '2026-08-26T18:15:10Z',
    eventType: 'BIOMETRIC_FAILED',
    actor: 'Anti-Spoofing Subsystem',
    details: 'Liveness challenge rejected (22.4% score). Static screen photo attack detected.',
    metadata: { txId: 'TX-1045', score: 22.4, challenge: 'BLINK_TWICE' },
    integrityHash: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce'
  },
  {
    id: 'AUD-905',
    timestamp: '2026-08-26T18:15:12Z',
    eventType: 'TRANSACTION_BLOCKED',
    actor: 'Adaptive Policy Engine',
    details: 'Transaction TX-1045 blocked. Score 98/100 exceeded Critical Threshold (90).',
    metadata: { txId: 'TX-1045', incidentCreated: 'INC-1042' },
    integrityHash: 'b5a2c96250612366ac8c211df8b677b20e8d777826965395c59f81f288b209a4'
  }
];
