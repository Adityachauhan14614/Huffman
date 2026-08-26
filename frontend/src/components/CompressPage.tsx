import React, { useState, useRef, useEffect } from 'react';
import {
  Upload,
  FileArchive,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Download,
  GitFork,
  BarChart3,
  RefreshCw,
  HardDrive,
  FileText,
  Binary,
  Layers,
  Sparkles,
} from 'lucide-react';
import { api, formatBytes, formatRatio, formatMs } from '../services/api';
import { CompressionResult, InspectResult, SampleFile } from '../types/huffman';

interface CompressPageProps {
  onCompressionComplete: (result: CompressionResult) => void;
  onNavigate: (view: string) => void;
  sampleFiles: SampleFile[];
}

export const CompressPage: React.FC<CompressPageProps> = ({
  onCompressionComplete,
  onNavigate,
  sampleFiles,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSample, setSelectedSample] = useState<string>('');
  const [inspectData, setInspectData] = useState<InspectResult | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionStep, setCompressionStep] = useState<number>(0);
  const [result, setResult] = useState<CompressionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const compressionStages = [
    'Analyzing byte frequencies (0–255)',
    'Building Min-Heap Priority Queue & Binary Tree',
    'Generating deterministic prefix codes',
    'Packing bitstream into byte buffers',
    'Writing custom .huff binary container',
  ];

  // When a file or sample is selected, automatically inspect it
  const handleFileChange = async (file: File) => {
    setSelectedFile(file);
    setSelectedSample('');
    setResult(null);
    setError(null);
    setIsInspecting(true);

    try {
      const data = await api.inspectFile(file);
      setInspectData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to inspect file');
      setInspectData(null);
    } finally {
      setIsInspecting(false);
    }
  };

  const handleSampleSelect = async (sampleName: string) => {
    setSelectedSample(sampleName);
    setSelectedFile(null);
    setResult(null);
    setError(null);
    setIsInspecting(true);

    try {
      const data = await api.inspectFile(sampleName);
      setInspectData(data);
    } catch (err: any) {
      setError(err.message || 'Failed to inspect sample');
      setInspectData(null);
    } finally {
      setIsInspecting(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleCompress = async () => {
    if (!selectedFile && !selectedSample) {
      setError('Please select or drop a file to compress');
      return;
    }

    setError(null);
    setIsCompressing(true);
    setCompressionStep(0);

    // Animate through real pipeline stages
    const stepInterval = setInterval(() => {
      setCompressionStep((prev) => (prev < compressionStages.length - 1 ? prev + 1 : prev));
    }, 150);

    try {
      const target = selectedFile || selectedSample;
      const res = await api.compressFile(target);
      clearInterval(stepInterval);
      setCompressionStep(compressionStages.length);
      setResult(res);
      onCompressionComplete(res);
    } catch (err: any) {
      clearInterval(stepInterval);
      setError(err.message || 'Compression failed');
    } finally {
      setIsCompressing(false);
    }
  };

  const currentFileName = selectedFile ? selectedFile.name : selectedSample;
  const currentFileSize = selectedFile
    ? selectedFile.size
    : inspectData
    ? inspectData.originalSize
    : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-mono mb-2">
          <FileArchive className="w-3.5 h-3.5" />
          <span>Lossless Bitstream Packing</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Compress a File</h1>
        <p className="text-slate-400 text-sm mt-1">
          Upload any text, code, document, or binary file. Huffman Studio will construct the optimal prefix tree and pack the output into a verified <code className="text-brand-300 font-mono">.huff</code> container.
        </p>
      </div>

      {/* Preset Sample Quick Select */}
      {sampleFiles.length > 0 && (
        <div className="glass-card rounded-xl p-4 border border-slate-800 space-y-2">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>Or Choose a Built-in Sample File:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {sampleFiles.map((s) => (
              <button
                key={s.name}
                onClick={() => handleSampleSelect(s.name)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition border flex items-center space-x-2 ${
                  selectedSample === s.name
                    ? 'bg-brand-600 text-white border-brand-500 shadow-glow-sm'
                    : 'bg-slate-800/80 text-slate-300 border-slate-700 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                <span>{s.name}</span>
                <span className="text-[10px] opacity-70">({formatBytes(s.size)})</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Large Drag & Drop Upload Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${
          isDragging
            ? 'border-brand-400 bg-brand-500/10 scale-[1.01]'
            : selectedFile || selectedSample
            ? 'border-brand-500/50 bg-studio-900/60'
            : 'border-slate-700 hover:border-slate-600 bg-studio-900/40 hover:bg-studio-900/70'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={(e) => e.target.files && e.target.files[0] && handleFileChange(e.target.files[0])}
          className="hidden"
        />

        <div className="max-w-md mx-auto space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center mx-auto shadow-glow-sm">
            <Upload className="w-8 h-8" />
          </div>

          <div className="space-y-1">
            <p className="text-lg font-bold text-white">
              {currentFileName ? (
                <span className="text-brand-300 font-mono">{currentFileName}</span>
              ) : (
                'Drop your file here'
              )}
            </p>
            <p className="text-sm text-slate-400">
              {currentFileName ? 'Click or drop another file to replace' : 'or browse from your computer'}
            </p>
          </div>

          <div className="inline-flex items-center space-x-2 text-[11px] text-slate-500 font-mono">
            <Binary className="w-3.5 h-3.5" />
            <span>Supports any byte stream (Text, Binaries, Logs, Media, Archives)</span>
          </div>
        </div>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start space-x-3">
          <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5 text-red-400" />
          <div>
            <strong className="font-semibold block">Compression Error</strong>
            <span>{error}</span>
          </div>
        </div>
      )}

      {/* Selected File Pre-inspection Details */}
      {(selectedFile || selectedSample) && (
        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-white text-base font-mono">{currentFileName}</h3>
                <p className="text-xs text-slate-400">
                  {selectedFile ? selectedFile.type || 'Binary / Custom' : 'Sample Corpus'}
                </p>
              </div>
            </div>

            <div className="text-right font-mono">
              <span className="text-xs text-slate-400 block">Original Size</span>
              <span className="text-base font-bold text-white">{formatBytes(currentFileSize)}</span>
            </div>
          </div>

          {/* Quick Frequency Inspection Badges */}
          {inspectData && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-slate-500 block">Unique Symbols</span>
                <strong className="text-white font-mono text-base">{inspectData.uniqueSymbols} / 256</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-slate-500 block">Tree Nodes</span>
                <strong className="text-white font-mono text-base">{inspectData.treeNodes}</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-slate-500 block">Theoretical Bits</span>
                <strong className="text-white font-mono text-base">{inspectData.encodedBits.toLocaleString()}</strong>
              </div>
              <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800">
                <span className="text-slate-500 block">Greedy Merge Steps</span>
                <strong className="text-brand-400 font-mono text-base">{inspectData.steps?.length || 0}</strong>
              </div>
            </div>
          )}

          {/* Stepper / Compression Progress Animation */}
          {isCompressing && (
            <div className="space-y-4 p-5 rounded-xl bg-slate-900/90 border border-brand-500/30">
              <div className="flex items-center space-x-2 text-brand-400 text-sm font-semibold">
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Executing Huffman Compression Pipeline...</span>
              </div>
              <div className="space-y-2">
                {compressionStages.map((stage, idx) => (
                  <div
                    key={stage}
                    className={`flex items-center space-x-2 text-xs font-mono transition-opacity ${
                      idx <= compressionStep
                        ? 'text-emerald-400 font-semibold opacity-100'
                        : 'text-slate-600 opacity-40'
                    }`}
                  >
                    <CheckCircle2 className={`w-3.5 h-3.5 ${idx <= compressionStep ? 'text-emerald-400' : 'text-slate-700'}`} />
                    <span>{stage}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Action Trigger Button */}
          {!result && (
            <button
              onClick={handleCompress}
              disabled={isCompressing || isInspecting}
              className="w-full py-3.5 px-6 rounded-xl bg-brand-600 hover:bg-brand-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-glow-sm hover:shadow-glow-md transition flex items-center justify-center space-x-2 uppercase"
            >
              {isCompressing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Compressing Byte Stream...</span>
                </>
              ) : (
                <>
                  <FileArchive className="w-4 h-4" />
                  <span>COMPRESS FILE</span>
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
              <h2 className="text-xl font-extrabold tracking-tight text-white">COMPRESSION COMPLETE ✓</h2>
              <p className="text-xs text-emerald-300 font-mono">
                Lossless container created in {formatMs(result.timings.totalCompressionMs)}
              </p>
            </div>
          </div>

          {/* Metric Comparison Table */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Original Size</span>
              <strong className="text-xl font-bold text-white font-mono">{formatBytes(result.originalSize)}</strong>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Compressed (.huff)</span>
              <strong className="text-xl font-bold text-white font-mono">{formatBytes(result.compressedSize)}</strong>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Compression Ratio</span>
              <strong
                className={`text-xl font-bold font-mono ${
                  result.spaceSaved > 0 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {formatRatio(result.compressionRatio)}
              </strong>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 block uppercase font-medium">Space Saved</span>
              <strong
                className={`text-xl font-bold font-mono ${
                  result.spaceSaved > 0 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {formatRatio(result.spaceSaved)}
              </strong>
            </div>
          </div>

          {/* Metadata Footnote */}
          <p className="text-xs text-slate-400 font-mono bg-slate-950/60 p-3 rounded-lg border border-slate-800">
            <strong>Header Note:</strong> Compressed container size includes the 4-byte magic <code className="text-brand-300">HUFF</code>, version byte, 64-bit original size, 64-bit valid bit count, symbol frequency table ({result.uniqueSymbols} entries), and packed payload.
          </p>

          {/* Navigation Action Buttons */}
          <div className="flex flex-wrap gap-3 pt-2">
            {result.downloadUrl && (
              <a
                href={result.downloadUrl}
                download
                className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm transition shadow-md"
              >
                <Download className="w-4 h-4" />
                <span>Download .huff File</span>
              </a>
            )}

            <button
              onClick={() => onNavigate('tree')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition"
            >
              <GitFork className="w-4 h-4 text-brand-400" />
              <span>View Huffman Tree</span>
            </button>

            <button
              onClick={() => onNavigate('analytics')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition"
            >
              <BarChart3 className="w-4 h-4 text-violet-400" />
              <span>View Analytics</span>
            </button>

            <button
              onClick={() => onNavigate('animation')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold text-sm transition"
            >
              <Layers className="w-4 h-4 text-indigo-400" />
              <span>Watch Greedy Merge</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
