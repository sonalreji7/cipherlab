"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  caesarBruteForce,
  caesarDecrypt,
  caesarEncrypt,
  caesarTrace,
} from "@/lib/crypto/caesar";
import {
  crackVigenere,
  estimateKeyLengthByIoC,
  indexOfCoincidence,
  kasiskiExamination,
  vigenereDecrypt,
  vigenereEncrypt,
  vigenereTrace,
} from "@/lib/crypto/vigenere";
import { LAB_STATIONS, type StationId } from "@/lib/lab/stations";
import { CipherWheel } from "./CipherWheel";
import { TabulaRectaGrid } from "./TabulaRectaGrid";
import { PrimeSieveGrid } from "./PrimeSieveGrid";
import { ModularClock } from "./ModularClock";
import { RsaFlowVisualizer } from "./RsaFlowVisualizer";
import { FrequencyBarChart } from "./FrequencyBarChart";
import { FactorRaceWorkerPanel } from "./FactorRaceWorkerPanel";
import { CipherComparisonPanel } from "./CipherComparisonPanel";
import { PlaybackControls, type PlaybackSpeed } from "./PlaybackControls";
import { ArrowRight, FlaskConical, Trophy } from "lucide-react";

function CaesarStation() {
  const [text, setText] = useState("HELLO, CipherLab!");
  const [shift, setShift] = useState(3);
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [stepIndex, setStepIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  const steps = useMemo(
    () => caesarTrace(text, shift, mode),
    [text, shift, mode]
  );
  const fullOutput = useMemo(
    () => (mode === "encrypt" ? caesarEncrypt(text, shift) : caesarDecrypt(text, shift)),
    [text, shift, mode]
  );

  const effectiveStep = Math.min(stepIndex ?? steps.length, steps.length);

  useEffect(() => {
    if (!isPlaying || effectiveStep >= steps.length) return;
    const id = window.setInterval(() => {
      setStepIndex((prev) => {
        const current = prev ?? steps.length;
        if (current + 1 >= steps.length) {
          setIsPlaying(false);
          return steps.length;
        }
        return current + 1;
      });
    }, Math.round(550 / speed));
    return () => window.clearInterval(id);
  }, [isPlaying, speed, effectiveStep, steps.length]);

  const currentStep =
    effectiveStep > 0 && effectiveStep <= steps.length
      ? steps[effectiveStep - 1]
      : null;
  const activePlain =
    currentStep?.isLetter
      ? mode === "encrypt"
        ? currentStep.alphaIndex
        : currentStep.shiftedIndex
      : null;
  const activeCipher =
    currentStep?.isLetter
      ? mode === "encrypt"
        ? currentStep.shiftedIndex
        : currentStep.alphaIndex
      : null;

  const partialOutput = steps
    .slice(0, effectiveStep)
    .map((s) => s.outputChar)
    .join("");

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
      <div className="lab-panel rounded-xl p-4 flex flex-col items-center justify-center">
        <CipherWheel
          shift={shift}
          onShiftChange={setShift}
          activePlainIndex={activePlain}
          activeCipherIndex={activeCipher}
          mode={mode}
        />
      </div>

      <div className="lab-panel rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Interactive Caesar Workbench
          </h3>
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setMode("encrypt")}
              className={`rounded-md px-3 py-1 transition ${
                mode === "encrypt"
                  ? "bg-emerald-500/20 font-semibold text-emerald-800 dark:text-emerald-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Encrypt
            </button>
            <button
              type="button"
              onClick={() => setMode("decrypt")}
              className={`rounded-md px-3 py-1 transition ${
                mode === "decrypt"
                  ? "bg-cyan-500/20 font-semibold text-cyan-800 dark:text-cyan-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Decrypt
            </button>
          </div>
        </div>

        <label className="block space-y-1.5 font-mono text-xs">
          <span className="text-slate-700 dark:text-slate-300">
            {mode === "encrypt" ? "Plaintext Input" : "Ciphertext Input"} (shifts A–Z only, preserves case &amp; punctuation)
          </span>
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
          {[
            { label: "Canonical (+3)", text: "HELLO", shift: 3, mode: "encrypt" as const },
            { label: "Attack (+7)", text: "ATTACK AT DAWN!", shift: 7, mode: "encrypt" as const },
            { label: "Wrap (+29 → +3)", text: "HELLO, CipherLab!", shift: 29, mode: "encrypt" as const },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setMode(preset.mode);
                setText(preset.text);
                setShift(preset.shift);
                setStepIndex(null);
              }}
              className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-700 transition hover:border-emerald-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <PlaybackControls
          label="Caesar trace"
          isPlaying={isPlaying}
          onTogglePlay={() => {
            if (effectiveStep >= steps.length) setStepIndex(0);
            setIsPlaying((p) => !p);
          }}
          onStep={() => {
            setIsPlaying(false);
            setStepIndex((s) => Math.min(steps.length, (s ?? steps.length) + 1));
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
          currentStep={effectiveStep}
          totalSteps={steps.length}
        />

        <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2 font-mono dark:border-slate-800 dark:bg-slate-950/90">
          <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
            <span>{mode === "encrypt" ? "CIPHERTEXT OUTPUT" : "PLAINTEXT OUTPUT"}</span>
            {currentStep && (
              <span className="font-semibold text-amber-700 dark:text-amber-300">
                {currentStep.isLetter
                  ? `${currentStep.inputChar} (${currentStep.alphaIndex}) → ${currentStep.outputChar} (${currentStep.shiftedIndex})`
                  : `Non-letter '${currentStep.inputChar}' preserved`}
              </span>
            )}
          </div>
          <p className="min-h-[2.5rem] break-words text-base font-bold text-emerald-700 dark:text-emerald-300">
            {partialOutput || (
              <span className="text-slate-400 dark:text-slate-600">
                Press Play or Step...
              </span>
            )}
          </p>
          <div className="flex items-center justify-between border-t border-slate-200 pt-1.5 text-[11px] text-slate-500 dark:border-slate-800/80">
            <span>Full result: {fullOutput}</span>
            <button
              type="button"
              onClick={() => {
                setText(fullOutput);
                setMode(mode === "encrypt" ? "decrypt" : "encrypt");
              }}
              className="font-semibold text-cyan-700 hover:underline dark:text-cyan-400"
            >
              Swap to {mode === "encrypt" ? "Decrypt" : "Encrypt"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function VigenereStation() {
  const [text, setText] = useState("ATTACKATDAWN");
  const [keyInput, setKeyInput] = useState("LEMON");
  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [stepIndex, setStepIndex] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  const computed = useMemo(() => {
    try {
      const steps = vigenereTrace(text, keyInput, mode);
      const output =
        mode === "encrypt"
          ? vigenereEncrypt(text, keyInput)
          : vigenereDecrypt(text, keyInput);
      return { steps, output, error: null };
    } catch (err) {
      return {
        steps: [],
        output: "",
        error: err instanceof Error ? err.message : "Invalid Vigenère key.",
      };
    }
  }, [text, keyInput, mode]);

  const effectiveStep = Math.min(
    stepIndex ?? computed.steps.length,
    computed.steps.length
  );

  useEffect(() => {
    if (!isPlaying || effectiveStep >= computed.steps.length) return;
    const id = window.setInterval(() => {
      setStepIndex((prev) => {
        const current = prev ?? computed.steps.length;
        if (current + 1 >= computed.steps.length) {
          setIsPlaying(false);
          return computed.steps.length;
        }
        return current + 1;
      });
    }, Math.round(600 / speed));
    return () => window.clearInterval(id);
  }, [isPlaying, speed, effectiveStep, computed.steps.length]);

  const partialOutput = computed.steps
    .slice(0, effectiveStep)
    .map((s) => s.outputChar)
    .join("");

  return (
    <div className="space-y-6">
      <div className="lab-panel rounded-xl p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
            Vigenère Polyalphabetic Cipher
          </h3>
          <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 font-mono text-xs dark:border-slate-700 dark:bg-slate-950">
            <button
              type="button"
              onClick={() => setMode("encrypt")}
              className={`rounded-md px-3 py-1 transition ${
                mode === "encrypt"
                  ? "bg-emerald-500/20 font-semibold text-emerald-800 dark:text-emerald-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Encrypt
            </button>
            <button
              type="button"
              onClick={() => setMode("decrypt")}
              className={`rounded-md px-3 py-1 transition ${
                mode === "decrypt"
                  ? "bg-cyan-500/20 font-semibold text-cyan-800 dark:text-cyan-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              Decrypt
            </button>
          </div>
        </div>

        <div className="grid gap-3 md:grid-cols-[2fr_1fr]">
          <label className="space-y-1 font-mono text-xs">
            <span className="text-slate-700 dark:text-slate-300">
              {mode === "encrypt" ? "Plaintext" : "Ciphertext"}
            </span>
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <label className="space-y-1 font-mono text-xs">
            <span className="text-slate-700 dark:text-slate-300">Keyword (A–Z)</span>
            <input
              type="text"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-amber-700 uppercase dark:border-slate-700 dark:bg-slate-950 dark:text-amber-300"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
          {[
            { label: "Vector: ATTACKATDAWN / LEMON", text: "ATTACKATDAWN", key: "LEMON" },
            { label: "Punctuation: Crypto 2026! / CIPHER", text: "Hello, Crypto 2026!", key: "CIPHER" },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setIsPlaying(false);
                setMode("encrypt");
                setText(preset.text);
                setKeyInput(preset.key);
                setStepIndex(null);
              }}
              className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-700 transition hover:border-amber-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              {preset.label}
            </button>
          ))}
        </div>

        {computed.error ? (
          <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
            {computed.error}
          </p>
        ) : (
          <>
            <PlaybackControls
              label="Vigenère Tabula Recta"
              isPlaying={isPlaying}
              onTogglePlay={() => {
                if (effectiveStep >= computed.steps.length) setStepIndex(0);
                setIsPlaying((p) => !p);
              }}
              onStep={() => {
                setIsPlaying(false);
                setStepIndex((s) =>
                  Math.min(computed.steps.length, (s ?? computed.steps.length) + 1)
                );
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
              currentStep={effectiveStep}
              totalSteps={computed.steps.length}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 font-mono text-sm dark:border-slate-800 dark:bg-slate-950">
              <span className="font-bold text-emerald-700 break-all dark:text-emerald-300">
                Output: {partialOutput || "—"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setText(computed.output);
                  setMode(mode === "encrypt" ? "decrypt" : "encrypt");
                  setStepIndex(null);
                  setIsPlaying(false);
                }}
                className="text-xs font-semibold text-cyan-700 hover:underline dark:text-cyan-400"
              >
                Swap to {mode === "encrypt" ? "Decrypt" : "Encrypt"}
              </button>
            </div>

            <TabulaRectaGrid
              steps={computed.steps}
              activeStepIndex={effectiveStep}
              mode={mode}
            />
          </>
        )}
      </div>
    </div>
  );
}

function AttacksStation() {
  const [attackText, setAttackText] = useState(
    "LXFOPVEFRNHR! Lxfopv ef rnhr. Frequency analysis and Kasiski examination reveal repeated polyalphabetic structures when enough ciphertext is intercepted."
  );
  const [vigenereCipher, setVigenereCipher] = useState(() =>
    vigenereEncrypt(
      "Cryptography connects pure number theory with practical digital security. When a repeating keyword is used in a polyalphabetic cipher, repeated English trigrams align at multiples of the key length, allowing Kasiski examination and Friedman index of coincidence to expose the period.",
      "CIPHER"
    )
  );

  const [sweepShift, setSweepShift] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);
  const [candidateLen, setCandidateLen] = useState(6);

  const caesarRanked = useMemo(() => caesarBruteForce(attackText), [attackText]);
  const sweepPreview = useMemo(
    () => caesarDecrypt(attackText, sweepShift),
    [attackText, sweepShift]
  );

  const iocValue = useMemo(() => indexOfCoincidence(vigenereCipher), [vigenereCipher]);
  const iocLengths = useMemo(
    () => estimateKeyLengthByIoC(vigenereCipher, 12),
    [vigenereCipher]
  );
  const kasiski = useMemo(() => kasiskiExamination(vigenereCipher), [vigenereCipher]);
  const vigenereCracked = useMemo(() => {
    try {
      return crackVigenere(vigenereCipher, candidateLen);
    } catch {
      return null;
    }
  }, [vigenereCipher, candidateLen]);

  useEffect(() => {
    if (!isPlaying) return;
    const id = window.setInterval(() => {
      setSweepShift((prev) => {
        if (prev >= 25) {
          setIsPlaying(false);
          return 25;
        }
        return prev + 1;
      });
    }, Math.round(450 / speed));
    return () => window.clearInterval(id);
  }, [isPlaying, speed]);

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Live Frequency Analysis + Caesar Brute Force Sweep */}
        <div className="lab-panel rounded-xl p-4 space-y-4">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
            Live Frequency Analysis &amp; Chi-Squared Sweep
          </h3>
          <textarea
            rows={3}
            value={attackText}
            onChange={(e) => setAttackText(e.target.value)}
            aria-label="Ciphertext for live frequency attack"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <PlaybackControls
            label="Caesar brute-force sweep"
            isPlaying={isPlaying}
            onTogglePlay={() => {
              if (sweepShift >= 25) setSweepShift(0);
              setIsPlaying((p) => !p);
            }}
            onStep={() => {
              setIsPlaying(false);
              setSweepShift((s) => Math.min(25, s + 1));
            }}
            onReset={() => {
              setIsPlaying(false);
              setSweepShift(0);
            }}
            onSeek={(s) => {
              setIsPlaying(false);
              setSweepShift(s);
            }}
            speed={speed}
            onSpeedChange={setSpeed}
            currentStep={sweepShift}
            totalSteps={25}
          />

          <FrequencyBarChart text={sweepPreview} height={220} />

          <div className="rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs space-y-1.5 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex flex-wrap items-center justify-between gap-2 font-semibold text-amber-700 dark:text-amber-300">
              <span>Testing Shift k = {sweepShift}</span>
              <span>Top Chi² Shift: k = {caesarRanked[0]?.shift ?? 0}</span>
            </div>
            <p className="text-slate-700 break-words dark:text-slate-300">
              {sweepPreview.slice(0, 140)}
            </p>
          </div>
        </div>

        {/* Vigenère Kasiski + IoC Cracker */}
        <div className="lab-panel rounded-xl p-4 space-y-4">
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-300">
              Vigenère Kasiski &amp; Index of Coincidence Cracker
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              English prose has IoC ≈ 0.0667; polyalphabetic ciphertext flattens toward 0.0385.
            </p>
          </div>

          <textarea
            rows={3}
            value={vigenereCipher}
            onChange={(e) => setVigenereCipher(e.target.value)}
            aria-label="Vigenère ciphertext for Kasiski and IoC analysis"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />

          <div className="grid grid-cols-2 gap-2 font-mono text-xs">
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-slate-500 dark:text-slate-400">Overall IoC</div>
              <div className="mt-0.5 text-sm font-bold text-cyan-700 dark:text-cyan-300">
                {iocValue.toFixed(4)}
              </div>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-slate-500 dark:text-slate-400">Top Kasiski Lengths</div>
              <div className="mt-0.5 text-sm font-bold text-amber-700 dark:text-amber-300">
                {kasiski.candidates
                  .slice(0, 4)
                  .map((c) => c.length)
                  .join(", ") || "Need longer text"}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
            <span className="text-slate-600 dark:text-slate-400">Test Key Length L:</span>
            {[2, 3, 4, 5, 6, 7, 8].map((len) => (
              <button
                key={len}
                type="button"
                onClick={() => setCandidateLen(len)}
                className={`rounded px-2 py-1 transition ${
                  candidateLen === len
                    ? "border border-emerald-500/40 bg-emerald-500/15 font-semibold text-emerald-800 dark:text-emerald-300"
                    : "border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400"
                }`}
              >
                {len}
              </button>
            ))}
            {iocLengths[0] && (
              <span className="ml-auto font-semibold text-cyan-700 dark:text-cyan-300">
                Best IoC L={iocLengths[0].length} ({iocLengths[0].averageIoC.toFixed(4)})
              </span>
            )}
          </div>

          {vigenereCracked && (
            <div className="rounded-lg border border-emerald-500/35 bg-white p-3 font-mono text-xs space-y-1 dark:bg-slate-950">
              <div className="font-bold text-emerald-700 dark:text-emerald-300">
                Recovered Key (L={candidateLen}): {vigenereCracked.key}
              </div>
              <p className="text-slate-700 break-words dark:text-slate-300">
                {vigenereCracked.plaintext.slice(0, 180)}
                {vigenereCracked.plaintext.length > 180 ? "…" : ""}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Web Worker Factor Search */}
      <FactorRaceWorkerPanel />
    </div>
  );
}

export function LabWorkspace() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const paramStation = searchParams.get("station") as StationId | null;

  const validIds = new Set(LAB_STATIONS.map((s) => s.id));
  const [fallbackStation, setFallbackStation] = useState<StationId>("caesar");
  const activeStation: StationId =
    paramStation && validIds.has(paramStation) ? paramStation : fallbackStation;

  const handleSelectStation = (id: StationId) => {
    setFallbackStation(id);
    router.replace(`/lab?station=${id}`, { scroll: false });
  };

  const currentMeta =
    LAB_STATIONS.find((s) => s.id === activeStation) ?? LAB_STATIONS[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Lab Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/35 bg-indigo-500/10 px-3 py-1 font-mono text-xs font-semibold text-indigo-800 dark:border-indigo-400/35 dark:text-indigo-200">
            <FlaskConical className="h-3.5 w-3.5" aria-hidden="true" />
            <span>FREE EXPLORATION LAB · NO SCORES OR TIMERS</span>
          </div>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Interactive Cryptography Workbench
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Explore all 7 stations at your own pace with play, pause, step, and speed controls.
          </p>
        </div>

        {currentMeta.missionId && (
          <Link
            href={`/game?mission=${currentMeta.missionId}`}
            className="inline-flex items-center gap-2 self-start rounded-xl border border-amber-600/35 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-900 transition hover:bg-amber-500/25 active:scale-[0.98] dark:border-amber-500/40 dark:text-amber-200"
          >
            <Trophy className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>Test Skills in Game Mission</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* Station Tabs */}
      <div
        role="tablist"
        aria-label="Cryptography lab stations"
        className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-7"
      >
        {LAB_STATIONS.map((station) => {
          const active = station.id === activeStation;
          return (
            <button
              key={station.id}
              role="tab"
              type="button"
              aria-selected={active}
              onClick={() => handleSelectStation(station.id)}
              className={`relative overflow-hidden rounded-xl border p-3 text-left transition-all duration-200 active:scale-[0.98] ${
                active
                  ? "border-indigo-500/60 shadow-[0_0_24px_rgba(99,102,241,0.18)]"
                  : "border-slate-200 bg-white/85 hover:-translate-y-0.5 hover:border-indigo-400/40 hover:bg-white dark:border-slate-800 dark:bg-slate-950/75 dark:hover:border-slate-700 dark:hover:bg-slate-900/75"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="cipherlab-station-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 bg-gradient-to-br from-indigo-500/14 via-teal-500/10 to-transparent dark:from-indigo-500/22 dark:via-teal-500/14"
                />
              )}
              <div className="relative z-10 font-mono text-[10px] font-bold uppercase text-indigo-700 dark:text-indigo-300">
                Station 0{station.number}
              </div>
              <div className="relative z-10 mt-0.5 text-xs font-bold text-slate-900 dark:text-slate-100">
                {station.title}
              </div>
              <div className="relative z-10 mt-0.5 line-clamp-2 text-[11px] text-slate-600 dark:text-slate-400">
                {station.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Station Content with smooth transition */}
      <section
        aria-label={`Station ${currentMeta.number}: ${currentMeta.title}`}
        className="lab-card rounded-2xl p-4 sm:p-6 overflow-hidden"
      >
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStation}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {activeStation === "caesar" && <CaesarStation />}
            {activeStation === "vigenere" && <VigenereStation />}
            {activeStation === "primes" && <PrimeSieveGrid />}
            {activeStation === "modular" && <ModularClock />}
            {activeStation === "rsa" && <RsaFlowVisualizer />}
            {activeStation === "attacks" && <AttacksStation />}
            {activeStation === "comparison" && <CipherComparisonPanel />}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
