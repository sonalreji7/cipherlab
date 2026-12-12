"use client";

import React, { useEffect, useMemo, useState } from "react";
import { millerRabin, sieveOfEratosthenes } from "@/lib/crypto/numberTheory";
import { PlaybackControls, type PlaybackSpeed } from "./PlaybackControls";
import { CheckCircle2, XCircle } from "lucide-react";

interface PrimeSieveGridProps {
  initialLimit?: number;
  initialCandidate?: string;
  onPrimeVerified?: (n: bigint, isPrime: boolean) => void;
}

export function PrimeSieveGrid({
  initialLimit = 100,
  initialCandidate = "3233",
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

  const { crossedMap, activePrime, activeTarget, isComplete } = useMemo(() => {
    const crossed = new Map<number, number>();
    let currentP = 2;
    let target: number | null = null;
    let done = false;

    const count = Math.min(stepIndex, sieve.steps.length);
    for (let i = 0; i < count; i += 1) {
      const st = sieve.steps[i];
      currentP = st.currentPrime;
      target = st.targetNumber;
      if (st.action === "cross_multiple" && st.targetNumber !== null && st.crossedBy !== null) {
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

  return (
    <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
      {/* Animated Sieve of Eratosthenes */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Sieve of Eratosthenes
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Starting from p = 2, cross out multiples starting at p². Everything remaining up to {limit} is prime.
            </p>
          </div>
          <label className="flex items-center gap-2 font-mono text-xs text-slate-700 dark:text-slate-300">
            <span>Limit: {limit}</span>
            <input
              type="range"
              min={30}
              max={180}
              step={10}
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setStepIndex(0);
                setIsPlaying(false);
              }}
              className="w-28 accent-emerald-600 dark:accent-emerald-400"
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
          speed={speed}
          onSpeedChange={setSpeed}
          currentStep={stepIndex}
          totalSteps={sieve.steps.length}
        />

        <div
          className="grid grid-cols-10 gap-1.5 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/90 transition-colors"
          aria-label="Sieve of Eratosthenes number grid"
        >
          {numbers.map((num) => {
            const crossedBy = crossedMap.get(num);
            const isPrimeHighlight =
              activePrime === num || (isComplete && !crossedBy);
            const isTarget = activeTarget === num;

            return (
              <div
                key={num}
                title={
                  crossedBy
                    ? `${num} crossed out as a multiple of ${crossedBy}`
                    : isComplete
                      ? `${num} is prime`
                      : `${num}`
                }
                className={`flex h-8 items-center justify-center rounded font-mono text-xs font-semibold transition-all duration-200 ${
                  isTarget
                    ? "scale-105 border border-rose-500 bg-rose-500/20 text-rose-800 dark:border-rose-400 dark:bg-rose-500/30 dark:text-rose-100"
                    : crossedBy
                      ? "border border-slate-200/70 bg-slate-100 text-slate-400 line-through dark:border-slate-800/70 dark:bg-slate-900/50 dark:text-slate-600"
                      : isPrimeHighlight
                        ? "border border-amber-500/60 bg-amber-500/15 text-amber-800 shadow-[0_0_10px_rgba(245,158,11,0.18)] dark:border-amber-400/60 dark:bg-amber-500/20 dark:text-amber-300"
                        : "border border-slate-200 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                }`}
              >
                {num}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs dark:border-slate-800 dark:bg-slate-950/70">
          <span className="text-slate-700 dark:text-slate-300">
            {isComplete
              ? `Found ${sieve.primes.length} primes ≤ ${limit}`
              : activePrime
                ? `Active prime p = ${activePrime}${activeTarget && activeTarget !== activePrime ? ` · Crossing ${activeTarget}` : ""}`
                : "Press Play or Step to start sieving"}
          </span>
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
            Primes: {sieve.primes.slice(0, 12).join(", ")}
            {sieve.primes.length > 12 ? "…" : ""}
          </span>
        </div>
      </div>

      {/* Miller-Rabin Primality Tester */}
      <div className="lab-panel rounded-xl p-4 space-y-4">
        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
            Miller-Rabin Primality Tester
          </h3>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            Tests n − 1 = d · 2ˢ against deterministic bases. Catches Carmichael numbers like 561 and 1729 that fool Fermat&apos;s test.
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="mr-candidate"
            className="block font-mono text-xs text-slate-700 dark:text-slate-300"
          >
            Candidate Integer (n)
          </label>
          <div className="flex gap-2">
            <input
              id="mr-candidate"
              type="text"
              inputMode="numeric"
              value={candidateInput}
              onChange={(e) => setCandidateInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              placeholder="e.g. 561 or 104729"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {["61", "561", "1729", "3233", "104729", "2147483647"].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setCandidateInput(preset)}
                className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 transition hover:border-cyan-500/50 hover:text-cyan-700 active:scale-95 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:text-cyan-300"
              >
                {preset}
              </button>
            ))}
          </div>
        </div>

        {mrEvaluation.error && (
          <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
            {mrEvaluation.error}
          </p>
        )}

        {mrEvaluation.result && (
          <div className="space-y-3">
            <div
              className={`flex items-center justify-between rounded-lg border p-3 ${
                mrEvaluation.result.isPrime
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300"
              }`}
            >
              <div className="flex items-center gap-2">
                {mrEvaluation.result.isPrime ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
                )}
                <div>
                  <p className="font-mono text-sm font-bold">
                    {mrEvaluation.result.n.toString()} is{" "}
                    {mrEvaluation.result.isPrime ? "PRIME" : "COMPOSITE"}
                  </p>
                  {mrEvaluation.result.witness !== null && (
                    <p className="font-mono text-xs">
                      Witness base: {mrEvaluation.result.witness.toString()}
                    </p>
                  )}
                </div>
              </div>
              <span className="font-mono text-[11px] opacity-80">
                {mrEvaluation.result.rounds.length} round(s)
              </span>
            </div>

            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1">
              {mrEvaluation.result.rounds.map((round) => (
                <div
                  key={round.base.toString()}
                  className="rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950/80"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-amber-700 dark:text-amber-300">
                      Base a = {round.base.toString()} (d={round.d.toString()}, s={round.s})
                    </span>
                    <span
                      className={
                        round.passed
                          ? "font-semibold text-emerald-700 dark:text-emerald-400"
                          : "font-bold text-rose-700 dark:text-rose-400"
                      }
                    >
                      {round.passed ? "PASS" : "WITNESS"}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-600 dark:text-slate-400">{round.reason}</p>
                  {round.sequence.length > 0 && (
                    <p className="mt-1 truncate text-cyan-700 dark:text-cyan-300/90">
                      Seq: [{round.sequence.map((v) => v.toString()).join(" → ")}]
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
