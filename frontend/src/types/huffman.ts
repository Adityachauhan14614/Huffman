export interface TreeNode {
  id: number;
  frequency: number;
  leaf: boolean;
  byte?: number;
  label: string;
  code?: string;
  children?: TreeNode[];
}

export interface FrequencyItem {
  byte: number;
  label: string;
  frequency: number;
  code: string;
  codeLength: number;
}

export interface TopByteItem {
  byte: number;
  label: string;
  frequency: number;
}

export interface CodeLengthItem {
  length: number;
  count: number;
}

export interface QueueItem {
  label: string;
  frequency: number;
}

export interface AnimationStep {
  step: number;
  action: string;
  beforeCount: number;
  before: QueueItem[];
  picked: [QueueItem, QueueItem];
  merged: QueueItem;
  afterCount: number;
  after: QueueItem[];
}

export interface InspectResult {
  ok: boolean;
  file: string;
  fileName: string;
  originalSize: number;
  uniqueSymbols: number;
  treeNodes: number;
  encodedBits: number;
  frequencies: FrequencyItem[];
  topBytes: TopByteItem[];
  codeLengthDistribution: CodeLengthItem[];
  tree: TreeNode;
  steps: AnimationStep[];
}

export interface StageTimings {
  frequencyMs: number;
  treeMs: number;
  codeMs: number;
  encodingMs: number;
  decompressionMs: number;
  totalCompressionMs: number;
  totalDecompressionMs: number;
}

export interface CompressionResult {
  ok: boolean;
  inputFile: string;
  outputFile: string;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  spaceSaved: number;
  uniqueSymbols: number;
  treeNodes: number;
  encodedBits: number;
  timings: StageTimings;
  originalFilename?: string;
  compressedFileName?: string;
  downloadUrl?: string;
  treeData?: InspectResult | null;
}

export interface DecompressionResult {
  ok: boolean;
  inputFile: string;
  outputFile: string;
  originalSize: number;
  decompressedSize: number;
  timings: StageTimings;
  decompressedFileName?: string;
  downloadUrl?: string;
  headerStats?: HuffmanHeaderStats | null;
}

export interface VerificationResult {
  ok: boolean;
  passed: boolean;
  originalSize: number;
  decompressedSize: number;
  bytesCompared: number;
  mismatchPosition?: number;
}

export interface BenchmarkResult {
  ok: boolean;
  inputFile: string;
  fileName?: string;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
  spaceSaved: number;
  uniqueSymbols: number;
  treeNodes: number;
  encodedBits: number;
  timings: StageTimings;
  compressionThroughputMBps: number;
  decompressionThroughputMBps: number;
  verificationPassed: boolean;
}

export interface HuffmanHeaderStats {
  ok: boolean;
  file: string;
  version: number;
  originalSize: number;
  compressedSize: number;
  encodedBitCount: number;
  symbolCount: number;
  treeNodes: number;
  payloadOffset: number;
}

export interface SampleFile {
  name: string;
  path: string;
  size: number;
  preview: string;
}

export interface HistoryEntry {
  id: string;
  timestamp: number;
  operation: 'compress' | 'decompress' | 'benchmark' | 'verify';
  fileName: string;
  originalSize?: number;
  compressedSize?: number;
  compressionRatio?: number;
  spaceSaved?: number;
  durationMs?: number;
  status: 'success' | 'failed';
  verificationPassed?: boolean;
  details?: string;
}
