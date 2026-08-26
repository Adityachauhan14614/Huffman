import React from 'react';
import {
  FileArchive,
  FolderArchive,
  GitFork,
  Gauge,
  Zap,
  TrendingDown,
  Clock,
  Layers,
  ArrowRight,
  HardDrive,
  Cpu,
  ShieldCheck,
  Sparkles,
  Activity,
} from 'lucide-react';
import { formatBytes, formatRatio, formatMs } from '../services/api';
import { CompressionResult, HistoryEntry } from '../types/huffman';

interface DashboardProps {
  onNavigate: (view: string) => void;
  lastCompression: CompressionResult | null;
  history: HistoryEntry[];
  engineHealth: { status: string; engine: string; binaryExists: boolean } | null;
  onQuickSampleCompress?: (sampleName: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  onNavigate,
  lastCompression,
  history,
  engineHealth,
  onQuickSampleCompress,
}) => {
  // Aggregate real stats from history
  const totalCompressions = history.filter((h) => h.operation === 'compress').length;
  const totalDecompressions = history.filter((h) => h.operation === 'decompress').length;
  const totalVerifications = history.filter((h) => h.operation === 'verify').length;
  const totalSavedBytes = history
    .filter((h) => h.operation === 'compress' && h.originalSize && h.compressedSize)
    .reduce((acc, curr) => acc + Math.max(0, (curr.originalSize || 0) - (curr.compressedSize || 0)), 0);

  // Latest compression from history if current is null
  const latestHistComp = history.find((h) => h.operation === 'compress');

  const displayOriginalSize = lastCompression
    ? lastCompression.originalSize
    : latestHistComp?.originalSize;
  const displayCompressedSize = lastCompression
    ? lastCompression.compressedSize
    : latestHistComp?.compressedSize;
  const displayRatio = lastCompression
    ? lastCompression.compressionRatio
    : latestHistComp?.compressionRatio;
  const displaySpaceSaved = lastCompression
    ? lastCompression.spaceSaved
    : latestHistComp?.spaceSaved;
  const displayDuration = lastCompression
    ? lastCompression.timings.totalCompressionMs
    : latestHistComp?.durationMs;

  const hasAnyData = displayOriginalSize !== undefined;

  return (
    <div className="space-y-8 animate-fadeIn max-w-7xl mx-auto">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-studio-900 via-slate-900 to-studio-950 border border-slate-800 p-8 shadow-xl">
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-brand-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-mono">
            <Zap className="w-3.5 h-3.5" />
            <span>Greedy Algorithm • Min-Priority Queue • Bit-Level Encoding</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Industry-Level Huffman Compression Studio
          </h1>

          <p className="text-slate-300 text-base leading-relaxed">
            A high-performance lossless data compression laboratory. Analyze byte frequencies, explore deterministic prefix trees, observe greedy heap merges in real-time, and run microsecond benchmarks powered by a native C++17 engine.
          </p>

          {/* Action Button Bar */}
          <div className="pt-3 flex flex-wrap gap-3">
            <button
              onClick={() => onNavigate('compress')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-500 text-white font-semibold shadow-glow-sm hover:shadow-glow-md transition text-sm"
            >
              <FileArchive className="w-4 h-4" />
              <span>Compress a File</span>
              <ArrowRight className="w-4 h-4 ml-1" />
            </button>

            <button
              onClick={() => onNavigate('decompress')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-semibold transition text-sm"
            >
              <FolderArchive className="w-4 h-4" />
              <span>Decompress .huff</span>
            </button>

            <button
              onClick={() => onNavigate('demo')}
              className="inline-flex items-center space-x-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white font-semibold transition text-sm shadow-md"
            >
              <Layers className="w-4 h-4" />
              <span>Launch College Viva Demo</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Original Size Card */}
        <div className="glass-card rounded-xl p-5 space-y-2 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {hasAnyData ? 'Original File Size' : 'Original Size'}
            </span>
            <HardDrive className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {displayOriginalSize !== undefined ? formatBytes(displayOriginalSize) : 'No runs yet'}
          </div>
          <div className="text-xs text-slate-400">
            {lastCompression ? (
              <span>Unique symbols: <strong className="text-slate-200">{lastCompression.uniqueSymbols}</strong></span>
            ) : hasAnyData ? (
              <span>Latest session operation</span>
            ) : (
              'Compress a file to inspect'
            )}
          </div>
        </div>

        {/* Compressed Size Card */}
        <div className="glass-card rounded-xl p-5 space-y-2 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">
              {hasAnyData ? 'Compressed (.huff)' : 'Compressed Size'}
            </span>
            <TrendingDown className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {displayCompressedSize !== undefined ? formatBytes(displayCompressedSize) : 'No runs yet'}
          </div>
          <div className="text-xs text-slate-400">
            {displayRatio !== undefined ? (
              <span>
                Ratio:{' '}
                <strong className={displaySpaceSaved && displaySpaceSaved > 0 ? 'text-emerald-400' : 'text-amber-400'}>
                  {formatRatio(displayRatio)}
                </strong>
              </span>
            ) : (
              'Includes packed .huff header'
            )}
          </div>
        </div>

        {/* Space Saved Card */}
        <div className="glass-card rounded-xl p-5 space-y-2 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Space Saved</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {displaySpaceSaved !== undefined ? formatRatio(displaySpaceSaved) : 'No runs yet'}
          </div>
          <div className="text-xs text-slate-400">
            {lastCompression ? (
              <span>Encoded Bits: <strong className="text-slate-200">{lastCompression.encodedBits.toLocaleString()}</strong></span>
            ) : (
              'Real prefix coding savings'
            )}
          </div>
        </div>

        {/* Encoding Duration Card */}
        <div className="glass-card rounded-xl p-5 space-y-2 border border-slate-800">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-semibold uppercase tracking-wider">Encoding Duration</span>
            <Clock className="w-4 h-4 text-violet-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {displayDuration !== undefined ? formatMs(displayDuration) : 'No runs yet'}
          </div>
          <div className="text-xs text-slate-400">
            {lastCompression ? (
              <span>Tree Nodes: <strong className="text-slate-200">{lastCompression.treeNodes}</strong></span>
            ) : (
              'High-resolution std::chrono'
            )}
          </div>
        </div>
      </div>

      {/* Feature Navigation Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Tree Visualizer */}
        <div
          onClick={() => onNavigate('tree')}
          className="glass-card rounded-xl p-6 border border-slate-800 hover:border-brand-500/50 transition cursor-pointer group relative overflow-hidden"
        >
          <div className="w-12 h-12 rounded-xl bg-brand-500/10 border border-brand-500/20 text-brand-400 flex items-center justify-center mb-4 group-hover:scale-110 transition">
            <GitFork className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-brand-400 transition">
            Huffman Binary Tree
          </h3>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            Pan, zoom, and inspect leaf nodes with ASCII / Hex symbol values, occurrence counts, and deterministic prefix codes.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-brand-400 group-hover:translate-x-1 transition">
            <span>Explore Tree Visualization</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

        {/* Step-by-Step Animation */}
        <div
          onClick={() => onNavigate('animation')}
          className="glass-card rounded-xl p-6 border border-slate-800 hover:border-violet-500/50 transition cursor-pointer group relative overflow-hidden"
        >
          <div className="w-12 h-12 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center mb-4 group-hover:scale-110 transition">
            <Layers className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-violet-400 transition">
            Greedy Algorithm Animation
          </h3>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            Interactive step-by-step replay of min-heap priority queue extractions, subtree joins, and parent re-insertions.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-violet-400 group-hover:translate-x-1 transition">
            <span>Watch Step-by-Step Merge</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>

        {/* Benchmarking */}
        <div
          onClick={() => onNavigate('benchmark')}
          className="glass-card rounded-xl p-6 border border-slate-800 hover:border-emerald-500/50 transition cursor-pointer group relative overflow-hidden"
        >
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition">
            <Gauge className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-white group-hover:text-emerald-400 transition">
            Performance Benchmark
          </h3>
          <p className="text-slate-400 text-sm mt-2 leading-relaxed">
            Measure stage-by-stage latency (frequency count, tree building, bit encoding) and throughput in MB/s with full verification.
          </p>
          <div className="mt-4 flex items-center text-xs font-semibold text-emerald-400 group-hover:translate-x-1 transition">
            <span>Run Benchmark Suite</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </div>
        </div>
      </div>

      {/* Real History Summary & Engine Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Activity */}
        <div className="lg:col-span-2 glass-card rounded-xl p-6 border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <Clock className="w-4 h-4 text-brand-400" />
              <span>Recent Studio Operations</span>
            </h3>
            {history.length > 0 && (
              <button
                onClick={() => onNavigate('history')}
                className="text-xs font-semibold text-brand-400 hover:text-brand-300 transition"
              >
                View all ({history.length})
              </button>
            )}
          </div>

          {history.length === 0 ? (
            <div className="text-center py-8 text-slate-500 text-sm space-y-2">
              <Activity className="w-8 h-8 mx-auto opacity-40 text-brand-400 animate-pulse" />
              <p className="text-slate-400 font-medium">No operations recorded in this session yet.</p>
              <p className="text-xs text-slate-500">
                Compress a file, decompress a .huff archive, or launch Demo Mode to see real live logs.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {history.slice(0, 4).map((entry) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-slate-900/60 border border-slate-800/80 text-xs"
                >
                  <div className="flex items-center space-x-3">
                    <span
                      className={`px-2 py-0.5 rounded font-mono uppercase font-bold text-[10px] ${
                        entry.operation === 'compress'
                          ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                          : entry.operation === 'decompress'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : entry.operation === 'benchmark'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {entry.operation}
                    </span>
                    <span className="font-medium text-slate-200 truncate max-w-[180px] sm:max-w-xs">
                      {entry.fileName}
                    </span>
                  </div>

                  <div className="flex items-center space-x-4 text-slate-400 font-mono">
                    {entry.originalSize !== undefined && (
                      <span>{formatBytes(entry.originalSize)}</span>
                    )}
                    {entry.spaceSaved !== undefined && (
                      <span className={entry.spaceSaved > 0 ? 'text-emerald-400' : 'text-amber-400'}>
                        {formatRatio(entry.spaceSaved)} saved
                      </span>
                    )}
                    <span className="text-[10px] text-slate-500">
                      {new Date(entry.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Engine Specs Box */}
        <div className="glass-card rounded-xl p-6 border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <Cpu className="w-4 h-4 text-emerald-400" />
            <span>C++ Engine Architecture</span>
          </h3>

          <div className="space-y-3 text-xs text-slate-300">
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Algorithm</span>
              <span className="font-semibold text-white">Greedy Huffman (Prefix)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Data Structures</span>
              <span className="font-mono text-slate-200">Binary Tree, Min-Heap</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Container Format</span>
              <span className="font-mono text-brand-400">.huff (v1 binary)</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Bitstream I/O</span>
              <span className="font-mono text-slate-200">Byte-buffered bit packing</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-800">
              <span className="text-slate-400">Verification</span>
              <span className="font-semibold text-emerald-400">Byte-by-byte exact</span>
            </div>
            <div className="flex justify-between py-1.5">
              <span className="text-slate-400">Engine Status</span>
              <span className="flex items-center space-x-1 text-emerald-400 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{engineHealth?.binaryExists ? 'Active C++17 Core' : 'Ready'}</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
