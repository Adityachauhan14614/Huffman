import React from 'react';
import { Sun, Moon, Cpu, Binary, BookOpen, Layers } from 'lucide-react';

interface HeaderProps {
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onNavigate: (view: string) => void;
  engineConnected: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  darkMode,
  setDarkMode,
  onNavigate,
  engineConnected,
}) => {
  return (
    <header className="h-16 border-b border-slate-800/80 bg-studio-900/90 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-30 shadow-sm">
      {/* Brand & Tagline */}
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 via-brand-500 to-cyan-400 flex items-center justify-center shadow-glow-sm">
          <Binary className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <span className="font-extrabold text-lg tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300">
              HUFFMAN STUDIO
            </span>
            <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded-full bg-brand-500/20 text-brand-400 font-semibold border border-brand-500/30">
              C++17 Engine
            </span>
          </div>
          <p className="text-xs text-slate-400 font-medium">
            Lossless File Compression & Algorithm Visualization
          </p>
        </div>
      </div>

      {/* Action Controls & Engine Status */}
      <div className="flex items-center space-x-3">
        {/* Engine status indicator */}
        <div
          className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg border text-xs font-mono font-medium ${
            engineConnected
              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
              : 'bg-amber-500/10 text-amber-400 border-amber-500/30'
          }`}
          title={engineConnected ? 'C++17 Core Engine Active' : 'Connecting to Core Engine'}
        >
          <div
            className={`w-2 h-2 rounded-full ${
              engineConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
            }`}
          />
          <span className="hidden sm:inline">
            {engineConnected ? 'Engine: Ready' : 'Engine: Offline'}
          </span>
          <Cpu className="w-3.5 h-3.5 opacity-70" />
        </div>

        {/* Quick Demo button */}
        <button
          onClick={() => onNavigate('demo')}
          className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-gradient-to-r from-violet-600/30 to-indigo-600/30 hover:from-violet-600/50 hover:to-indigo-600/50 text-violet-300 border border-violet-500/30 transition shadow-sm"
        >
          <Layers className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">College Demo Mode</span>
        </button>

        {/* About shortcut */}
        <button
          onClick={() => onNavigate('about')}
          className="p-2 text-slate-400 hover:text-slate-100 hover:bg-slate-800/80 rounded-lg transition border border-slate-700/50"
          title="Algorithm Documentation & Theory"
        >
          <BookOpen className="w-4 h-4" />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 text-slate-400 hover:text-amber-300 hover:bg-slate-800/80 rounded-lg transition border border-slate-700/50"
          title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
