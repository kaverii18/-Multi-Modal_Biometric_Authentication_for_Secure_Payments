import { RiskAssessment, RiskFactor, AuthTier, RiskLevel, UserBehaviourProfile, Transaction, BiometricResult } from '../types';

export interface EvaluateRiskParams {
  transactionId: string;
  userId: string;
  userProfile: UserBehaviourProfile;
  amount: number;
  isNewDevice: boolean;
  isUnusualLocation: boolean;
  locationCity: string;
  isOffHours?: boolean;
  failedAttempts?: number;
  recentTxCountIn10Min?: number;
  biometricResults?: BiometricResult[];
  forceLivenessFail?: boolean;
}

export function calculateRiskAssessment(params: EvaluateRiskParams): RiskAssessment {
  const {
    transactionId,
    userProfile,
    amount,
    isNewDevice,
    isUnusualLocation,
    locationCity,
    isOffHours = false,
    failedAttempts = 0,
    recentTxCountIn10Min = 1,
    biometricResults = [],
    forceLivenessFail = false,
  } = params;

  const factors: RiskFactor[] = [];
  let baseScore = 5; // minimal nominal base risk

  // 1. Transaction Amount Anomaly
  const baselineMax = userProfile.normalAmountRange.max;
  const baselineAvg = userProfile.normalAmountRange.avg;
  const amountRatio = amount / baselineAvg;

  if (amount > baselineMax * 50) {
    // 50x baseline
    const contrib = 30;
    baseScore += contrib;
    factors.push({
      id: 'F_AMT_EXTREME',
      category: 'TRANSACTION',
      name: 'High-Value Deviation (Extreme)',
      description: `Transaction amount (₹${amount.toLocaleString()}) is ${amountRatio.toFixed(1)}x greater than user average (₹${baselineAvg.toLocaleString()}).`,
      scoreContribution: contrib,
      severity: 'CRITICAL',
      detectedValue: `₹${amount.toLocaleString()}`,
      baselineValue: `₹${userProfile.normalAmountRange.min} - ₹${userProfile.normalAmountRange.max}`,
    });
  } else if (amount > baselineMax * 10) {
    // 10x baseline
    const contrib = 22;
    baseScore += contrib;
    factors.push({
      id: 'F_AMT_VERY_HIGH',
      category: 'TRANSACTION',
      name: 'Substantial Amount Spike',
      description: `Transaction amount (₹${amount.toLocaleString()}) is ${amountRatio.toFixed(1)}x above user historical average.`,
      scoreContribution: contrib,
      severity: 'HIGH',
      detectedValue: `₹${amount.toLocaleString()}`,
      baselineValue: `₹${userProfile.normalAmountRange.min} - ₹${userProfile.normalAmountRange.max}`,
    });
  } else if (amount > baselineMax) {
    const contrib = 14;
    baseScore += contrib;
    factors.push({
      id: 'F_AMT_MODERATE',
      category: 'TRANSACTION',
      name: 'Moderate Amount Deviation',
      description: `Transaction amount (₹${amount.toLocaleString()}) exceeds normal upper bound (₹${baselineMax.toLocaleString()}).`,
      scoreContribution: contrib,
      severity: 'MEDIUM',
      detectedValue: `₹${amount.toLocaleString()}`,
      baselineValue: `₹${userProfile.normalAmountRange.min} - ₹${userProfile.normalAmountRange.max}`,
    });
  } else {
    // Normal amount
    factors.push({
      id: 'F_AMT_NORMAL',
      category: 'TRANSACTION',
      name: 'Standard Amount Range',
      description: `Transaction amount (₹${amount.toLocaleString()}) matches historical baseline pattern.`,
      scoreContribution: 0,
      severity: 'LOW',
      detectedValue: `₹${amount.toLocaleString()}`,
      baselineValue: `₹${userProfile.normalAmountRange.min} - ₹${userProfile.normalAmountRange.max}`,
    });
  }

  // 2. Device Novelty Risk
  if (isNewDevice) {
    const contrib = 18;
    baseScore += contrib;
    factors.push({
      id: 'F_DEV_NEW',
      category: 'DEVICE',
      name: 'Unrecognized / New Device',
      description: 'Transaction originated from a hardware footprint not found in the user trusted registry.',
      scoreContribution: contrib,
      severity: 'HIGH',
      detectedValue: 'New Hardware Footprint',
      baselineValue: `${userProfile.registeredDevices.length} Registered Devices`,
    });
  } else {
    factors.push({
      id: 'F_DEV_KNOWN',
      category: 'DEVICE',
      name: 'Trusted Hardware Signature',
      description: 'Hardware fingerprint matches authorized device profile.',
      scoreContribution: 0,
      severity: 'LOW',
      detectedValue: 'Enrolled Trusted Device',
    });
  }

  // 3. Location Risk & Travel Disparity
  if (isUnusualLocation) {
    const isOverseas = !userProfile.trustedLocations.some(l => l.includes(locationCity));
    const contrib = isOverseas ? 24 : 15;
    baseScore += contrib;
    factors.push({
      id: 'F_LOC_UNUSUAL',
      category: 'LOCATION',
      name: isOverseas ? 'Geographical Anomaly / Overseas IP' : 'Unusual Domestic Location',
      description: `Payment requested from ${locationCity}, which deviates from trusted home corridors (${userProfile.trustedLocations.join(', ')}).`,
      scoreContribution: contrib,
      severity: isOverseas ? 'CRITICAL' : 'MEDIUM',
      detectedValue: locationCity,
      baselineValue: userProfile.trustedLocations.join(', '),
    });
  }

  // 4. Temporal / Off-Hours Risk
  if (isOffHours) {
    const contrib = 10;
    baseScore += contrib;
    factors.push({
      id: 'F_TIME_OFF',
      category: 'BEHAVIORAL',
      name: 'Off-Hours Transaction Time',
      description: `Transaction initiated outside standard operational activity hours (${userProfile.usualTransactionHours}).`,
      scoreContribution: contrib,
      severity: 'MEDIUM',
      detectedValue: '03:42 AM IST',
      baselineValue: userProfile.usualTransactionHours,
    });
  }

  // 5. Velocity / Frequency Spikes
  if (recentTxCountIn10Min >= 3) {
    const contrib = 20;
    baseScore += contrib;
    factors.push({
      id: 'F_VELOCITY_BURST',
      category: 'BEHAVIORAL',
      name: 'Rapid Transaction Burst (Velocity)',
      description: `${recentTxCountIn10Min} transactions requested in less than 10 minutes, exceeding safe burst limits.`,
      scoreContribution: contrib,
      severity: 'HIGH',
      detectedValue: `${recentTxCountIn10Min} txs / 10 min`,
      baselineValue: `${userProfile.avgTransactionsPerDay} txs / day`,
    });
  }

  // 6. Failed Authentication History
  if (failedAttempts > 0) {
    const contrib = Math.min(failedAttempts * 12, 35);
    baseScore += contrib;
    factors.push({
      id: 'F_PREV_FAILS',
      category: 'AUTHENTICATION',
      name: 'Repeated Prior Verification Failures',
      description: `${failedAttempts} failed biometric attempts registered in current session.`,
      scoreContribution: contrib,
      severity: failedAttempts > 2 ? 'CRITICAL' : 'HIGH',
      detectedValue: `${failedAttempts} Failures`,
      baselineValue: '0 Failures',
    });
  }

  // 7. Biometric / Liveness Signals (Live or Simulated)
  if (forceLivenessFail) {
    const contrib = 50;
    baseScore += contrib;
    factors.push({
      id: 'F_LIVENESS_FAIL',
      category: 'LIVENESS',
      name: 'Anti-Spoofing Failure / Static Photo Detected',
      description: 'Liveness challenge failed. Screen reflection or zero optical pulse detected.',
      scoreContribution: contrib,
      severity: 'CRITICAL',
      detectedValue: 'Liveness Score 22.4% (Threshold: 80%)',
    });
  }

  // Evaluate any passed biometric results
  biometricResults.forEach(res => {
    if (!res.verified || (res.confidenceScore < res.threshold)) {
      const contrib = res.modality === 'FACE' ? 25 : (res.modality === 'VOICE' ? 22 : 20);
      baseScore += contrib;
      factors.push({
        id: `F_BIO_FAIL_${res.modality}`,
        category: 'AUTHENTICATION',
        name: `${res.modality} Confidence Below Threshold`,
        description: `${res.modality} match score (${res.confidenceScore.toFixed(1)}%) is below security threshold (${res.threshold}%).`,
        scoreContribution: contrib,
        severity: 'HIGH',
        detectedValue: `${res.confidenceScore.toFixed(1)}%`,
        baselineValue: `Min ${res.threshold}%`,
      });
    }
  });

  // Clamp score between 0 and 100
  const finalScore = Math.min(Math.max(baseScore, 0), 100);

  // Map to Risk Level and Adaptive Auth Tier
  let riskLevel: RiskLevel = 'LOW';
  let requiredTier: AuthTier = 'FACE_LIVENESS';

  if (finalScore <= 30) {
    riskLevel = 'LOW';
    requiredTier = 'FACE_LIVENESS';
  } else if (finalScore <= 70) {
    riskLevel = 'MEDIUM';
    requiredTier = 'FACE_FINGERPRINT_LIVENESS';
  } else if (finalScore <= 90) {
    riskLevel = 'HIGH';
    requiredTier = 'FACE_FINGERPRINT_IRIS_VOICE_LIVENESS';
  } else {
    riskLevel = 'CRITICAL';
    requiredTier = 'BLOCKED';
  }

  // Generate deterministic fallback explanation
  const deterministicExplanation = generateDeterministicExplanation(finalScore, riskLevel, requiredTier, factors, userProfile);

  return {
    id: `RA-${Date.now()}`,
    transactionId,
    totalScore: finalScore,
    riskLevel,
    requiredTier,
    factors,
    aiExplanation: deterministicExplanation,
    isAiGenerated: false,
    timestamp: new Date().toISOString(),
  };
}

