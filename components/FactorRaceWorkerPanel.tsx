"use client";

import React, { useEffect, useRef, useState } from "react";
import type {
  FactorWorkerRequest,
  FactorWorkerResponse,
} from "@/lib/workers/factor.worker";
import { Cpu, Play, Square, Zap } from "lucide-react";

interface FactorRaceWorkerPanelProps {
  initialModulus?: string;
  onFactored?: (p: string, q: string) => void;
}

const PRESETS = [
  { label: "12-bit (3233)", value: "3233" },
  { label: "28-bit (104723×104729)", value: "10967535067" },
  { label: "36-bit (33554393×104729)", value: "3514118024597" },
  { label: "44-bit (16777213×1048573)", value: "17592131637049" },
];

export function FactorRaceWorkerPanel({
  initialModulus = "10967535067",
  onFactored,
}: FactorRaceWorkerPanelProps) {
  const [modulusInput, setModulusInput] = useState(initialModulus);
  const [running, setRunning] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string>("Idle — ready to launch Web Worker.");
  const [result, setResult] = useState<FactorWorkerResponse | null>(null);
  const workerRef = useRef<Worker | null>(null);
  const reqIdRef = useRef(0);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
    };
  }, []);

  const stopWorker = () => {
    if (workerRef.current) {
      workerRef.current.terminate();
      workerRef.current = null;
    }
    setRunning(false);
    setStatusMsg("Factor search cancelled by user.");
  };

  const startFactorSearch = (method: FactorWorkerRequest["method"] = "both") => {
    const clean = modulusInput.trim();
    if (!/^\d+$/.test(clean)) {
      setStatusMsg("Enter a valid positive integer modulus n.");
      return;
    }

    workerRef.current?.terminate();
    const worker = new Worker(
      new URL("../lib/workers/factor.worker.ts", import.meta.url)
    );
    workerRef.current = worker;

    const id = ++reqIdRef.current;
    setRunning(true);
    setResult(null);
    setStatusMsg("Launching background Web Worker...");

    worker.onmessage = (event: MessageEvent<FactorWorkerResponse>) => {
      const data = event.data;
      if (data.id !== id) return;
      if (data.status === "progress") {
        setStatusMsg(data.message ?? "Working...");
      } else if (data.status === "error") {
        setRunning(false);
        setStatusMsg(data.message ?? "Factoring error.");
      } else if (data.status === "done") {
        setRunning(false);
        setResult(data);
        const found = data.rho?.p ? data.rho : data.trial;
        if (found?.p && found?.q) {
          setStatusMsg(`Factored ${clean} = ${found.p} × ${found.q}`);
          onFactored?.(found.p, found.q);
        } else {
          setStatusMsg(
            found?.note ?? "Iteration budget reached without finding a factor."
          );
        }
      }
    };

    worker.onerror = (err) => {
      setRunning(false);
      setStatusMsg(err.message || "Web Worker execution failed.");
    };

    worker.postMessage({
      id,
      modulus: clean,
      method,
    } satisfies FactorWorkerRequest);
  };

  return (
    <div className="lab-panel rounded-xl p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Cpu className="h-5 w-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300">
              Web Worker Factor Search (Trial Division vs Pollard&apos;s Rho)
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Executes off the main thread so the UI stays responsive while attacking RSA moduli.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-cyan-600/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-cyan-800 dark:border-cyan-500/30 dark:text-cyan-300">
          MEASURED BROWSER TIMING
        </span>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            inputMode="numeric"
            value={modulusInput}
            onChange={(e) => setModulusInput(e.target.value)}
            aria-label="Composite modulus n to factor"
            className="min-w-[220px] flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {!running ? (
            <button
              type="button"
              onClick={() => startFactorSearch("both")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-600/35 bg-rose-500/15 px-4 py-2 font-mono text-xs font-semibold text-rose-800 transition hover:bg-rose-500/25 active:scale-[0.98] dark:border-rose-500/40 dark:bg-rose-500/20 dark:text-rose-200"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              Run Factor Race
            </button>
          ) : (
            <button
              type="button"
              onClick={stopWorker}
              className="inline-flex items-center gap-1.5 rounded-lg border border-amber-600/35 bg-amber-500/15 px-4 py-2 font-mono text-xs font-semibold text-amber-800 transition hover:bg-amber-500/25 active:scale-[0.98] dark:border-amber-500/40 dark:bg-amber-500/20 dark:text-amber-200"
            >
              <Square className="h-3.5 w-3.5" aria-hidden="true" />
              Stop Worker
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {PRESETS.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => setModulusInput(preset.value)}
              className="rounded border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-700 transition hover:border-rose-500/40 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div
        aria-live="polite"
        className="rounded-lg border border-slate-200 bg-white px-3 py-2 font-mono text-xs text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"
      >
        {statusMsg}
      </div>

      {result && (
        <div className="grid gap-3 sm:grid-cols-2">
          {result.rho && (
            <div className="rounded-xl border border-emerald-500/35 bg-white p-3 font-mono text-xs space-y-1 dark:bg-slate-950/90">
              <div className="flex items-center justify-between font-bold text-emerald-700 dark:text-emerald-300">
                <span className="flex items-center gap-1">
                  <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                  Pollard&apos;s Rho
                </span>
                <span>{result.rho.durationMs.toFixed(2)} ms</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Factors:{" "}
                {result.rho.p && result.rho.q
                  ? `${result.rho.p} × ${result.rho.q}`
                  : result.rho.note ?? "Not found"}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Iterations: {result.rho.iterations.toLocaleString()}
              </p>
            </div>
          )}

          {result.trial && (
            <div className="rounded-xl border border-amber-500/35 bg-white p-3 font-mono text-xs space-y-1 dark:bg-slate-950/90">
              <div className="flex items-center justify-between font-bold text-amber-700 dark:text-amber-300">
                <span>Trial Division</span>
                <span>{result.trial.durationMs.toFixed(2)} ms</span>
              </div>
              <p className="text-slate-700 dark:text-slate-300">
                Factors:{" "}
                {result.trial.p && result.trial.q
                  ? `${result.trial.p} × ${result.trial.q}`
                  : result.trial.note ?? "Not found"}
              </p>
              <p className="text-slate-500 dark:text-slate-400">
                Iterations: {result.trial.iterations.toLocaleString()}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
