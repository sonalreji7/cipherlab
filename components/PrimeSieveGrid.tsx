"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { millerRabin, sieveOfEratosthenes } from "@/lib/crypto/numberTheory";
import { PlaybackControls, type PlaybackSpeed } from "./PlaybackControls";
import { ArrowRight, CheckCircle2, Sparkles, XCircle } from "lucide-react";

interface PrimeSieveGridProps {
  initialLimit?: number;
  initialCandidate?: string;
  onPrimeVerified?: (n: bigint, isPrime: boolean) => void;
}

export function PrimeSieveGrid({
  initialLimit = 100,
  initialCandidate = "561",
  onPrimeVerified,
}: PrimeSieveGridProps) {
  const [limit, setLimit] = useState(initialLimit);
  const [stepIndex, setStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  const [candidateInput, setCandidateInput] = useState(initialCandidate);

  const sieve = useMemo(() => sieveOfEratosthenes(limit), [limit]);

  useEffect(() => {
    if (!isPlaying || stepIndex >= sieve.steps.length) return;
    const intervalMs = Math.max(40, Math.round(280 / speed));
    const id = window.setInterval(() => {
      setStepIndex((prev) => {
        if (prev + 1 >= sieve.steps.length) {
          setIsPlaying(false);
          return sieve.steps.length;
        }
        return prev + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [isPlaying, speed, stepIndex, sieve.steps.length]);

  const { crossedMap, activePrime, activeTarget, activeAction, isComplete } =
    useMemo(() => {
      const crossed = new Map<number, number>();
      let currentP = 2;
      let target: number | null = null;
      let action: "select_prime" | "cross_multiple" | "complete" | null = null;
      let done = false;

      const count = Math.min(stepIndex, sieve.steps.length);
      for (let i = 0; i < count; i += 1) {
        const st = sieve.steps[i];
        currentP = st.currentPrime;
        target = st.targetNumber;
        action = st.action;
        if (
          st.action === "cross_multiple" &&
          st.targetNumber !== null &&
          st.crossedBy !== null
        ) {
          crossed.set(st.targetNumber, st.crossedBy);
        }
        if (st.action === "complete") {
          done = true;
          target = null;
        }
      }
      return {
        crossedMap: crossed,
        activePrime: count > 0 ? currentP : null,
        activeTarget: target,
        activeAction: action,
        isComplete: done,
      };
    }, [stepIndex, sieve.steps]);

  const mrEvaluation = useMemo(() => {
    const trimmed = candidateInput.trim();
    if (!/^\d+$/.test(trimmed)) {
      return { error: "Enter a positive integer (e.g., 61, 561, 104729).", result: null };
    }
    try {
      const val = BigInt(trimmed);
      if (val > 10n ** 24n) {
        return { error: "Keep integer ≤ 10^24 for interactive round trace.", result: null };
      }
      const res = millerRabin(val);
      return { error: null, result: res };
    } catch {
      return { error: "Invalid integer.", result: null };
    }
  }, [candidateInput]);

  useEffect(() => {
    if (mrEvaluation.result && onPrimeVerified) {
      onPrimeVerified(mrEvaluation.result.n, mrEvaluation.result.isPrime);
    }
  }, [mrEvaluation.result, onPrimeVerified]);

  const numbers = useMemo(
    () => Array.from({ length: limit - 1 }, (_, i) => i + 2),
    [limit]
  );

  const mrDecomposition = useMemo(() => {
    const res = mrEvaluation.result;
    if (!res || res.n <= 3n || res.rounds.length === 0) return null;
    const round0 = res.rounds[0];
    return {
      nMinus1: res.n - 1n,
      d: round0.d,
      s: round0.s,
    };
  }, [mrEvaluation.result]);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.2fr_1.05fr]">
      {/* Animated Sieve of Eratosthenes */}
      <div className="lab-panel rounded-2xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              Sieve of Eratosthenes · Visual Elimination
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Starting at <span className="font-mono font-semibold">p²</span>, composite multiples fall away. Tap any tile to inspect its primality trace.
            </p>
          </div>
          <label className="flex items-center gap-2 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
            <span>Max N: {limit}</span>
            <input
              type="range"
              min={30}
              max={150}
              step={10}
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setStepIndex(0);
                setIsPlaying(false);
              }}
              className="w-24 sm:w-28 accent-indigo-600 dark:accent-indigo-400"
            />
          </label>
        </div>

        <PlaybackControls
          label="Prime sieve"
          isPlaying={isPlaying}
          onTogglePlay={() => {
            if (stepIndex >= sieve.steps.length) setStepIndex(0);
            setIsPlaying((p) => !p);
          }}
          onStep={() => {
            setIsPlaying(false);
            setStepIndex((p) => Math.min(sieve.steps.length, p + 1));
          }}
          onReset={() => {
            setIsPlaying(false);
            setStepIndex(0);
          }}
          onSeek={(s) => {
            setIsPlaying(false);
            setStepIndex(s);
          }}
          speed={speed}
          onSpeedChange={setSpeed}
          currentStep={stepIndex}
          totalSteps={sieve.steps.length}
        />

        {/* Concrete Sieve Operation Callout */}
        <div className="lab-inset flex flex-wrap items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 font-mono text-xs">
          <div className="flex items-center gap-2">
            <Sparkles
              className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400"
              aria-hidden="true"
            />
            {isComplete ? (
              <span className="font-semibold text-teal-700 dark:text-teal-300">
                Complete! {sieve.primes.length} surviving tiles ≤ {limit} are prime.
              </span>
            ) : activeAction === "select_prime" && activePrime ? (
              <span className="text-slate-800 dark:text-slate-200">
                Locked prime{" "}
                <strong className="text-indigo-700 dark:text-indigo-300">
                  p = {activePrime}
                </strong>{" "}
                → begin crossing multiples at{" "}
                <strong className="text-amber-700 dark:text-amber-300">
                  {activePrime}² = {activePrime * activePrime}
                </strong>
              </span>
            ) : activeAction === "cross_multiple" && activePrime && activeTarget ? (
              <span className="text-slate-800 dark:text-slate-200">
                Crossing{" "}
                <strong className="text-rose-700 dark:text-rose-300">
                  {activeTarget}
                </strong>{" "}
                = {activePrime} × {activeTarget / activePrime} (composite!)
              </span>
            ) : (
              <span className="text-slate-500 dark:text-slate-400">
                Press Play, Step, or drag the progress bar above.
              </span>
            )}
          </div>
          <div className="flex items-center gap-2 text-[10px]">
            <span className="inline-flex items-center gap-1 text-indigo-700 dark:text-indigo-300">
              <span className="h-2 w-2 rounded-full bg-indigo-500" />
              Prime
            </span>
            <span className="inline-flex items-center gap-1 text-rose-700 dark:text-rose-300">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              Crossing
            </span>
          </div>
        </div>

        <div
          className="grid grid-cols-8 sm:grid-cols-10 gap-1.5 rounded-xl border border-slate-200 bg-white p-2.5 sm:p-3 dark:border-slate-800 dark:bg-slate-950/85 transition-colors"
          aria-label="Sieve of Eratosthenes number grid"
        >
          {numbers.map((num) => {
            const crossedBy = crossedMap.get(num);
            const isPrimeHighlight =
              activePrime === num || (isComplete && !crossedBy);
            const isTarget = activeTarget === num && activeAction === "cross_multiple";
            const isSelectedForMr = candidateInput.trim() === String(num);

            return (
              <motion.button
                key={num}
                type="button"
                onClick={() => setCandidateInput(String(num))}
                animate={isTarget ? { scale: [1, 1.12, 1.05] } : { scale: 1 }}
                transition={{ duration: 0.22 }}
                title={
                  crossedBy
                    ? `${num} = ${crossedBy} × ${num / crossedBy} (click to inspect)`
                    : isComplete
                      ? `${num} is prime (click to inspect)`
                      : `Inspect ${num} in Miller-Rabin`
                }
                className={`relative flex h-8 items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors ${
                  isSelectedForMr ? "ring-2 ring-amber-500 ring-offset-1 dark:ring-offset-slate-950" : ""
                } ${
                  isTarget
                    ? "border border-rose-500 bg-rose-500/20 text-rose-800 dark:border-rose-400 dark:bg-rose-500/30 dark:text-rose-100"
                    : crossedBy
                      ? "border border-slate-200/70 bg-slate-100 text-slate-400 line-through dark:border-slate-800/70 dark:bg-slate-900/50 dark:text-slate-600"
                      : isPrimeHighlight
                        ? "border border-indigo-500/50 bg-indigo-500/15 text-indigo-800 shadow-[0_0_12px_rgba(99,102,241,0.18)] dark:border-indigo-400/55 dark:bg-indigo-500/25 dark:text-indigo-200"
                        : "border border-slate-200 bg-slate-50 text-slate-800 hover:border-indigo-400/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                {num}
              </motion.button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-800 dark:bg-slate-950/70">
          <span className="text-slate-600 dark:text-slate-400">
            Found {sieve.primes.length} primes ≤ {limit}
          </span>
          <span className="font-semibold text-teal-700 dark:text-teal-300">
            {sieve.primes.slice(0, 11).join(", ")}
            {sieve.primes.length > 11 ? "…" : ""}
          </span>
        </div>
      </div>

      {/* Concrete Miller-Rabin Witness Pipeline */}
      <div className="lab-panel rounded-2xl p-4 space-y-4">
        <div>
          <h3 className="text-sm font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
            Miller-Rabin Primality Deconstructor
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Factors out powers of 2 from <span className="font-mono">n − 1</span> and watches repeated squaring mod n catch Carmichael traps like <span className="font-mono font-semibold">561</span> &amp; <span className="font-mono font-semibold">1729</span>.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="mr-candidate"
            className="block font-mono text-xs font-semibold text-slate-700 dark:text-slate-300"
          >
            Inspect Candidate Integer (n)
          </label>
          <input
            id="mr-candidate"
            type="text"
            inputMode="numeric"
            value={candidateInput}
            onChange={(e) => setCandidateInput(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            placeholder="e.g. 561 or 104729"
          />
          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "61 (Prime)", val: "61" },
              { label: "561 (Carmichael Trap)", val: "561" },
              { label: "1729 (Carmichael)", val: "1729" },
              { label: "3233 (61×53)", val: "3233" },
              { label: "104729", val: "104729" },
              { label: "2³¹−1", val: "2147483647" },
            ].map((preset) => (
              <button
                key={preset.val}
                type="button"
                onClick={() => setCandidateInput(preset.val)}
                className={`rounded-md border px-2 py-0.5 font-mono text-[11px] transition active:scale-95 ${
                  candidateInput.trim() === preset.val
                    ? "border-teal-600/50 bg-teal-500/15 font-bold text-teal-800 dark:border-teal-400/50 dark:text-teal-200"
                    : "border-slate-200 bg-white text-slate-700 hover:border-teal-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                }`}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {mrEvaluation.error && (
          <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
            {mrEvaluation.error}
          </p>
        )}

        {mrEvaluation.result && (
          <div className="space-y-3">
            {/* Verdict Banner */}
            <motion.div
              key={`${mrEvaluation.result.n.toString()}-${mrEvaluation.result.isPrime}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className={`flex items-center justify-between rounded-xl border p-3 ${
                mrEvaluation.result.isPrime
                  ? "border-teal-500/45 bg-teal-500/12 text-teal-900 dark:text-teal-200"
                  : "border-rose-500/45 bg-rose-500/12 text-rose-900 dark:text-rose-200"
              }`}
            >
              <div className="flex items-center gap-2.5">
                {mrEvaluation.result.isPrime ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400" aria-hidden="true" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
                )}
                <div>
                  <p className="font-mono text-sm font-extrabold">
                    {mrEvaluation.result.n.toString()} is{" "}
                    {mrEvaluation.result.isPrime ? "PRIME" : "COMPOSITE"}
                  </p>
                  {mrEvaluation.result.witness !== null && (
                    <p className="font-mono text-xs">
                      Exposed by witness base a = {mrEvaluation.result.witness.toString()}
                    </p>
                  )}
                </div>
              </div>
              <span className="rounded-md border border-current/25 px-2 py-0.5 font-mono text-[11px] font-semibold">
                {mrEvaluation.result.rounds.length} base(s)
              </span>
            </motion.div>

            {/* Concrete Visual n - 1 = d * 2^s Breakdown */}
            {mrDecomposition && (
              <div className="lab-inset rounded-xl p-3 font-mono text-xs space-y-2">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Exponent Peeling: n − 1 = d × 2ˢ
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="rounded-md border border-slate-300 bg-white px-2 py-1 font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
                    {mrDecomposition.nMinus1.toString()}
                  </span>
                  <span className="text-slate-400">=</span>
                  <span className="rounded-md border border-indigo-500/40 bg-indigo-500/15 px-2 py-1 font-bold text-indigo-800 dark:text-indigo-200">
                    d = {mrDecomposition.d.toString()} (odd core)
                  </span>
                  {Array.from({ length: Math.min(mrDecomposition.s, 8) }, (_, idx) => (
                    <span
                      key={idx}
                      className="rounded-md border border-amber-500/40 bg-amber-500/15 px-1.5 py-1 font-semibold text-amber-800 dark:text-amber-300"
                    >
                      × 2
                    </span>
                  ))}
                  {mrDecomposition.s > 8 && (
                    <span className="text-amber-700 dark:text-amber-300">
                      … ({mrDecomposition.s} halvings total)
                    </span>
                  )}
                </div>
              </div>
            )}

            {/* Visual Squaring Chain per Base */}
            <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
              {mrEvaluation.result.rounds.map((round) => (
                <div
                  key={round.base.toString()}
                  className="rounded-xl border border-slate-200 bg-white p-3 font-mono text-[11px] space-y-2 dark:border-slate-800 dark:bg-slate-950/85"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-indigo-700 dark:text-indigo-300">
                      Base a = {round.base.toString()}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        round.passed
                          ? "bg-teal-500/15 text-teal-800 dark:text-teal-300"
                          : "bg-rose-500/15 text-rose-800 dark:text-rose-300"
                      }`}
                    >
                      {round.passed ? "PASS ✓" : "WITNESS ✗"}
                    </span>
                  </div>

                  {round.sequence.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1">
                      {round.sequence.map((val, idx) => {
                        const isMinusOne = val === mrEvaluation.result!.n - 1n;
                        const isOne = val === 1n;
                        return (
                          <React.Fragment key={`${round.base}-${idx}`}>
                            <div
                              className={`rounded-lg border px-2 py-1 text-center ${
                                !round.passed && idx === round.sequence.length - 1
                                  ? "border-rose-500/60 bg-rose-500/15 font-bold text-rose-800 dark:text-rose-200"
                                  : isMinusOne || (idx === 0 && isOne)
                                    ? "border-teal-500/50 bg-teal-500/15 font-bold text-teal-800 dark:text-teal-200"
                                    : "border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                              }`}
                            >
                              <div className="text-[9px] text-slate-500 dark:text-slate-400">
                                {idx === 0 ? "a^d mod n" : "sq mod n"}
                              </div>
                              <div>
                                {val.toString()}
                                {isMinusOne ? " (≡ −1)" : ""}
                              </div>
                            </div>
                            {idx < round.sequence.length - 1 && (
                              <ArrowRight
                                className="h-3 w-3 shrink-0 text-slate-400"
                                aria-hidden="true"
                              />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  )}

                  <p className="text-slate-600 dark:text-slate-400">{round.reason}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