export function generateDeterministicExplanation(
  score: number,
  level: RiskLevel,
  tier: AuthTier,
  factors: RiskFactor[],
  userProfile: UserBehaviourProfile
): string {
  const significantFactors = factors.filter(f => f.scoreContribution > 0);
  
  if (significantFactors.length === 0 || score <= 30) {
    return `Transaction risk is rated LOW (${score}/100). The transaction amount is within the historical baseline for ${userProfile.userName}, originating from a trusted device and verified location. Only low-friction Face + Liveness verification is required.`;
  }

  const factorSummary = significantFactors
    .map(f => `${f.name} (+${f.scoreContribution})`)
    .join(', ');

  if (tier === 'BLOCKED') {
    return `CRITICAL SECURITY ALERT: Transaction risk reached ${score}/100, exceeding the permissible threshold. Primary triggers include: ${factorSummary}. The transaction has been blocked to prevent unauthorized funds transfer, and a high-priority incident record has been generated for security analyst review.`;
  }

  const tierDescription = tier === 'FACE_FINGERPRINT_IRIS_VOICE_LIVENESS' || tier === 'FACE_FINGERPRINT_IRIS_LIVENESS'
    ? 'Maximum Multi-Modal Authentication (Face + Voice + Fingerprint + Iris + Liveness)'
    : 'Step-Up Dual Biometric Authentication (Face + Fingerprint + Liveness)';

  return `Transaction evaluated at ${level} risk (${score}/100). Contributing factors: ${factorSummary}. The Adaptive Authentication Engine has escalated security requirements to ${tierDescription} to safeguard the account while preserving legitimate transaction flow.`;
}
