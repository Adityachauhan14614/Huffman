import React, { useState, useEffect, useRef } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  RotateCcw,
  Layers,
  ArrowRight,
  Plus,
  Zap,
  CheckCircle2,
  Sparkles,
  HelpCircle,
} from 'lucide-react';
import { AnimationStep, InspectResult, SampleFile } from '../types/huffman';

interface TreeAnimationProps {
  treeData: InspectResult | null;
  onSelectSample: (name: string) => void;
  sampleFiles: SampleFile[];
}

export const TreeAnimation: React.FC<TreeAnimationProps> = ({
  treeData,
  onSelectSample,
  sampleFiles,
}) => {
  const [currentStepIndex, setCurrentStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1200); // ms per step

  const steps: AnimationStep[] = treeData?.steps || [];
  const timerRef = useRef<any>(null);

  // Auto-play timer
  useEffect(() => {
    if (isPlaying && steps.length > 0) {
      timerRef.current = setInterval(() => {
        setCurrentStepIndex((prev) => {
          if (prev >= steps.length - 1) {
            setIsPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, playbackSpeed);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isPlaying, playbackSpeed, steps.length]);

  const handlePrevious = () => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setIsPlaying(false);
    setCurrentStepIndex((prev) => Math.min(steps.length - 1, prev + 1));
  };

  const handleReset = () => {
    setIsPlaying(false);
    setCurrentStepIndex(0);
  };

  const currentStep = steps[currentStepIndex];

  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-xs font-mono mb-2">
            <Layers className="w-3.5 h-3.5" />
            <span>Greedy Choice Property & Min-Priority Queue</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">
            Greedy Algorithm Merge Animation
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Observe how the Min-Heap priority queue repeatedly extracts the two lowest-frequency trees and combines them until a single optimal root remains.
          </p>
        </div>

        {/* Sample switcher */}
        <div className="flex items-center space-x-2">
          {sampleFiles.map((s) => (
            <button
              key={s.name}
              onClick={() => {
                onSelectSample(s.name);
                setCurrentStepIndex(0);
              }}
              className="px-2.5 py-1 rounded-lg text-xs font-mono bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            >
              {s.name}
            </button>
          ))}
        </div>
      </div>

      {steps.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-500 space-y-3 border border-slate-800">
          <Layers className="w-12 h-12 mx-auto opacity-40 animate-pulse text-violet-400" />
          <p className="text-base text-slate-300 font-medium">No Step Data Available</p>
          <p className="text-xs text-slate-500">
            Please compress or inspect a file to generate step-by-step greedy algorithm merge traces.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Main Interactive Stage Box */}
          <div className="glass-card rounded-2xl p-8 border border-slate-800 space-y-8 bg-gradient-to-b from-slate-900/90 to-studio-950/90 shadow-2xl">
            {/* Step Counter & Progress Bar */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-violet-400 font-bold uppercase tracking-wider">
                  Step {currentStep?.step} of {steps.length}
                </span>
                <span className="text-slate-400">
                  {Math.round(((currentStepIndex + 1) / steps.length) * 100)}% Tree Constructed
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-violet-500 to-indigo-500 transition-all duration-300"
                  style={{ width: `${((currentStepIndex + 1) / steps.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Animation Core: 3-Stage Visual (1. Queue -> 2. Picked 2 Min -> 3. Merged Parent) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              {/* 1. Min Priority Queue State Before Merge */}
              <div className="p-5 rounded-xl bg-slate-950/80 border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-slate-400 uppercase tracking-wider font-mono">
                    Priority Queue ({currentStep?.beforeCount} nodes)
                  </span>
                  <span className="text-[10px] text-brand-400 font-mono">Min at top</span>
                </div>

                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  {currentStep?.before.slice(0, 8).map((item, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-mono border transition ${
                        idx < 2
                          ? 'bg-violet-500/20 text-violet-200 border-violet-500/40 shadow-sm'
                          : 'bg-slate-900 text-slate-300 border-slate-800'
                      }`}
                    >
                      <span className="truncate max-w-[120px] font-bold">{item.label}</span>
                      <span className="text-slate-400">{item.frequency}</span>
                    </div>
                  ))}
                  {currentStep && currentStep.before.length > 8 && (
                    <div className="text-[10px] text-slate-500 text-center pt-1 font-mono">
                      + {currentStep.before.length - 8} more in heap
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Greedy Extraction: Pick 2 Smallest */}
              <div className="p-5 rounded-xl bg-violet-950/30 border border-violet-500/40 space-y-4 text-center">
                <div className="text-xs font-bold text-violet-300 uppercase tracking-wider font-mono">
                  1. Extract 2 Min Nodes
                </div>

                <div className="flex items-center justify-center space-x-3">
                  {/* Left node */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-violet-500/60 shadow-md font-mono text-xs">
                    <span className="text-slate-400 block text-[10px]">Left Child</span>
                    <strong className="text-white text-sm block truncate max-w-[90px]">
                      {currentStep?.picked[0].label}
                    </strong>
                    <span className="text-violet-400 font-bold">{currentStep?.picked[0].frequency}</span>
                  </div>

                  <Plus className="w-5 h-5 text-violet-400 flex-shrink-0" />

                  {/* Right node */}
                  <div className="p-3 rounded-xl bg-slate-900 border border-violet-500/60 shadow-md font-mono text-xs">
                    <span className="text-slate-400 block text-[10px]">Right Child</span>
                    <strong className="text-white text-sm block truncate max-w-[90px]">
                      {currentStep?.picked[1].label}
                    </strong>
                    <span className="text-violet-400 font-bold">{currentStep?.picked[1].frequency}</span>
                  </div>
                </div>

                <div className="text-[11px] text-violet-300 font-mono">
                  Cost = {currentStep?.picked[0].frequency} + {currentStep?.picked[1].frequency} ={' '}
                  <strong className="text-white text-xs">{currentStep?.merged.frequency}</strong>
                </div>
              </div>

              {/* 3. Joined Subtree Reinserted */}
              <div className="p-5 rounded-xl bg-indigo-950/30 border border-indigo-500/40 space-y-4 text-center">
                <div className="text-xs font-bold text-indigo-300 uppercase tracking-wider font-mono">
                  2. Insert Parent Back
                </div>

                <div className="p-4 rounded-xl bg-indigo-900/40 border border-indigo-400/50 shadow-glow-sm font-mono inline-block max-w-[200px]">
                  <span className="text-indigo-300 text-[10px] block">Merged Root Subtree</span>
                  <strong className="text-white text-sm block truncate">
                    {currentStep?.merged.label}
                  </strong>
                  <span className="text-emerald-400 font-extrabold text-base">
                    Freq: {currentStep?.merged.frequency}
                  </span>
                </div>

                <div className="text-[11px] text-slate-400 font-mono">
                  New queue size: <strong className="text-white">{currentStep?.afterCount}</strong>
                </div>
              </div>
            </div>

            {/* Playback Controls Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-slate-800">
              {/* Stepping controls */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={handleReset}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
                  title="Reset to Step 1"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={handlePrevious}
                  disabled={currentStepIndex === 0}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition"
                  title="Previous Step"
                >
                  <SkipBack className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs flex items-center space-x-2 shadow-md transition"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4" />
                      <span>PAUSE</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>PLAY</span>
                    </>
                  )}
                </button>
                <button
                  onClick={handleNext}
                  disabled={currentStepIndex >= steps.length - 1}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-slate-200 border border-slate-700 transition"
                  title="Next Step"
                >
                  <SkipForward className="w-4 h-4" />
                </button>
              </div>

              {/* Speed Slider */}
              <div className="flex items-center space-x-3 text-xs font-mono text-slate-400">
                <span>Speed:</span>
                <input
                  type="range"
                  min="300"
                  max="2500"
                  step="100"
                  value={2800 - playbackSpeed}
                  onChange={(e) => setPlaybackSpeed(2800 - Number(e.target.value))}
                  className="w-28 accent-violet-500 cursor-pointer"
                />
                <span className="text-white w-12 text-right">
                  {(1000 / playbackSpeed).toFixed(1)}x
                </span>
              </div>
            </div>
          </div>

          {/* Academic Viva Tip Box */}
          <div className="p-5 rounded-2xl bg-slate-900/60 border border-slate-800 text-xs text-slate-300 space-y-2">
            <div className="flex items-center space-x-2 text-violet-400 font-bold">
              <HelpCircle className="w-4 h-4" />
              <span>College Viva Explanation: Why is Huffman Greedy?</span>
            </div>
            <p className="leading-relaxed text-slate-400">
              At each step, Huffman Coding makes the locally optimal choice — merging the two smallest frequency subtrees. By the <strong>Greedy Choice Property</strong> and <strong>Optimal Substructure</strong> theorem, repeating this choice (k-1) times guarantees a globally minimum total weighted path length ∑ [ f(i) · len(c(i)) ].
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
