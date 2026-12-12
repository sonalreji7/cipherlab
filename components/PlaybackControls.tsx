"use client";

import React from "react";
import { Pause, Play, RotateCcw, SkipForward } from "lucide-react";

export type PlaybackSpeed = 0.5 | 1 | 2 | 4;

interface PlaybackControlsProps {
  isPlaying: boolean;
  onTogglePlay: () => void;
  onStep: () => void;
  onReset: () => void;
  speed: PlaybackSpeed;
  onSpeedChange: (speed: PlaybackSpeed) => void;
  currentStep: number;
  totalSteps: number;
  label?: string;
}

const SPEEDS: PlaybackSpeed[] = [0.5, 1, 2, 4];

export function PlaybackControls({
  isPlaying,
  onTogglePlay,
  onStep,
  onReset,
  speed,
  onSpeedChange,
  currentStep,
  totalSteps,
  label = "Playback",
}: PlaybackControlsProps) {
  return (
    <div
      role="group"
      aria-label={`${label} controls`}
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/90 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-950/80 transition-colors"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          disabled={totalSteps === 0}
          aria-label={isPlaying ? "Pause animation" : "Play animation"}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/30 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-500/25 active:scale-[0.97] disabled:opacity-40 dark:border-emerald-500/40 dark:text-emerald-300"
        >
          {isPlaying ? (
            <>
              <Pause className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Play</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onStep}
          disabled={totalSteps === 0 || currentStep >= totalSteps}
          aria-label="Step forward one operation"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-100 active:scale-[0.97] disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500 dark:hover:bg-slate-800"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Step</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset animation"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-400 hover:bg-slate-100 active:scale-[0.97] dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:border-slate-500 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1" role="group" aria-label="Playback speed">
          <span className="mr-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
            SPEED
          </span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeedChange(s)}
              aria-pressed={speed === s}
              className={`rounded px-2 py-1 font-mono text-[11px] transition active:scale-95 ${
                speed === s
                  ? "border border-cyan-600/35 bg-cyan-500/15 font-semibold text-cyan-800 dark:border-cyan-500/40 dark:bg-cyan-500/20 dark:text-cyan-300"
                  : "border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        <span
          aria-live="polite"
          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-300"
        >
          Step {Math.min(currentStep, totalSteps)} / {totalSteps}
        </span>
      </div>
    </div>
  );
}
