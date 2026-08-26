import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { Dashboard } from './components/Dashboard';
import { CompressPage } from './components/CompressPage';
import { DecompressPage } from './components/DecompressPage';
import { TreeVisualizer } from './components/TreeVisualizer';
import { TreeAnimation } from './components/TreeAnimation';
import { AnalyticsPage } from './components/AnalyticsPage';
import { BenchmarkPage } from './components/BenchmarkPage';
import { VerificationPage } from './components/VerificationPage';
import { HistoryPage } from './components/HistoryPage';
import { DemoMode } from './components/DemoMode';
import { AboutPage } from './components/AboutPage';
import { api } from './services/api';
import {
  CompressionResult,
  DecompressionResult,
  BenchmarkResult,
  VerificationResult,
  InspectResult,
  HistoryEntry,
  SampleFile,
} from './types/huffman';

export const App: React.FC = () => {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('huffman_theme');
    return saved !== null ? saved === 'dark' : true;
  });

  // Current navigation view
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(false);

  // Engine & sample state
  const [engineHealth, setEngineHealth] = useState<{
    status: string;
    engine: string;
    binaryExists: boolean;
  } | null>(null);
  const [sampleFiles, setSampleFiles] = useState<SampleFile[]>([]);

  // Active data state
  const [lastCompression, setLastCompression] = useState<CompressionResult | null>(null);
  const [activeInspectData, setActiveInspectData] = useState<InspectResult | null>(null);

  // History state with LocalStorage persistence
  const [history, setHistory] = useState<HistoryEntry[]>(() => {
    try {
      const saved = localStorage.getItem('huffman_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Save history on change
  useEffect(() => {
    try {
      localStorage.setItem('huffman_history', JSON.stringify(history));
    } catch (e) {
      console.error('Failed to persist history', e);
    }
  }, [history]);

  // Sync theme class
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
      localStorage.setItem('huffman_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
      localStorage.setItem('huffman_theme', 'light');
    }
  }, [darkMode]);

  // Initial engine health and samples fetch
  useEffect(() => {
    const fetchInit = async () => {
      try {
        const health = await api.checkHealth();
        setEngineHealth(health);
      } catch (err) {
        console.warn('Engine offline or proxy initializing', err);
      }

      try {
        const samplesRes = await api.getSamples();
        setSampleFiles(samplesRes.samples);
        // Preload first sample tree inspect if available
        if (samplesRes.samples.length > 0) {
          const sampleData = await api.inspectFile(samplesRes.samples[0].name);
          setActiveInspectData(sampleData);
        }
      } catch (err) {
        console.warn('Could not load samples', err);
      }
    };

    fetchInit();
  }, []);

  const addHistoryEntry = (entry: Omit<HistoryEntry, 'id' | 'timestamp'>) => {
    const newEntry: HistoryEntry = {
      ...entry,
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      timestamp: Date.now(),
    };
    setHistory((prev) => [newEntry, ...prev.slice(0, 49)]); // Keep last 50
  };

  const handleCompressionComplete = (res: CompressionResult) => {
    setLastCompression(res);
    if (res.treeData) {
      setActiveInspectData(res.treeData);
    }
    addHistoryEntry({
      operation: 'compress',
      fileName: res.originalFilename || res.inputFile,
      originalSize: res.originalSize,
      compressedSize: res.compressedSize,
      compressionRatio: res.compressionRatio,
      spaceSaved: res.spaceSaved,
      durationMs: res.timings.totalCompressionMs,
      status: res.ok ? 'success' : 'failed',
    });
  };

  const handleDecompressionComplete = (res: DecompressionResult) => {
    addHistoryEntry({
      operation: 'decompress',
      fileName: res.inputFile,
      originalSize: res.originalSize,
      compressedSize: res.decompressedSize,
      durationMs: res.timings.totalDecompressionMs,
      status: res.ok ? 'success' : 'failed',
    });
  };

  const handleBenchmarkComplete = (res: BenchmarkResult) => {
    addHistoryEntry({
      operation: 'benchmark',
      fileName: res.fileName || res.inputFile,
      originalSize: res.originalSize,
      durationMs: res.timings.totalCompressionMs,
      status: res.ok ? 'success' : 'failed',
      verificationPassed: res.verificationPassed,
    });
  };

  const handleVerificationComplete = (res: VerificationResult, fileName: string) => {
    addHistoryEntry({
      operation: 'verify',
      fileName,
      originalSize: res.originalSize,
      status: res.passed ? 'success' : 'failed',
      verificationPassed: res.passed,
    });
  };

  const handleSelectSample = async (sampleName: string) => {
    try {
      const data = await api.inspectFile(sampleName);
      setActiveInspectData(data);
    } catch (e) {
      console.error('Failed to inspect sample', e);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-studio-950 text-slate-100 selection:bg-brand-500 selection:text-white">
      {/* Top Header Bar */}
      <Header
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onNavigate={setCurrentView}
        engineConnected={Boolean(engineHealth?.binaryExists)}
      />

      {/* Main Workspace Body */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Navigation Sidebar */}
        <Sidebar
          currentView={currentView}
          onNavigate={setCurrentView}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
          historyCount={history.length}
        />

        {/* Dynamic Main Workspace Content */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-studio-950/90">
          {currentView === 'dashboard' && (
            <Dashboard
              onNavigate={setCurrentView}
              lastCompression={lastCompression}
              history={history}
              engineHealth={engineHealth}
            />
          )}

          {currentView === 'compress' && (
            <CompressPage
              onCompressionComplete={handleCompressionComplete}
              onNavigate={setCurrentView}
              sampleFiles={sampleFiles}
            />
          )}

          {currentView === 'decompress' && (
            <DecompressPage
              onDecompressionComplete={handleDecompressionComplete}
              onNavigate={setCurrentView}
            />
          )}

          {currentView === 'tree' && (
            <TreeVisualizer
              treeData={activeInspectData}
              onSelectSample={handleSelectSample}
              sampleFiles={sampleFiles}
            />
          )}

          {currentView === 'animation' && (
            <TreeAnimation
              treeData={activeInspectData}
              onSelectSample={handleSelectSample}
              sampleFiles={sampleFiles}
            />
          )}

          {currentView === 'analytics' && (
            <AnalyticsPage
              inspectData={activeInspectData}
              lastCompression={lastCompression}
              onSelectSample={handleSelectSample}
              sampleFiles={sampleFiles}
            />
          )}

          {currentView === 'benchmark' && (
            <BenchmarkPage
              onBenchmarkComplete={handleBenchmarkComplete}
              sampleFiles={sampleFiles}
            />
          )}

          {currentView === 'verification' && (
            <VerificationPage
              onVerificationComplete={handleVerificationComplete}
              sampleFiles={sampleFiles}
            />
          )}

          {currentView === 'history' && (
            <HistoryPage
              history={history}
              onClearHistory={() => setHistory([])}
            />
          )}

          {currentView === 'demo' && (
            <DemoMode
              sampleFiles={sampleFiles}
              onNavigate={setCurrentView}
            />
          )}

          {currentView === 'about' && <AboutPage />}
        </main>
      </div>
    </div>
  );
};
export default App;
