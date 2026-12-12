"use client";

import React from "react";
import { ALPHABET } from "@/lib/crypto/caesar";
import type { VigenereStep } from "@/lib/crypto/vigenere";

interface TabulaRectaGridProps {
  steps: VigenereStep[];
  activeStepIndex: number;
  mode: "encrypt" | "decrypt";
}

const LETTERS = ALPHABET.split("");

export function TabulaRectaGrid({
  steps,
  activeStepIndex,
  mode,
}: TabulaRectaGridProps) {
  const activeStep =
    activeStepIndex > 0 && activeStepIndex <= steps.length
      ? steps[activeStepIndex - 1]
      : null;

  const activeRow =
    activeStep && activeStep.isLetter ? activeStep.plaintextRow : null;
  const activeCol = activeStep && activeStep.isLetter ? activeStep.keyCol : null;

  return (
    <div className="space-y-4">
      {/* Aligned Text / Repeating Key / Output Tape */}
      <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 dark:border-slate-800 dark:bg-slate-950/80 transition-colors">
        <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-500 dark:text-slate-400">
          <span>ALIGNED KEY STREAM (KEY ADVANCES ONLY ON A–Z)</span>
          {activeStep?.isLetter && (
            <span className="font-semibold text-amber-700 dark:text-amber-300">
              {mode === "encrypt"
                ? `${activeStep.inputChar.toUpperCase()} + ${activeStep.keyChar} → ${activeStep.outputChar.toUpperCase()}`
                : `${activeStep.inputChar.toUpperCase()} − ${activeStep.keyChar} → ${activeStep.outputChar.toUpperCase()}`}
            </span>
          )}
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-grid grid-flow-col auto-cols-[minmax(1.65rem,auto)] gap-1 font-mono text-xs">
            {steps.slice(0, 40).map((s, idx) => {
              const isCurrent = idx === activeStepIndex - 1;
              const isRevealed = idx < activeStepIndex;
              return (
                <div
                  key={`${s.index}-${s.inputChar}`}
                  className={`flex flex-col items-center rounded px-1 py-1 transition-colors ${
                    isCurrent
                      ? "border border-amber-500/70 bg-amber-500/15"
                      : "border border-slate-200 bg-white dark:border-slate-800/70 dark:bg-slate-900/60"
                  }`}
                >
                  <span className="text-slate-800 dark:text-slate-200">
                    {s.inputChar === " " ? "␣" : s.inputChar}
                  </span>
                  <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
                    {s.keyChar ?? "·"}
                  </span>
                  <span
                    className={`font-bold ${
                      isRevealed
                        ? "text-emerald-700 dark:text-emerald-400"
                        : "text-slate-400 dark:text-slate-600"
                    }`}
                  >
                    {isRevealed ? (s.outputChar === " " ? "␣" : s.outputChar) : "?"}
                  </span>
                </div>
              );
            })}
          </div>
          {steps.length > 40 && (
            <p className="mt-1.5 font-mono text-[11px] text-slate-500">
              Showing first 40 characters of {steps.length} on tape. Full output appears in the output panel above.
            </p>
          )}
        </div>
      </div>

      {/* 26x26 Tabula Recta Matrix */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-950/90 transition-colors">
        <div
          role="grid"
          aria-label="Vigenère Tabula Recta 26 by 26 lookup table"
          className="inline-block min-w-[540px]"
        >
          {/* Column Header: Key */}
          <div className="grid grid-cols-[1.5rem_repeat(26,minmax(1.15rem,1fr))] gap-[1px] mb-1">
            <div className="flex items-center justify-center font-mono text-[10px] text-slate-400 dark:text-slate-500">
              P\K
            </div>
            {LETTERS.map((colChar, colIdx) => {
              const isColActive = activeCol === colIdx;
              return (
                <div
                  key={`col-${colChar}`}
                  className={`flex h-5 items-center justify-center rounded font-mono text-[10px] font-bold transition-colors ${
                    isColActive
                      ? "bg-amber-500 text-white dark:text-slate-950"
                      : "text-amber-700 dark:text-amber-400/80"
                  }`}
                >
                  {colChar}
                </div>
              );
            })}
          </div>

          {/* 26 Rows */}
          {LETTERS.map((rowChar, rowIdx) => {
            const isRowActive = activeRow === rowIdx;
            return (
              <div
                key={`row-${rowChar}`}
                className="grid grid-cols-[1.5rem_repeat(26,minmax(1.15rem,1fr))] gap-[1px]"
              >
                <div
                  className={`flex h-5 items-center justify-center rounded font-mono text-[10px] font-bold transition-colors ${
                    isRowActive
                      ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950"
                      : "text-emerald-700 dark:text-emerald-400/80"
                  }`}
                >
                  {rowChar}
                </div>
                {LETTERS.map((_, colIdx) => {
                  const cellChar = LETTERS[(rowIdx + colIdx) % 26];
                  const isIntersection =
                    activeRow === rowIdx && activeCol === colIdx;
                  const isInPath =
                    (activeRow === rowIdx &&
                      activeCol !== null &&
                      colIdx <= activeCol) ||
                    (activeCol === colIdx &&
                      activeRow !== null &&
                      rowIdx <= activeRow);

                  return (
                    <div
                      key={`${rowIdx}-${colIdx}`}
                      className={`flex h-5 items-center justify-center font-mono text-[10px] transition-colors duration-150 ${
                        isIntersection
                          ? "rounded bg-cyan-600 font-extrabold text-white shadow-[0_0_12px_rgba(6,182,212,0.55)] dark:bg-cyan-400 dark:text-slate-950"
                          : isInPath
                            ? "bg-slate-200/80 text-slate-900 dark:bg-slate-800/90 dark:text-slate-100"
                            : isRowActive || activeCol === colIdx
                              ? "bg-slate-100 text-slate-700 dark:bg-slate-900/90 dark:text-slate-300"
                              : "text-slate-500 dark:text-slate-500"
                      }`}
                    >
                      {cellChar}
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
