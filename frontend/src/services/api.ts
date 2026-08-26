import {
  InspectResult,
  CompressionResult,
  DecompressionResult,
  VerificationResult,
  BenchmarkResult,
  HuffmanHeaderStats,
  SampleFile,
} from '../types/huffman';

const API_BASE = '/api';

export const api = {
  async checkHealth(): Promise<{ status: string; engine: string; binaryExists: boolean }> {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Engine server is unreachable');
    return res.json();
  },

  async getSamples(): Promise<{ samples: SampleFile[] }> {
    const res = await fetch(`${API_BASE}/samples`);
    if (!res.ok) throw new Error('Failed to fetch sample files');
    return res.json();
  },

  async inspectFile(fileOrSample: File | string): Promise<InspectResult> {
    if (typeof fileOrSample === 'string') {
      const res = await fetch(`${API_BASE}/inspect`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleName: fileOrSample }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Inspection failed');
      return data;
    } else {
      const formData = new FormData();
      formData.append('file', fileOrSample);
      const res = await fetch(`${API_BASE}/inspect`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Inspection failed');
      return data;
    }
  },

  async compressFile(fileOrSample: File | string): Promise<CompressionResult> {
    if (typeof fileOrSample === 'string') {
      const res = await fetch(`${API_BASE}/compress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleName: fileOrSample }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Compression failed');
      return data;
    } else {
      const formData = new FormData();
      formData.append('file', fileOrSample);
      const res = await fetch(`${API_BASE}/compress`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Compression failed');
      return data;
    }
  },

  async decompressFile(fileOrSample: File | string): Promise<DecompressionResult> {
    if (typeof fileOrSample === 'string') {
      const res = await fetch(`${API_BASE}/decompress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleName: fileOrSample }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Decompression failed');
      return data;
    } else {
      const formData = new FormData();
      formData.append('file', fileOrSample);
      const res = await fetch(`${API_BASE}/decompress`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Decompression failed');
      return data;
    }
  },

  async verifyFiles(original: File | string, compressed: File | string): Promise<VerificationResult> {
    if (typeof original === 'string' && typeof compressed === 'string') {
      const res = await fetch(`${API_BASE}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalPath: original, compressedPath: compressed }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Verification failed');
      return data;
    } else {
      const formData = new FormData();
      if (original instanceof File) {
        formData.append('originalFile', original);
      } else {
        formData.append('originalPath', original);
      }
      if (compressed instanceof File) {
        formData.append('compressedFile', compressed);
      } else {
        formData.append('compressedPath', compressed);
      }
      const res = await fetch(`${API_BASE}/verify`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Verification failed');
      return data;
    }
  },

  async benchmarkFile(fileOrSample: File | string): Promise<BenchmarkResult> {
    if (typeof fileOrSample === 'string') {
      const res = await fetch(`${API_BASE}/benchmark`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleName: fileOrSample }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Benchmark failed');
      return data;
    } else {
      const formData = new FormData();
      formData.append('file', fileOrSample);
      const res = await fetch(`${API_BASE}/benchmark`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Benchmark failed');
      return data;
    }
  },

  async getHeaderStats(fileOrSample: File | string): Promise<HuffmanHeaderStats> {
    if (typeof fileOrSample === 'string') {
      const res = await fetch(`${API_BASE}/stats`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleName: fileOrSample }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Stats extraction failed');
      return data;
    } else {
      const formData = new FormData();
      formData.append('file', fileOrSample);
      const res = await fetch(`${API_BASE}/stats`, {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (!res.ok || !data.ok) throw new Error(data.error || 'Stats extraction failed');
      return data;
    }
  },
};

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 B';
  if (bytes < 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  const safeI = Math.min(i, sizes.length - 1);
  return `${parseFloat((bytes / Math.pow(k, safeI)).toFixed(dm))} ${sizes[safeI]}`;
}

export function formatRatio(ratio: number): string {
  return `${ratio.toFixed(2)}%`;
}

export function formatMs(ms: number): string {
  if (ms < 0.01) return '< 0.01 ms';
  if (ms < 1) return `${ms.toFixed(3)} ms`;
  if (ms < 1000) return `${ms.toFixed(2)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function formatThroughput(mbps: number): string {
  if (mbps <= 0) return '0.00 MB/s';
  if (mbps < 0.01) return '< 0.01 MB/s';
  return `${mbps.toFixed(2)} MB/s`;
}

export function calculateEntropy(frequencies: { frequency: number }[], totalSize: number): number {
  if (totalSize === 0) return 0;
  let entropy = 0;
  for (const item of frequencies) {
    if (item.frequency > 0) {
      const p = item.frequency / totalSize;
      entropy -= p * Math.log2(p);
    }
  }
  return entropy;
}

export function calculateAvgCodeLength(frequencies: { frequency: number; codeLength: number }[], totalSize: number): number {
  if (totalSize === 0) return 0;
  let totalBits = 0;
  for (const item of frequencies) {
    totalBits += item.frequency * item.codeLength;
  }
  return totalBits / totalSize;
}
