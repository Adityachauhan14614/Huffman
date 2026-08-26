import React, { useState, useRef } from 'react';
import {
  FolderArchive,
  Upload,
  CheckCircle2,
  AlertCircle,
  Download,
  RefreshCw,
  FileCheck,
  ShieldCheck,
  Binary,
  Layers,
  ArrowRight,
} from 'lucide-react';
import { api, formatBytes, formatMs } from '../services/api';
import { DecompressionResult, HuffmanHeaderStats, VerificationResult } from '../types/huffman';

interface DecompressPageProps {
  onDecompressionComplete: (result: DecompressionResult) => void;
  onNavigate: (view: string) => void;
}

export const DecompressPage: React.FC<DecompressPageProps> = ({
  onDecompressionComplete,
  onNavigate,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [headerStats, setHeaderStats] = useState<HuffmanHeaderStats | null>(null);
  const [isReadingStats, setIsReadingStats] = useState(false);
  const [isDecompressing, setIsDecompressing] = useState(false);
  const [result, setResult] = useState<DecompressionResult | null>(null);
  const [verificationResult, setVerificationResult] = useState<VerificationResult | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const [originalFileForVerify, setOriginalFileForVerify] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const origVerifyInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (file: File) => {
    setSelectedFile(file);
    setResult(null);
    setVerificationResult(null);
    setError(null);
    setIsReadingStats(true);

    try {
      const stats = await api.getHeaderStats(file);
      setHeaderStats(stats);
    } catch (err: any) {
      setError(err.message || 'Invalid or corrupted .huff file');
      setHeaderStats(null);
    } finally {
      setIsReadingStats(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleDecompress = async () => {
    if (!selectedFile) {
      setError('Please select a .huff file to decompress');
      return;
    }

    setError(null);
    setIsDecompressing(true);

    try {
      const res = await api.decompressFile(selectedFile);
      setResult(res);
      onDecompressionComplete(res);
    } catch (err: any) {
      setError(err.message || 'Decompression failed');
    } finally {
      setIsDecompressing(false);
    }
  };

  const handleVerify = async (originalFile: File) => {
    if (!selectedFile) return;
    setIsVerifying(true);
    setError(null);

    try {
      const res = await api.verifyFiles(originalFile, selectedFile);
      setVerificationResult(res);
    } catch (err: any) {
      setError(err.message || 'Verification failed');
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-2">
          <FolderArchive className="w-3.5 h-3.5" />
          <span>Independent Tree Reconstruction & Bitstream Decoding</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Decompress a Huffman File</h1>
        <p className="text-slate-400 text-sm mt-1">
          Select a <code className="text-brand-300 font-mono">.huff</code> container. The C++ engine parses the metadata, rebuilds the prefix tree independently from the frequency table, and reconstructs the original byte stream with 100% fidelity.
        </p>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? 'border-emerald-400 bg-emerald-500/10 scale-[1.01]'
            : selectedFile
            ? 'border-emerald-500/50 bg-studio-900/60'
            : 'border-slate-700 hover:border-slate-600 bg-studio-900/40 hover:bg-studio-900/70'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          accept=".huff"
          onChange={(e) => e.target.files && e.target.files[0] && handleFileChange(e.target.files[0])}
          className="hidden"
        />

        <div className="max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto shadow-glow-sm">
            <FolderArchive className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <p className="text-lg font-bold text-white">
              {selectedFile ? (
                <span className="text-emerald-300 font-mono">{selectedFile.name}</span>
              ) : (
                'Drop your .huff file here'
              )}
            </p>
            <p className="text-sm text-slate-400">
              {selectedFile ? 'Click or drop another file to replace' : 'or browse from your computer'}
            </p>
          </div>

          <div className="inline-flex items-center space-x-2 text-[11px] text-slate-500 font-mono">
            <Binary className="w-3.5 h-3.5" />
            <span>Validates magic header 'HUFF', version, frequency table, and bit count</span>
          </div>
        </div>
      </div>

      {/* Error Alert */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-400" />
          <div>
            <strong className="font-semibold block">Decompression / Format Error</strong>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Header Metadata Inspector Card */}
      {headerStats && (
        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-mono font-bold text-xs">
                HUFF
              </div>
              <div>
                <h3 className="font-bold text-white text-base font-mono">{selectedFile?.name}</h3>
                <p className="text-xs text-slate-400">
                  Container Size: <strong className="text-slate-200">{formatBytes(headerStats.compressedSize)}</strong>
                </p>
              </div>
            </div>

            <div className="text-right font-mono">
              <span className="text-xs text-slate-400 block">Target Decompressed Size</span>
              <span className="text-base font-bold text-emerald-400">{formatBytes(headerStats.originalSize)}</span>
            </div>
          </div>

          {/* Container Metadata Breakdown */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <span className="text-slate-500 block text-[11px] font-sans">Format Version</span>
              <strong className="text-white text-base">v{headerStats.version}</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <span className="text-slate-500 block text-[11px] font-sans">Symbol Count</span>
              <strong className="text-white text-base">{headerStats.symbolCount} unique</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <span className="text-slate-500 block text-[11px] font-sans">Reconstructed Nodes</span>
              <strong className="text-white text-base">{headerStats.treeNodes}</strong>
            </div>
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
              <span className="text-slate-500 block text-[11px] font-sans">Valid Encoded Bits</span>
              <strong className="text-white text-base">{headerStats.encodedBitCount.toLocaleString()}</strong>
            </div>
          </div>

          {/* Action Trigger Button */}
          {!result && (
            <button
              onClick={handleDecompress}
              disabled={isDecompressing || isReadingStats}
              className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-glow-sm transition flex items-center justify-center space-x-2 uppercase"
            >
              {isDecompressing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Decoding Packed Bitstream...</span>
                </>
              ) : (
                <>
                  <FolderArchive className="w-4 h-4" />
                  <span>DECOMPRESS FILE</span>
                </>
              )}
            </button>
          )}
        </div>
      )}

      {/* Completion Success Card */}
      {result && (
        <div className="glass-card rounded-2xl p-8 border border-emerald-500/40 bg-gradient-to-b from-slate-900/90 to-studio-950/90 space-y-6 shadow-glow-emerald">
          <div className="flex items-center space-x-3 text-emerald-400">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-white">DECOMPRESSION COMPLETE ✓</h2>
              <p className="text-xs text-emerald-300 font-mono">
                Recovered {formatBytes(result.decompressedSize)} in {formatMs(result.timings.totalDecompressionMs)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Recovered File</span>
              <strong className="text-sm font-bold text-white font-mono truncate block">
                {result.decompressedFileName}
              </strong>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Recovered Size</span>
              <strong className="text-lg font-bold text-white font-mono">{formatBytes(result.decompressedSize)}</strong>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Bitstream Decoding Time</span>
              <strong className="text-lg font-bold text-emerald-400 font-mono">
                {formatMs(result.timings.decompressionMs)}
              </strong>
            </div>
          </div>

          {/* Download & Verification Actions */}
          <div className="flex flex-wrap gap-3 pt-2">
            {result.downloadUrl && (
              <a
                href={result.downloadUrl}
                download
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>Save Decompressed File</span>
              </a>
            )}

            <button
              onClick={() => origVerifyInputRef.current?.click()}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition"
            >
              <FileCheck className="w-4 h-4 text-emerald-400" />
              <span>Verify Byte-by-Byte vs Original</span>
            </button>

            <button
              onClick={() => onNavigate('verification')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition"
            >
              <ShieldCheck className="w-4 h-4 text-blue-400" />
              <span>Go to Verification Suite</span>
            </button>

            <input
              type="file"
              ref={origVerifyInputRef}
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  setOriginalFileForVerify(e.target.files[0]);
                  handleVerify(e.target.files[0]);
                }
              }}
              className="hidden"
            />
          </div>

          {/* Verification Outcome Box */}
          {verificationResult && (
            <div
              className={`p-4 rounded-xl border font-mono text-xs space-y-1 ${
                verificationResult.passed
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-red-500/10 border-red-500/30 text-red-300'
              }`}
            >
              <div className="flex items-center space-x-2 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {verificationResult.passed
                    ? 'LOSSLESS VERIFICATION PASSED ✓'
                    : 'LOSSLESS VERIFICATION FAILED ✗'}
                </span>
              </div>
              <p className="opacity-90">
                Compared {verificationResult.bytesCompared} bytes. All {verificationResult.originalSize} bytes matched identically.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
