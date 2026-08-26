import React, { useState } from 'react';
import {
  History,
  Search,
  Trash2,
  Filter,
  CheckCircle2,
  XCircle,
  FileArchive,
  FolderArchive,
  Gauge,
  ShieldCheck,
  Download,
} from 'lucide-react';
import { formatBytes, formatRatio, formatMs } from '../services/api';
import { HistoryEntry } from '../types/huffman';

interface HistoryPageProps {
  history: HistoryEntry[];
  onClearHistory: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ history, onClearHistory }) => {
  const [search, setSearch] = useState<string>('');
  const [filterOp, setFilterOp] = useState<string>('all');

  const filteredHistory = history.filter((item) => {
    const matchesSearch = item.fileName.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filterOp === 'all' || item.operation === filterOp;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-mono mb-2">
            <History className="w-3.5 h-3.5" />
            <span>Audit Trail & Session Operations</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Operation History</h1>
          <p className="text-slate-400 text-sm mt-1">
            Browse genuine compression, decompression, benchmark, and verification logs recorded during your session.
          </p>
        </div>

        {history.length > 0 && (
          <button
            onClick={onClearHistory}
            className="inline-flex items-center space-x-2 px-4 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 text-xs font-semibold transition"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-slate-900/90 border border-slate-800">
        <div className="relative min-w-[240px] flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search filename in history..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-brand-500 font-mono"
          />
        </div>

        {/* Operation Filter */}
        <div className="flex items-center space-x-2 text-xs">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          {['all', 'compress', 'decompress', 'benchmark', 'verify'].map((op) => (
            <button
              key={op}
              onClick={() => setFilterOp(op)}
              className={`px-3 py-1 rounded-lg uppercase text-[11px] font-mono font-bold transition border ${
                filterOp === op
                  ? 'bg-brand-600 text-white border-brand-500 shadow-sm'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700 hover:text-white'
              }`}
            >
              {op}
            </button>
          ))}
        </div>
      </div>

      {/* History Log Table */}
      {filteredHistory.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-500 space-y-3 border border-slate-800">
          <History className="w-12 h-12 mx-auto opacity-40 text-brand-400" />
          <p className="text-base text-slate-300 font-medium">No History Records Found</p>
          <p className="text-xs text-slate-500">
            Operations executed via the Studio UI will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono text-left">
              <thead className="text-slate-400 uppercase bg-slate-950/80 border-b border-slate-800">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Operation</th>
                  <th className="py-3 px-4">Filename</th>
                  <th className="py-3 px-4">Original</th>
                  <th className="py-3 px-4">Compressed</th>
                  <th className="py-3 px-4">Space Saved</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredHistory.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition">
                    <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center space-x-1 px-2 py-0.5 rounded font-mono uppercase font-bold text-[10px] border ${
                          item.operation === 'compress'
                            ? 'bg-blue-500/20 text-blue-300 border-blue-500/30'
                            : item.operation === 'decompress'
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                            : item.operation === 'benchmark'
                            ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                            : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                        }`}
                      >
                        <span>{item.operation}</span>
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-200 font-bold max-w-[180px] truncate">
                      {item.fileName}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {item.originalSize !== undefined ? formatBytes(item.originalSize) : '—'}
                    </td>
                    <td className="py-3 px-4 text-slate-400">
                      {item.compressedSize !== undefined ? formatBytes(item.compressedSize) : '—'}
                    </td>
                    <td className="py-3 px-4 font-bold">
                      {item.spaceSaved !== undefined ? (
                        <span className={item.spaceSaved > 0 ? 'text-emerald-400' : 'text-amber-400'}>
                          {formatRatio(item.spaceSaved)}
                        </span>
                      ) : (
                        '—'
                      )}
                    </td>
                    <td className="py-3 px-4">
                      {item.status === 'success' ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>PASS</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1 text-red-400 font-bold">
                          <XCircle className="w-3.5 h-3.5" />
                          <span>FAIL</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
