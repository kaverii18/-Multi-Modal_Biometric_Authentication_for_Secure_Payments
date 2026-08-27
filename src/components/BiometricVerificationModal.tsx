import React, { useState, useEffect, useRef } from 'react';
import { AuthTier, BiometricResult, BiometricModality } from '../types';
import { 
  Camera, 
  Fingerprint, 
  Eye, 
  Mic,
  ShieldCheck, 
  ShieldAlert, 
  AlertCircle, 
  Check, 
  RefreshCw, 
  Sparkles, 
  Scan, 
  X, 
  Activity, 
  Lock,
  ArrowRight,
  Radio,
  Volume2
} from 'lucide-react';
import { 
  computeFaceMatch, 
  computeFingerprintMatch, 
  computeIrisMatch, 
  computeVoiceMatch,
  hashBiometricTemplate, 
  LIVENESS_CHALLENGES,
  VOICE_PASSPHRASES
} from '../utils/biometrics';

interface BiometricVerificationModalProps {
  isOpen: boolean;
  requiredTier: AuthTier;
  amount: number;
  merchant: string;
  riskScore: number;
  forceLivenessFailDefault?: boolean;
  onComplete: (results: BiometricResult[], allPassed: boolean) => void;
  onCancel: () => void;
}

export const BiometricVerificationModal: React.FC<BiometricVerificationModalProps> = ({
  isOpen,
  requiredTier,
  amount,
  merchant,
  riskScore,
  forceLivenessFailDefault = false,
  onComplete,
  onCancel,
}) => {
  // Current active step in multi-modal progression
  const [currentModality, setCurrentModality] = useState<BiometricModality>('FACE');
  const [isVerifying, setIsVerifying] = useState(false);
  const [collectedResults, setCollectedResults] = useState<BiometricResult[]>([]);
  
  // Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanPulse, setScanPulse] = useState(0);

  // Voice recognition state
  const [voicePhraseIdx, setVoicePhraseIdx] = useState(0);
  const [simulateDeepfakeVoice, setSimulateDeepfakeVoice] = useState(false);
  const [voiceRecordingProgress, setVoiceRecordingProgress] = useState(0);
  const [voicePassed, setVoicePassed] = useState<boolean | null>(null);
  const voiceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const voiceAnimRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const [micActive, setMicActive] = useState(false);
  const currentVoicePhrase = VOICE_PASSPHRASES[voicePhraseIdx % VOICE_PASSPHRASES.length];

  // Liveness challenge state
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [challengeProgress, setChallengeProgress] = useState(0);
  const [simulatePhotoAttack, setSimulatePhotoAttack] = useState(forceLivenessFailDefault);
  const [livenessPassed, setLivenessPassed] = useState<boolean | null>(null);

  // Fingerprint & Iris simulation state
  const [selectedFinger, setSelectedFinger] = useState('Right Thumb');
  const [fingerScanningProgress, setFingerScanningProgress] = useState(0);
  const [irisScanningProgress, setIrisScanningProgress] = useState(0);

  // Derive steps needed from tier
  const steps: BiometricModality[] = [];
  if (requiredTier === 'FACE_LIVENESS') {
    steps.push('FACE', 'LIVENESS');
  } else if (requiredTier === 'FACE_VOICE_LIVENESS') {
    steps.push('FACE', 'VOICE', 'LIVENESS');
  } else if (requiredTier === 'FACE_FINGERPRINT_LIVENESS') {
    steps.push('FACE', 'LIVENESS', 'FINGERPRINT');
  } else if (requiredTier === 'FACE_FINGERPRINT_IRIS_LIVENESS') {
    steps.push('FACE', 'LIVENESS', 'FINGERPRINT', 'IRIS');
  } else if (requiredTier === 'FACE_FINGERPRINT_IRIS_VOICE_LIVENESS') {
    steps.push('FACE', 'VOICE', 'LIVENESS', 'FINGERPRINT', 'IRIS');
  } else {
    steps.push('FACE', 'LIVENESS');
  }

  // Active challenge
  const activeChallenge = LIVENESS_CHALLENGES[challengeIndex % LIVENESS_CHALLENGES.length];

  // Initialize camera and voice when modal opens
  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      stopVoiceVisualizer();
      return;
    }

    setSimulatePhotoAttack(forceLivenessFailDefault);
    setCurrentModality(steps[0] || 'FACE');
    setCollectedResults([]);
    setLivenessPassed(null);
    setVoicePassed(null);

    // Start webcam if in face or liveness mode
    startCamera();

    return () => {
      stopCamera();
      stopVoiceVisualizer();
    };
  }, [isOpen, forceLivenessFailDefault, requiredTier]);

  useEffect(() => {
    if (currentModality === 'VOICE') {
      startVoiceVisualizer();
    } else {
      stopVoiceVisualizer();
    }
  }, [currentModality]);

  const startCamera = async () => {
    try {
      setCameraError(null);
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, facingMode: 'user' },
          audio: false,
        });
        setCameraStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } else {
        setCameraError('Webcam not directly accessible. Safe simulated camera stream active.');
      }
    } catch (err: any) {
      setCameraError('Webcam permission not granted. Running in certified camera simulation mode.');
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      setCameraStream(null);
    }
  };

  const startVoiceVisualizer = async () => {
    try {
      let stream: MediaStream | null = null;
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          setMicActive(true);
        } catch (e) {
          setMicActive(false);
        }
      }

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioContextRef.current = ctx;
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        analyserRef.current = analyser;

        if (stream) {
          const source = ctx.createMediaStreamSource(stream);
          source.connect(analyser);
        }
      }
      runVoiceCanvasAnimation();
    } catch (e) {
      runVoiceCanvasAnimation();
    }
  };

  const stopVoiceVisualizer = () => {
    if (voiceAnimRef.current) {
      cancelAnimationFrame(voiceAnimRef.current);
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setMicActive(false);
  };

  const runVoiceCanvasAnimation = () => {
    const canvas = voiceCanvasRef.current;
    if (!canvas) {
      voiceAnimRef.current = requestAnimationFrame(runVoiceCanvasAnimation);
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const draw = () => {
      time += 0.05;
      const width = canvas.width;
      const height = canvas.height;
      ctx.fillStyle = '#0a0a0c';
      ctx.fillRect(0, 0, width, height);

      const bufferLength = analyserRef.current ? analyserRef.current.frequencyBinCount : 24;
      const dataArray = new Uint8Array(bufferLength);
      if (analyserRef.current && micActive) {
        analyserRef.current.getByteFrequencyData(dataArray);
      }

      const barWidth = (width / bufferLength) * 1.6;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        let barHeight = 0;
        if (analyserRef.current && micActive && dataArray[i] > 10) {
          barHeight = (dataArray[i] / 255) * (height * 0.85);
        } else {
          const wave = Math.sin(time * 3 + i * 0.35) * 0.5 + 0.5;
          const decay = Math.exp(-i / 18);
          barHeight = (wave * 0.7 + 0.15) * height * decay * (isVerifying ? 0.9 : 0.4);
        }

        const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
        if (simulateDeepfakeVoice) {
          gradient.addColorStop(0, '#7f1d1d');
          gradient.addColorStop(1, '#ef4444');
        } else {
          gradient.addColorStop(0, '#7c2d12');
          gradient.addColorStop(0.5, '#ea580c');
          gradient.addColorStop(1, '#fb923c');
        }

        ctx.fillStyle = gradient;
        ctx.fillRect(x, height - barHeight, barWidth - 2, barHeight);
        x += barWidth;
      }

      voiceAnimRef.current = requestAnimationFrame(draw);
    };

    draw();
  };

  // Perform Face Capture & Verification
  const executeFaceScan = async () => {
    setIsVerifying(true);
    setScanPulse(1);

    await new Promise((r) => setTimeout(r, 1500));

    const match = computeFaceMatch({ isSpoofAttempt: false });
    const templateHash = await hashBiometricTemplate(`FACE_${Date.now()}_${match.confidence}`);

    const result: BiometricResult = {
      modality: 'FACE',
      verified: match.verified,
      confidenceScore: match.confidence,
      threshold: 85.0,
      templateHash,
      timestamp: new Date().toISOString(),
    };

    const newResults = [...collectedResults, result];
    setCollectedResults(newResults);
    setIsVerifying(false);

    // Determine next step
    if (steps.includes('VOICE')) {
      setCurrentModality('VOICE');
    } else {
      setCurrentModality('LIVENESS');
    }
  };

  // Execute Voice Recognition Step
  const executeVoiceScan = async () => {
    setIsVerifying(true);
    setVoiceRecordingProgress(0);

    const interval = setInterval(() => {
      setVoiceRecordingProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 12;
      });
    }, 150);

    await new Promise((r) => setTimeout(r, 1800));
    clearInterval(interval);

    const match = computeVoiceMatch({
      passphrase: currentVoicePhrase.phrase,
      isDeepfakeAttempt: simulateDeepfakeVoice,
    });
    const templateHash = await hashBiometricTemplate(`VOICE_MFCC_${match.confidence}_${Date.now()}`);

    if (simulateDeepfakeVoice) {
      const failResult: BiometricResult = {
        modality: 'VOICE',
        verified: false,
        confidenceScore: match.confidence,
        threshold: 88.0,
        spoofDetected: true,
        spoofReason: match.spoofReason,
        templateHash,
        voicePassphraseMatched: true,
        acousticMetrics: match.acousticMetrics,
        timestamp: new Date().toISOString(),
      };
      const finalResults = [...collectedResults, failResult];
      setCollectedResults(finalResults);
      setVoicePassed(false);
      setIsVerifying(false);

      setTimeout(() => {
        onComplete(finalResults, false);
      }, 1200);
      return;
    }

    const passResult: BiometricResult = {
      modality: 'VOICE',
      verified: true,
      confidenceScore: match.confidence,
      threshold: 88.0,
      templateHash,
      voicePassphraseMatched: true,
      acousticMetrics: match.acousticMetrics,
      timestamp: new Date().toISOString(),
    };

    const newResults = [...collectedResults, passResult];
    setCollectedResults(newResults);
    setVoicePassed(true);
    setIsVerifying(false);

    setTimeout(() => {
      setCurrentModality('LIVENESS');
    }, 800);
  };

  // Execute Liveness Challenge
  const executeLivenessChallenge = async () => {
    setIsVerifying(true);
    setChallengeProgress(0);

    const interval = setInterval(() => {
      setChallengeProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 10;
      });
    }, 180);

    await new Promise((r) => setTimeout(r, 2000));
    clearInterval(interval);

    if (simulatePhotoAttack) {
      const failResult: BiometricResult = {
        modality: 'LIVENESS',
        verified: false,
        confidenceScore: 22.4,
        threshold: 80.0,
        livenessChallengePassed: false,
        livenessChallengeType: activeChallenge.id,
        spoofDetected: true,
        spoofReason: 'Static screen 2D presentation attack detected; zero micro-saccadic eye movement',
        timestamp: new Date().toISOString(),
      };
      const finalResults = [...collectedResults, failResult];
      setCollectedResults(finalResults);
      setLivenessPassed(false);
      setIsVerifying(false);

      setTimeout(() => {
        onComplete(finalResults, false);
      }, 1200);
      return;
    }

    const passResult: BiometricResult = {
      modality: 'LIVENESS',
      verified: true,
      confidenceScore: 97.6,
      threshold: 80.0,
      livenessChallengePassed: true,
      livenessChallengeType: activeChallenge.id,
      timestamp: new Date().toISOString(),
    };

    const newResults = [...collectedResults, passResult];
    setCollectedResults(newResults);
    setLivenessPassed(true);
    setIsVerifying(false);

    // Check next steps
    if (requiredTier === 'FACE_LIVENESS' || requiredTier === 'FACE_VOICE_LIVENESS') {
      setTimeout(() => {
        onComplete(newResults, true);
      }, 900);
    } else if (
      requiredTier === 'FACE_FINGERPRINT_LIVENESS' || 
      requiredTier === 'FACE_FINGERPRINT_IRIS_LIVENESS' || 
      requiredTier === 'FACE_FINGERPRINT_IRIS_VOICE_LIVENESS'
    ) {
      setTimeout(() => {
        setCurrentModality('FINGERPRINT');
      }, 800);
    }
  };

  // Execute Fingerprint Scan
  const executeFingerprintScan = async () => {
    setIsVerifying(true);
    setFingerScanningProgress(0);

    const interval = setInterval(() => {
      setFingerScanningProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 15;
      });
    }, 120);

    await new Promise((r) => setTimeout(r, 1200));
    clearInterval(interval);

    const match = computeFingerprintMatch(selectedFinger);
    const templateHash = await hashBiometricTemplate(`FP_${selectedFinger}_${match.confidence}`);

    const result: BiometricResult = {
      modality: 'FINGERPRINT',
      verified: match.verified,
      confidenceScore: match.confidence,
      threshold: 90.0,
      templateHash,
      isSimulatedSensor: true,
      timestamp: new Date().toISOString(),
    };

    const newResults = [...collectedResults, result];
    setCollectedResults(newResults);
    setIsVerifying(false);

    if (requiredTier === 'FACE_FINGERPRINT_LIVENESS') {
      setTimeout(() => {
        onComplete(newResults, true);
      }, 900);
    } else if (
      requiredTier === 'FACE_FINGERPRINT_IRIS_LIVENESS' || 
      requiredTier === 'FACE_FINGERPRINT_IRIS_VOICE_LIVENESS'
    ) {
      setTimeout(() => {
        setCurrentModality('IRIS');
      }, 800);
    }
  };

  // Execute Iris Scan
  const executeIrisScan = async () => {
    setIsVerifying(true);
    setIrisScanningProgress(0);

    const interval = setInterval(() => {
      setIrisScanningProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return prev + 12;
      });
    }, 140);

    await new Promise((r) => setTimeout(r, 1400));
    clearInterval(interval);

    const match = computeIrisMatch();
    const templateHash = await hashBiometricTemplate(`IRIS_${match.confidence}`);

    const result: BiometricResult = {
      modality: 'IRIS',
      verified: match.verified,
      confidenceScore: match.confidence,
      threshold: 90.0,
      templateHash,
      isSimulatedSensor: true,
      timestamp: new Date().toISOString(),
    };

    const finalResults = [...collectedResults, result];
    setCollectedResults(finalResults);
    setIsVerifying(false);

    setTimeout(() => {
      onComplete(finalResults, true);
    }, 900);
  };

  if (!isOpen) return null;

  return (
    <div id="biometric-modal-backdrop" className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 overflow-y-auto font-sans">
      <div id="biometric-modal-card" className="bg-[#121214] border border-zinc-800 rounded-2xl shadow-2xl max-w-2xl w-full text-zinc-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        
        {/* Header with Risk & Tier context */}
        <div className="bg-[#0A0A0B] px-6 py-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-9 w-9 rounded-lg bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400">
              <Scan className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight flex items-center gap-2 uppercase">
                Adaptive Biometric Gateway
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-zinc-900 text-orange-400 border border-orange-500/30">
                  Risk: {riskScore}/100
                </span>
              </h2>
              <p className="text-xs text-zinc-400 mt-0.5">
                Payment: ₹{amount.toLocaleString()} to <span className="text-zinc-200 font-medium">{merchant}</span>
              </p>
            </div>
          </div>
          <button
            id="close-biometric-modal-btn"
            onClick={onCancel}
            className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Step Progression Bar */}
        <div className="px-6 py-3 bg-[#0E0E10] border-b border-zinc-800/80 flex items-center justify-between text-xs font-mono">
          <div className="flex items-center space-x-2 w-full overflow-x-auto py-1">
            {steps.map((step, idx) => {
              const isCompleted = collectedResults.some((r) => r.modality === step && r.verified);
              const isFailed = collectedResults.some((r) => r.modality === step && !r.verified);
              const isCurrent = currentModality === step;

              let icon = <Camera className="h-3 w-3" />;
              if (step === 'VOICE') icon = <Mic className="h-3 w-3" />;
              if (step === 'LIVENESS') icon = <Activity className="h-3 w-3" />;
              if (step === 'FINGERPRINT') icon = <Fingerprint className="h-3 w-3" />;
              if (step === 'IRIS') icon = <Eye className="h-3 w-3" />;

              return (
                <React.Fragment key={step}>
                  <div
                    className={`flex items-center space-x-1.5 px-2.5 py-1 rounded text-[10px] uppercase font-bold tracking-wider transition-all whitespace-nowrap ${
                      isFailed
                        ? 'bg-red-950/50 text-red-400 border border-red-500/50'
                        : isCompleted
                        ? 'bg-green-950/50 text-green-400 border border-green-500/50'
                        : isCurrent
                        ? 'bg-orange-500 text-black shadow-[0_0_10px_rgba(249,115,22,0.35)] font-extrabold'
                        : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
                    }`}
                  >
                    {isCompleted ? <Check className="h-3 w-3 text-green-400" /> : icon}
                    <span>{step === 'LIVENESS' ? 'Liveness' : step === 'VOICE' ? 'Voiceprint' : step}</span>
                  </div>
                  {idx < steps.length - 1 && <div className="h-0.5 flex-1 bg-zinc-800 min-w-[12px]" />}
                </React.Fragment>
              );
            })}
          </div>
        </div>

        {/* Modal Main Content Area */}
        <div className="p-6 space-y-6">

          {/* ================= STEP 1: FACE SCAN ================= */}
          {currentModality === 'FACE' && (
            <div id="face-verification-section" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Face Recognition Scan</h3>
                  <p className="text-xs text-zinc-400">Position your face within the digital scanning frame</p>
                </div>
                <span className="text-[10px] font-mono text-green-400 bg-green-950/40 border border-green-500/30 px-2 py-0.5 rounded uppercase">
                  Webcam Sensor
                </span>
              </div>

              {/* Video Camera Viewport */}
              <div className="relative aspect-video w-full bg-black rounded-xl border border-zinc-800 overflow-hidden flex items-center justify-center">
                {cameraStream ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover transform -scale-x-100 opacity-90"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center p-6 text-center space-y-2">
                    <div className="h-12 w-12 rounded-full bg-orange-500/10 border border-orange-500/30 flex items-center justify-center text-orange-400">
                      <Camera className="h-6 w-6 animate-pulse" />
                    </div>
                    <p className="text-xs text-zinc-400 max-w-xs font-mono">{cameraError || 'Initializing camera stream...'}</p>
                  </div>
                )}

                {/* Face Scanning HUD Overlay */}
                <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                  <div className="relative w-48 h-56 border border-dashed border-orange-500/60 rounded-2xl flex items-center justify-center shadow-[inset_0_0_20px_rgba(249,115,22,0.15)]">
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-orange-500 text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded text-black tracking-widest">
                      Face Reticle
                    </div>
                    {isVerifying && (
                      <div className="absolute top-0 left-0 w-full h-1 bg-orange-400 shadow-[0_0_12px_#fb923c] animate-bounce duration-700" />
                    )}
                  </div>
                </div>

                {isVerifying && (
                  <div className="absolute bottom-3 right-3 bg-zinc-950/90 border border-orange-500/40 px-2.5 py-1 rounded text-xs font-mono text-orange-300 flex items-center gap-1.5">
                    <RefreshCw className="h-3 w-3 animate-spin text-orange-400" />
                    <span>Extracting 128D Face Embedding...</span>
                  </div>
                )}
              </div>

              {/* Action */}
              <div className="flex items-center justify-between pt-2">
                <p className="text-[11px] text-zinc-500 flex items-center gap-1 font-mono">
                  <Lock className="h-3.5 w-3.5 text-orange-400" />
                  <span>Privacy Shield: Raw face image is discarded; template is SHA-256 hashed.</span>
                </p>
                <button
                  id="capture-face-btn"
                  onClick={executeFaceScan}
                  disabled={isVerifying}
                  className="px-5 py-2 rounded bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold font-mono uppercase tracking-wider shadow-[0_0_12px_rgba(249,115,22,0.35)] flex items-center space-x-2 transition disabled:opacity-50 active:scale-95"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Matching Face...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4" />
                      <span>Capture & Match Face</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* ================= STEP: VOICE RECOGNITION ================= */}
          {currentModality === 'VOICE' && (
            <div id="voice-verification-section" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Voiceprint Acoustic Recognition</h3>
                  <p className="text-xs text-zinc-400">Speak the cryptographic challenge passphrase to verify vocal tract biometric signature</p>
                </div>
                <span className="text-[10px] font-mono text-orange-400 bg-orange-950/40 border border-orange-500/30 px-2 py-0.5 rounded uppercase flex items-center gap-1">
                  <Radio className="h-3 w-3 animate-pulse text-orange-400" />
                  {micActive ? 'Mic Active' : 'Spectral Sim'}
                </span>
              </div>

              {/* Waveform / Equalizer Box */}
              <div className="bg-black border border-zinc-800 rounded-xl p-5 text-center space-y-4 shadow-[0_0_20px_rgba(249,115,22,0.1)]">
                <canvas
                  ref={voiceCanvasRef}
                  width={400}
                  height={110}
                  className="w-full h-24 object-cover rounded bg-[#0A0A0C] border border-zinc-850"
                />

                {/* Challenge Passphrase */}
                <div className="bg-zinc-900/90 border border-zinc-800 rounded-lg p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-orange-400 uppercase tracking-widest">
                      Spoken Challenge ({voicePhraseIdx + 1}/{VOICE_PASSPHRASES.length})
                    </span>
                    <button
                      onClick={() => setVoicePhraseIdx((p) => p + 1)}
                      className="text-[10px] text-zinc-400 hover:text-orange-400 font-mono underline"
                    >
                      Rotate Phrase
                    </button>
                  </div>
                  <h4 className="text-base font-bold text-white font-mono">
                    "{currentVoicePhrase.phrase}"
                  </h4>
                  <p className="text-[11px] text-zinc-400 font-mono">
                    Acoustic matching analyzes MFCC spectral envelope & pitch jitter micro-tremors
                  </p>
                </div>

                {/* Progress bar */}
                {isVerifying && (
                  <div className="space-y-1.5 max-w-xs mx-auto">
                    <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                      <div
                        className="h-full bg-gradient-to-r from-orange-600 to-orange-400 transition-all duration-100"
                        style={{ width: `${voiceRecordingProgress}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-orange-400 font-mono">
                      Extracting Formants & Deepfake Detection: {voiceRecordingProgress}%
                    </span>
                  </div>
                )}

                {/* Outcome indicator */}
                {voicePassed !== null && (
                  <div
                    className={`p-3 rounded text-xs font-mono flex items-center justify-center space-x-2 ${
                      voicePassed
                        ? 'bg-green-950/40 border border-green-500/40 text-green-300'
                        : 'bg-red-950/40 border border-red-500/40 text-red-300'
                    }`}
                  >
                    {voicePassed ? (
                      <>
                        <ShieldCheck className="h-4 w-4 text-green-400" />
                        <span>VOICEPRINT MATCHED • LIVE SPEAKER VERIFIED (94.2%)</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-4 w-4 text-red-400" />
                        <span>AI CLONED DEEPFAKE DETECTED: Synthetic vocoder artifacts identified!</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Deepfake simulation toggle */}
              <div className="flex items-center justify-between bg-zinc-900 p-3 rounded-lg border border-zinc-800 text-xs">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateDeepfakeVoice}
                    onChange={(e) => setSimulateDeepfakeVoice(e.target.checked)}
                    className="rounded border-zinc-700 bg-zinc-800 text-red-500 focus:ring-red-500 h-4 w-4"
                  />
                  <span className={simulateDeepfakeVoice ? 'text-red-400 font-bold font-mono text-xs' : 'text-zinc-400 font-mono text-xs'}>
                    Simulate AI Voice Cloning / Replay Attack
                  </span>
                </label>

                <button
                  id="execute-voice-btn"
                  onClick={executeVoiceScan}
                  disabled={isVerifying}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold uppercase tracking-wider font-mono rounded shadow-[0_0_12px_rgba(249,115,22,0.35)] transition disabled:opacity-50 active:scale-95 flex items-center gap-1.5"
                >
                  {isVerifying ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : <Mic className="h-3.5 w-3.5" />}
                  <span>{isVerifying ? 'Analyzing Audio...' : 'Speak & Match Voice'}</span>
                </button>
              </div>
            </div>
          )}

          {/* ================= STEP 2: LIVENESS CHALLENGE ================= */}
          {currentModality === 'LIVENESS' && (
            <div id="liveness-verification-section" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Interactive Anti-Spoofing Liveness</h3>
                  <p className="text-xs text-zinc-400">Dynamic challenge response to eliminate printed photo or screen replay attacks</p>
                </div>
                <span className="text-[10px] font-mono text-orange-400 bg-orange-950/40 border border-orange-500/30 px-2 py-0.5 rounded uppercase">
                  Anti-Spoof Active
                </span>
              </div>

              {/* Challenge Box */}
              <div className="bg-black border border-orange-500/30 rounded-xl p-5 text-center space-y-4 shadow-[0_0_20px_rgba(249,115,22,0.1)]">
                <div className="inline-flex items-center justify-center p-3 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400">
                  <Activity className="h-6 w-6 animate-pulse" />
                </div>

                <div>
                  <span className="text-[10px] font-semibold text-orange-400 uppercase tracking-widest font-mono">
                    Dynamic Challenge Motion
                  </span>
                  <h4 className="text-base font-bold text-white mt-1">
                    "{activeChallenge.instruction}"
                  </h4>
                  <p className="text-xs text-zinc-400 mt-1 font-mono">
                    Look directly at the camera and perform the physical motion.
                  </p>
                </div>

                {/* Progress Bar */}
                {isVerifying && (
                  <div className="space-y-1.5 max-w-xs mx-auto">
                    <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                      <div
                        className="h-full bg-gradient-to-r from-orange-600 to-orange-400 transition-all duration-150"
                        style={{ width: `${challengeProgress}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      Optical Motion Vector Analysis: {challengeProgress}%
                    </span>
                  </div>
                )}

                {/* Outcome indicator */}
                {livenessPassed !== null && (
                  <div
                    className={`p-3 rounded text-xs font-mono flex items-center justify-center space-x-2 ${
                      livenessPassed
                        ? 'bg-green-950/40 border border-green-500/40 text-green-300'
                        : 'bg-red-950/40 border border-red-500/40 text-red-300'
                    }`}
                  >
                    {livenessPassed ? (
                      <>
                        <ShieldCheck className="h-4 w-4 text-green-400" />
                        <span>LIVE HUMAN CONFIRMED (97.6% confidence)</span>
                      </>
                    ) : (
                      <>
                        <ShieldAlert className="h-4 w-4 text-red-400" />
                        <span>SPOOFING DETECTED: Static 2D reflection detected. Transaction Blocked!</span>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Spoofing Simulator Toggle (For demonstrations) */}
              <div className="flex items-center justify-between bg-zinc-900 p-3 rounded-lg border border-zinc-800 text-xs">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    id="simulate-photo-attack-toggle"
                    type="checkbox"
                    checked={simulatePhotoAttack}
                    onChange={(e) => setSimulatePhotoAttack(e.target.checked)}
                    className="rounded border-zinc-700 bg-zinc-800 text-red-500 focus:ring-red-500 h-4 w-4"
                  />
                  <span className={simulatePhotoAttack ? 'text-red-400 font-bold font-mono text-xs' : 'text-zinc-400 font-mono text-xs'}>
                    Simulate 2D Photo Attack (Forces Spoof Rejection)
                  </span>
                </label>

                <button
                  id="execute-liveness-btn"
                  onClick={executeLivenessChallenge}
                  disabled={isVerifying}
                  className="px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold uppercase tracking-wider font-mono rounded shadow-[0_0_12px_rgba(249,115,22,0.35)] transition disabled:opacity-50 active:scale-95"
                >
                  {isVerifying ? 'Analyzing Motion...' : 'Run Liveness Check'}
                </button>
              </div>
            </div>
          )}

          {/* ================= STEP 3: FINGERPRINT SCAN ================= */}
          {currentModality === 'FINGERPRINT' && (
            <div id="fingerprint-verification-section" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Capacitive Fingerprint Verification</h3>
                  <p className="text-xs text-zinc-400">Step-Up Authentication required due to elevated risk score ({riskScore}/100)</p>
                </div>
                <span className="text-[10px] font-mono text-orange-400 bg-orange-950/40 border border-orange-500/30 px-2 py-0.5 rounded uppercase">
                  Biometric Sensor
                </span>
              </div>

              {/* Fingerprint Scanner Pad */}
              <div className="bg-black border border-zinc-800 rounded-xl p-6 flex flex-col items-center justify-center space-y-4 shadow-inner">
                <button
                  id="fingerprint-pad-btn"
                  onClick={executeFingerprintScan}
                  disabled={isVerifying}
                  className="relative group cursor-pointer focus:outline-none"
                >
                  {/* Glowing sensor pad */}
                  <div className="h-32 w-32 rounded-2xl bg-gradient-to-b from-zinc-900 to-black border-2 border-orange-500/40 group-hover:border-orange-400 flex items-center justify-center shadow-[0_0_25px_rgba(249,115,22,0.15)] group-hover:shadow-[0_0_35px_rgba(249,115,22,0.3)] transition-all">
                    <Fingerprint className={`h-16 w-16 text-orange-400 group-hover:text-orange-300 transition-colors ${isVerifying ? 'animate-pulse' : ''}`} />
                    
                    {isVerifying && (
                      <div className="absolute inset-0 rounded-2xl border-2 border-orange-400 animate-ping opacity-30" />
                    )}
                  </div>
                </button>

                <div className="text-center font-mono">
                  <p className="text-xs font-bold text-zinc-200">
                    {isVerifying ? 'Extracting Ridge Minutiae...' : 'Click Sensor Pad to Place Finger'}
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">
                    Sensor: Capacitive Demo Biometric Reader • FIDO2 WebAuthn Compatible
                  </p>
                </div>

                {isVerifying && (
                  <div className="w-full max-w-xs space-y-1">
                    <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                      <div
                        className="h-full bg-gradient-to-r from-orange-600 to-orange-400 transition-all duration-100"
                        style={{ width: `${fingerScanningProgress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                      <span>Minutiae Ridge Matching</span>
                      <span>{fingerScanningProgress}%</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Finger Selection */}
              <div className="flex items-center justify-between text-xs pt-1 font-mono">
                <span className="text-zinc-400">Enrolled Digit:</span>
                <div className="flex space-x-1.5">
                  {['Right Thumb', 'Right Index', 'Left Index'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setSelectedFinger(f)}
                      className={`px-3 py-1 rounded text-xs transition ${
                        selectedFinger === f
                          ? 'bg-orange-500 text-black font-bold shadow-[0_0_8px_rgba(249,115,22,0.3)]'
                          : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 4: IRIS SCAN ================= */}
          {currentModality === 'IRIS' && (
            <div id="iris-verification-section" className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-tight">Iris Wavelet Recognition Biometrics</h3>
                  <p className="text-xs text-zinc-400">High-Security Multi-Modal Tier required for critical-risk transaction ({riskScore}/100)</p>
                </div>
                <span className="text-[10px] font-mono text-orange-400 bg-orange-950/40 border border-orange-500/30 px-2 py-0.5 rounded uppercase">
                  Optical Sensor
                </span>
              </div>

              {/* Iris HUD Viewport */}
              <div className="bg-black border border-zinc-800 rounded-xl p-6 flex flex-col items-center justify-center space-y-4 shadow-inner">
                <div className="relative h-32 w-32 rounded-full border-2 border-orange-500/50 flex items-center justify-center bg-zinc-950 shadow-[0_0_30px_rgba(249,115,22,0.2)]">
                  {/* Concentric rings */}
                  <div className="absolute inset-2 rounded-full border border-dashed border-orange-400/40 animate-spin" style={{ animationDuration: '8s' }} />
                  <div className="absolute inset-6 rounded-full border border-orange-500/30" />
                  
                  {/* Iris Pupil Eye */}
                  <Eye className={`h-12 w-12 text-orange-400 ${isVerifying ? 'animate-pulse' : ''}`} />

                  {isVerifying && (
                    <div className="absolute inset-0 rounded-full border border-orange-300 animate-ping opacity-40" />
                  )}
                </div>

                <div className="text-center font-mono">
                  <p className="text-xs font-bold text-zinc-200">
                    {isVerifying ? 'Extracting Daugman 2D Gabor Wavelet Iris Codes...' : 'Align Eye Pupil with Ocular Reticle'}
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-0.5">
                    Sensor: Optical Iris Pattern Recognition System
                  </p>
                </div>

                {isVerifying && (
                  <div className="w-full max-w-xs space-y-1">
                    <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                      <div
                        className="h-full bg-gradient-to-r from-orange-600 to-orange-400 transition-all duration-100"
                        style={{ width: `${irisScanningProgress}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
                      <span>Hamming Distance Code Analysis</span>
                      <span>{irisScanningProgress}%</span>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end pt-2">
                <button
                  id="execute-iris-btn"
                  onClick={executeIrisScan}
                  disabled={isVerifying}
                  className="px-5 py-2 rounded bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold font-mono uppercase tracking-wider shadow-[0_0_12px_rgba(249,115,22,0.35)] transition disabled:opacity-50 flex items-center space-x-2 active:scale-95"
                >
                  {isVerifying ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Scanning Iris...</span>
                    </>
                  ) : (
                    <>
                      <Eye className="h-4 w-4" />
                      <span>Scan & Verify Iris</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer Note */}
        <div className="bg-[#0A0A0B] px-6 py-3 border-t border-zinc-800 text-xs text-zinc-500 flex items-center justify-between font-mono">
          <span className="flex items-center gap-1.5">
            <Lock className="h-3.5 w-3.5 text-orange-400" />
            <span>Zero-Knowledge Biometric Template Hashing (SHA-256)</span>
          </span>
          <span className="text-zinc-400 text-[11px]">Sentinel Gateway v3.5</span>
        </div>

      </div>
    </div>
  );
};

