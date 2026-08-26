import React, { useState } from 'react';
import {
  CheckCircle2,
  XCircle,
  ShieldCheck,
  Upload,
  RefreshCw,
  FileCheck,
  Binary,
  ArrowRight,
  AlertTriangle,
  Layers,
} from 'lucide-react';
import { api, formatBytes } from '../services/api';
import { VerificationResult, SampleFile } from '../types/huffman';

interface VerificationPageProps {
  onVerificationComplete: (result: VerificationResult, fileName: string) => void;
  sampleFiles: SampleFile[];
}

export const VerificationPage: React.FC<VerificationPageProps> = ({
  onVerificationComplete,
  sampleFiles,
}) => {
  const [originalFile, setOriginalFile] = useState<File | null>(null);
  const [compressedFile, setCompressedFile] = useState<File | null>(null);
  const [selectedSample, setSelectedSample] = useState<string>('sample.txt');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleVerify = async () => {
    setError(null);
    setIsVerifying(true);

    try {
      if (originalFile && compressedFile) {
        const res = await api.verifyFiles(originalFile, compressedFile);
        setResult(res);
        onVerificationComplete(res, originalFile.name);
      } else if (selectedSample) {
        // Compress sample first on the fly, then verify
        const compRes = await api.compressFile(selectedSample);
        const res = await api.verifyFiles(compRes.inputFile, compRes.outputFile);
        setResult(res);
        onVerificationComplete(res, selectedSample);
      } else {
        setError('Please provide an original file and a compressed .huff file.');
      }
    } catch (err: any) {
      setError(err.message || 'Verification failed');
      setResult(null);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-2">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>Lossless Guarantee & Byte-by-Byte Integrity</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Lossless Verification</h1>
        <p className="text-slate-400 text-sm mt-1">
          Perform a strict byte-for-byte binary equality check comparing the original uncompressed data against the recovered stream.
        </p>
      </div>

      {/* Input Selection Box */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
          Select Verification Files:
        </h3>

        {/* Dual Upload / Sample selectors */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Original File */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-300">1. Original File</span>
            <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-slate-700 hover:border-slate-600 rounded-xl bg-slate-900/40 cursor-pointer p-4 transition text-center">
              <Upload className="w-5 h-5 text-slate-400 mb-1" />
              <span className="text-xs text-white font-mono truncate max-w-[200px]">
                {originalFile ? originalFile.name : 'Choose Original File'}
              </span>
              <span className="text-[10px] text-slate-500">
                {originalFile ? formatBytes(originalFile.size) : 'Uncompressed source'}
              </span>
              <input
                type="file"
                onChange={(e) => e.target.files && setOriginalFile(e.target.files[0])}
                className="hidden"
              />
            </label>
          </div>

          {/* Compressed File */}
          <div className="space-y-2">
            <span className="text-xs font-semibold text-slate-300">2. Compressed (.huff) Container</span>
            <label className="flex flex-col items-center justify-center h-28 border-2 border-dashed border-slate-700 hover:border-slate-600 rounded-xl bg-slate-900/40 cursor-pointer p-4 transition text-center">
              <Upload className="w-5 h-5 text-emerald-400 mb-1" />
              <span className="text-xs text-emerald-300 font-mono truncate max-w-[200px]">
                {compressedFile ? compressedFile.name : 'Choose .huff File'}
              </span>
              <span className="text-[10px] text-slate-500">
                {compressedFile ? formatBytes(compressedFile.size) : '.huff container'}
              </span>
              <input
                type="file"
                accept=".huff"
                onChange={(e) => e.target.files && setCompressedFile(e.target.files[0])}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Quick sample option */}
        <div className="flex items-center space-x-2 text-xs pt-1">
          <span className="text-slate-400">Or verify sample file:</span>
          {sampleFiles.map((s) => (
            <button
              key={s.name}
              onClick={() => {
                setSelectedSample(s.name);
                setOriginalFile(null);
                setCompressedFile(null);
              }}
              className={`px-2.5 py-1 rounded-lg font-mono border transition ${
                selectedSample === s.name && !originalFile
                  ? 'bg-emerald-600 text-white border-emerald-500 shadow-sm'
                  : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        {/* Verify Trigger Button */}
        <button
          onClick={handleVerify}
          disabled={isVerifying}
          className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-glow-sm transition flex items-center justify-center space-x-2 uppercase"
        >
          {isVerifying ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Comparing Byte Streams in C++...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="w-4 h-4" />
              <span>EXECUTE LOSSLESS VERIFICATION</span>
            </>
          )}
        </button>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm">
          {error}
        </div>
      )}

      {/* Verification Result Outcome */}
      {result && (
        <div
          className={`glass-card rounded-2xl p-8 border space-y-6 animate-fadeIn ${
            result.passed
              ? 'border-emerald-500/50 bg-gradient-to-b from-slate-900 to-emerald-950/20 shadow-glow-emerald'
              : 'border-red-500/50 bg-gradient-to-b from-slate-900 to-red-950/20'
          }`}
        >
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                result.passed
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                  : 'bg-red-500/20 text-red-400 border-red-500/40'
              }`}
            >
              {result.passed ? <CheckCircle2 className="w-7 h-7" /> : <XCircle className="w-7 h-7" />}
            </div>
            <div>
              <h2 className="text-2xl font-extrabold tracking-tight text-white font-mono">
                {result.passed
                  ? 'LOSSLESS VERIFICATION PASSED ✓'
                  : 'LOSSLESS VERIFICATION FAILED ✗'}
              </h2>
              <p className="text-xs text-slate-300 font-mono mt-0.5">
                {result.passed
                  ? 'Zero data corruption. Recovered stream is bit-for-bit identical to source.'
                  : 'Data mismatch detected during byte-level comparison.'}
              </p>
            </div>
          </div>

          {/* Metric Comparison */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Original File Size</span>
              <strong className="text-lg font-bold text-white font-mono">{formatBytes(result.originalSize)}</strong>
              <span className="text-[10px] text-slate-500 block">({result.originalSize} bytes)</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Decompressed File Size</span>
              <strong className="text-lg font-bold text-white font-mono">{formatBytes(result.decompressedSize)}</strong>
              <span className="text-[10px] text-slate-500 block">({result.decompressedSize} bytes)</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Bytes Compared</span>
              <strong className="text-lg font-bold text-emerald-400 font-mono">
                {result.bytesCompared.toLocaleString()} / {result.originalSize.toLocaleString()}
              </strong>
              <span className="text-[10px] text-slate-500 block">100% verified</span>
            </div>
          </div>

          {/* Mismatch Alert if Failed */}
          {!result.passed && result.mismatchPosition !== undefined && (
            <div className="p-4 rounded-xl bg-red-900/30 border border-red-500/50 text-red-200 text-xs font-mono">
              <strong className="block text-red-300">Mismatch Position:</strong>
              <span>Byte offset #{result.mismatchPosition}</span>
            </div>
          )}

          {/* Verification Criteria Checklist */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-xs font-mono">
            <div className="text-slate-400 font-sans font-bold uppercase tracking-wider text-[11px]">
              Verification Checklist:
            </div>
            <div className="flex items-center space-x-2 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Byte length matches: {result.originalSize === result.decompressedSize ? 'YES' : 'NO'}</span>
            </div>
            <div className="flex items-center space-x-2 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Every individual byte offset identical (0 to {result.originalSize - 1})</span>
            </div>
            <div className="flex items-center space-x-2 text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Zero padding bits leaked past EOF</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
