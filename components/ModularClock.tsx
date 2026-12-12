"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  mod,
  modInverse,
  modPowWithSteps,
  modularMultiplicationPairs,
} from "@/lib/crypto/numberTheory";
import { useTheme } from "@/lib/theme";
import { PlaybackControls, type PlaybackSpeed } from "./PlaybackControls";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";

export function ModularClock() {
  const { theme } = useTheme();
  const isDark = theme === "dark";

  // 1. Number Clock state
  const [clockMod, setClockMod] = useState(12);
  const [clockA, setClockA] = useState(7);
  const [clockB, setClockB] = useState(9);
  const [clockOp, setClockOp] = useState<"add" | "mul">("add");

  // 2. Modular Multiplication Circle state
  const [circleMod, setCircleMod] = useState(36);
  const [circleMult, setCircleMult] = useState(2);
  const [focusSeed, setFocusSeed] = useState(7);

  // 3. Modular Inverse Stepper state
  const [invA, setInvA] = useState("17");
  const [invM, setInvM] = useState("3120");
  const [invStep, setInvStep] = useState<number | null>(null);
  const [invPlaying, setInvPlaying] = useState(false);
  const [invSpeed, setInvSpeed] = useState<PlaybackSpeed>(1);

  // 4. Square-and-Multiply Fast Exponentiation Stepper state
  const [expBase, setExpBase] = useState("65");
  const [expPower, setExpPower] = useState("17");
  const [expMod, setExpMod] = useState("3233");
  const [expStep, setExpStep] = useState(1);
  const [expPlaying, setExpPlaying] = useState(false);
  const [expSpeed, setExpSpeed] = useState<PlaybackSpeed>(1);

  const clockResult = useMemo(() => {
    const m = Math.max(2, clockMod);
    const raw = clockOp === "add" ? clockA + clockB : clockA * clockB;
    const rem = Number(mod(BigInt(raw), BigInt(m)));
    const startPos = Number(mod(BigInt(clockA), BigInt(m)));
    const wraps = Math.floor(raw / m);
    return { m, raw, rem, startPos, wraps };
  }, [clockMod, clockA, clockB, clockOp]);

  const circlePairs = useMemo(
    () => modularMultiplicationPairs(circleMult, circleMod),
    [circleMult, circleMod]
  );
  const clampedSeed = ((focusSeed % circleMod) + circleMod) % circleMod;
  const focusedPair = circlePairs[clampedSeed] ?? circlePairs[0];

  const inverseData = useMemo(() => {
    if (!/^-?\d+$/.test(invA.trim()) || !/^\d+$/.test(invM.trim())) {
      return null;
    }
    const a = BigInt(invA.trim());
    const m = BigInt(invM.trim());
    if (m <= 1n) return null;
    return modInverse(a, m);
  }, [invA, invM]);

  const effectiveInvStep = inverseData
    ? Math.min(invStep ?? inverseData.steps.length, inverseData.steps.length)
    : 0;

  useEffect(() => {
    if (!invPlaying || !inverseData || effectiveInvStep >= inverseData.steps.length) {
      return;
    }
    const id = window.setInterval(() => {
      setInvStep((prev) => {
        const cur = prev ?? inverseData.steps.length;
        if (cur + 1 >= inverseData.steps.length) {
          setInvPlaying(false);
          return inverseData.steps.length;
        }
        return cur + 1;
      });
    }, Math.round(700 / invSpeed));
    return () => window.clearInterval(id);
  }, [invPlaying, invSpeed, effectiveInvStep, inverseData]);

  const expState = useMemo(() => {
    if (
      !/^\d+$/.test(expBase.trim()) ||
      !/^\d+$/.test(expPower.trim()) ||
      !/^\d+$/.test(expMod.trim())
    ) {
      return {
        data: null,
        error: "Enter valid non-negative integers for base, exponent, and modulus.",
      };
    }
    try {
      const b = BigInt(expBase.trim());
      const e = BigInt(expPower.trim());
      const m = BigInt(expMod.trim());
      if (m <= 0n) {
        return { data: null, error: "Modulus must be greater than 0." };
      }
      if (e > 10n ** 12n) {
        return {
          data: null,
          error:
            "Exponent is capped at 10^12 (1,000,000,000,000) for interactive bit-by-bit trace.",
        };
      }
      return { data: modPowWithSteps(b, e, m), error: null };
    } catch {
      return {
        data: null,
        error: "Unable to evaluate modular exponentiation for these inputs.",
      };
    }
  }, [expBase, expPower, expMod]);
  const expData = expState.data;
  const clampedExpStep = expData ? Math.min(expStep, expData.steps.length) : 0;
  const activeExpStep =
    expData && clampedExpStep > 0 ? expData.steps[clampedExpStep - 1] : null;

  useEffect(() => {
    if (!expPlaying || !expData || expStep >= expData.steps.length) return;
    const id = window.setInterval(() => {
      setExpStep((prev) => {
        if (prev + 1 >= expData.steps.length) {
          setExpPlaying(false);
          return expData.steps.length;
        }
        return prev + 1;
      });
    }, Math.round(700 / expSpeed));
    return () => window.clearInterval(id);
  }, [expPlaying, expSpeed, expStep, expData]);

  const handAngleDeg = (clockResult.rem / clockResult.m) * 360;
  const startAngleRad = ((clockResult.startPos / clockResult.m) * 360 - 90) * (Math.PI / 180);
  const startX = 110 + 70 * Math.cos(startAngleRad);
  const startY = 110 + 70 * Math.sin(startAngleRad);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Panel 1: Animated Number Clock with Start/Wrap Visualization */}
        <div className="lab-panel rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Modular Wrap Clock (ℤ_{clockResult.m})
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Start at <span className="font-mono font-semibold text-indigo-700 dark:text-indigo-300">a mod m</span> and advance around the dial. Every full lap sheds <span className="font-mono font-semibold">{clockResult.m}</span>.
              </p>
            </div>
            <div className="flex gap-1">
              {(["add", "mul"] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setClockOp(op)}
                  className={`rounded-lg px-2.5 py-1 font-mono text-xs transition ${
                    clockOp === op
                      ? "border border-amber-500/45 bg-amber-500/15 font-bold text-amber-800 dark:text-amber-200"
                      : "border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  {op === "add" ? "a + b" : "a × b"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono text-xs">
            <label className="space-y-1">
              <span className="text-indigo-700 dark:text-indigo-300 font-semibold">
                a = {clockA}
              </span>
              <input
                type="range"
                min={0}
                max={30}
                value={clockA}
                onChange={(e) => setClockA(Number(e.target.value))}
                className="w-full accent-indigo-600 dark:accent-indigo-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-teal-700 dark:text-teal-300 font-semibold">
                b = {clockB}
              </span>
              <input
                type="range"
                min={0}
                max={30}
                value={clockB}
                onChange={(e) => setClockB(Number(e.target.value))}
                className="w-full accent-teal-600 dark:accent-teal-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-amber-700 dark:text-amber-300 font-semibold">
                mod m = {clockMod}
              </span>
              <input
                type="range"
                min={5}
                max={24}
                value={clockMod}
                onChange={(e) => setClockMod(Number(e.target.value))}
                className="w-full accent-amber-600 dark:accent-amber-400"
              />
            </label>
          </div>

          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-around">
            <svg viewBox="0 0 220 220" className="h-48 w-48 shrink-0">
              <circle
                cx="110"
                cy="110"
                r="88"
                fill={isDark ? "rgba(10,15,29,0.9)" : "#ffffff"}
                stroke={isDark ? "rgba(129,140,248,0.28)" : "rgba(79,70,229,0.22)"}
                strokeWidth="1.5"
              />
              <circle
                cx="110"
                cy="110"
                r="48"
                fill="none"
                stroke={isDark ? "rgba(20,184,166,0.18)" : "rgba(13,148,136,0.15)"}
                strokeDasharray="3 4"
                strokeWidth="1"
              />

              {/* Indigo Start Marker (a mod m) */}
              <circle
                cx={startX}
                cy={startY}
                r="14"
                fill="none"
                stroke={isDark ? "#818cf8" : "#4f46e5"}
                strokeDasharray="3 2"
                strokeWidth="1.8"
              />

              {/* Animated Clock Hand to Result */}
              <g
                style={{
                  transform: `rotate(${handAngleDeg}deg)`,
                  transformOrigin: "110px 110px",
                  transition: "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <line
                  x1="110"
                  y1="110"
                  x2="110"
                  y2="46"
                  stroke={isDark ? "#fbbf24" : "#d97706"}
                  strokeWidth="3"
                  strokeLinecap="round"
                />
                <circle
                  cx="110"
                  cy="40"
                  r="4"
                  fill={isDark ? "#fbbf24" : "#d97706"}
                />
              </g>

              {Array.from({ length: clockResult.m }, (_, i) => {
                const angle = ((i / clockResult.m) * 360 - 90) * (Math.PI / 180);
                const x = 110 + 70 * Math.cos(angle);
                const y = 110 + 70 * Math.sin(angle);
                const isResult = i === clockResult.rem;
                const isStart = i === clockResult.startPos;
                return (
                  <g key={i}>
                    {isResult && (
                      <circle
                        cx={x}
                        cy={y}
                        r="12"
                        fill={isDark ? "rgba(251,191,36,0.24)" : "rgba(245,158,11,0.22)"}
                        stroke={isDark ? "#fbbf24" : "#d97706"}
                        strokeWidth="1.8"
                      />
                    )}
                    <text
                      x={x}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={`font-mono text-[10px] font-bold ${
                        isResult
                          ? "fill-amber-700 dark:fill-amber-300"
                          : isStart
                            ? "fill-indigo-700 dark:fill-indigo-300"
                            : "fill-slate-700 dark:fill-slate-300"
                      }`}
                    >
                      {i}
                    </text>
                  </g>
                );
              })}
              <circle cx="110" cy="110" r="5" fill={isDark ? "#fbbf24" : "#d97706"} />
            </svg>

            <div className="w-full sm:w-auto space-y-2 font-mono text-xs">
              <div className="lab-inset rounded-xl p-3 space-y-1.5">
                <div className="text-[10px] uppercase text-slate-500 dark:text-slate-400">
                  CONCRETE DIVISION
                </div>
                <div className="font-bold text-slate-900 dark:text-slate-100">
                  {clockA} {clockOp === "add" ? "+" : "×"} {clockB} = {clockResult.raw}
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  {clockResult.raw} = (
                  <span className="font-bold text-teal-700 dark:text-teal-300">
                    {clockResult.wraps} laps
                  </span>{" "}
                  × {clockResult.m}) +{" "}
                  <span className="font-bold text-amber-700 dark:text-amber-300">
                    {clockResult.rem}
                  </span>
                </div>
              </div>

              <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-center text-sm font-extrabold text-amber-800 dark:text-amber-200">
                ≡ {clockResult.rem} (mod {clockResult.m})
              </div>
              <div className="text-[10px] text-slate-500 dark:text-slate-400">
                Dashed ring = start ({clockResult.startPos}) · Hand = result ({clockResult.rem})
              </div>
            </div>
          </div>
        </div>

        {/* Panel 2: Interactive Modular Multiplication Circle */}
        <div className="lab-panel rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-teal-700 dark:text-teal-300">
                Modular Times-Table Chord Map
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Every chord links <span className="font-mono">i → (i × k) mod m</span>. Trace any seed node to see one concrete edge.
              </p>
            </div>
            {focusedPair && (
              <span className="rounded-lg border border-amber-500/40 bg-amber-500/12 px-2.5 py-1 font-mono text-xs font-bold text-amber-800 dark:text-amber-200">
                {focusedPair.from} × {circleMult} ≡ {focusedPair.to} (mod {circleMod})
              </span>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2.5 font-mono text-xs">
            <label className="space-y-1">
              <span className="text-teal-700 dark:text-teal-300 font-semibold">
                Mult k = {circleMult}
              </span>
              <input
                type="range"
                min={2}
                max={25}
                value={circleMult}
                onChange={(e) => setCircleMult(Number(e.target.value))}
                className="w-full accent-teal-600 dark:accent-teal-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-indigo-700 dark:text-indigo-300 font-semibold">
                Points m = {circleMod}
              </span>
              <input
                type="range"
                min={12}
                max={89}
                value={circleMod}
                onChange={(e) => setCircleMod(Number(e.target.value))}
                className="w-full accent-indigo-600 dark:accent-indigo-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-amber-700 dark:text-amber-300 font-semibold">
                Trace i = {clampedSeed}
              </span>
              <input
                type="range"
                min={0}
                max={circleMod - 1}
                value={clampedSeed}
                onChange={(e) => setFocusSeed(Number(e.target.value))}
                className="w-full accent-amber-600 dark:accent-amber-400"
              />
            </label>
          </div>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-around">
            <svg viewBox="0 0 240 240" className="h-52 w-52 shrink-0">
              <circle
                cx="120"
                cy="120"
                r="98"
                fill={isDark ? "rgba(10,15,29,0.9)" : "#ffffff"}
                stroke={isDark ? "rgba(20,184,166,0.3)" : "rgba(13,148,136,0.28)"}
                strokeWidth="1.5"
              />
              {circlePairs.map((pair) => {
                const isFocused = pair.from === clampedSeed;
                if (isFocused) return null;
                const a1 = ((pair.from / circleMod) * 360 - 90) * (Math.PI / 180);
                const a2 = ((pair.to / circleMod) * 360 - 90) * (Math.PI / 180);
                return (
                  <line
                    key={`${pair.from}-${pair.to}`}
                    x1={(120 + 95 * Math.cos(a1)).toFixed(2)}
                    y1={(120 + 95 * Math.sin(a1)).toFixed(2)}
                    x2={(120 + 95 * Math.cos(a2)).toFixed(2)}
                    y2={(120 + 95 * Math.sin(a2)).toFixed(2)}
                    stroke={isDark ? "rgba(129, 140, 248, 0.35)" : "rgba(79, 70, 229, 0.28)"}
                    strokeWidth="1"
                  />
                );
              })}

              {/* Highlighted Active Chord */}
              {focusedPair && (() => {
                const a1 = ((focusedPair.from / circleMod) * 360 - 90) * (Math.PI / 180);
                const a2 = ((focusedPair.to / circleMod) * 360 - 90) * (Math.PI / 180);
                const x1 = 120 + 95 * Math.cos(a1);
                const y1 = 120 + 95 * Math.sin(a1);
                const x2 = 120 + 95 * Math.cos(a2);
                const y2 = 120 + 95 * Math.sin(a2);
                return (
                  <g>
                    <line
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                      stroke={isDark ? "#fbbf24" : "#d97706"}
                      strokeWidth="2.8"
                    />
                    <circle cx={x1} cy={y1} r="4.5" fill={isDark ? "#818cf8" : "#4f46e5"} />
                    <circle cx={x2} cy={y2} r="4.5" fill={isDark ? "#fbbf24" : "#d97706"} />
                  </g>
                );
              })()}
            </svg>

            {focusedPair && (
              <div className="lab-inset w-full sm:w-48 rounded-xl p-3 font-mono text-xs space-y-1.5">
                <div className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                  SINGLE EDGE INSPECTOR
                </div>
                <div className="text-indigo-700 dark:text-indigo-300 font-bold">
                  Start Node i = {focusedPair.from}
                </div>
                <div className="text-slate-700 dark:text-slate-300">
                  Product: {focusedPair.from} × {circleMult} = {focusedPair.from * circleMult}
                </div>
                <div className="text-amber-700 dark:text-amber-300 font-bold">
                  Target: ≡ {focusedPair.to} (mod {circleMod})
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Panel 3: Concrete Extended Euclid Modular Inverse Stepper */}
        <div className="lab-panel rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Modular Inverse (Extended Euclid Ladder)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Solves <span className="font-mono font-semibold">a · x ≡ 1 (mod m)</span> by stripping remainders down to gcd(a, m). Essential for deriving RSA key <span className="font-mono font-semibold">d</span>!
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Value a (e.g. e)</span>
              <input
                type="text"
                value={invA}
                onChange={(e) => {
                  setInvA(e.target.value);
                  setInvStep(null);
                  setInvPlaying(false);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Modulus m (e.g. φ(n))</span>
              <input
                type="text"
                value={invM}
                onChange={(e) => {
                  setInvM(e.target.value);
                  setInvStep(null);
                  setInvPlaying(false);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>

          {inverseData ? (
            <div className="space-y-3">
              <PlaybackControls
                label="Extended Euclid"
                isPlaying={invPlaying}
                onTogglePlay={() => {
                  if (effectiveInvStep >= inverseData.steps.length) setInvStep(0);
                  setInvPlaying((p) => !p);
                }}
                onStep={() => {
                  setInvPlaying(false);
                  setInvStep((s) => {
                    const cur = s ?? inverseData.steps.length;
                    return Math.min(inverseData.steps.length, cur + 1);
                  });
                }}
                onReset={() => {
                  setInvPlaying(false);
                  setInvStep(0);
                }}
                onSeek={(s) => {
                  setInvPlaying(false);
                  setInvStep(s);
                }}
                speed={invSpeed}
                onSpeedChange={setInvSpeed}
                currentStep={effectiveInvStep}
                totalSteps={inverseData.steps.length}
              />

              {/* Concrete Result + Live Verification Checksum */}
              <div
                className={`rounded-xl border p-3 font-mono text-xs space-y-1 ${
                  inverseData.inverse !== null
                    ? "border-teal-500/40 bg-teal-500/10 text-teal-900 dark:text-teal-200"
                    : "border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-200"
                }`}
              >
                {inverseData.inverse !== null ? (
                  <>
                    <div className="flex items-center gap-1.5 font-bold">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>
                        {invA}⁻¹ ≡ {inverseData.inverse.toString()} (mod {invM})
                      </span>
                    </div>
                    <div className="text-[11px] opacity-90">
                      Proof check: ({invA} × {inverseData.inverse.toString()}) mod {invM} ={" "}
                      {(
                        mod(BigInt(invA.trim()) * inverseData.inverse, BigInt(invM.trim()))
                      ).toString()}{" "}
                      ✓
                    </div>
                  </>
                ) : (
                  <p className="font-semibold">
                    No inverse: gcd({invA}, {invM}) = {inverseData.gcd.toString()} ≠ 1
                  </p>
                )}
              </div>

              {/* Division Equations Ladder */}
              <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                {inverseData.steps.slice(0, effectiveInvStep).map((st) => {
                  const remainder = st.oldR - st.quotient * st.r;
                  return (
                    <div
                      key={st.stepIndex}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950/85"
                    >
                      <div>
                        <span className="mr-2 text-slate-400">#{st.stepIndex + 1}</span>
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          {st.oldR.toString()} ={" "}
                          <span className="text-amber-700 dark:text-amber-300">
                            {st.quotient.toString()}
                          </span>{" "}
                          × {st.r.toString()} +{" "}
                          <span className="text-teal-700 dark:text-teal-300 font-bold">
                            {remainder.toString()}
                          </span>
                        </span>
                      </div>
                      <span className="rounded bg-indigo-500/12 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                        Bézout s = {st.s.toString()}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
              Enter valid integers with m &gt; 1.
            </p>
          )}
        </div>

        {/* Panel 4: Concrete Bit-by-Bit Square-and-Multiply Pipeline */}
        <div className="lab-panel rounded-2xl p-4 space-y-4">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Fast Exponentiation · Binary Square &amp; Multiply
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Instead of multiplying <span className="font-mono">base</span> exponent times, scan the binary bits left-to-right: always <strong>Square</strong>, and <strong>Multiply</strong> only when bit = 1.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 font-mono text-xs">
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Base</span>
              <input
                type="text"
                value={expBase}
                onChange={(e) => {
                  setExpBase(e.target.value);
                  setExpStep(1);
                  setExpPlaying(false);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Exponent</span>
              <input
                type="text"
                value={expPower}
                onChange={(e) => {
                  setExpPower(e.target.value);
                  setExpStep(1);
                  setExpPlaying(false);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Modulus</span>
              <input
                type="text"
                value={expMod}
                onChange={(e) => {
                  setExpMod(e.target.value);
                  setExpStep(1);
                  setExpPlaying(false);
                }}
                className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              { label: "RSA Enc (65¹⁷ mod 3233)", b: "65", e: "17", m: "3233" },
              { label: "RSA Dec (2790²⁷⁵³ mod 3233)", b: "2790", e: "2753", m: "3233" },
              { label: "DH Demo (5²³ mod 97)", b: "5", e: "23", m: "97" },
            ].map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setExpBase(preset.b);
                  setExpPower(preset.e);
                  setExpMod(preset.m);
                  setExpStep(1);
                  setExpPlaying(false);
                }}
                className="rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 transition hover:border-amber-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
              >
                {preset.label}
              </button>
            ))}
          </div>

          {expData ? (
            <>
              <PlaybackControls
                label="Square-and-multiply"
                isPlaying={expPlaying}
                onTogglePlay={() => {
                  if (clampedExpStep >= expData.steps.length) setExpStep(0);
                  setExpPlaying((p) => !p);
                }}
                onStep={() => {
                  setExpPlaying(false);
                  setExpStep((s) => Math.min(expData.steps.length, s + 1));
                }}
                onReset={() => {
                  setExpPlaying(false);
                  setExpStep(0);
                }}
                onSeek={(s) => {
                  setExpPlaying(false);
                  setExpStep(s);
                }}
                speed={expSpeed}
                onSpeedChange={setExpSpeed}
                currentStep={clampedExpStep}
                totalSteps={expData.steps.length}
              />

              {/* Clickable Binary Bit Ribbon */}
              <div className="lab-inset rounded-xl p-3 space-y-2 font-mono text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    Binary Bits of {expPower}: tap any bit to inspect
                  </span>
                  <span className="font-extrabold text-teal-700 dark:text-teal-300">
                    Final = {expData.result.toString()}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {expData.binaryExponent.split("").map((b, idx) => {
                    const isCurrent = idx === clampedExpStep - 1;
                    const isDone = idx < clampedExpStep;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setExpPlaying(false);
                          setExpStep(idx + 1);
                        }}
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border font-bold transition ${
                          isCurrent
                            ? "scale-105 border-amber-500 bg-amber-500 text-white shadow-sm dark:text-slate-950"
                            : isDone
                              ? b === "1"
                                ? "border-teal-500/45 bg-teal-500/15 text-teal-800 dark:text-teal-200"
                                : "border-indigo-500/35 bg-indigo-500/10 text-indigo-800 dark:text-indigo-200"
                              : "border-slate-200 bg-white text-slate-400 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500"
                        }`}
                      >
                        {b}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Concrete Two-Stage Active Step Pipeline */}
              {activeExpStep && (
                <motion.div
                  key={activeExpStep.stepIndex}
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.16 }}
                  className="grid gap-2 sm:grid-cols-[1fr_auto_1fr] items-center rounded-xl border border-amber-500/35 bg-amber-500/8 p-3 font-mono text-[11px]"
                >
                  <div className="rounded-lg border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      1. SQUARE (acc²)
                    </div>
                    <div className="font-bold text-slate-900 dark:text-slate-100">
                      {activeExpStep.prevAcc.toString()}² mod {expMod} ={" "}
                      {activeExpStep.afterSquare.toString()}
                    </div>
                  </div>
                  <ArrowRight
                    className="hidden sm:block h-4 w-4 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                  <div
                    className={`rounded-lg border p-2 ${
                      activeExpStep.didMultiply
                        ? "border-teal-500/50 bg-teal-500/15 text-teal-900 dark:text-teal-200"
                        : "border-slate-200 bg-white/70 text-slate-500 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-400"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px]">
                      <span>2. MULTIPLY (bit = {activeExpStep.bit})</span>
                      <Sparkles className="h-3 w-3" aria-hidden="true" />
                    </div>
                    <div className="font-bold">
                      {activeExpStep.didMultiply
                        ? `× ${expBase} mod ${expMod} → ${activeExpStep.afterMultiply.toString()}`
                        : `Bit is 0 → Skip (${activeExpStep.afterMultiply.toString()})`}
                    </div>
                  </div>
                </motion.div>
              )}

              <div className="max-h-36 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left font-mono text-[11px]">
                  <thead className="bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-400">
                    <tr>
                      <th className="px-2 py-1.5">Bit</th>
                      <th className="px-2 py-1.5">Square (acc²)</th>
                      <th className="px-2 py-1.5">× Base?</th>
                      <th className="px-2 py-1.5">New Acc</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                    {expData.steps.slice(0, clampedExpStep).map((st) => (
                      <tr
                        key={st.stepIndex}
                        className="bg-white text-slate-800 dark:bg-slate-950/80 dark:text-slate-200"
                      >
                        <td className="px-2 py-1 font-bold text-amber-700 dark:text-amber-300">
                          {st.bit}
                        </td>
                        <td className="px-2 py-1">{st.afterSquare.toString()}</td>
                        <td className="px-2 py-1 font-semibold text-indigo-700 dark:text-indigo-300">
                          {st.didMultiply ? "Yes (bit=1)" : "Skip"}
                        </td>
                        <td className="px-2 py-1 font-bold text-teal-700 dark:text-teal-300">
                          {st.afterMultiply.toString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="rounded-xl border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
              {expState.error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
