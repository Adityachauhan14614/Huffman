import React, { useState } from 'react';
import {
  Gauge,
  Play,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  HardDrive,
  Clock,
  Zap,
  TrendingUp,
  Cpu,
  ShieldCheck,
  FileText,
  Upload,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Cell,
} from 'recharts';
import { api, formatBytes, formatMs, formatThroughput } from '../services/api';
import { BenchmarkResult, SampleFile } from '../types/huffman';

interface BenchmarkPageProps {
  onBenchmarkComplete: (result: BenchmarkResult) => void;
  sampleFiles: SampleFile[];
}

export const BenchmarkPage: React.FC<BenchmarkPageProps> = ({
  onBenchmarkComplete,
  sampleFiles,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [selectedSample, setSelectedSample] = useState<string>('repeated.txt');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleRunBenchmark = async () => {
    setError(null);
    setIsRunning(true);

    try {
      const target = selectedFile || selectedSample;
      const res = await api.benchmarkFile(target);
      setResult(res);
      onBenchmarkComplete(res);
    } catch (err: any) {
      setError(err.message || 'Benchmark execution failed');
    } finally {
      setIsRunning(false);
    }
  };

  const isSmallFile = result ? result.originalSize < 1024 : false;

  // Breakdown of timing stages for chart
  const timingStagesData = result
    ? [
        { stage: 'Frequency Analysis', ms: result.timings.frequencyMs, fill: '#3b82f6' },
        { stage: 'Tree Construction', ms: result.timings.treeMs, fill: '#6366f1' },
        { stage: 'Code Generation', ms: result.timings.codeMs, fill: '#8b5cf6' },
        { stage: 'Bitstream Encoding', ms: result.timings.encodingMs, fill: '#06b6d4' },
        { stage: 'Decompression', ms: result.timings.decompressionMs, fill: '#10b981' },
      ]
    : [];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-2">
          <Gauge className="w-3.5 h-3.5" />
          <span>High-Resolution C++ Microsecond Profiler</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">Performance Benchmark</h1>
        <p className="text-slate-400 text-sm mt-1">
          Execute a full round-trip compression, bitstream serialization, decompression, and byte-for-byte verification cycle measured via <code className="text-brand-300 font-mono">std::chrono::steady_clock</code>.
        </p>
      </div>

      {/* Target Selector Card */}
      <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-5">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
          Select Benchmark Target File:
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Preset Samples */}
          <div className="space-y-2">
            <span className="text-xs text-slate-400 block font-medium">Built-in Test Corpora:</span>
            <div className="space-y-2">
              {sampleFiles.map((s) => (
                <button
                  key={s.name}
                  onClick={() => {
                    setSelectedSample(s.name);
                    setSelectedFile(null);
                  }}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-mono transition text-left ${
                    selectedSample === s.name && !selectedFile
                      ? 'bg-emerald-600/20 border-emerald-500 text-white shadow-sm'
                      : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 truncate">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span className="font-bold">{s.name}</span>
                  </div>
                  <span className="text-slate-500">{formatBytes(s.size)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Custom Upload */}
          <div className="space-y-2">
            <span className="text-xs text-slate-400 block font-medium">Or Upload Larger Custom File:</span>
            <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-slate-700 hover:border-slate-600 rounded-xl bg-slate-900/40 hover:bg-slate-900/70 cursor-pointer p-4 transition text-center">
              <Upload className="w-6 h-6 text-slate-400 mb-2" />
              <span className="text-xs text-slate-300 font-medium truncate max-w-[200px]">
                {selectedFile ? selectedFile.name : 'Choose file to benchmark'}
              </span>
              <span className="text-[10px] text-slate-500 mt-1">
                {selectedFile ? formatBytes(selectedFile.size) : 'PDF, ISO, Large Logs, Source Code'}
              </span>
              <input
                type="file"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setSelectedFile(e.target.files[0]);
                    setSelectedSample('');
                  }
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Run Button */}
        <button
          onClick={handleRunBenchmark}
          disabled={isRunning}
          className="w-full py-3.5 px-6 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-sm tracking-wide shadow-glow-sm transition flex items-center justify-center space-x-2 uppercase"
        >
          {isRunning ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              <span>Running C++ Benchmark Suite...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-white" />
              <span>RUN BENCHMARK</span>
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

      {/* Results Presentation */}
      {result && (
        <div className="space-y-6 animate-fadeIn">
          {/* Small File Warning Banner */}
          {isSmallFile && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-400 mt-0.5" />
              <div>
                <strong className="font-semibold block">Small File Advisory</strong>
                <span>
                  Benchmark may be unrepresentative because the selected file ({formatBytes(result.originalSize)}) is very small. Timer resolution and OS disk caches can dominate timings on tiny inputs. For high-throughput evaluation, upload a file &gt; 1 MB.
                </span>
              </div>
            </div>
          )}

          {/* KPI Summary Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="glass-card rounded-xl p-5 border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase">Total Compression</span>
                <Clock className="w-4 h-4 text-blue-400" />
              </div>
              <div className="text-2xl font-bold text-white font-mono">
                {formatMs(result.timings.totalCompressionMs)}
              </div>
              <span className="text-[11px] text-slate-400">
                Throughput: <strong className="text-emerald-400">{formatThroughput(result.compressionThroughputMBps)}</strong>
              </span>
            </div>

            <div className="glass-card rounded-xl p-5 border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase">Total Decompression</span>
                <Zap className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-2xl font-bold text-white font-mono">
                {formatMs(result.timings.totalDecompressionMs)}
              </div>
              <span className="text-[11px] text-slate-400">
                Throughput: <strong className="text-emerald-400">{formatThroughput(result.decompressionThroughputMBps)}</strong>
              </span>
            </div>

            <div className="glass-card rounded-xl p-5 border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase">Lossless Verification</span>
                <ShieldCheck className="w-4 h-4 text-violet-400" />
              </div>
              <div className="text-xl font-bold text-emerald-400 flex items-center space-x-1.5 font-mono pt-1">
                <CheckCircle2 className="w-5 h-5" />
                <span>{result.verificationPassed ? 'PASSED (100%)' : 'FAILED'}</span>
              </div>
              <span className="text-[11px] text-slate-400">Byte-by-byte exact match</span>
            </div>

            <div className="glass-card rounded-xl p-5 border border-slate-800 space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="text-xs font-semibold uppercase">File Size Tested</span>
                <HardDrive className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-2xl font-bold text-white font-mono">
                {formatBytes(result.originalSize)}
              </div>
              <span className="text-[11px] text-slate-400">
                Unique Alphabet: {result.uniqueSymbols} symbols
              </span>
            </div>
          </div>

          {/* Stage Timings Breakdown Chart & Table */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chart */}
            <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                <span>Stage Latency Breakdown</span>
              </h3>

              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timingStagesData} layout="vertical" margin={{ top: 10, right: 30, left: 60, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.5} />
                    <XAxis type="number" stroke="#94a3b8" fontSize={11} tickFormatter={(v) => `${v.toFixed(2)}ms`} />
                    <YAxis type="category" dataKey="stage" stroke="#94a3b8" fontSize={11} width={120} />
                    <Tooltip
                      formatter={(val: any) => [`${Number(val).toFixed(3)} ms`, 'Latency']}
                      contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '12px' }}
                    />
                    <Bar dataKey="ms" radius={[0, 6, 6, 0]} barSize={20}>
                      {timingStagesData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Detailed Stage Table */}
            <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-4">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <Cpu className="w-4 h-4 text-brand-400" />
                <span>Microsecond Stage Timings</span>
              </h3>

              <div className="divide-y divide-slate-800 text-xs font-mono">
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-400 font-sans">1. Frequency Analysis (O(n))</span>
                  <strong className="text-white">{formatMs(result.timings.frequencyMs)}</strong>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-400 font-sans">2. Min-Heap Tree Construction (O(k log k))</span>
                  <strong className="text-white">{formatMs(result.timings.treeMs)}</strong>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-400 font-sans">3. Prefix Code Generation (O(k * h))</span>
                  <strong className="text-white">{formatMs(result.timings.codeMs)}</strong>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-400 font-sans">4. Bitstream Packed Encoding (O(n))</span>
                  <strong className="text-white">{formatMs(result.timings.encodingMs)}</strong>
                </div>
                <div className="flex justify-between py-2.5">
                  <span className="text-slate-400 font-sans">5. Decompression & Tree Traversal</span>
                  <strong className="text-white">{formatMs(result.timings.decompressionMs)}</strong>
                </div>
                <div className="flex justify-between py-2.5 font-bold bg-slate-950/60 px-2 rounded">
                  <span className="text-emerald-400 font-sans">Total Compression Cycle</span>
                  <strong className="text-emerald-400">{formatMs(result.timings.totalCompressionMs)}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
