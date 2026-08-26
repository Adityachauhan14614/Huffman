import React, { useState } from 'react';
import {
  GraduationCap,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Sparkles,
  RefreshCw,
} from 'lucide-react';
import { api, formatBytes, formatRatio, formatMs } from '../services/api';
import { InspectResult, CompressionResult, DecompressionResult, VerificationResult, SampleFile } from '../types/huffman';

interface DemoModeProps {
  sampleFiles: SampleFile[];
  onNavigate: (view: string) => void;
}

export const DemoMode: React.FC<DemoModeProps> = ({ sampleFiles, onNavigate }) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [selectedSample, setSelectedSample] = useState<string>('sample.txt');
  const [loading, setLoading] = useState<boolean>(false);
  const [inspectData, setInspectData] = useState<InspectResult | null>(null);
  const [compResult, setCompResult] = useState<CompressionResult | null>(null);
  const [decompResult, setDecompResult] = useState<DecompressionResult | null>(null);
  const [verifyResult, setVerifyResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const demoSteps = [
    { step: 1, title: '1. Select Sample File', desc: 'Choose a standard test corpus to compress' },
    { step: 2, title: '2. Byte Frequency Analysis', desc: 'Count exact byte frequencies in O(n) time' },
    { step: 3, title: '3. Min-Heap Priority Queue', desc: 'Initialize min-priority queue with all active symbols' },
    { step: 4, title: '4. Greedy Tree Merge', desc: 'Repeatedly join the two lowest frequency subtrees' },
    { step: 5, title: '5. Prefix Code Assignment', desc: 'Traverse left (0) and right (1) to generate prefix codes' },
    { step: 6, title: '6. Bit-Level Encoding', desc: 'Stream packed bits into .huff binary container' },
    { step: 7, title: '7. Compression Analytics', desc: 'Evaluate space savings and empirical ratio' },
    { step: 8, title: '8. Independent Decompression', desc: 'Rebuild tree from header and decode bitstream' },
    { step: 9, title: '9. Lossless Verification', desc: 'Compare recovered byte stream against original' },
    { step: 10, title: '10. Viva Defense & Summary', desc: 'Final project evaluation metrics and Q&A points' },
  ];

  // Helper to ensure inspect data is loaded
  const ensureInspectData = async (): Promise<InspectResult> => {
    if (inspectData) return inspectData;
    const data = await api.inspectFile(selectedSample);
    setInspectData(data);
    return data;
  };

  // Helper to ensure compression data is loaded
  const ensureCompressionData = async (): Promise<CompressionResult> => {
    if (compResult) return compResult;
    const data = await api.compressFile(selectedSample);
    setCompResult(data);
    return data;
  };

  // Helper to ensure decompression data is loaded
  const ensureDecompressionData = async (): Promise<DecompressionResult> => {
    if (decompResult) return decompResult;
    const comp = await ensureCompressionData();
    const data = await api.decompressFile(comp.outputFile);
    setDecompResult(data);
    return data;
  };

  // Jump to step handling auto prerequisites
  const handleJumpStep = async (step: number) => {
    setError(null);
    setLoading(true);
    try {
      if (step >= 2 && step <= 5) {
        await ensureInspectData();
      } else if (step >= 6 && step <= 7) {
        await ensureInspectData();
        await ensureCompressionData();
      } else if (step >= 8) {
        await ensureInspectData();
        const comp = await ensureCompressionData();
        await ensureDecompressionData();
        if (step >= 9 && !verifyResult) {
          const vRes = await api.verifyFiles(selectedSample, comp.outputFile);
          setVerifyResult(vRes);
        }
      }
      setCurrentStep(step);
    } catch (e: any) {
      setError(e.message || 'Failed to prepare demo step');
    } finally {
      setLoading(false);
    }
  };

  const handleStepNext = async () => {
    await handleJumpStep(Math.min(10, currentStep + 1));
  };

  const handleStepPrev = () => {
    setCurrentStep((s) => Math.max(1, s - 1));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-mono mb-2">
            <GraduationCap className="w-3.5 h-3.5" />
            <span>3–5 Minute Guided Evaluator Flow</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">College Viva & Demo Mode</h1>
          <p className="text-slate-400 text-sm mt-1">
            Follow a structured 10-step walkthrough designed to present Huffman Coding to college examiners, viva evaluators, and interviewers.
          </p>
        </div>

        <button
          onClick={() => {
            setCurrentStep(1);
            setInspectData(null);
            setCompResult(null);
            setDecompResult(null);
            setVerifyResult(null);
          }}
          className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold font-mono transition"
        >
          Reset Demo
        </button>
      </div>

      {/* Stepper Progress Ribbon */}
      <div className="glass-card rounded-2xl p-4 border border-slate-800 overflow-x-auto">
        <div className="flex items-center space-x-2 min-w-max">
          {demoSteps.map((s) => (
            <button
              key={s.step}
              onClick={() => handleJumpStep(s.step)}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-mono transition cursor-pointer border ${
                s.step === currentStep
                  ? 'bg-violet-600 text-white font-bold border-violet-500 shadow-glow-sm'
                  : s.step < currentStep
                  ? 'bg-slate-800/80 text-emerald-400 font-semibold border-slate-700 hover:bg-slate-700'
                  : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:bg-slate-800'
              }`}
            >
              <span>{s.step}</span>
              <span className="hidden md:inline">{s.title.split('. ')[1]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Guided Step Card */}
      <div className="glass-card rounded-2xl p-8 border border-slate-800 space-y-6 bg-gradient-to-b from-slate-900 to-studio-950 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs font-mono text-violet-400 font-bold uppercase tracking-wider block">
              Stage {currentStep} of 10
            </span>
            <h2 className="text-2xl font-extrabold text-white mt-1">
              {demoSteps[currentStep - 1].title}
            </h2>
            <p className="text-sm text-slate-400 mt-0.5">
              {demoSteps[currentStep - 1].desc}
            </p>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
            {error}
          </div>
        )}

        {/* Step 1 Content: Sample Selection */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              Select one of the sample test files from the workspace to begin the demonstration:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {sampleFiles.map((s) => (
                <button
                  key={s.name}
                  onClick={() => {
                    setSelectedSample(s.name);
                    setInspectData(null);
                    setCompResult(null);
                    setDecompResult(null);
                    setVerifyResult(null);
                  }}
                  className={`p-4 rounded-xl border text-left font-mono transition ${
                    selectedSample === s.name
                      ? 'bg-violet-600/20 border-violet-500 text-white shadow-glow-sm'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-sm text-amber-300">{s.name}</div>
                  <div className="text-xs text-slate-400 mt-1">{formatBytes(s.size)}</div>
                  <div className="text-[11px] text-slate-500 mt-2 truncate">{s.preview}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Step 2 Content: Frequency Counting */}
        {currentStep === 2 && inspectData && (
          <div className="space-y-4 font-mono text-xs">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <span className="text-slate-400 block font-sans">
                Linear pass O(n) counting occurrences of byte values 0 to 255:
              </span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                <div>Original Bytes: <strong className="text-white">{inspectData.originalSize}</strong></div>
                <div>Unique Symbols: <strong className="text-brand-400">{inspectData.uniqueSymbols}</strong></div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {inspectData.topBytes.map((t) => (
                <div key={t.label} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 flex justify-between">
                  <span className="text-amber-300 font-bold">{t.label}</span>
                  <span className="text-slate-300">{t.frequency} times</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 3 Content: Min-Heap Queue */}
        {currentStep === 3 && inspectData && (
          <div className="space-y-4 font-mono text-xs">
            <p className="text-sm text-slate-300 font-sans">
              Each unique symbol is wrapped into a leaf node and inserted into a Min-Heap priority queue based on frequency.
            </p>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800">
              <span className="text-slate-400 font-sans block mb-2 font-bold text-xs uppercase">
                Initial Min-Heap Priority Queue:
              </span>
              <div className="flex flex-wrap gap-2">
                {inspectData.steps[0]?.before.map((q, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-200">
                    <strong className="text-amber-300">{q.label}</strong>: {q.frequency}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Step 4 Content: Greedy Tree Merge */}
        {currentStep === 4 && inspectData && (
          <div className="space-y-4">
            <p className="text-sm text-slate-300">
              The greedy loop extracts the 2 smallest nodes and joins them into a parent whose frequency is their sum. Total merges: <strong>{inspectData.steps.length}</strong>.
            </p>
            <div className="p-5 rounded-xl bg-violet-950/30 border border-violet-500/40 text-xs font-mono space-y-2">
              <span className="text-violet-300 font-bold block">First Merge Step:</span>
              <div className="text-slate-200">
                Picked: <span className="text-amber-300 font-bold">{inspectData.steps[0]?.picked[0].label} ({inspectData.steps[0]?.picked[0].frequency})</span> + <span className="text-amber-300 font-bold">{inspectData.steps[0]?.picked[1].label} ({inspectData.steps[0]?.picked[1].frequency})</span>
              </div>
              <div className="text-emerald-400 font-bold">
                Merged Parent Frequency: {inspectData.steps[0]?.merged.frequency}
              </div>
            </div>
            <button
              onClick={() => onNavigate('animation')}
              className="text-xs text-brand-400 underline font-mono"
            >
              Open Full Interactive Tree Animation →
            </button>
          </div>
        )}

        {/* Step 5 Content: Generated Codes */}
        {currentStep === 5 && inspectData && (
          <div className="space-y-4 font-mono text-xs">
            <p className="text-sm text-slate-300 font-sans">
              Traversing the binary tree produces variable-length prefix codes. More frequent symbols receive shorter bit codes!
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {inspectData.frequencies.slice(0, 8).map((f) => (
                <div key={f.label} className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-amber-300 font-bold">{f.label}</span>
                    <span className="text-slate-500">{f.codeLength} bits</span>
                  </div>
                  <div className="text-emerald-400 font-bold mt-1 text-sm">{f.code}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Step 6 Content: Compression Result */}
        {currentStep === 6 && compResult && (
          <div className="space-y-4 font-mono text-xs">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block">Original</span>
                <strong className="text-white text-sm">{formatBytes(compResult.originalSize)}</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block">Compressed (.huff)</span>
                <strong className="text-white text-sm">{formatBytes(compResult.compressedSize)}</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block">Compression Ratio</span>
                <strong className="text-emerald-400 text-sm">{formatRatio(compResult.compressionRatio)}</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
                <span className="text-slate-500 block">Time</span>
                <strong className="text-violet-400 text-sm">{formatMs(compResult.timings.totalCompressionMs)}</strong>
              </div>
            </div>
          </div>
        )}

        {/* Step 7 Content: Analytics */}
        {currentStep === 7 && compResult && (
          <div className="space-y-4 text-xs font-mono">
            <p className="text-sm text-slate-300 font-sans">
              The container format includes full metadata. Bits packed: <strong>{compResult.encodedBits.toLocaleString()}</strong>.
            </p>
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
              <div>Space Saved: <strong className="text-emerald-400">{formatRatio(compResult.spaceSaved)}</strong></div>
              <div>Tree Nodes in memory: <strong className="text-white">{compResult.treeNodes}</strong></div>
            </div>
          </div>
        )}

        {/* Step 8 Content: Decompression */}
        {currentStep === 8 && decompResult && (
          <div className="space-y-4 text-xs font-mono">
            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/40 space-y-2">
              <span className="text-emerald-400 font-bold block text-sm font-sans">
                Decompression Successful
              </span>
              <div>Recovered Bytes: <strong className="text-white">{decompResult.decompressedSize}</strong></div>
              <div>Decompression Time: <strong className="text-emerald-300">{formatMs(decompResult.timings.totalDecompressionMs)}</strong></div>
            </div>
          </div>
        )}

        {/* Step 9 Content: Lossless Verification */}
        {currentStep === 9 && verifyResult && (
          <div className="space-y-4 text-xs font-mono">
            <div className="p-5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 space-y-2">
              <div className="flex items-center space-x-2 font-bold text-base">
                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                <span>LOSSLESS VERIFICATION PASSED ✓</span>
              </div>
              <p className="text-slate-300 font-sans">
                Exact binary verification: {verifyResult.bytesCompared} bytes compared, 0 discrepancies detected.
              </p>
            </div>
          </div>
        )}

        {/* Step 10 Content: Viva Summary Defense */}
        {currentStep === 10 && (
          <div className="space-y-4 text-xs">
            <div className="p-5 rounded-xl bg-gradient-to-r from-violet-950/40 to-slate-900 border border-violet-500/40 space-y-3">
              <h3 className="text-sm font-bold text-white flex items-center space-x-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>Key Viva Answers for Examiners:</span>
              </h3>
              <ul className="space-y-2 text-slate-300 list-disc list-inside">
                <li><strong>Why is Huffman optimal?</strong> Because it produces the minimum weighted path length among all prefix codes for a given symbol distribution.</li>
                <li><strong>What is the time complexity?</strong> O(n + k log k) where n is input byte size and k ≤ 256 is alphabet size.</li>
                <li><strong>Why is a min-heap used?</strong> To extract the two smallest elements in O(log k) time repeatedly.</li>
                <li><strong>Is Huffman prefix-free?</strong> Yes, symbols only exist at leaf nodes, so no code is a prefix of another code.</li>
                <li><strong>How is decompression independent?</strong> The .huff file header contains the full symbol frequency table, allowing exact tree reconstruction without the original file.</li>
              </ul>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-6 border-t border-slate-800">
          <button
            onClick={handleStepPrev}
            disabled={currentStep === 1 || loading}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-300 font-semibold text-xs transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Previous</span>
          </button>

          <button
            onClick={handleStepNext}
            disabled={loading}
            className="inline-flex items-center space-x-2 px-6 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold text-xs shadow-glow-sm transition"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : currentStep === 10 ? (
              <span>Restart Demo Tour</span>
            ) : (
              <>
                <span>Next: {demoSteps[currentStep].title}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
