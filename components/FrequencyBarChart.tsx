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

interface FrequencyBarChartProps {
  text: string;
  height?: number;
}

export function FrequencyBarChart({ text, height = 260 }: FrequencyBarChartProps) {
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

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-slate-400">
        <span>LETTER FREQUENCY DISTRIBUTION (A–Z)</span>
        <span className="text-emerald-300">
          {analysis.totalLetters} alphabetic character(s) analyzed
        </span>
      </div>
      <div className="w-full rounded-xl border border-slate-800 bg-slate-950/90 p-3" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" />
            <XAxis
              dataKey="letter"
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              interval={0}
            />
            <YAxis
              stroke="#94a3b8"
              tick={{ fill: "#94a3b8", fontSize: 10 }}
              unit="%"
            />
            <Tooltip
              contentStyle={{
                backgroundColor: "#0b111d",
                borderColor: "rgba(148,163,184,0.25)",
                borderRadius: "0.5rem",
                fontSize: "12px",
                color: "#e2e8f0",
              }}
            />
            <Legend wrapperStyle={{ fontSize: "11px" }} />
            <Bar dataKey="Observed" fill="#06b6d4" radius={[3, 3, 0, 0]} />
            <Bar dataKey="English" fill="#10b981" radius={[3, 3, 0, 0]} opacity={0.75} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
