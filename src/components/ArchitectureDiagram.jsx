import React from 'react';
import { KeyRound, ArrowRight, Database, Radio, Unlock, Lock, CheckCircle2 } from 'lucide-react';

export default function ArchitectureDiagram({ stage }) {
  // Stages: 0: Initial, 1: Keys Generated, 2: Encrypted, 3: Transmitted, 4: Decrypted

  return (
    <div className="w-full bg-white border border-slate-200 rounded-2xl p-5 shadow-sm overflow-x-auto">
      <div className="min-w-[760px] flex items-center justify-between gap-3 text-xs sm:text-sm">
        
        {/* Bob: Step 1 Key Generation */}
        <div className={`flex-1 p-4 rounded-xl border transition-all duration-300 ${
          stage >= 1
            ? 'bg-blue-50/80 border-blue-300 shadow-sm'
            : 'bg-slate-50 border-slate-200 opacity-60'
        }`}>
          <div className="flex items-center gap-2 text-blue-700 font-semibold mb-2">
            <span>1. Bob: KeyGen</span>
            {stage >= 1 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 ml-auto" />}
          </div>
          <p className="text-slate-700 font-mono text-[11px] leading-relaxed">
            Choose primes <span className="text-blue-700 font-bold">p, q</span><br />
            Compute <span className="text-blue-700 font-bold">n = p·q</span><br />
            Keys: <span className="text-amber-800 font-bold">(e, n)</span> &amp; <span className="text-purple-800 font-bold">(d, n)</span>
          </p>
        </div>

        <div className="flex flex-col items-center justify-center text-slate-400 px-1">
          <span className="text-[10px] text-slate-500 mb-1 font-mono font-medium">Publish</span>
          <ArrowRight className={`w-5 h-5 transition-colors ${stage >= 1 ? 'text-blue-600' : 'text-slate-300'}`} />
        </div>

        {/* Public Key Directory */}
        <div className={`p-4 rounded-xl border transition-all duration-300 ${
          stage >= 1
            ? 'bg-amber-50/80 border-amber-300 shadow-sm'
            : 'bg-slate-50 border-slate-200 opacity-60'
        }`}>
          <div className="flex items-center gap-2 text-amber-700 font-semibold mb-2">
            <span>Public Directory</span>
          </div>
          <p className="text-slate-700 font-mono text-[11px] leading-relaxed">
            Public Key:<br />
            <span className="text-amber-800 font-bold">(e, n)</span>
          </p>
        </div>

        <div className="flex flex-col items-center justify-center text-slate-400 px-1">
          <span className="text-[10px] text-slate-500 mb-1 font-mono font-medium">Fetch Key</span>
          <ArrowRight className={`w-5 h-5 transition-colors ${stage >= 1 ? 'text-amber-600' : 'text-slate-300'}`} />
        </div>

        {/* Alice: Step 2/3 Encryption */}
        <div className={`flex-1 p-4 rounded-xl border transition-all duration-300 ${
          stage >= 2
            ? 'bg-orange-50/80 border-orange-300 shadow-sm'
            : 'bg-slate-50 border-slate-200 opacity-60'
        }`}>
          <div className="flex items-center gap-2 text-orange-700 font-semibold mb-2">
            <span>3. Alice: Encrypt</span>
            {stage >= 2 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 ml-auto" />}
          </div>
          <p className="text-slate-700 font-mono text-[11px] leading-relaxed">
            Message <span className="text-orange-700 font-bold">M</span> (ASCII)<br />
            <span className="text-orange-800 font-semibold">C = M^e mod n</span><br />
            Payload: Ciphertext
          </p>
        </div>

        <div className="flex flex-col items-center justify-center text-slate-400 px-1">
          <span className="text-[10px] text-slate-500 mb-1 font-mono font-medium">Transmit</span>
          <ArrowRight className={`w-5 h-5 transition-colors ${stage >= 3 ? 'text-rose-600' : 'text-slate-300'}`} />
        </div>

        {/* Transmission Channel */}
        <div className={`flex-1 p-4 rounded-xl border transition-all duration-300 ${
          stage >= 3
            ? 'bg-rose-50/80 border-rose-300 shadow-sm'
            : 'bg-slate-50 border-slate-200 opacity-60'
        }`}>
          <div className="flex items-center gap-2 text-rose-700 font-semibold mb-2">
            <span>Channel</span>
          </div>
          <p className="text-slate-700 font-mono text-[11px] leading-relaxed">
            In Transit:<br />
            <span className="text-rose-800 font-bold">[ Ciphertext C ]</span>
          </p>
        </div>

        <div className="flex flex-col items-center justify-center text-slate-400 px-1">
          <span className="text-[10px] text-slate-500 mb-1 font-mono font-medium">Receive</span>
          <ArrowRight className={`w-5 h-5 transition-colors ${stage >= 3 ? 'text-emerald-600' : 'text-slate-300'}`} />
        </div>

        {/* Bob: Step 4 Decryption */}
        <div className={`flex-1 p-4 rounded-xl border transition-all duration-300 ${
          stage >= 4
            ? 'bg-emerald-50/80 border-emerald-300 shadow-sm'
            : 'bg-slate-50 border-slate-200 opacity-60'
        }`}>
          <div className="flex items-center gap-2 text-emerald-700 font-semibold mb-2">
            <span>4. Bob: Decrypt</span>
            {stage >= 4 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 ml-auto" />}
          </div>
          <p className="text-slate-700 font-mono text-[11px] leading-relaxed">
            Using Private <span className="text-purple-800 font-semibold">(d, n)</span><br />
            <span className="text-emerald-800 font-semibold">M = C^d mod n</span><br />
            Original text recovered!
          </p>
        </div>

      </div>
    </div>
  );
}
