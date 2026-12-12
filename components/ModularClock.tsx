"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  mod,
  modInverse,
  modPowWithSteps,
  modularMultiplicationPairs,
} from "@/lib/crypto/numberTheory";
import { useTheme } from "@/lib/theme";
import { PlaybackControls, type PlaybackSpeed } from "./PlaybackControls";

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

  // 3. Modular Inverse Stepper state
  const [invA, setInvA] = useState("17");
  const [invM, setInvM] = useState("3120");
  const [invStep, setInvStep] = useState<number | null>(null);

  // 4. Square-and-Multiply Fast Exponentiation Stepper state
  const [expBase, setExpBase] = useState("65");
  const [expPower, setExpPower] = useState("17");
  const [expMod, setExpMod] = useState("3233");
  const [expStep, setExpStep] = useState(0);
  const [expPlaying, setExpPlaying] = useState(false);
  const [expSpeed, setExpSpeed] = useState<PlaybackSpeed>(1);

  const clockResult = useMemo(() => {
    const m = Math.max(2, clockMod);
    const raw = clockOp === "add" ? clockA + clockB : clockA * clockB;
    const rem = Number(mod(BigInt(raw), BigInt(m)));
    const wraps = Math.floor(raw / m);
    return { m, raw, rem, wraps };
  }, [clockMod, clockA, clockB, clockOp]);

  const circlePairs = useMemo(
    () => modularMultiplicationPairs(circleMult, circleMod),
    [circleMult, circleMod]
  );

  const inverseData = useMemo(() => {
    if (!/^-?\d+$/.test(invA.trim()) || !/^\d+$/.test(invM.trim())) {
      return null;
    }
    const a = BigInt(invA.trim());
    const m = BigInt(invM.trim());
    if (m <= 1n) return null;
    return modInverse(a, m);
  }, [invA, invM]);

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

  const effectiveInvStep = inverseData
    ? Math.min(invStep ?? inverseData.steps.length, inverseData.steps.length)
    : 0;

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

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Panel 1: Number Clock */}
        <div className="lab-panel rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                Modular Clock (ℤ_{clockResult.m})
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Arithmetic wraps around the clock every {clockResult.m} steps.
              </p>
            </div>
            <div className="flex gap-1">
              {(["add", "mul"] as const).map((op) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => setClockOp(op)}
                  className={`rounded px-2.5 py-1 font-mono text-xs transition ${
                    clockOp === op
                      ? "border border-amber-500/40 bg-amber-500/15 font-semibold text-amber-800 dark:text-amber-300"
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
              <span className="text-slate-600 dark:text-slate-400">a = {clockA}</span>
              <input
                type="range"
                min={0}
                max={30}
                value={clockA}
                onChange={(e) => setClockA(Number(e.target.value))}
                className="w-full accent-emerald-600 dark:accent-emerald-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">b = {clockB}</span>
              <input
                type="range"
                min={0}
                max={30}
                value={clockB}
                onChange={(e) => setClockB(Number(e.target.value))}
                className="w-full accent-cyan-600 dark:accent-cyan-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">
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

          <div className="flex flex-col items-center gap-2 sm:flex-row sm:justify-around">
            <svg viewBox="0 0 220 220" className="h-48 w-48 shrink-0">
              <circle
                cx="110"
                cy="110"
                r="86"
                fill={isDark ? "rgba(15,23,42,0.75)" : "rgba(255,255,255,0.95)"}
                stroke={isDark ? "rgba(148,163,184,0.25)" : "rgba(15,23,42,0.16)"}
                strokeWidth="1.5"
              />
              {Array.from({ length: clockResult.m }, (_, i) => {
                const angle = ((i / clockResult.m) * 360 - 90) * (Math.PI / 180);
                const x = 110 + 70 * Math.cos(angle);
                const y = 110 + 70 * Math.sin(angle);
                const isResult = i === clockResult.rem;
                return (
                  <g key={i}>
                    {isResult && (
                      <>
                        <line
                          x1="110"
                          y1="110"
                          x2={x}
                          y2={y}
                          stroke={isDark ? "#f59e0b" : "#d97706"}
                          strokeWidth="2.5"
                        />
                        <circle
                          cx={x}
                          cy={y}
                          r="12"
                          fill={isDark ? "rgba(245,158,11,0.25)" : "rgba(245,158,11,0.2)"}
                          stroke={isDark ? "#f59e0b" : "#d97706"}
                          strokeWidth="1.5"
                        />
                      </>
                    )}
                    <text
                      x={x}
                      y={y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      className={`font-mono text-[10px] font-bold ${
                        isResult
                          ? "fill-amber-700 dark:fill-amber-300"
                          : "fill-slate-700 dark:fill-slate-300"
                      }`}
                    >
                      {i}
                    </text>
                  </g>
                );
              })}
              <circle cx="110" cy="110" r="4" fill={isDark ? "#f59e0b" : "#d97706"} />
            </svg>

            <div className="space-y-1.5 font-mono text-xs">
              <p className="text-slate-700 dark:text-slate-300">
                Raw: {clockA} {clockOp === "add" ? "+" : "×"} {clockB} ={" "}
                <span className="font-semibold text-cyan-700 dark:text-cyan-300">
                  {clockResult.raw}
                </span>
              </p>
              <p className="text-slate-700 dark:text-slate-300">
                Full wraps:{" "}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {clockResult.wraps}
                </span>
              </p>
              <p className="text-base font-bold text-amber-700 dark:text-amber-300">
                ≡ {clockResult.rem} (mod {clockResult.m})
              </p>
            </div>
          </div>
        </div>

        {/* Panel 2: Modular Multiplication Circle */}
        <div className="lab-panel rounded-xl p-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
              Modular Multiplication Circle
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Draws chord i → (i × k) mod m. Prime moduli and generators create crisp modular envelopes.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">
                Multiplier k = {circleMult}
              </span>
              <input
                type="range"
                min={2}
                max={25}
                value={circleMult}
                onChange={(e) => setCircleMult(Number(e.target.value))}
                className="w-full accent-cyan-600 dark:accent-cyan-400"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">
                Points m = {circleMod}
              </span>
              <input
                type="range"
                min={12}
                max={97}
                value={circleMod}
                onChange={(e) => setCircleMod(Number(e.target.value))}
                className="w-full accent-emerald-600 dark:accent-emerald-400"
              />
            </label>
          </div>

          <div className="flex justify-center">
            <svg viewBox="0 0 240 240" className="h-52 w-52">
              <circle
                cx="120"
                cy="120"
                r="98"
                fill={isDark ? "rgba(8,13,22,0.9)" : "rgba(255,255,255,0.95)"}
                stroke={isDark ? "rgba(6,182,212,0.3)" : "rgba(14,116,144,0.28)"}
                strokeWidth="1.2"
              />
              {circlePairs.map((pair) => {
                const a1 = ((pair.from / circleMod) * 360 - 90) * (Math.PI / 180);
                const a2 = ((pair.to / circleMod) * 360 - 90) * (Math.PI / 180);
                return (
                  <line
                    key={`${pair.from}-${pair.to}`}
                    x1={(120 + 96 * Math.cos(a1)).toFixed(2)}
                    y1={(120 + 96 * Math.sin(a1)).toFixed(2)}
                    x2={(120 + 96 * Math.cos(a2)).toFixed(2)}
                    y2={(120 + 96 * Math.sin(a2)).toFixed(2)}
                    stroke={isDark ? "rgba(16, 185, 129, 0.45)" : "rgba(5, 150, 105, 0.45)"}
                    strokeWidth="1"
                  />
                );
              })}
            </svg>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Panel 3: Extended Euclid Modular Inverse Stepper */}
        <div className="lab-panel rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Modular Inverse (Extended Euclid)
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Solves a · x ≡ 1 (mod m) via Bézout&apos;s identity a·x + m·y = gcd(a, m).
              </p>
            </div>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() =>
                  setInvStep((s) => {
                    if (!inverseData) return 0;
                    const current = s ?? inverseData.steps.length;
                    return Math.min(inverseData.steps.length, current + 1);
                  })
                }
                className="rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-700 hover:border-slate-400 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:border-slate-500"
              >
                Step
              </button>
              <button
                type="button"
                onClick={() => setInvStep(0)}
                className="rounded border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs text-slate-600 hover:text-slate-900 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400 dark:hover:text-slate-200"
              >
                Reset
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 font-mono text-xs">
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Value a</span>
              <input
                type="text"
                value={invA}
                onChange={(e) => {
                  setInvA(e.target.value);
                  setInvStep(null);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Modulus m</span>
              <input
                type="text"
                value={invM}
                onChange={(e) => {
                  setInvM(e.target.value);
                  setInvStep(null);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>

          {inverseData ? (
            <div className="space-y-2.5">
              <div className="rounded-lg border border-slate-200 bg-white p-2.5 font-mono text-xs dark:border-slate-800 dark:bg-slate-950">
                {inverseData.inverse !== null ? (
                  <p className="text-emerald-700 dark:text-emerald-300">
                    Inverse exists:{" "}
                    <span className="font-bold">
                      {invA}⁻¹ ≡ {inverseData.inverse.toString()} (mod {invM})
                    </span>
                  </p>
                ) : (
                  <p className="text-rose-700 dark:text-rose-300">
                    No inverse: gcd({invA}, {invM}) = {inverseData.gcd.toString()} ≠ 1
                  </p>
                )}
              </div>

              <div className="max-h-48 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left font-mono text-[11px]">
                  <thead className="bg-slate-100 text-slate-600 dark:bg-slate-900 dark:text-slate-400">
                    <tr>
                      <th className="px-2 py-1.5">Step</th>
                      <th className="px-2 py-1.5">q</th>
                      <th className="px-2 py-1.5">old_r → r</th>
                      <th className="px-2 py-1.5">s</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800/70">
                    {inverseData.steps.slice(0, effectiveInvStep).map((st) => (
                      <tr
                        key={st.stepIndex}
                        className="bg-white text-slate-800 dark:bg-slate-950/70 dark:text-slate-200"
                      >
                        <td className="px-2 py-1 text-slate-400 dark:text-slate-500">
                          {st.stepIndex + 1}
                        </td>
                        <td className="px-2 py-1 font-semibold text-amber-700 dark:text-amber-300">
                          {st.quotient.toString()}
                        </td>
                        <td className="px-2 py-1">
                          {st.oldR.toString()} → {st.r.toString()}
                        </td>
                        <td className="px-2 py-1 font-semibold text-cyan-700 dark:text-cyan-300">
                          {st.s.toString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p className="text-xs text-rose-700 dark:text-rose-300">
              Enter valid integers with m &gt; 1.
            </p>
          )}
        </div>

        {/* Panel 4: Fast Exponentiation (Square-and-Multiply) Stepper */}
        <div className="lab-panel rounded-xl p-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Fast Exponentiation (Square &amp; Multiply)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Computes base^exp mod n in O(log exp) steps by scanning bits of the exponent.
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
                  setExpStep(0);
                  setExpPlaying(false);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Exponent</span>
              <input
                type="text"
                value={expPower}
                onChange={(e) => {
                  setExpPower(e.target.value);
                  setExpStep(0);
                  setExpPlaying(false);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Modulus</span>
              <input
                type="text"
                value={expMod}
                onChange={(e) => {
                  setExpMod(e.target.value);
                  setExpStep(0);
                  setExpPlaying(false);
                }}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
                    setExpStep(0);
                    setExpPlaying(false);
                  }}
                  className="rounded border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-700 transition hover:border-amber-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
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
                  if (expStep >= expData.steps.length) setExpStep(0);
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
                speed={expSpeed}
                onSpeedChange={setExpSpeed}
                currentStep={expStep}
                totalSteps={expData.steps.length}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs dark:border-slate-800 dark:bg-slate-950">
                <span className="text-slate-700 dark:text-slate-300">
                  Binary exponent:{" "}
                  <span className="font-semibold text-amber-700 dark:text-amber-300">
                    {expData.binaryExponent}
                  </span>
                </span>
                <span className="font-bold text-emerald-700 dark:text-emerald-300">
                  Result: {expData.result.toString()}
                </span>
              </div>

              <div className="max-h-44 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-800">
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
                    {expData.steps.slice(0, expStep).map((st) => (
                      <tr
                        key={st.stepIndex}
                        className="bg-white text-slate-800 dark:bg-slate-950/80 dark:text-slate-200"
                      >
                        <td className="px-2 py-1 font-bold text-amber-700 dark:text-amber-300">
                          {st.bit}
                        </td>
                        <td className="px-2 py-1">{st.afterSquare.toString()}</td>
                        <td className="px-2 py-1 font-semibold text-cyan-700 dark:text-cyan-300">
                          {st.didMultiply ? "Yes (bit=1)" : "Skip"}
                        </td>
                        <td className="px-2 py-1 font-bold text-emerald-700 dark:text-emerald-300">
                          {st.afterMultiply.toString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
              {expState.error}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
