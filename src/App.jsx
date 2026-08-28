import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  ShieldCheck,
  Key,
  Lock,
  Unlock,
  Sparkles,
  RefreshCw,
  Copy,
  Check,
  ChevronDown,
  ChevronUp,
  Terminal,
  Activity,
  Award,
  Clock,
  Layers,
  Info,
  CheckCircle2,
  FileCode2
} from 'lucide-react';
import { generateKeyPair, encrypt, decrypt } from './crypto/rsa.js';
import MathView from './components/MathView.jsx';
import ArchitectureDiagram from './components/ArchitectureDiagram.jsx';

const RANDOM_WORDS = [
  'CONFIDENTIAL', 'REPORT', 'DATA', 'LAUNCH', 'CODE',
  'SECURE', 'PROTOCOL', 'MISSION', 'ALPHA', 'OMEGA',
  'QUANTUM', 'SATELLITE', 'CIPHER', 'VECTOR', 'SYSTEM'
];

export default function App() {
  // State
  const [bitSize, setBitSize] = useState(64);
  const [keys, setKeys] = useState(null);
  const [isKeyGenLoading, setIsKeyGenLoading] = useState(false);

  const [message, setMessage] = useState('Hello Bob!');
  const [encryptionResult, setEncryptionResult] = useState(null);

  const [isTransmitting, setIsTransmitting] = useState(false);
  const [transmissionProgress, setTransmissionProgress] = useState(0);
  const [transmissionLogs, setTransmissionLogs] = useState([]);
  const [transmissionDone, setTransmissionDone] = useState(false);

  const [decryptionResult, setDecryptionResult] = useState(null);
  const [isDecrypting, setIsDecrypting] = useState(false);

  // Collapsible sections
  const [showArchDiagram, setShowArchDiagram] = useState(true);
  const [showKeyGenMath, setShowKeyGenMath] = useState(true);
  const [showEncMath, setShowEncMath] = useState(true);
  const [showDecMath, setShowDecMath] = useState(true);
  const [showProof, setShowProof] = useState(true);
  const [copiedKey, setCopiedKey] = useState(null);

  // Transmission logs definition
  const allLogs = [
    '[Point A] Initiating secure tunnel...',
    '[Point A] Encrypting payloads...',
    '[Network] Routing through proxy node 1...',
    '[Network] Bypassing firewall...',
    '[Network] Routing through proxy node 2...',
    '[Point B] Packets arriving...',
    '[Point B] Ciphertext fully received.'
  ];

  // Stage calculation for architecture diagram
  const currentStage = decryptionResult ? 4 : transmissionDone ? 3 : encryptionResult ? 2 : keys ? 1 : 0;

  // Copy helper
  const handleCopy = (text, keyId) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(keyId);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  // Generate random message
  const handleGenerateRandomMessage = () => {
    const shuffled = [...RANDOM_WORDS].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 3).join(' ');
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setMessage(`${selected} ${randomNum}`);
  };

  // Generate Keypair
  const handleGenerateKeys = async () => {
    setIsKeyGenLoading(true);
    // Reset subsequent stages
    setEncryptionResult(null);
    setTransmissionDone(false);
    setTransmissionProgress(0);
    setTransmissionLogs([]);
    setDecryptionResult(null);

    setTimeout(() => {
      try {
        const keyData = generateKeyPair(bitSize);
        setKeys(keyData);
        confetti({
          particleCount: 45,
          spread: 60,
          origin: { y: 0.6 }
        });
      } catch (err) {
        console.error('Key generation failed:', err);
      } finally {
        setIsKeyGenLoading(false);
      }
    }, 50);
  };

  // Encrypt Message
  const handleEncrypt = () => {
    if (!keys || !message.trim()) return;
    setDecryptionResult(null);
    setTransmissionDone(false);
    setTransmissionProgress(0);
    setTransmissionLogs([]);

    const result = encrypt(keys.publicKey, message);
    setEncryptionResult(result);

    // Automatically trigger transmission simulation
    triggerTransmission();
  };

  // Transmission simulation
  const triggerTransmission = () => {
    setIsTransmitting(true);
    setTransmissionProgress(0);
    setTransmissionLogs([]);
    setTransmissionDone(false);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 2;
      setTransmissionProgress(progress);

      const logIndex = Math.min(
        Math.floor((progress / 100) * allLogs.length),
        allLogs.length - 1
      );
      setTransmissionLogs(allLogs.slice(0, logIndex + 1));

      if (progress >= 100) {
        clearInterval(interval);
        setIsTransmitting(false);
        setTransmissionDone(true);
      }
    }, 20);
  };

  // Decrypt Message
  const handleDecrypt = () => {
    if (!keys || !encryptionResult) return;
    setIsDecrypting(true);

    setTimeout(() => {
      const result = decrypt(keys.privateKey, encryptionResult.ciphertext);
      setDecryptionResult(result);
      setIsDecrypting(false);
      confetti({
        particleCount: 65,
        spread: 80,
        origin: { y: 0.7 }
      });
    }, 150);
  };

  // Reset all state
  const handleReset = () => {
    setKeys(null);
    setEncryptionResult(null);
    setTransmissionDone(false);
    setTransmissionProgress(0);
    setTransmissionLogs([]);
    setDecryptionResult(null);
    setMessage('Hello Bob!');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 antialiased font-sans pb-24">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur-md px-4 sm:px-8 py-3.5 shadow-sm">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            
            <div>
              <h1 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2">
                CPE 532 Group 1 <span className="text-blue-600">RSA Cryptosystem</span>
              </h1>
              
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-lg border border-slate-200 transition-all cursor-pointer shadow-xs"
              title="Reset everything to starting state"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 space-y-8">
        {/* Banner / Title Header */}
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              CPE 532 Group 1 RSA Encryption Assignment
            </h2>
           
          </div>

          {/* Architecture Diagram Collapsible */}
          <div className="border border-slate-200 rounded-2xl bg-white overflow-hidden shadow-sm">
            <button
              onClick={() => setShowArchDiagram(!showArchDiagram)}
              className="w-full px-5 py-3.5 flex items-center justify-between bg-slate-50/80 hover:bg-slate-100 border-b border-slate-200 transition-colors text-left"
            >
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <span>System Architecture &amp; Data Flow Diagram</span>
              </div>
              {showArchDiagram ? (
                <ChevronUp className="w-4 h-4 text-slate-500" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-500" />
              )}
            </button>
            {showArchDiagram && (
              <div className="p-4 sm:p-6 bg-slate-50/40">
                <ArchitectureDiagram stage={currentStage} />
              </div>
            )}
          </div>
        </section>

        {/* SECTION 1: Key Generation (Bob) */}
        <section className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-7 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 font-bold text-sm">
                1
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  Key Generation (Bob)
                </h3>
                <p className="text-xs text-slate-500">
                  Bob generates a public-private keypair by picking two large primes $p$ and $q$.
                </p>
              </div>
            </div>
            {keys && (
              <span className="hidden sm:inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> Keys Ready ({keys.bitLength} bits)
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Col: Controls */}
            <div className="lg:col-span-1 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-2">
                  Select Prime Bit Size
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[32, 64, 128, 256].map((size) => (
                    <button
                      key={size}
                      onClick={() => setBitSize(size)}
                      className={`py-2 px-3 text-xs font-mono font-semibold rounded-lg border transition-all cursor-pointer ${
                        bitSize === size
                          ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {size}-bit
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-500 mt-2">
                  Larger sizes take more time but are more secure.
                </p>
              </div>

              <button
                onClick={handleGenerateKeys}
                disabled={isKeyGenLoading}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-medium rounded-xl shadow-md shadow-blue-600/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isKeyGenLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Generating Primes...</span>
                  </>
                ) : (
                  <>
                    <Key className="w-4 h-4" />
                    <span>Generate Key Pair</span>
                  </>
                )}
              </button>

              {keys && (
                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                  <div>
                    <span className="font-semibold block">Keys successfully generated!</span>
                    <span className="text-[11px] text-emerald-700">
                      Public key published. Alice can now encrypt messages.
                    </span>
                  </div>
                </div>
              )}
            </div>

            {/* Right Col: Mathematical Breakdown */}
            <div className="lg:col-span-2 space-y-3">
              {keys ? (
                <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-xs">
                  <button
                    onClick={() => setShowKeyGenMath(!showKeyGenMath)}
                    className="w-full px-4 py-3 flex items-center justify-between bg-slate-50 hover:bg-slate-100 border-b border-slate-200 transition-colors text-left"
                  >
                    <span className="text-xs font-semibold text-slate-800 flex items-center gap-2">
                      <FileCode2 className="w-3.5 h-3.5 text-indigo-600" />
                      Show Math (Key Generation)
                    </span>
                    {showKeyGenMath ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </button>

                  {showKeyGenMath && (
                    <div className="p-4 sm:p-5 space-y-4 text-xs">
                      {/* Step 1 */}
                      <div className="space-y-1.5 border-b border-slate-200 pb-3">
                        <div className="font-semibold text-slate-800">
                          1. Choose two prime numbers, <MathView math="p" /> and <MathView math="q" />:
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg font-mono text-[11px] space-y-1 text-slate-800 border border-slate-200 break-all">
                          <div className="flex items-start gap-2">
                            <span className="text-blue-700 font-bold">p =</span>
                            <span>{keys.p.toString()}</span>
                          </div>
                          <div className="flex items-start gap-2">
                            <span className="text-blue-700 font-bold">q =</span>
                            <span>{keys.q.toString()}</span>
                          </div>
                        </div>
                      </div>

                      {/* Step 2 */}
                      <div className="space-y-1.5 border-b border-slate-200 pb-3">
                        <div className="font-semibold text-slate-800">
                          2. Compute the modulus, <MathView math="n = p \times q" />:
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg font-mono text-[11px] text-slate-800 border border-slate-200 break-all">
                          <span className="text-amber-800 font-bold">n = </span>
                          <span>{keys.publicKey.n.toString()}</span>
                        </div>
                      </div>

                      {/* Step 3 */}
                      <div className="space-y-1.5 border-b border-slate-200 pb-3">
                        <div className="font-semibold text-slate-800">
                          3. Compute Euler's Totient, <MathView math="\phi(n) = (p-1)(q-1)" />:
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg font-mono text-[11px] text-slate-800 border border-slate-200 break-all">
                          <span className="text-cyan-800 font-bold">\phi(n) = </span>
                          <span>{keys.phi.toString()}</span>
                        </div>
                      </div>

                      {/* Step 4 */}
                      <div className="space-y-1.5 border-b border-slate-200 pb-3">
                        <div className="font-semibold text-slate-800">
                          4. Choose a public exponent <MathView math="e" /> such that <MathView math="1 < e < \phi(n)" /> and <MathView math="\gcd(e, \phi(n)) = 1" />:
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg font-mono text-[11px] text-slate-800 border border-slate-200 break-all">
                          <span className="text-amber-800 font-bold">e = </span>
                          <span>{keys.publicKey.e.toString()}</span>
                        </div>
                      </div>

                      {/* Step 5 */}
                      <div className="space-y-1.5">
                        <div className="font-semibold text-slate-800">
                          5. Compute the private exponent <MathView math="d" /> (Modular Inverse of <MathView math="e \pmod{\phi(n)}" />):
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-lg font-mono text-[11px] text-slate-800 border border-slate-200 break-all">
                          <div className="text-purple-800 mb-1">
                            <MathView math={`d \\equiv e^{-1} \\pmod{\\phi(n)} \\implies`} />
                          </div>
                          <span className="text-purple-800 font-bold">d = </span>
                          <span>{keys.privateKey.d.toString()}</span>
                        </div>
                      </div>

                      {/* Key summary badges */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                        <div className="p-3 bg-amber-50/80 border border-amber-200 rounded-xl space-y-1.5">
                          <div className="flex items-center justify-between text-amber-800 font-semibold text-xs">
                            <span className="flex items-center gap-1.5">
                              <Key className="w-3.5 h-3.5 text-amber-600" /> Public Key (e, n)
                            </span>
                            <button
                              onClick={() => handleCopy(`e=${keys.publicKey.e}, n=${keys.publicKey.n}`, 'pub')}
                              className="text-amber-700 hover:text-amber-900 p-1"
                              title="Copy Public Key"
                            >
                              {copiedKey === 'pub' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          <div className="font-mono text-[10px] text-slate-700 truncate">
                            e: {keys.publicKey.e.toString()}
                          </div>
                          <div className="font-mono text-[10px] text-slate-700 truncate">
                            n: {keys.publicKey.n.toString()}
                          </div>
                        </div>

                        <div className="p-3 bg-purple-50/80 border border-purple-200 rounded-xl space-y-1.5">
                          <div className="flex items-center justify-between text-purple-800 font-semibold text-xs">
                            <span className="flex items-center gap-1.5">
                              <Lock className="w-3.5 h-3.5 text-purple-600" /> Private Key (d, n)
                            </span>
                            <button
                              onClick={() => handleCopy(`d=${keys.privateKey.d}, n=${keys.privateKey.n}`, 'priv')}
                              className="text-purple-700 hover:text-purple-900 p-1"
                              title="Copy Private Key"
                            >
                              {copiedKey === 'priv' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            </button>
                          </div>
                          <div className="font-mono text-[10px] text-slate-700 truncate">
                            d: {keys.privateKey.d.toString()}
                          </div>
                          <div className="font-mono text-[10px] text-slate-700 truncate">
                            n: {keys.privateKey.n.toString()}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="h-full flex flex-col items-center justify-center p-8 border border-dashed border-slate-300 rounded-xl text-center text-slate-500 bg-slate-50/50">
                  <Key className="w-8 h-8 mb-2 stroke-[1.5] text-slate-400" />
                  <p className="text-xs">Select bit length and click "Generate Key Pair" to view parameters.</p>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* SECTION 2: Point A (Alice) */}
        <section className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-7 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-orange-50 border border-orange-200 flex items-center justify-center text-orange-600 font-bold text-sm">
                2
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  Point A (Alice)
                </h3>
                <p className="text-xs text-slate-500">
                  Alice wants to send a secure message to Bob using his public key.
                </p>
              </div>
            </div>
            {encryptionResult && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-orange-50 text-orange-800 border border-orange-200 font-medium">
                <Clock className="w-3.5 h-3.5 text-orange-600" />
                {encryptionResult.elapsed.toFixed(2)} ms
              </span>
            )}
          </div>

          {keys ? (
            <div className="space-y-5">
              {/* Bob's Public Key Info Banner */}
              <div className="p-3.5 rounded-xl bg-blue-50/80 border border-blue-200 text-xs flex items-center justify-between">
                <div className="flex items-center gap-2 text-blue-900">
                  <Info className="w-4 h-4 shrink-0 text-blue-600" />
                  <span>
                    Using Bob's Public Key:{' '}
                    <span className="font-mono text-blue-800 font-bold">
                      (e={keys.publicKey.e.toString()}, n={keys.publicKey.n.toString().slice(0, 16)}...)
                    </span>
                  </span>
                </div>
                <button
                  onClick={handleGenerateRandomMessage}
                  className="px-2.5 py-1 rounded-lg bg-blue-100 hover:bg-blue-200/70 border border-blue-300 text-blue-900 text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>Generate Random Message</span>
                </button>
              </div>

              {/* Message Input & Action */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
                  Message to encrypt:
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Enter secret message to encrypt..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-300 text-slate-900 font-mono text-sm focus:outline-none focus:ring-2 focus:ring-orange-500/40 focus:bg-white transition-all resize-none"
                />
                <button
                  onClick={handleEncrypt}
                  disabled={!message.trim()}
                  className="py-2.5 px-5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-white text-sm font-medium rounded-xl shadow-md shadow-orange-600/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Lock className="w-4 h-4" />
                  <span>Encrypt Message</span>
                </button>
              </div>

              {/* Detailed Math & Character Transformation Table */}
              {encryptionResult && (
                <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-xs">
                  <button
                    onClick={() => setShowEncMath(!showEncMath)}
                    className="w-full px-4 py-3 flex items-center justify-between bg-slate-50 hover:bg-slate-100 border-b border-slate-200 transition-colors text-left"
                  >
                    <span className="text-xs font-semibold text-slate-800 flex items-center gap-2">
                      <FileCode2 className="w-3.5 h-3.5 text-orange-600" />
                      Show Detailed Math &amp; Character Transformation Table
                    </span>
                    {showEncMath ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                  </button>

                  {showEncMath && (
                    <div className="p-4 sm:p-5 space-y-5 text-xs">
                      {/* Sample first character calculation */}
                      <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                        <h4 className="font-bold text-orange-800 text-xs">First Character Sample Step:</h4>
                        <p className="text-slate-700">
                          <strong>Character:</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-orange-700 font-bold">{message[0]}</code> → <strong>ASCII:</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-blue-700 font-bold">{message.charCodeAt(0)}</code>
                        </p>
                        <div className="p-2 bg-white rounded-lg font-mono text-[11px] overflow-x-auto text-slate-900 border border-slate-200">
                          <MathView
                            math={`C = ${message.charCodeAt(0)}^{${keys.publicKey.e.toString()}} \\pmod{${keys.publicKey.n.toString()}} = ${encryptionResult.ciphertext[0]}`}
                            block
                          />
                        </div>
                      </div>

                      {/* Character Transformation Table */}
                      <div>
                        <h4 className="font-bold text-slate-800 text-xs mb-2.5">
                          Full Message Character-by-Character Transformation Table:
                        </h4>
                        <div className="overflow-x-auto rounded-xl border border-slate-200">
                          <table className="w-full text-left text-xs border-collapse">
                            <thead>
                              <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-mono text-[11px]">
                                <th className="p-2.5 text-center w-12">#</th>
                                <th className="p-2.5">Character</th>
                                <th className="p-2.5">ASCII Code (M)</th>
                                <th className="p-2.5">Formula</th>
                                <th className="p-2.5">Ciphertext Block (C)</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 font-mono text-[11px] bg-white">
                              {encryptionResult.tableData.map((row) => (
                                <tr key={row.index} className="hover:bg-slate-50/80">
                                  <td className="p-2.5 text-center text-slate-400">{row.index}</td>
                                  <td className="p-2.5 font-bold text-amber-800 font-sans">{row.char}</td>
                                  <td className="p-2.5 text-blue-700 font-bold">{row.ascii}</td>
                                  <td className="p-2.5 text-slate-600">{row.formula}</td>
                                  <td className="p-2.5 text-orange-700 break-all font-semibold">{row.cipherBlock}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-600" />
              <span>Waiting for Bob to generate his keys in Step 1.</span>
            </div>
          )}
        </section>

        {/* SECTION 3: Emulated Transmission Channel */}
        <section className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-7 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 font-bold text-sm">
                3
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  Transmission Channel
                </h3>
                <p className="text-xs text-slate-500">
                  Simulated network propagation over untrusted transit tunnels.
                </p>
              </div>
            </div>
            {transmissionDone && (
              <span className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-medium">
                <CheckCircle2 className="w-3.5 h-3.5" /> Transmission Complete
              </span>
            )}
          </div>

          {encryptionResult ? (
            <div className="space-y-4">
              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono text-slate-600">
                  <span>Packet Transport Status</span>
                  <span>{transmissionProgress}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
                  <div
                    className="bg-gradient-to-r from-rose-500 via-amber-500 to-emerald-500 h-full transition-all duration-75 rounded-full"
                    style={{ width: `${transmissionProgress}%` }}
                  />
                </div>
              </div>

              {/* Terminal Logs Output */}
              <div className="rounded-xl bg-slate-950 border border-slate-800 p-4 font-mono text-xs text-emerald-400 shadow-inner">
                <div className="flex items-center gap-2 pb-2 mb-2 border-b border-slate-800 text-slate-400 text-[11px]">
                  <Terminal className="w-3.5 h-3.5 text-slate-400" />
                  <span>network_tunnel.log</span>
                </div>
                <div className="space-y-1 text-[11px] leading-relaxed">
                  {transmissionLogs.map((log, idx) => (
                    <div key={idx} className="flex items-start gap-2">
                      <span className="text-slate-600 select-none">&gt;</span>
                      <span>{log}</span>
                    </div>
                  ))}
                  {isTransmitting && (
                    <div className="flex items-center gap-2 text-slate-500 animate-pulse">
                      <span>&gt;</span>
                      <span>Routing payload packets...</span>
                    </div>
                  )}
                </div>
              </div>

              {!isTransmitting && transmissionDone && (
                <div className="flex justify-end">
                  <button
                    onClick={triggerTransmission}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium border border-slate-200 flex items-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Re-transmit Payload</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center text-slate-500 py-8 text-xs font-mono">
              -- Channel Idle: Encrypt a message in Point A to transmit --
            </div>
          )}
        </section>

        {/* SECTION 4: Point B (Bob - Decryption) */}
        <section className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-7 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 font-bold text-sm">
                4
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  Point B (Bob)
                </h3>
                <p className="text-xs text-slate-500">
                  Bob receives the ciphertext and decrypts it with his private key.
                </p>
              </div>
            </div>
            {decryptionResult && (
              <span className="hidden sm:inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 font-medium">
                <Clock className="w-3.5 h-3.5 text-emerald-600" />
                Decryption: {decryptionResult.elapsed.toFixed(2)} ms
              </span>
            )}
          </div>

          {transmissionDone && encryptionResult ? (
            <div className="space-y-5">
              {/* Received Ciphertext Display */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">
                    Received Ciphertext (array of large integers):
                  </label>
                  <button
                    onClick={() => handleCopy(JSON.stringify(encryptionResult.ciphertext), 'cipher')}
                    className="text-slate-500 hover:text-slate-800 text-xs flex items-center gap-1 cursor-pointer"
                  >
                    {copiedKey === 'cipher' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>Copy Array</span>
                  </button>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50 font-mono text-xs text-orange-900 border border-slate-200 break-all leading-relaxed max-h-32 overflow-y-auto">
                  [{encryptionResult.ciphertext.join(', ')}]
                </div>
              </div>

              {/* Encryption Metric */}
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-100 border border-slate-200 text-xs text-slate-700">
                <span className="text-slate-500">Encryption Time (Alice):</span>
                <span className="font-mono text-orange-700 font-bold">{encryptionResult.elapsed.toFixed(2)} ms</span>
              </div>

              {/* Decrypt Action */}
              <div>
                <button
                  onClick={handleDecrypt}
                  disabled={isDecrypting}
                  className="py-2.5 px-5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-sm font-medium rounded-xl shadow-md shadow-emerald-600/20 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isDecrypting ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Decrypting...</span>
                    </>
                  ) : (
                    <>
                      <Unlock className="w-4 h-4" />
                      <span>Decrypt Ciphertext</span>
                    </>
                  )}
                </button>
              </div>

              {/* Decrypted Output and Math */}
              {decryptionResult && (
                <div className="space-y-5 pt-2">
                  <div className="p-4 rounded-xl bg-emerald-50/80 border border-emerald-200 space-y-3">
                    <div className="flex items-center justify-between text-xs text-emerald-900 font-semibold">
                      <span className="flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        Decryption Successful!
                      </span>
                      <span className="font-mono text-emerald-700 font-bold">
                        Decryption Time: {decryptionResult.elapsed.toFixed(2)} ms
                      </span>
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-700 uppercase tracking-wider mb-1">
                        Decrypted Message:
                      </label>
                      <div className="p-3.5 rounded-lg bg-white border border-emerald-300 font-mono text-sm text-emerald-900 font-bold shadow-xs">
                        {decryptionResult.plaintext}
                      </div>
                    </div>
                  </div>

                  {/* Detailed Math & Character Decryption Table */}
                  <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-xs">
                    <button
                      onClick={() => setShowDecMath(!showDecMath)}
                      className="w-full px-4 py-3 flex items-center justify-between bg-slate-50 hover:bg-slate-100 border-b border-slate-200 transition-colors text-left"
                    >
                      <span className="text-xs font-semibold text-slate-800 flex items-center gap-2">
                        <FileCode2 className="w-3.5 h-3.5 text-emerald-600" />
                        Show Detailed Math &amp; Character Decryption Table
                      </span>
                      {showDecMath ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
                    </button>

                    {showDecMath && (
                      <div className="p-4 sm:p-5 space-y-5 text-xs">
                        {/* Sample first ciphertext block decryption */}
                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-2">
                          <h4 className="font-bold text-emerald-800 text-xs">First Ciphertext Block Sample Step:</h4>
                          <p className="text-slate-700 font-mono text-[11px] break-all">
                            <strong>Ciphertext Block (C):</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-orange-700 font-bold">{encryptionResult.ciphertext[0]}</code>
                          </p>
                          <div className="p-2 bg-white rounded-lg font-mono text-[11px] overflow-x-auto text-slate-900 border border-slate-200">
                            <MathView
                              math={`M = ${encryptionResult.ciphertext[0]}^{${keys.privateKey.d.toString()}} \\pmod{${keys.privateKey.n.toString()}} = ${decryptionResult.plaintext.charCodeAt(0)}`}
                              block
                            />
                          </div>
                          <p className="text-slate-700 text-xs">
                            <strong>ASCII Code:</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-blue-700 font-bold">{decryptionResult.plaintext.charCodeAt(0)}</code> → <strong>Recovered Character:</strong> <code className="bg-white px-1.5 py-0.5 rounded border border-slate-200 text-emerald-700 font-bold">{decryptionResult.plaintext[0]}</code>
                          </p>
                        </div>

                        {/* Character Decryption Table */}
                        <div>
                          <h4 className="font-bold text-slate-800 text-xs mb-2.5">
                            Full Message Character-by-Character Decryption Table:
                          </h4>
                          <div className="overflow-x-auto rounded-xl border border-slate-200">
                            <table className="w-full text-left text-xs border-collapse">
                              <thead>
                                <tr className="bg-slate-100 border-b border-slate-200 text-slate-600 font-mono text-[11px]">
                                  <th className="p-2.5 text-center w-12">#</th>
                                  <th className="p-2.5">Ciphertext Block (C)</th>
                                  <th className="p-2.5">Formula</th>
                                  <th className="p-2.5">Decoded ASCII (M)</th>
                                  <th className="p-2.5">Recovered Character</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-slate-200 font-mono text-[11px] bg-white">
                                {decryptionResult.tableData.map((row) => (
                                  <tr key={row.index} className="hover:bg-slate-50/80">
                                    <td className="p-2.5 text-center text-slate-400">{row.index}</td>
                                    <td className="p-2.5 text-orange-700 break-all font-semibold">{row.cipherBlock}</td>
                                    <td className="p-2.5 text-slate-600">{row.formula}</td>
                                    <td className="p-2.5 text-blue-700 font-bold">{row.ascii}</td>
                                    <td className="p-2.5 font-bold text-emerald-700 font-sans">{row.char}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="p-6 rounded-xl bg-slate-50 border border-slate-200 text-slate-500 text-xs flex items-center gap-2">
              <Info className="w-4 h-4" />
              <span>Waiting for ciphertext transmission to complete...</span>
            </div>
          )}
        </section>

        {/* SECTION 5: Proof of Correctness */}
        {decryptionResult && (
          <section className="border border-slate-200 rounded-2xl bg-white p-5 sm:p-7 shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b border-slate-200 pb-4">
              <div className="w-8 h-8 rounded-lg bg-purple-50 border border-purple-200 flex items-center justify-center text-purple-600 font-bold text-sm">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 flex items-center gap-2">
                  Proof of Correctness
                </h3>
                <p className="text-xs text-slate-500">
                  Why does <MathView math="C^d \pmod{n}" /> perfectly reverse <MathView math="M^e \pmod{n}" />?
                </p>
              </div>
            </div>

            <div className="border border-slate-200 rounded-xl bg-white overflow-hidden shadow-xs">
              <button
                onClick={() => setShowProof(!showProof)}
                className="w-full px-4 py-3 flex items-center justify-between bg-slate-50 hover:bg-slate-100 border-b border-slate-200 transition-colors text-left"
              >
                <span className="text-xs font-semibold text-purple-800 flex items-center gap-2">
                  <FileCode2 className="w-3.5 h-3.5 text-purple-600" />
                  Show Mathematical Proof
                </span>
                {showProof ? <ChevronUp className="w-4 h-4 text-slate-500" /> : <ChevronDown className="w-4 h-4 text-slate-500" />}
              </button>

              {showProof && (
                <div className="p-5 sm:p-6 space-y-4 text-xs sm:text-sm text-slate-700 leading-relaxed">
                  <p>
                    According to the rules of modular arithmetic and Euler's Totient Theorem, we can prove that decryption will always yield the original message:
                  </p>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2 font-mono text-center">
                    <MathView math="C \equiv M^e \pmod{n}" block />
                    <MathView math="M' \equiv C^d \equiv (M^e)^d \equiv M^{ed} \pmod{n}" block />
                  </div>

                  <p>
                    Since <MathView math="d \equiv e^{-1} \pmod{\phi(n)}" />, we know that <MathView math="ed = 1 + k\phi(n)" /> for some integer <MathView math="k" />.
                  </p>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2 font-mono text-center">
                    <MathView math="M^{ed} \equiv M^{1 + k\phi(n)} \equiv M^1 \cdot (M^{\phi(n)})^k \pmod{n}" block />
                  </div>

                  <p>
                    By <strong>Euler's Totient Theorem</strong>, for any integer <MathView math="M" /> coprime to <MathView math="n" />:
                  </p>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2 font-mono text-center">
                    <MathView math="M^{\phi(n)} \equiv 1 \pmod{n}" block />
                    <MathView math="M \cdot (1)^k \equiv M \pmod{n}" block />
                  </div>

                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      Thus, the decrypted message is mathematically guaranteed to equal the original message <MathView math="M" />!
                    </span>
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-16 border-t border-slate-200 pt-6 text-center text-xs text-slate-500">
        <p>CPE 532 Cryptography &amp; Network Security — Group 1 Assignment</p>
        <p className="text-[11px] text-slate-400 mt-1">Built with React, Vite, Tailwind CSS &amp; Bun</p>
      </footer>
    </div>
  );
}
