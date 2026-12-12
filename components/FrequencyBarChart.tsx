"use client";

import React, { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { caesarFrequencyAnalysis } from "@/lib/crypto/caesar";
import { useTheme } from "@/lib/theme";

interface FrequencyBarChartProps {
  text: string;
  height?: number;
}

export function FrequencyBarChart({ text, height = 260 }: FrequencyBarChartProps) {
  const { theme } = useTheme();
  const isDark = theme === "dark";
  const analysis = useMemo(() => caesarFrequencyAnalysis(text), [text]);

  const data = useMemo(
    () =>
      analysis.entries.map((e) => ({
        letter: e.letter,
        Observed: Number(e.percentage.toFixed(2)),
        English: Number(e.expectedPercentage.toFixed(2)),
      })),
    [analysis]
  );

  const axisColor = isDark ? "#94a3b8" : "#475569";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-500 dark:text-slate-400">
        <span>LETTER FREQUENCY DISTRIBUTION (A–Z)</span>
        <span className="font-semibold text-emerald-700 dark:text-emerald-300">
          {analysis.totalLetters} alphabetic character(s) analyzed
        </span>
      </div>
      <div
        className="w-full rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-950/90 transition-colors"
        style={{ height }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid
              strokeDasharray="3 3"
              stroke={isDark ? "rgba(148,163,184,0.12)" : "rgba(15,23,42,0.08)"}
            />
            <XAxis
              dataKey="letter"
              stroke={axisColor}
              tick={{ fill: axisColor, fontSize: 10 }}
              interval={0}
            />
            <YAxis
              stroke={axisColor}
              tick={{ fill: axisColor, fontSize: 10 }}
              unit="%"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: isDark ? "#0b111d" : "#ffffff",
                borderColor: isDark ? "rgba(148,163,184,0.25)" : "rgba(15,23,42,0.15)",
                borderRadius: "0.5rem",
                fontSize: "12px",
                color: isDark ? "#e2e8f0" : "#0f172a",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Bar
              dataKey="Observed"
              fill={isDark ? "#06b6d4" : "#0891b2"}
              radius={[3, 3, 0, 0]}
            />
            <Bar
              dataKey="English"
              fill={isDark ? "#10b981" : "#059669"}
              radius={[3, 3, 0, 0]}
              opacity={0.8}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
