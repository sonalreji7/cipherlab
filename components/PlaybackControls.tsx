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
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 px-3.5 py-2.5"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onTogglePlay}
          disabled={totalSteps === 0}
          aria-label={isPlaying ? "Pause animation" : "Play animation"}
          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:opacity-40"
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
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-500 hover:bg-slate-800 disabled:opacity-40"
        >
          <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Step</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset animation"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-slate-500 hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-1" role="group" aria-label="Playback speed">
          <span className="mr-1 font-mono text-[11px] text-slate-400">SPEED</span>
          {SPEEDS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => onSpeedChange(s)}
              aria-pressed={speed === s}
              className={`rounded px-2 py-1 font-mono text-[11px] transition ${
                speed === s
                  ? "bg-cyan-500/20 text-cyan-300 border border-cyan-500/40"
                  : "border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200"
              }`}
            >
              {s}x
            </button>
          ))}
        </div>

        <span
          aria-live="polite"
          className="rounded-md border border-slate-800 bg-slate-900/90 px-2.5 py-1 font-mono text-xs text-slate-300"
        >
          Step {Math.min(currentStep, totalSteps)} / {totalSteps}
        </span>
      </div>
    </div>
  );
}
