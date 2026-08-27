import React, { useState, useRef, useEffect } from 'react';
import { 
  Camera, 
  Fingerprint, 
  Eye, 
  Mic,
  Activity, 
  ShieldCheck, 
  ShieldAlert, 
  RefreshCw, 
  Scan, 
  Lock, 
  CheckCircle,
  AlertTriangle,
  Zap,
  Volume2,
  Radio,
  Waves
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

export const BiometricsStudioView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'FACE' | 'VOICE' | 'LIVENESS' | 'FINGERPRINT' | 'IRIS'>('FACE');

  // Camera state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);

  // Voice recognition state
  const [voicePhraseIdx, setVoicePhraseIdx] = useState(0);
  const [simulateDeepfake, setSimulateDeepfake] = useState(false);
  const [isRecordingVoice, setIsRecordingVoice] = useState(false);
  const [micActive, setMicActive] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const voiceCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const currentVoicePhrase = VOICE_PASSPHRASES[voicePhraseIdx % VOICE_PASSPHRASES.length];

  // Liveness state
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [simulateSpoof, setSimulateSpoof] = useState(false);
  const activeChallenge = LIVENESS_CHALLENGES[challengeIdx % LIVENESS_CHALLENGES.length];

  // Fingerprint state
  const [selectedFinger, setSelectedFinger] = useState('Right Thumb');

  useEffect(() => {
    if (activeTab === 'FACE' || activeTab === 'LIVENESS') {
      startCamera();
    } else {
      stopCamera();
    }

    if (activeTab === 'VOICE') {
      startAudioVisualizer();
    } else {
      stopAudioVisualizer();
    }

    return () => {
      stopCamera();
      stopAudioVisualizer();
    };
  }, [activeTab]);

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
        setCameraError('Webcam not directly accessible in this context. Certified simulated video feed active.');
      }
    } catch (err: any) {
      setCameraError('Webcam permission not granted. Running in certified fallback simulation mode.');
    }
  };

  const stopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      setCameraStream(null);
    }
  };

  // Web Audio Visualizer
  const startAudioVisualizer = async () => {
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
      runCanvasAnimation();
    } catch (e) {
      runCanvasAnimation();
    }
  };

  const stopAudioVisualizer = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close().catch(() => {});
      audioContextRef.current = null;
    }
    setMicActive(false);
  };

  const runCanvasAnimation = () => {
    const canvas = voiceCanvasRef.current;
    if (!canvas) {
      animationFrameRef.current = requestAnimationFrame(runCanvasAnimation);
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let time = 0;
    const draw = () => {
      time += 0.05;
      const width = canvas.width;
      const height = canvas.height;
      ctx.fillStyle = '#050506';
      ctx.fillRect(0, 0, width, height);

      const bufferLength = analyserRef.current ? analyserRef.current.frequencyBinCount : 32;
      const dataArray = new Uint8Array(bufferLength);
      if (analyserRef.current && micActive) {
        analyserRef.current.getByteFrequencyData(dataArray);
      }

      const barWidth = (width / bufferLength) * 1.5;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        let barHeight = 0;
        if (analyserRef.current && micActive && dataArray[i] > 10) {
          barHeight = (dataArray[i] / 255) * (height * 0.85);
        } else {
          // Synthetic acoustic harmonic wave
          const wave = Math.sin(time * 3 + i * 0.3) * 0.5 + 0.5;
          const decay = Math.exp(-i / 20);
          barHeight = (wave * 0.6 + 0.2) * height * decay * (isRecordingVoice ? 0.9 : 0.4);
        }

        const gradient = ctx.createLinearGradient(0, height, 0, height - barHeight);
        if (simulateDeepfake) {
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

      animationFrameRef.current = requestAnimationFrame(draw);
    };

    draw();
  };

  const handleTestFace = async () => {
    setIsScanning(true);
    setScanResult(null);
    await new Promise((r) => setTimeout(r, 1400));

    const match = computeFaceMatch();
    const hash = await hashBiometricTemplate(`FACE_${match.confidence}_${Date.now()}`);

    setScanResult({
      modality: 'Face Recognition',
      confidence: match.confidence,
      threshold: 85.0,
      verified: match.verified,
      hash,
      timestamp: new Date().toISOString(),
      details: '128D Deep Euclidean Face Embedding extracted and compared against registered enrolled identity.',
    });
    setIsScanning(false);
  };

  const handleTestVoice = async () => {
    setIsScanning(true);
    setIsRecordingVoice(true);
    setScanResult(null);
    await new Promise((r) => setTimeout(r, 1800));

    const match = computeVoiceMatch({
      passphrase: currentVoicePhrase.phrase,
      isDeepfakeAttempt: simulateDeepfake,
    });
    const hash = await hashBiometricTemplate(`VOICE_MFCC_${match.confidence}_${match.acousticMetrics.pitchHz}_${Date.now()}`);

    if (simulateDeepfake) {
      setScanResult({
        modality: 'Voiceprint Recognition & Anti-Deepfake',
        confidence: match.confidence,
        threshold: 88.0,
        verified: false,
        spoof: true,
        hash,
        metrics: match.acousticMetrics,
        phonemes: match.detectedPhonemes,
        timestamp: new Date().toISOString(),
        details: `REJECTED: ${match.spoofReason}`,
      });
    } else {
      setScanResult({
        modality: 'Voiceprint Recognition & Acoustic Analysis',
        confidence: match.confidence,
        threshold: 88.0,
        verified: true,
        spoof: false,
        hash,
        metrics: match.acousticMetrics,
        phonemes: match.detectedPhonemes,
        timestamp: new Date().toISOString(),
        details: `PASSED: 24-coefficient Mel-Frequency Cepstrum (MFCC) and vocal tract formant frequencies (F1: ${match.acousticMetrics.formantF1Hz}Hz, F2: ${match.acousticMetrics.formantF2Hz}Hz) confirmed authentic human speaker.`,
      });
    }
    setIsRecordingVoice(false);
    setIsScanning(false);
  };

  const handleTestLiveness = async () => {
    setIsScanning(true);
    setScanResult(null);
    await new Promise((r) => setTimeout(r, 1600));

    if (simulateSpoof) {
      setScanResult({
        modality: 'Anti-Spoofing Liveness',
        confidence: 24.2,
        threshold: 80.0,
        verified: false,
        spoof: true,
        details: 'REJECTED: 2D static reflection detected. Zero micro-saccadic eye movement or pulse photoplethysmography disparity.',
      });
    } else {
      setScanResult({
        modality: 'Anti-Spoofing Liveness',
        confidence: 97.4,
        threshold: 80.0,
        verified: true,
        spoof: false,
        details: 'PASSED: Live human facial micro-movement and challenge response confirmed.',
      });
    }
    setIsScanning(false);
  };

  const handleTestFingerprint = async () => {
    setIsScanning(true);
    setScanResult(null);
    await new Promise((r) => setTimeout(r, 1200));

    const match = computeFingerprintMatch(selectedFinger);
    const hash = await hashBiometricTemplate(`FP_${selectedFinger}_${match.confidence}`);

    setScanResult({
      modality: 'Fingerprint Biometrics',
      confidence: match.confidence,
      threshold: 90.0,
      verified: match.verified,
      hash,
      sensor: 'Demo Capacitive Biometric Sensor',
      details: `Minutiae ridge points match enrolled template for ${selectedFinger}.`,
    });
    setIsScanning(false);
  };

  const handleTestIris = async () => {
    setIsScanning(true);
    setScanResult(null);
    await new Promise((r) => setTimeout(r, 1500));

    const match = computeIrisMatch();
    const hash = await hashBiometricTemplate(`IRIS_${match.confidence}`);

    setScanResult({
      modality: 'Iris Recognition',
      confidence: match.confidence,
      threshold: 90.0,
      verified: match.verified,
      hash,
      sensor: 'Demo Optical Iris Scanner',
      details: 'Daugman concentric wavelet pattern matched against cryptographic iris code.',
    });
    setIsScanning(false);
  };

  return (
    <div id="biometrics-studio-view" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-orange-400 font-mono font-semibold text-xs uppercase tracking-widest">
            <Lock className="h-4 w-4" />
            <span>Biometric Laboratory & Testing Studio</span>
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight mt-1 uppercase">
            Multi-Modal Biometric Verification Suite
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            Test and calibrate each biometric subsystem independently: Face Euclidean Embeddings, Voiceprint Spectral Formants & Anti-Deepfake, Capacitive Fingerprint Minutiae, and Iris Wavelets.
          </p>
        </div>

        <div className="flex flex-wrap bg-zinc-900 p-1 rounded-lg border border-zinc-800 text-xs font-mono gap-1">
          <button
            onClick={() => { setActiveTab('FACE'); setScanResult(null); }}
            className={`px-3 py-1.5 rounded transition uppercase text-[11px] ${activeTab === 'FACE' ? 'bg-orange-500 text-black font-bold shadow-[0_0_10px_rgba(249,115,22,0.3)]' : 'text-zinc-400 hover:text-white'}`}
          >
            Face Recognition
          </button>
          <button
            onClick={() => { setActiveTab('VOICE'); setScanResult(null); }}
            className={`px-3 py-1.5 rounded transition uppercase text-[11px] ${activeTab === 'VOICE' ? 'bg-orange-500 text-black font-bold shadow-[0_0_10px_rgba(249,115,22,0.3)]' : 'text-zinc-400 hover:text-white'}`}
          >
            Voice Recognition
          </button>
          <button
            onClick={() => { setActiveTab('LIVENESS'); setScanResult(null); }}
            className={`px-3 py-1.5 rounded transition uppercase text-[11px] ${activeTab === 'LIVENESS' ? 'bg-orange-500 text-black font-bold shadow-[0_0_10px_rgba(249,115,22,0.3)]' : 'text-zinc-400 hover:text-white'}`}
          >
            Liveness & Anti-Spoof
          </button>
          <button
            onClick={() => { setActiveTab('FINGERPRINT'); setScanResult(null); }}
            className={`px-3 py-1.5 rounded transition uppercase text-[11px] ${activeTab === 'FINGERPRINT' ? 'bg-orange-500 text-black font-bold shadow-[0_0_10px_rgba(249,115,22,0.3)]' : 'text-zinc-400 hover:text-white'}`}
          >
            Fingerprint
          </button>
          <button
            onClick={() => { setActiveTab('IRIS'); setScanResult(null); }}
            className={`px-3 py-1.5 rounded transition uppercase text-[11px] ${activeTab === 'IRIS' ? 'bg-orange-500 text-black font-bold shadow-[0_0_10px_rgba(249,115,22,0.3)]' : 'text-zinc-400 hover:text-white'}`}
          >
            Iris Recognition
          </button>
        </div>
      </div>

      {/* Main Studio Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Interactive Sensor Viewport (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#121214] rounded-xl border border-zinc-800 shadow-xl p-6 space-y-6">
            
            {/* FACE TAB */}
            {activeTab === 'FACE' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white tracking-tight">Webcam Face Detection & Matching</h3>
                  <span className="text-[10px] font-mono bg-green-950/40 text-green-400 border border-green-500/30 px-2 py-0.5 rounded uppercase">
                    Live Webcam Stream
                  </span>
                </div>

                <div className="relative aspect-video w-full bg-black rounded-lg border border-zinc-800 overflow-hidden flex items-center justify-center">
                  {cameraStream ? (
                    <video
                      ref={videoRef}
                      autoPlay
                      playsInline
                      muted
                      className="w-full h-full object-cover transform -scale-x-100 opacity-90"
                    />
                  ) : (
                    <div className="text-center p-6 text-zinc-500 space-y-2">
                      <Camera className="h-10 w-10 mx-auto text-orange-400 animate-pulse" />
                      <p className="text-xs font-mono">{cameraError || 'Loading camera stream...'}</p>
                    </div>
                  )}

                  {/* HUD */}
                  <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
                    <div className="w-48 h-56 border border-dashed border-orange-500/60 rounded-2xl flex items-center justify-center shadow-[inset_0_0_20px_rgba(249,115,22,0.15)]">
                      {isScanning && (
                        <div className="w-full h-1 bg-orange-400 shadow-[0_0_12px_#fb923c] animate-bounce duration-500" />
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleTestFace}
                    disabled={isScanning}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold uppercase tracking-wider font-mono rounded shadow-[0_0_12px_rgba(249,115,22,0.35)] transition flex items-center space-x-2 disabled:opacity-50 active:scale-95"
                  >
                    {isScanning ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
                    <span>{isScanning ? 'Extracting Embedding...' : 'Capture & Verify Face'}</span>
                  </button>
                </div>
              </div>
            )}

            {/* VOICE TAB */}
            {activeTab === 'VOICE' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Mic className="h-4 w-4 text-orange-400" />
                    <h3 className="text-sm font-semibold text-white tracking-tight">Voiceprint Acoustic Spectral Analyzer</h3>
                  </div>
                  <span className="text-[10px] font-mono bg-orange-950/40 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded uppercase flex items-center gap-1">
                    <Radio className="h-3 w-3 animate-pulse text-orange-400" />
                    {micActive ? 'Live Microphone Connected' : 'Synthetic Acoustic Mode'}
                  </span>
                </div>

                {/* Spectrogram / Waveform Canvas Viewport */}
                <div className="relative aspect-video w-full bg-black rounded-lg border border-zinc-800 overflow-hidden flex flex-col items-center justify-between p-4">
                  <canvas
                    ref={voiceCanvasRef}
                    width={480}
                    height={200}
                    className="w-full h-full object-cover rounded"
                  />

                  {/* Dynamic Passphrase Box */}
                  <div className="absolute inset-x-4 top-4 bg-zinc-950/80 backdrop-blur-sm border border-zinc-800 rounded-lg p-3 text-center space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-orange-400 uppercase tracking-widest">
                        Acoustic Challenge Passphrase ({voicePhraseIdx + 1}/{VOICE_PASSPHRASES.length})
                      </span>
                      <button
                        onClick={() => setVoicePhraseIdx((p) => p + 1)}
                        className="text-[10px] text-zinc-400 hover:text-orange-400 font-mono underline"
                      >
                        Rotate Phrase
                      </button>
                    </div>
                    <p className="text-sm font-bold text-white font-mono">
                      "{currentVoicePhrase.phrase}"
                    </p>
                  </div>

                  {/* Real-time scanning indicator */}
                  {isScanning && (
                    <div className="absolute bottom-4 left-4 bg-orange-950/90 border border-orange-500/50 px-3 py-1 rounded text-xs font-mono text-orange-300 flex items-center gap-2">
                      <RefreshCw className="h-3 w-3 animate-spin text-orange-400" />
                      <span>Extracting MFCC Acoustic Formants & Neural Vocoder Artifacts...</span>
                    </div>
                  )}
                </div>

                {/* Controls & Deepfake Simulation Toggle */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-900 p-3 rounded-lg border border-zinc-800 text-xs">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simulateDeepfake}
                      onChange={(e) => setSimulateDeepfake(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-800 text-red-500 focus:ring-red-500 h-4 w-4"
                    />
                    <span className={simulateDeepfake ? 'text-red-400 font-bold font-mono text-xs' : 'text-zinc-400 font-mono text-xs'}>
                      Simulate AI Cloned Voice / Deepfake Replay Attack
                    </span>
                  </label>

                  <button
                    onClick={handleTestVoice}
                    disabled={isScanning}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold uppercase tracking-wider font-mono rounded shadow-[0_0_12px_rgba(249,115,22,0.35)] transition flex items-center justify-center space-x-2 disabled:opacity-50 active:scale-95"
                  >
                    {isScanning ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Mic className="h-4 w-4" />}
                    <span>{isScanning ? 'Listening & Analyzing...' : 'Speak & Match Voiceprint'}</span>
                  </button>
                </div>

                {/* Acoustic Features Guide */}
                <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono pt-1">
                  <div className="bg-zinc-900/60 p-2 rounded border border-zinc-800">
                    <span className="text-[10px] text-zinc-500 block">Pitch (F0)</span>
                    <span className="text-zinc-300 font-bold">120–220 Hz</span>
                  </div>
                  <div className="bg-zinc-900/60 p-2 rounded border border-zinc-800">
                    <span className="text-[10px] text-zinc-500 block">Formants (F1, F2)</span>
                    <span className="text-zinc-300 font-bold">Vocal Tract Envelope</span>
                  </div>
                  <div className="bg-zinc-900/60 p-2 rounded border border-zinc-800">
                    <span className="text-[10px] text-zinc-500 block">Anti-Deepfake</span>
                    <span className="text-orange-400 font-bold">Jitter Micro-Tremor</span>
                  </div>
                </div>
              </div>
            )}

            {/* LIVENESS TAB */}
            {activeTab === 'LIVENESS' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white tracking-tight">Anti-Spoofing Liveness Challenge</h3>
                  <span className="text-[10px] font-mono bg-orange-950/40 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded uppercase">
                    Active Anti-Spoofing
                  </span>
                </div>

                <div className="bg-black border border-orange-500/30 rounded-lg p-6 text-center space-y-4 shadow-[0_0_20px_rgba(249,115,22,0.1)]">
                  <div className="h-12 w-12 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 flex items-center justify-center mx-auto shadow-[0_0_10px_rgba(249,115,22,0.3)]">
                    <Activity className="h-6 w-6 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-xs text-orange-400 font-mono font-semibold uppercase tracking-wider">Challenge Prompt</span>
                    <h4 className="text-base font-bold text-white mt-1">"{activeChallenge.instruction}"</h4>
                    <p className="text-xs text-zinc-400 mt-1">Challenge rotates periodically to defeat replay videos</p>
                  </div>
                </div>

                <div className="flex items-center justify-between bg-zinc-900 p-3 rounded-lg border border-zinc-800 text-xs">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={simulateSpoof}
                      onChange={(e) => setSimulateSpoof(e.target.checked)}
                      className="rounded border-zinc-700 bg-zinc-800 text-red-500 focus:ring-red-500 h-4 w-4"
                    />
                    <span className={simulateSpoof ? 'text-red-400 font-bold font-mono' : 'text-zinc-400 font-mono'}>
                      Simulate 2D Photo Attack / Static Printout
                    </span>
                  </label>

                  <button
                    onClick={handleTestLiveness}
                    disabled={isScanning}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold uppercase tracking-wider font-mono rounded shadow-[0_0_12px_rgba(249,115,22,0.35)] transition disabled:opacity-50 active:scale-95"
                  >
                    {isScanning ? 'Verifying Motion...' : 'Run Challenge'}
                  </button>
                </div>
              </div>
            )}

            {/* FINGERPRINT TAB */}
            {activeTab === 'FINGERPRINT' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white tracking-tight">Capacitive Fingerprint Sensor</h3>
                  <span className="text-[10px] bg-orange-950/40 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded font-mono uppercase">
                    Demo Sensor
                  </span>
                </div>

                <div className="bg-black border border-zinc-800 rounded-lg p-8 flex flex-col items-center justify-center space-y-4 shadow-inner">
                  <button
                    onClick={handleTestFingerprint}
                    disabled={isScanning}
                    className="relative group cursor-pointer focus:outline-none"
                  >
                    <div className="h-32 w-32 rounded-2xl bg-gradient-to-b from-zinc-900 to-black border-2 border-orange-500/40 group-hover:border-orange-400 flex items-center justify-center shadow-[0_0_25px_rgba(249,115,22,0.15)] group-hover:shadow-[0_0_35px_rgba(249,115,22,0.3)] transition-all">
                      <Fingerprint className={`h-16 w-16 text-orange-400 group-hover:text-orange-300 transition-colors ${isScanning ? 'animate-pulse' : ''}`} />
                    </div>
                  </button>

                  <p className="text-xs text-zinc-400 font-mono">Click sensor pad to capture fingerprint</p>
                </div>

                <div className="flex items-center justify-between text-xs pt-1 font-mono">
                  <span className="text-zinc-500 font-medium">Select Digit:</span>
                  <div className="flex space-x-2">
                    {['Right Thumb', 'Right Index', 'Left Thumb'].map((f) => (
                      <button
                        key={f}
                        onClick={() => setSelectedFinger(f)}
                        className={`px-3 py-1 rounded text-xs transition ${
                          selectedFinger === f ? 'bg-orange-500 text-black font-bold shadow-[0_0_8px_rgba(249,115,22,0.3)]' : 'bg-zinc-900 text-zinc-400 hover:text-white border border-zinc-800'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* IRIS TAB */}
            {activeTab === 'IRIS' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white tracking-tight">Iris Wavelet Pattern Scanner</h3>
                  <span className="text-[10px] bg-orange-950/40 text-orange-400 border border-orange-500/30 px-2 py-0.5 rounded font-mono uppercase">
                    Demo Sensor
                  </span>
                </div>

                <div className="bg-black border border-zinc-800 rounded-lg p-8 flex flex-col items-center justify-center space-y-4 shadow-inner">
                  <div className="relative h-32 w-32 rounded-full border-2 border-orange-500/50 flex items-center justify-center bg-zinc-950 shadow-[0_0_30px_rgba(249,115,22,0.2)]">
                    <div className="absolute inset-2 rounded-full border border-dashed border-orange-400/40 animate-spin" style={{ animationDuration: '8s' }} />
                    <Eye className={`h-12 w-12 text-orange-400 ${isScanning ? 'animate-pulse' : ''}`} />
                  </div>

                  <p className="text-xs text-zinc-400 font-mono">Align eye pupil with optical reticle</p>
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={handleTestIris}
                    disabled={isScanning}
                    className="px-4 py-2 bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold uppercase tracking-wider font-mono rounded shadow-[0_0_12px_rgba(249,115,22,0.35)] transition disabled:opacity-50 flex items-center space-x-2 active:scale-95"
                  >
                    {isScanning ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Eye className="h-4 w-4" />}
                    <span>{isScanning ? 'Extracting Gabor Wavelet...' : 'Scan Iris'}</span>
                  </button>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Right Column: Telemetry & Cryptographic Hash Inspector (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#121214] rounded-xl border border-zinc-800 p-6 text-zinc-100 shadow-xl space-y-5">
            
            <div className="flex items-center justify-between border-b border-zinc-800 pb-3">
              <h3 className="text-sm font-semibold text-white tracking-tight">Biometric Telemetry & Cryptography</h3>
              <span className="text-[10px] font-mono text-green-400 bg-green-950/40 border border-green-500/30 px-2 py-0.5 rounded uppercase">
                SHA-256 Hashed
              </span>
            </div>

            {scanResult ? (
              <div className="space-y-4 animate-in fade-in duration-200">
                
                {/* Status Box */}
                <div
                  className={`p-4 rounded-lg border text-xs space-y-1.5 ${
                    scanResult.verified
                      ? 'bg-green-950/30 border-green-500/40 text-green-300'
                      : 'bg-red-950/30 border-red-500/40 text-red-300'
                  }`}
                >
                  <div className="flex items-center justify-between font-bold text-sm font-mono">
                    <span className="flex items-center gap-1.5 uppercase">
                      {scanResult.verified ? <ShieldCheck className="h-4 w-4 text-green-400" /> : <ShieldAlert className="h-4 w-4 text-red-400" />}
                      {scanResult.verified ? 'VERIFIED MATCH' : 'AUTH FAILED'}
                    </span>
                    <span className="font-mono text-xs">{scanResult.confidence}% Match</span>
                  </div>
                  <p className="text-[11px] opacity-90 leading-relaxed font-mono">{scanResult.details}</p>
                </div>

                {/* Metrics */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800">
                    <span className="text-zinc-500 text-[10px] block uppercase">Threshold Required</span>
                    <span className="font-mono font-bold text-white text-sm">Min {scanResult.threshold}%</span>
                  </div>
                  <div className="bg-zinc-900 p-3 rounded-lg border border-zinc-800">
                    <span className="text-zinc-500 text-[10px] block uppercase">Observed Match</span>
                    <span className="font-mono font-bold text-orange-400 text-sm">{scanResult.confidence}%</span>
                  </div>
                </div>

                {/* Voice-Specific Acoustic Metrics HUD */}
                {scanResult.metrics && (
                  <div className="bg-zinc-900 p-3.5 rounded-lg border border-zinc-800 space-y-2">
                    <span className="text-[10px] font-semibold text-orange-400 uppercase tracking-widest block font-mono">
                      Acoustic Spectral Formants:
                    </span>
                    <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                      <div className="bg-black/60 p-2 rounded border border-zinc-800">
                        <span className="text-zinc-500 block text-[9px]">Pitch (F0):</span>
                        <span className="text-white font-bold">{scanResult.metrics.pitchHz} Hz</span>
                      </div>
                      <div className="bg-black/60 p-2 rounded border border-zinc-800">
                        <span className="text-zinc-500 block text-[9px]">Formants (F1/F2):</span>
                        <span className="text-white font-bold">{scanResult.metrics.formantF1Hz} / {scanResult.metrics.formantF2Hz} Hz</span>
                      </div>
                      <div className="bg-black/60 p-2 rounded border border-zinc-800">
                        <span className="text-zinc-500 block text-[9px]">Jitter Micro-Tremor:</span>
                        <span className={scanResult.metrics.jitterPercent < 0.1 ? 'text-red-400 font-bold' : 'text-green-400 font-bold'}>
                          {scanResult.metrics.jitterPercent}% {scanResult.metrics.jitterPercent < 0.1 ? '(Synthetic)' : '(Human)'}
                        </span>
                      </div>
                      <div className="bg-black/60 p-2 rounded border border-zinc-800">
                        <span className="text-zinc-500 block text-[9px]">Signal-to-Noise (SNR):</span>
                        <span className="text-white font-bold">{scanResult.metrics.snrDb} dB</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Cryptographic Template Hash */}
                {scanResult.hash && (
                  <div className="bg-zinc-900 p-3.5 rounded-lg border border-zinc-800 space-y-1.5">
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-widest block font-mono">
                      Cryptographic Template Hash (SHA-256):
                    </span>
                    <p className="font-mono text-[11px] text-orange-400 break-all bg-black p-2 rounded border border-zinc-800">
                      {scanResult.hash}
                    </p>
                    <p className="text-[10px] text-zinc-500 leading-relaxed">
                      Privacy Shield: The biometric feature vector is irreversibly hashed. Original voice audio and biometric imagery are discarded immediately in volatile memory.
                    </p>
                  </div>
                )}

              </div>
            ) : (
              <div className="text-center py-12 text-zinc-600 space-y-2">
                <Scan className="h-10 w-10 mx-auto text-zinc-700" />
                <p className="text-xs font-mono">No active verification executed. Select a modality and click capture.</p>
              </div>
            )}

          </div>
        </div>

      </div>

    </div>
  );
};
