"use client";

import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  CIPHER_COMPARISON_TABLE,
  estimateKeySizeEffort,
} from "@/lib/crypto/comparison";
import { caesarBruteForce, caesarEncrypt } from "@/lib/crypto/caesar";
import { factorPollardRho } from "@/lib/crypto/rsa";
import { useTheme } from "@/lib/theme";
import { Gauge, Scale } from "lucide-react";

const KEY_SIZE_POINTS = [32, 64, 128, 256, 512, 1024, 2048, 3072, 4096];

export function CipherComparisonPanel() {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const [keyBits, setKeyBits] = useState(2048);
  const [measuredBenchmark, setMeasuredBenchmark] = useState<{
    caesarMs: number;
    rsa28BitMs: number;
  } | null>(null);

  const estimate = useMemo(() => estimateKeySizeEffort(keyBits), [keyBits]);

  const chartData = useMemo(
    () =>
      KEY_SIZE_POINTS.map((bits) => {
        const est = estimateKeySizeEffort(bits);
        return {
          bits: `${bits}b`,
          gnfsBits: est.rsaGnfsOpsLog2,
          shorLog10: Number(Math.log10(Math.pow(bits, 3)).toFixed(2)),
        };
      }),
    []
  );

  const runLiveMeasurement = () => {
    const t0 = performance.now();
    const ct = caesarEncrypt(
      "MEASURING LOCAL CAESAR BRUTE FORCE LATENCY IN THE BROWSER",
      11
    );
    caesarBruteForce(ct);
    const caesarMs = performance.now() - t0;

    const t1 = performance.now();
    factorPollardRho(104723n * 104729n);
    const rsa28BitMs = performance.now() - t1;

    setMeasuredBenchmark({ caesarMs, rsa28BitMs });
  };

  const axisColor = isDark ? "#94a3b8" : "#475569";

  return (
    <div className="space-y-6">
      {/* Structured Comparison Table */}
      <div className="lab-panel rounded-xl overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Scale
              className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-900 dark:text-slate-100">
              Classical vs Modern vs Post-Quantum Matrix
            </h3>
          </div>
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Key Type · Key Space · Attack · Effort
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left text-xs">
            <thead className="bg-slate-100 font-mono text-[11px] uppercase text-slate-600 dark:bg-slate-900/90 dark:text-slate-400">
              <tr>
                <th className="px-4 py-2.5">Cipher / System</th>
                <th className="px-4 py-2.5">Key Type</th>
                <th className="px-4 py-2.5">Key Space</th>
                <th className="px-4 py-2.5">Best Known Attack</th>
                <th className="px-4 py-2.5">Effort</th>
                <th className="px-4 py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/80">
              {CIPHER_COMPARISON_TABLE.map((row) => (
                <tr
                  key={row.id}
                  className="bg-white transition-colors hover:bg-slate-50 dark:bg-slate-950/60 dark:hover:bg-slate-900/60"
                >
                  <td className="px-4 py-3 font-semibold text-slate-900 dark:text-slate-100">
                    <div>{row.name}</div>
                    <div className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                      {row.era}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {row.keyType}
                  </td>
                  <td className="px-4 py-3 font-mono text-cyan-700 dark:text-cyan-300">
                    <div>{row.keySpaceFormula}</div>
                    <div className="text-[10px] text-slate-500 dark:text-slate-400">
                      {row.exampleKeySpace}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700 dark:text-slate-300">
                    {row.primaryAttack}
                  </td>
                  <td className="px-4 py-3 font-mono text-amber-700 dark:text-amber-300">
                    {row.asymptoticEffort}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${
                        row.status === "Broken"
                          ? "border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                          : row.status === "Educational Only"
                            ? "border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                            : row.status === "Secure (Classical)"
                              ? "border-cyan-500/40 bg-cyan-500/10 text-cyan-800 dark:text-cyan-300"
                              : "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300"
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Key-Size Slider + Measured vs Estimated Timings */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="lab-panel rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                RSA Key-Size Effort Slider
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Drag modulus bit length to compare analytical attack effort vs local browser measurements.
              </p>
            </div>
            <span className="rounded-md border border-amber-500/40 bg-amber-500/15 px-2.5 py-1 font-mono text-sm font-bold text-amber-800 dark:text-amber-300">
              {keyBits}-bit
            </span>
          </div>

          <input
            type="range"
            min={32}
            max={4096}
            step={32}
            value={keyBits}
            aria-label="RSA key size in bits"
            onChange={(e) => setKeyBits(Number(e.target.value))}
            className="w-full accent-amber-600 dark:accent-amber-400"
          />

          <div className="grid gap-2.5 sm:grid-cols-2 font-mono text-xs">
            <div className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-[10px] font-semibold uppercase text-amber-700 dark:text-amber-400">
                ESTIMATED (Analytical · 10¹² ops/s)
              </div>
              <div className="mt-1 font-bold text-slate-900 dark:text-slate-100">
                {estimate.rsaEstimatedClassicalTime}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                GNFS Work Factor: ~2^{estimate.rsaGnfsOpsLog2} ops
              </div>
            </div>

            <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-3">
              <div className="text-[10px] font-semibold uppercase text-rose-700 dark:text-rose-300">
                ESTIMATED (Quantum · Shor&apos;s)
              </div>
              <div className="mt-1 font-bold text-rose-800 dark:text-rose-200">
                {estimate.shorsQuantumEffort}
              </div>
              <div className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                Polynomial scaling breaks large RSA
              </div>
            </div>
          </div>

          {/* Live Measured Timing Section */}
          <div className="rounded-xl border border-emerald-500/35 bg-white p-3.5 space-y-2.5 dark:bg-slate-950/90">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 font-mono text-xs">
                <Gauge
                  className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                  MEASURED (Live Local Browser Benchmark)
                </span>
              </div>
              <button
                type="button"
                onClick={runLiveMeasurement}
                className="rounded-lg border border-emerald-600/35 bg-emerald-500/15 px-3 py-1 font-mono text-xs font-semibold text-emerald-800 transition hover:bg-emerald-500/25 active:scale-[0.98] dark:border-emerald-500/40 dark:text-emerald-200"
              >
                Measure Now
              </button>
            </div>
            {measuredBenchmark ? (
              <div className="grid grid-cols-2 gap-2 font-mono text-xs">
                <div className="rounded bg-slate-100 p-2 dark:bg-slate-900">
                  <div className="text-slate-500 dark:text-slate-400">Caesar (26 shifts)</div>
                  <div className="font-bold text-emerald-700 dark:text-emerald-300">
                    {measuredBenchmark.caesarMs.toFixed(3)} ms (Measured)
                  </div>
                </div>
                <div className="rounded bg-slate-100 p-2 dark:bg-slate-900">
                  <div className="text-slate-500 dark:text-slate-400">
                    RSA 34-bit Pollard Rho
                  </div>
                  <div className="font-bold text-cyan-700 dark:text-cyan-300">
                    {measuredBenchmark.rsa28BitMs.toFixed(2)} ms (Measured)
                  </div>
                </div>
              </div>
            ) : (
              <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Click &quot;Measure Now&quot; to time real Caesar brute-force and 34-bit RSA factoring on your CPU.
              </p>
            )}
          </div>
        </div>

        {/* Scaling Chart */}
        <div className="lab-panel rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
              Classical Security Bits (GNFS Estimate) vs Key Size
            </h3>
            <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
              ESTIMATED
            </span>
          </div>
          <div className="h-64 w-full rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-800 dark:bg-slate-950/90">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={isDark ? "rgba(148,163,184,0.12)" : "rgba(15,23,42,0.08)"}
                />
                <XAxis
                  dataKey="bits"
                  stroke={axisColor}
                  tick={{ fill: axisColor, fontSize: 11 }}
                />
                <YAxis stroke={axisColor} tick={{ fill: axisColor, fontSize: 11 }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: isDark ? "#0b111d" : "#ffffff",
                    borderColor: isDark ? "rgba(148,163,184,0.25)" : "rgba(15,23,42,0.15)",
                    borderRadius: "0.5rem",
                    fontSize: "12px",
                    color: isDark ? "#e2e8f0" : "#0f172a",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="gnfsBits"
                  name="GNFS Security (bits)"
                  stroke={isDark ? "#06b6d4" : "#0891b2"}
                  fill={isDark ? "rgba(6,182,212,0.22)" : "rgba(8,145,178,0.18)"}
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Notice how RSA-2048 yields ~112 bits of classical security, whereas classical Caesar remains fixed at ~4.7 bits (26 keys) regardless of message length.
          </p>
        </div>
      </div>
    </div>
  );
}
