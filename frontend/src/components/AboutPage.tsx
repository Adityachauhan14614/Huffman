import React from 'react';
import {
  BookOpen,
  Cpu,
  Binary,
  Layers,
  ShieldCheck,
  Zap,
  Code2,
  CheckCircle2,
  Table,
} from 'lucide-react';

export const AboutPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-fadeIn text-slate-300">
      {/* Title */}
      <div>
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-mono mb-2">
          <BookOpen className="w-3.5 h-3.5" />
          <span>Academic & Architectural Documentation</span>
        </div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight">About Huffman Studio</h1>
        <p className="text-slate-400 text-sm mt-1">
          An industry-grade lossless file compression laboratory and visualization system designed for data structures & algorithms analysis, college evaluations, viva defense, and technical interviews.
        </p>
      </div>

      {/* Architecture Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center">
            <Cpu className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">Native C++17 Engine</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Direct standard library C++ implementation with deterministic frequency counting, array-backed min-heaps, packed bit readers/writers, and microsecond chrono benchmarking.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-violet-500/10 border border-violet-500/20 text-violet-400 flex items-center justify-center">
            <Binary className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">Packed Bitstream Container</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Writes genuine bit-packed bytes rather than ASCII '0'/'1' characters. Encapsulates a self-contained header with frequency metadata for standalone decompression.
          </p>
        </div>

        <div className="glass-card rounded-2xl p-6 border border-slate-800 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-base font-bold text-white">Lossless Integrity Guarantee</h3>
          <p className="text-xs text-slate-400 leading-relaxed">
            Complete round-trip verification comparing source and recovered files at every byte offset. Strict error detection rejects corrupted, truncated, or invalid containers safely.
          </p>
        </div>
      </div>

      {/* Core DSA Theory Section */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
          <Layers className="w-5 h-5 text-brand-400" />
          <span>Core Algorithm & Data Structure Theory</span>
        </h2>

        <div className="space-y-4 text-sm leading-relaxed">
          {/* Question 1 */}
          <div className="glass-card rounded-xl p-6 border border-slate-800 space-y-2">
            <h3 className="text-base font-bold text-brand-300">1. What is Huffman Coding?</h3>
            <p className="text-slate-300">
              Developed by David A. Huffman in 1952, Huffman Coding is an optimal prefix-free entropy encoding algorithm used for lossless data compression. Instead of representing every symbol with a fixed length (such as 8 bits per byte), it assigns variable-length bit codes: frequent symbols receive shorter codes, while rare symbols receive longer codes.
            </p>
          </div>

          {/* Question 2 */}
          <div className="glass-card rounded-xl p-6 border border-slate-800 space-y-2">
            <h3 className="text-base font-bold text-violet-300">2. Why is Huffman Coding a Greedy Algorithm?</h3>
            <p className="text-slate-300">
              The algorithm repeatedly makes the locally optimal choice: merging the two smallest frequency subtrees in the priority queue. It satisfies:
            </p>
            <ul className="list-disc list-inside space-y-1 text-xs text-slate-400">
              <li><strong>Greedy Choice Property:</strong> An optimal tree can always be formed where the two symbols with lowest frequencies are sibling leaves at the deepest level.</li>
              <li><strong>Optimal Substructure:</strong> Combining two subtrees into one parent with their summed frequency reduces the problem to an identical optimal subproblem of size \(k-1\).</li>
            </ul>
          </div>

          {/* Question 3 */}
          <div className="glass-card rounded-xl p-6 border border-slate-800 space-y-2">
            <h3 className="text-base font-bold text-emerald-300">3. Why is it Prefix-Free and Lossless?</h3>
            <p className="text-slate-300">
              In a Huffman tree, symbols only reside at <strong>leaf nodes</strong>. Because no leaf can be an ancestor of another leaf, no assigned code can be a prefix of another code. This prefix property eliminates ambiguity during decoding, allowing deterministic, instantaneous streaming decoding without lookahead.
            </p>
          </div>
        </div>
      </div>

      {/* Complexity Analysis Table */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
          <Table className="w-5 h-5 text-indigo-400" />
          <span>Time & Space Complexity Analysis</span>
        </h2>

        <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
          <table className="w-full text-xs font-mono text-left">
            <thead className="bg-slate-950/80 text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Stage / Operation</th>
                <th className="py-3 px-4">Time Complexity</th>
                <th className="py-3 px-4">Space Complexity</th>
                <th className="py-3 px-4">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              <tr>
                <td className="py-3 px-4 font-bold text-white">Frequency Analysis</td>
                <td className="py-3 px-4 text-emerald-400">\(O(n)\)</td>
                <td className="py-3 px-4 text-cyan-400">\(O(1)\) (256 entries)</td>
                <td className="py-3 px-4 text-slate-400 font-sans text-[11px]">Single sequential read through input byte stream</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Min-Heap Tree Construction</td>
                <td className="py-3 px-4 text-emerald-400">\(O(k \log k)\)</td>
                <td className="py-3 px-4 text-cyan-400">\(O(k)\) nodes</td>
                <td className="py-3 px-4 text-slate-400 font-sans text-[11px]">\(k \le 256\) unique byte symbols</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Prefix Code Generation</td>
                <td className="py-3 px-4 text-emerald-400">\(O(k \cdot h)\)</td>
                <td className="py-3 px-4 text-cyan-400">\(O(k)\) table</td>
                <td className="py-3 px-4 text-slate-400 font-sans text-[11px]">\(h\) is tree height (at most 256)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Bitstream Encoding</td>
                <td className="py-3 px-4 text-emerald-400">\(O(n)\)</td>
                <td className="py-3 px-4 text-cyan-400">\(O(1)\) buffer</td>
                <td className="py-3 px-4 text-slate-400 font-sans text-[11px]">Direct \(O(1)\) table lookup per input byte</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Decompression</td>
                <td className="py-3 px-4 text-emerald-400">O(Total Bits)</td>
                <td className="py-3 px-4 text-cyan-400">O(k) tree</td>
                <td className="py-3 px-4 text-slate-400 font-sans text-[11px]">Bit-by-bit binary tree descent from root to leaf</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Binary .huff Format Spec Table */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-white flex items-center space-x-2">
          <Binary className="w-5 h-5 text-emerald-400" />
          <span>Custom .huff Binary Container Specification</span>
        </h2>

        <div className="glass-card rounded-2xl border border-slate-800 overflow-hidden">
          <table className="w-full text-xs font-mono text-left">
            <thead className="bg-slate-950/80 text-slate-400 uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">Field Name</th>
                <th className="py-3 px-4">Size</th>
                <th className="py-3 px-4">Endianness</th>
                <th className="py-3 px-4">Description</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300">
              <tr>
                <td className="py-3 px-4 font-bold text-white">Magic Identifier</td>
                <td className="py-3 px-4 text-cyan-400">4 bytes</td>
                <td className="py-3 px-4 text-slate-400">ASCII</td>
                <td className="py-3 px-4 text-slate-300 font-sans text-[11px]">Constant ASCII string <code>HUFF</code></td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Version</td>
                <td className="py-3 px-4 text-cyan-400">1 byte</td>
                <td className="py-3 px-4 text-slate-400">Byte</td>
                <td className="py-3 px-4 text-slate-300 font-sans text-[11px]">Format version (currently <code>1</code>)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Original Size</td>
                <td className="py-3 px-4 text-cyan-400">8 bytes</td>
                <td className="py-3 px-4 text-slate-400">Little-Endian</td>
                <td className="py-3 px-4 text-slate-300 font-sans text-[11px]">Total uncompressed byte count (uint64_t)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Encoded Bit Count</td>
                <td className="py-3 px-4 text-cyan-400">8 bytes</td>
                <td className="py-3 px-4 text-slate-400">Little-Endian</td>
                <td className="py-3 px-4 text-slate-300 font-sans text-[11px]">Total valid encoded bits in payload (prevents trailing padding leakage)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Symbol Count</td>
                <td className="py-3 px-4 text-cyan-400">2 bytes</td>
                <td className="py-3 px-4 text-slate-400">Little-Endian</td>
                <td className="py-3 px-4 text-slate-300 font-sans text-[11px]">Number of unique symbols stored in frequency table (0 to 256)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Frequency Entries</td>
                <td className="py-3 px-4 text-cyan-400">9 bytes \(\times\) symbols</td>
                <td className="py-3 px-4 text-slate-400">Little-Endian</td>
                <td className="py-3 px-4 text-slate-300 font-sans text-[11px]">1 byte symbol value + 8 byte frequency count (uint64_t) per entry</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-white">Packed Bitstream Payload</td>
                <td className="py-3 px-4 text-cyan-400">Variable</td>
                <td className="py-3 px-4 text-slate-400">MSB-first bits</td>
                <td className="py-3 px-4 text-slate-300 font-sans text-[11px]">Stream of packed variable-length Huffman prefix codes</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
