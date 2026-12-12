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
      <div className="rounded-xl border border-slate-800 bg-slate-950/80 p-3">
        <div className="mb-2 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <span>ALIGNED KEY STREAM (KEY ADVANCES ONLY ON A–Z)</span>
          {activeStep?.isLetter && (
            <span className="text-amber-300">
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
                  className={`flex flex-col items-center rounded px-1 py-1 ${
                    isCurrent
                      ? "border border-amber-400/60 bg-amber-500/15"
                      : "border border-slate-800/60 bg-slate-900/60"
                  }`}
                >
                  <span className="text-slate-200">
                    {s.inputChar === " " ? "␣" : s.inputChar}
                  </span>
                  <span className="text-[11px] text-amber-400">
                    {s.keyChar ?? "·"}
                  </span>
                  <span
                    className={`font-bold ${
                      isRevealed ? "text-emerald-400" : "text-slate-600"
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
              Showing first 40 characters of {steps.length} on tape. Full output appears below.
            </p>
          )}
        </div>
      </div>

      {/* 26x26 Tabula Recta Matrix */}
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/90 p-2.5">
        <div
          role="grid"
          aria-label="Vigenère Tabula Recta 26 by 26 lookup table"
          className="inline-block min-w-[540px]"
        >
          {/* Column Header: Key */}
          <div className="grid grid-cols-[1.5rem_repeat(26,minmax(1.15rem,1fr))] gap-[1px] mb-1">
            <div className="flex items-center justify-center font-mono text-[10px] text-slate-500">
              P\K
            </div>
            {LETTERS.map((colChar, colIdx) => {
              const isColActive = activeCol === colIdx;
              return (
                <div
                  key={`col-${colChar}`}
                  className={`flex h-5 items-center justify-center rounded font-mono text-[10px] font-bold ${
                    isColActive
                      ? "bg-amber-500 text-slate-950"
                      : "text-amber-400/80"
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
                  className={`flex h-5 items-center justify-center rounded font-mono text-[10px] font-bold ${
                    isRowActive
                      ? "bg-emerald-500 text-slate-950"
                      : "text-emerald-400/80"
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
                      className={`flex h-5 items-center justify-center font-mono text-[10px] transition-colors ${
                        isIntersection
                          ? "rounded bg-cyan-400 font-extrabold text-slate-950 shadow-[0_0_12px_rgba(6,182,212,0.8)]"
                          : isInPath
                            ? "bg-slate-800/90 text-slate-100"
                            : isRowActive || activeCol === colIdx
                              ? "bg-slate-900/90 text-slate-300"
                              : "text-slate-500"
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
