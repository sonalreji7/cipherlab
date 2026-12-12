"use client";

import React from "react";
import { motion } from "framer-motion";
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
  onSeek?: (step: number) => void;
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
  onSeek,
  label = "Playback",
}: PlaybackControlsProps) {
  const clampedStep = Math.min(currentStep, totalSteps);
  const progressPct = totalSteps > 0 ? Math.round((clampedStep / totalSteps) * 100) : 0;

  return (
    <div
      role="group"
      aria-label={`${label} controls`}
      className="lab-inset rounded-xl p-3 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={totalSteps === 0}
            aria-label={isPlaying ? "Pause animation" : "Play animation"}
            className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-600/35 bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-500 active:scale-[0.97] disabled:opacity-40 dark:border-indigo-400/50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-indigo-400/50 hover:text-indigo-700 active:scale-[0.97] disabled:opacity-40 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-indigo-400/50 dark:hover:text-indigo-300"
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

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1" role="group" aria-label="Playback speed">
            <span className="mr-1 font-mono text-[10px] font-semibold tracking-wider text-slate-500 dark:text-slate-400">
              SPEED
            </span>
            {SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => onSpeedChange(s)}
                aria-pressed={speed === s}
                className={`rounded-md px-2 py-1 font-mono text-[11px] transition active:scale-95 ${
                  speed === s
                    ? "border border-teal-600/40 bg-teal-500/15 font-bold text-teal-800 dark:border-teal-400/45 dark:bg-teal-500/20 dark:text-teal-200"
                    : "border border-slate-200 bg-white text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                {s}x
              </button>
            ))}
          </div>

          <span
            aria-live="polite"
            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
          >
            Step {clampedStep} / {totalSteps}
          </span>
        </div>
      </div>

      {/* Animated Progress Bar / Optional Scrubber */}
      <div className="flex items-center gap-2">
        <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-teal-400 to-amber-400"
            initial={false}
            animate={{ width: `${progressPct}%` }}
            transition={{ type: "spring", stiffness: 280, damping: 28 }}
          />
          {onSeek && totalSteps > 0 && (
            <input
              type="range"
              min={0}
              max={totalSteps}
              value={clampedStep}
              onChange={(e) => onSeek(Number(e.target.value))}
              aria-label={`Scrub ${label} steps`}
              className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            />
          )}
        </div>
        <span className="w-9 text-right font-mono text-[10px] text-slate-500 dark:text-slate-400">
          {progressPct}%
        </span>
      </div>
    </div>
  );
}
