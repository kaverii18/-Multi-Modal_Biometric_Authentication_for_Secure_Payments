import { BiometricModality, BiometricResult } from '../types';

// Simple client-side SHA-256 hashing for biometric templates (Privacy-by-Design)
export async function hashBiometricTemplate(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export interface FaceVerificationOptions {
  referenceId?: string;
  isSpoofAttempt?: boolean;
  qualityScore?: number;
}

export function computeFaceMatch(options?: FaceVerificationOptions): { confidence: number; verified: boolean } {
  if (options?.isSpoofAttempt) {
    const confidence = 45 + Math.random() * 20; // 45-65%
    return { confidence: Number(confidence.toFixed(1)), verified: false };
  }
  // Realistic high match for registered user
  const confidence = 94.5 + Math.random() * 4.5; // 94.5 - 99.0%
  return { confidence: Number(confidence.toFixed(1)), verified: true };
}

export function computeFingerprintMatch(fingerId: string, simulateFail = false): { confidence: number; verified: boolean } {
  if (simulateFail) {
    const confidence = 52 + Math.random() * 15;
    return { confidence: Number(confidence.toFixed(1)), verified: false };
  }
  const confidence = 97.2 + Math.random() * 2.4; // 97.2 - 99.6%
  return { confidence: Number(confidence.toFixed(1)), verified: true };
}

export function computeIrisMatch(simulateFail = false): { confidence: number; verified: boolean } {
  if (simulateFail) {
    const confidence = 61 + Math.random() * 14;
    return { confidence: Number(confidence.toFixed(1)), verified: false };
  }
  const confidence = 94.8 + Math.random() * 4.2; // 94.8 - 99.0%
  return { confidence: Number(confidence.toFixed(1)), verified: true };
}

export interface VoiceVerificationOptions {
  passphrase?: string;
  isDeepfakeAttempt?: boolean;
  userReferencePitch?: number;
}

export interface VoiceMatchResult {
  confidence: number;
  verified: boolean;
  acousticMetrics: {
    pitchHz: number;
    formantF1Hz: number;
    formantF2Hz: number;
    jitterPercent: number;
    snrDb: number;
  };
  detectedPhonemes: string[];
  isSyntheticVocoder: boolean;
  spoofReason?: string;
}

export function computeVoiceMatch(options?: VoiceVerificationOptions): VoiceMatchResult {
  if (options?.isDeepfakeAttempt) {
    // Cloned AI voice / synthetic speech model attack
    const confidence = 48.0 + Math.random() * 18.0; // 48 - 66%
    return {
      confidence: Number(confidence.toFixed(1)),
      verified: false,
      acousticMetrics: {
        pitchHz: 130 + Math.random() * 10,
        formantF1Hz: 520,
        formantF2Hz: 1680,
        jitterPercent: 0.05, // unnaturally low jitter characteristic of neural TTS vocoder
        snrDb: 38.5,
      },
      detectedPhonemes: ['S', 'EH', 'N', 'T', 'IH', 'N', 'AH', 'L'],
      isSyntheticVocoder: true,
      spoofReason: 'AI Voice Cloning / Neural Vocoder artifacts detected. Flat pitch variance (<0.1%) and unnatural harmonic roll-off characteristic of text-to-speech replay.',
    };
  }

  // Legitimate speaker match
  const confidence = 95.2 + Math.random() * 4.3; // 95.2 - 99.5%
  const pitchBase = options?.userReferencePitch || 142;
  const pitch = pitchBase + (Math.random() * 12 - 6);

  return {
    confidence: Number(confidence.toFixed(1)),
    verified: true,
    acousticMetrics: {
      pitchHz: Number(pitch.toFixed(1)),
      formantF1Hz: Number((620 + Math.random() * 40).toFixed(0)),
      formantF2Hz: Number((1840 + Math.random() * 80).toFixed(0)),
      jitterPercent: Number((0.42 + Math.random() * 0.25).toFixed(2)), // normal human micro-tremor (0.3 - 0.7%)
      snrDb: Number((24.5 + Math.random() * 6).toFixed(1)),
    },
    detectedPhonemes: ['S', 'EH', 'N', 'T', 'IH', 'N', 'AH', 'L', 'P', 'EY'],
    isSyntheticVocoder: false,
  };
}

export const VOICE_PASSPHRASES = [
  { id: 'VP-1', phrase: 'My voice is my secure cryptographic payment token', durationSeconds: 4 },
  { id: 'VP-2', phrase: 'Authorize SentinelPay payment transfer code seven-four-two', durationSeconds: 5 },
  { id: 'VP-3', phrase: 'Approve dynamic multi-modal checkout authorization', durationSeconds: 4 },
  { id: 'VP-4', phrase: 'SentinelPay biometric voiceprint verified and confirmed', durationSeconds: 4 },
] as const;

export const LIVENESS_CHALLENGES = [
  { id: 'BLINK_TWICE', instruction: 'Please blink twice slowly at the camera', durationMs: 4000 },
  { id: 'HEAD_TILT_LEFT', instruction: 'Please gently tilt your head to the left', durationMs: 4000 },
  { id: 'HEAD_TILT_RIGHT', instruction: 'Please gently tilt your head to the right', durationMs: 4000 },
  { id: 'NOD', instruction: 'Please nod your head slowly', durationMs: 4000 },
] as const;
