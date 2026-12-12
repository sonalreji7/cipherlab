"use client";

import React, { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { caesarDecrypt } from "@/lib/crypto/caesar";
import { vigenereDecrypt, vigenereTrace } from "@/lib/crypto/vigenere";
import { modInverse, modPow } from "@/lib/crypto/numberTheory";
import {
  BADGES,
  CAESAR_MISSION_CIPHERTEXT,
  EVES_HEIST_VECTOR,
  EXHIBITION_DURATION_SEC,
  MISSIONS,
  VIGENERE_MISSION_CIPHERTEXT,
  calculateMissionScore,
  computeEarnedBadges,
  computeRank,
  computeStars,
  verifyCaesarMission,
  verifyEvesHeistMission,
  verifyPrimeForgeMission,
  verifyTwoKeysMission,
  verifyVigenereMission,
  type LeaderboardEntry,
  type MissionId,
  type MissionProgress,
} from "@/lib/game/missions";
import { CipherWheel } from "./CipherWheel";
import { TabulaRectaGrid } from "./TabulaRectaGrid";
import { PrimeSieveGrid } from "./PrimeSieveGrid";
import { FrequencyBarChart } from "./FrequencyBarChart";
import { FactorRaceWorkerPanel } from "./FactorRaceWorkerPanel";
import {
  Award,
  CheckCircle2,
  Clock,
  FlaskConical,
  HelpCircle,
  Play,
  RotateCcw,
  Star,
  Trophy,
} from "lucide-react";

const STORAGE_PROGRESS_KEY = "cipherlab_game_progress_v1";
const STORAGE_LEADERBOARD_KEY = "cipherlab_exhibition_leaderboard_v1";

function createInitialProgress(): Record<MissionId, MissionProgress> {
  return {
    "caesar-gate": { completed: false, bestScore: 0, stars: 0, hintsUsed: 0 },
    "vigenere-vault": { completed: false, bestScore: 0, stars: 0, hintsUsed: 0 },
    "prime-forge": { completed: false, bestScore: 0, stars: 0, hintsUsed: 0 },
    "two-keys": { completed: false, bestScore: 0, stars: 0, hintsUsed: 0 },
    "eves-heist": { completed: false, bestScore: 0, stars: 0, hintsUsed: 0 },
  };
}

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function subscribeStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener("cipherlab-storage", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("cipherlab-storage", callback);
  };
}

export function GameWorkspace() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const paramMission = searchParams.get("mission") as MissionId | null;

  const validMissions = new Set(MISSIONS.map((m) => m.id));
  const [fallbackMissionId, setFallbackMissionId] =
    useState<MissionId>("caesar-gate");
  const activeMissionId: MissionId =
    paramMission && validMissions.has(paramMission)
      ? paramMission
      : fallbackMissionId;

  const rawProgressJson = useSyncExternalStore(
    subscribeStorage,
    () => window.localStorage.getItem(STORAGE_PROGRESS_KEY),
    () => null
  );
  const rawLeaderboardJson = useSyncExternalStore(
    subscribeStorage,
    () => window.localStorage.getItem(STORAGE_LEADERBOARD_KEY),
    () => null
  );

  const progress = useMemo<Record<MissionId, MissionProgress>>(() => {
    if (!rawProgressJson) return createInitialProgress();
    try {
      return { ...createInitialProgress(), ...JSON.parse(rawProgressJson) };
    } catch {
      return createInitialProgress();
    }
  }, [rawProgressJson]);

  const leaderboard = useMemo<LeaderboardEntry[]>(() => {
    if (!rawLeaderboardJson) return [];
    try {
      return JSON.parse(rawLeaderboardJson);
    } catch {
      return [];
    }
  }, [rawLeaderboardJson]);

  const [revealedHints, setRevealedHints] = useState<Record<MissionId, number>>({
    "caesar-gate": 0,
    "vigenere-vault": 0,
    "prime-forge": 0,
    "two-keys": 0,
    "eves-heist": 0,
  });
  const [wrongAttempts, setWrongAttempts] = useState<Record<MissionId, number>>({
    "caesar-gate": 0,
    "vigenere-vault": 0,
    "prime-forge": 0,
    "two-keys": 0,
    "eves-heist": 0,
  });
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const [exhibitionActive, setExhibitionActive] = useState(false);
  const [exhibitionSecondsLeft, setExhibitionSecondsLeft] = useState(
    EXHIBITION_DURATION_SEC
  );
  const [exhibitionScore, setExhibitionScore] = useState(0);
  const [exhibitionCleared, setExhibitionCleared] = useState<MissionId[]>([]);
  const [callsign, setCallsign] = useState("AGENT-01");

  const [caesarShift, setCaesarShift] = useState(0);
  const [caesarAnswer, setCaesarAnswer] = useState("");

  const [vigKeyGuess, setVigKeyGuess] = useState("AAAA");
  const [vigPlainGuess, setVigPlainGuess] = useState("");

  const [carmichaelChoice, setCarmichaelChoice] = useState("61");
  const [forgeP, setForgeP] = useState("53");
  const [forgeQ, setForgeQ] = useState("61");

  const [twoKeysD, setTwoKeysD] = useState("");
  const [twoKeysM, setTwoKeysM] = useState("");

  const [heistP, setHeistP] = useState("");
  const [heistQ, setHeistQ] = useState("");
  const [heistM, setHeistM] = useState("");

  useEffect(() => {
    if (!exhibitionActive) return;
    const id = window.setInterval(() => {
      setExhibitionSecondsLeft((prev) => {
        if (prev <= 1) {
          setExhibitionActive(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [exhibitionActive]);

  const saveProgress = (next: Record<MissionId, MissionProgress>) => {
    try {
      window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("cipherlab-storage"));
    } catch {
      // ignore quota errors
    }
  };

  const saveLeaderboard = (next: LeaderboardEntry[]) => {
    try {
      window.localStorage.setItem(STORAGE_LEADERBOARD_KEY, JSON.stringify(next));
      window.dispatchEvent(new Event("cipherlab-storage"));
    } catch {
      // ignore quota errors
    }
  };

  const totalScore = useMemo(
    () => Object.values(progress).reduce((sum, p) => sum + p.bestScore, 0),
    [progress]
  );
  const completedCount = useMemo(
    () => Object.values(progress).filter((p) => p.completed).length,
    [progress]
  );
  const rank = computeRank(totalScore, completedCount);
  const earnedBadges = useMemo(
    () => computeEarnedBadges(progress, leaderboard.length),
    [progress, leaderboard.length]
  );

  const activeMission =
    MISSIONS.find((m) => m.id === activeMissionId) ?? MISSIONS[0];

  const handleSelectMission = (id: MissionId) => {
    setFallbackMissionId(id);
    setFeedback(null);
    router.replace(`/game?mission=${id}`, { scroll: false });
  };

  const handleBuyHint = () => {
    const count = revealedHints[activeMissionId];
    if (count >= activeMission.hints.length) return;
    setRevealedHints((prev) => ({
      ...prev,
      [activeMissionId]: count + 1,
    }));
  };

  const recordMissionWin = (missionId: MissionId) => {
    const def = MISSIONS.find((m) => m.id === missionId)!;
    const hintsCount = revealedHints[missionId];
    const hintCostSpent = def.hints
      .slice(0, hintsCount)
      .reduce((acc, h) => acc + h.cost, 0);
    const earned = calculateMissionScore(
      def.maxPoints,
      hintCostSpent,
      wrongAttempts[missionId]
    );
    const stars = computeStars(earned);

    const prevEntry = progress[missionId];
    const updated: Record<MissionId, MissionProgress> = {
      ...progress,
      [missionId]: {
        completed: true,
        bestScore: Math.max(prevEntry.bestScore, earned),
        stars: Math.max(prevEntry.stars, stars) as 0 | 1 | 2 | 3,
        hintsUsed: prevEntry.completed
          ? Math.min(prevEntry.hintsUsed, hintsCount)
          : hintsCount,
      },
    };
    saveProgress(updated);

    if (exhibitionActive && !exhibitionCleared.includes(missionId)) {
      setExhibitionScore((s) => s + earned);
      setExhibitionCleared((prev) => [...prev, missionId]);
    }

    setFeedback({
      ok: true,
      text: `Mission cleared! Awarded ${earned} pts (${stars}★).`,
    });
  };

  const recordMissionFail = (missionId: MissionId, reason: string) => {
    setWrongAttempts((prev) => ({
      ...prev,
      [missionId]: prev[missionId] + 1,
    }));
    setFeedback({ ok: false, text: reason });
  };

  const startExhibition = () => {
    setExhibitionSecondsLeft(EXHIBITION_DURATION_SEC);
    setExhibitionScore(0);
    setExhibitionCleared([]);
    setExhibitionActive(true);
    setFeedback({
      ok: true,
      text: "3-Minute Exhibition Mode started! Clear as many missions as possible before 00:00.",
    });
  };

  const saveExhibitionRun = () => {
    const cleanName = callsign.trim() || "AGENT";
    const entry: LeaderboardEntry = {
      id: `${Date.now()}`,
      callsign: cleanName.slice(0, 18),
      score: exhibitionScore,
      missionsCleared: exhibitionCleared.length,
      timeRemainingSec: exhibitionSecondsLeft,
      recordedAt: new Date().toLocaleDateString(),
    };
    const next = [...leaderboard, entry]
      .sort((a, b) => b.score - a.score || b.timeRemainingSec - a.timeRemainingSec)
      .slice(0, 10);
    saveLeaderboard(next);
    setExhibitionActive(false);
    setFeedback({
      ok: true,
      text: `Saved ${entry.callsign} (${entry.score} pts) to the exhibition leaderboard.`,
    });
  };

  const resetAllGameData = () => {
    const fresh = createInitialProgress();
    saveProgress(fresh);
    saveLeaderboard([]);
    setRevealedHints({
      "caesar-gate": 0,
      "vigenere-vault": 0,
      "prime-forge": 0,
      "two-keys": 0,
      "eves-heist": 0,
    });
    setWrongAttempts({
      "caesar-gate": 0,
      "vigenere-vault": 0,
      "prime-forge": 0,
      "two-keys": 0,
      "eves-heist": 0,
    });
    setExhibitionActive(false);
    setExhibitionSecondsLeft(EXHIBITION_DURATION_SEC);
    setExhibitionScore(0);
    setExhibitionCleared([]);
    setFeedback({ ok: true, text: "Scores, badges, and exhibition leaderboard reset." });
  };

  const caesarPreview = useMemo(
    () => caesarDecrypt(CAESAR_MISSION_CIPHERTEXT, caesarShift),
    [caesarShift]
  );

  const vigPreview = useMemo(() => {
    try {
      const steps = vigenereTrace(
        VIGENERE_MISSION_CIPHERTEXT,
        vigKeyGuess,
        "decrypt"
      );
      const decoded = vigenereDecrypt(VIGENERE_MISSION_CIPHERTEXT, vigKeyGuess);
      return { steps, decoded, error: null };
    } catch {
      return { steps: [], decoded: "", error: "Key must contain letters A–Z." };
    }
  }, [vigKeyGuess]);

  const heistDerivedD = useMemo(() => {
    if (!/^\d+$/.test(heistP.trim()) || !/^\d+$/.test(heistQ.trim())) return null;
    const p = BigInt(heistP.trim());
    const q = BigInt(heistQ.trim());
    if (p * q !== EVES_HEIST_VECTOR.n) return null;
    const phi = (p - 1n) * (q - 1n);
    const inv = modInverse(EVES_HEIST_VECTOR.e, phi);
    if (!inv.inverse) return null;
    return {
      d: inv.inverse,
      decrypted: modPow(EVES_HEIST_VECTOR.c, inv.inverse, EVES_HEIST_VECTOR.n),
    };
  }, [heistP, heistQ]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      {/* Top Status & Exhibition Bar */}
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <div className="lab-card rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-amber-600/35 bg-amber-500/10 px-3 py-1 font-mono text-xs font-medium text-amber-800 dark:border-amber-500/40 dark:text-amber-300">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CODEBREAKING CAMPAIGN · {completedCount}/5 MISSIONS</span>
            </div>
            <h1 className="mt-2 text-2xl font-bold text-slate-900 dark:text-white">
              Rank:{" "}
              <span className="text-emerald-700 dark:text-emerald-400">{rank}</span>
            </h1>
            <p className="font-mono text-xs text-slate-600 dark:text-slate-400">
              Total Score:{" "}
              <span className="font-bold text-slate-900 dark:text-slate-100">
                {totalScore}
              </span>{" "}
              / 5000 · Badges Earned: {earnedBadges.length}/{BADGES.length}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/lab?station=${activeMission.labStation}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/35 bg-indigo-500/12 px-3.5 py-2 text-xs font-semibold text-indigo-800 transition hover:bg-indigo-500/20 active:scale-[0.98] dark:border-indigo-400/40 dark:text-indigo-200"
            >
              <FlaskConical className="h-4 w-4" aria-hidden="true" />
              <span>Inspect in Lab</span>
            </Link>
            <button
              type="button"
              onClick={resetAllGameData}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-500/20 active:scale-[0.98] dark:text-rose-300"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Progress</span>
            </button>
          </div>
        </div>

        {/* 3-Minute Exhibition Mode Panel */}
        <div className="lab-card rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock
                className="h-4 w-4 text-cyan-700 dark:text-cyan-400"
                aria-hidden="true"
              />
              <h2 className="text-sm font-bold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                3-Minute Exhibition Mode
              </h2>
            </div>
            <span
              aria-live="polite"
              className={`rounded-md border px-2.5 py-0.5 font-mono text-sm font-bold ${
                exhibitionSecondsLeft <= 30 && exhibitionActive
                  ? "border-rose-500/60 bg-rose-500/20 text-rose-700 dark:text-rose-300"
                  : "border-cyan-600/35 bg-cyan-500/10 text-cyan-800 dark:border-cyan-500/40 dark:text-cyan-200"
              }`}
            >
              {formatClock(exhibitionSecondsLeft)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={callsign}
              onChange={(e) => setCallsign(e.target.value)}
              aria-label="Player callsign for exhibition leaderboard"
              placeholder="Callsign"
              className="w-32 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
            {!exhibitionActive ? (
              <button
                type="button"
                onClick={startExhibition}
                className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-600/35 bg-cyan-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-cyan-800 transition hover:bg-cyan-500/25 active:scale-[0.98] dark:border-cyan-500/40 dark:bg-cyan-500/20 dark:text-cyan-200"
              >
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                Start 3:00 Run
              </button>
            ) : (
              <button
                type="button"
                onClick={saveExhibitionRun}
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600/35 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-800 transition hover:bg-emerald-500/25 active:scale-[0.98] dark:border-emerald-500/40 dark:bg-emerald-500/20 dark:text-emerald-200"
              >
                Finish &amp; Save ({exhibitionScore} pts)
              </button>
            )}
            {!exhibitionActive && exhibitionScore > 0 && (
              <button
                type="button"
                onClick={saveExhibitionRun}
                className="rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-amber-800 dark:text-amber-200"
              >
                Save Run ({exhibitionScore} pts)
              </button>
            )}
          </div>
          <p className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
            Run Score: {exhibitionScore} pts · Cleared in run: {exhibitionCleared.length}/5
          </p>
          {!exhibitionActive && exhibitionSecondsLeft === 0 && (
            <p
              role="status"
              className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-2.5 py-1.5 font-mono text-[11px] font-semibold text-amber-800 dark:text-amber-200"
            >
              {exhibitionScore > 0
                ? `Time's up! Click "Save Run (${exhibitionScore} pts)" to post ${callsign.trim() || "AGENT"} to the leaderboard.`
                : "Time's up! Click Start 3:00 Run anytime for a fresh exhibition round."}
            </p>
          )}
        </div>
      </div>

      {/* Mission Selector Strip */}
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {MISSIONS.map((m) => {
          const p = progress[m.id];
          const active = m.id === activeMissionId;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => handleSelectMission(m.id)}
              className={`relative overflow-hidden rounded-xl border p-3 text-left transition-all duration-200 active:scale-[0.98] ${
                active
                  ? "border-amber-500/70 shadow-[0_0_24px_rgba(245,158,11,0.16)]"
                  : "border-slate-200 bg-white/85 hover:-translate-y-0.5 hover:border-amber-400/45 dark:border-slate-800 dark:bg-slate-950/75 dark:hover:border-slate-700"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="cipherlab-mission-pill"
                  transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  className="absolute inset-0 bg-gradient-to-br from-amber-500/15 via-indigo-500/8 to-transparent dark:from-amber-500/20 dark:via-indigo-500/12"
                />
              )}
              <div className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase">
                <span className="font-semibold text-amber-700 dark:text-amber-300">
                  Mission 0{m.number}
                </span>
                <span className="flex items-center gap-0.5 text-amber-500 dark:text-amber-400">
                  {[1, 2, 3].map((s) => (
                    <Star
                      key={s}
                      className={`h-3 w-3 ${
                        s <= p.stars
                          ? "fill-amber-500 text-amber-500 dark:fill-amber-400 dark:text-amber-400"
                          : "text-slate-300 dark:text-slate-700"
                      }`}
                      aria-hidden="true"
                    />
                  ))}
                </span>
              </div>
              <div className="relative z-10 mt-1 text-sm font-bold text-slate-900 dark:text-slate-100">
                {m.title}
              </div>
              <div className="relative z-10 mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                {p.completed ? `Best: ${p.bestScore} pts` : "Locked / Unsolved"}
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Mission Workspace */}
      <div className="grid gap-6 lg:grid-cols-[1.65fr_1fr]">
        <section className="lab-card rounded-2xl p-4 sm:p-6 space-y-5 overflow-hidden">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 pb-4 dark:border-slate-800">
            <div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Mission 0{activeMission.number}: {activeMission.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                {activeMission.tagline}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleBuyHint}
                disabled={revealedHints[activeMissionId] >= activeMission.hints.length}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-amber-800 transition hover:bg-amber-500/25 active:scale-[0.98] disabled:opacity-40 dark:text-amber-200"
              >
                <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {revealedHints[activeMissionId] < activeMission.hints.length
                    ? `Hint (-${activeMission.hints[revealedHints[activeMissionId]].cost} pts)`
                    : "All Hints Used"}
                </span>
              </button>
            </div>
          </div>

          {revealedHints[activeMissionId] > 0 && (
            <div className="space-y-2">
              {activeMission.hints
                .slice(0, revealedHints[activeMissionId])
                .map((h, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-amber-500/35 bg-amber-500/10 px-3 py-2 text-xs text-amber-950 dark:text-amber-100"
                  >
                    <span className="font-mono font-bold text-amber-800 dark:text-amber-300">
                      HINT {i + 1} (-{h.cost} pts):{" "}
                    </span>
                    {h.text}
                  </div>
                ))}
            </div>
          )}

          {feedback && (
            <div
              role="status"
              className={`rounded-xl border px-3.5 py-2.5 font-mono text-xs ${
                feedback.ok
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200"
                  : "border-rose-500/40 bg-rose-500/10 text-rose-800 dark:bg-rose-500/15 dark:text-rose-200"
              }`}
            >
              {feedback.text}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeMissionId}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              {/* MISSION 1: CAESAR'S GATE */}
              {activeMissionId === "caesar-gate" && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs space-y-1.5 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-slate-500 dark:text-slate-400">
                      INTERCEPTED GATE CIPHERTEXT
                    </div>
                    <div className="text-lg font-bold tracking-wider text-cyan-700 dark:text-cyan-300">
                      {CAESAR_MISSION_CIPHERTEXT}
                    </div>
                    <div className="pt-1 text-slate-600 dark:text-slate-400">
                      Live ring preview (shift -{caesarShift}):{" "}
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        {caesarPreview}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-6 md:grid-cols-2 items-center">
                    <CipherWheel
                      shift={caesarShift}
                      onShiftChange={(s) => {
                        setCaesarShift(s);
                        setCaesarAnswer(caesarDecrypt(CAESAR_MISSION_CIPHERTEXT, s));
                      }}
                      mode="decrypt"
                    />
                    <FrequencyBarChart text={CAESAR_MISSION_CIPHERTEXT} height={240} />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <input
                      type="text"
                      value={caesarAnswer}
                      onChange={(e) => setCaesarAnswer(e.target.value)}
                      placeholder="Decoded plaintext..."
                      aria-label="Decoded plaintext for Caesar's Gate"
                      className="flex-1 min-w-[220px] rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 uppercase dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        if (verifyCaesarMission(caesarAnswer, caesarShift)) {
                          recordMissionWin("caesar-gate");
                        } else {
                          recordMissionFail(
                            "caesar-gate",
                            "Gate remains locked — check the rotating wheel shift and decoded words."
                          );
                        }
                      }}
                      className="rounded-lg border border-emerald-600/40 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold text-emerald-900 transition hover:bg-emerald-500/30 active:scale-[0.98] dark:border-emerald-500/50 dark:text-emerald-200"
                    >
                      Unlock Gate
                    </button>
                  </div>
                </div>
              )}

              {/* MISSION 2: VIGENÈRE VAULT */}
              {activeMissionId === "vigenere-vault" && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs space-y-1.5 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-slate-500 dark:text-slate-400">VAULT CIPHERTEXT</div>
                    <div className="text-base font-bold tracking-wider text-cyan-700 break-words dark:text-cyan-300">
                      {VIGENERE_MISSION_CIPHERTEXT}
                    </div>
                    <div className="text-slate-600 dark:text-slate-400">
                      Live Tabula Preview:{" "}
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        {vigPreview.decoded || "—"}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 font-mono text-xs">
                    <label className="space-y-1">
                      <span className="text-slate-700 dark:text-slate-300">
                        Candidate Keyword (4 letters)
                      </span>
                      <input
                        type="text"
                        value={vigKeyGuess}
                        onChange={(e) => {
                          const val = e.target.value;
                          setVigKeyGuess(val);
                          try {
                            setVigPlainGuess(
                              vigenereDecrypt(VIGENERE_MISSION_CIPHERTEXT, val)
                            );
                          } catch {
                            setVigPlainGuess("");
                          }
                        }}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-semibold text-amber-700 uppercase dark:border-slate-700 dark:bg-slate-950 dark:text-amber-300"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-700 dark:text-slate-300">
                        Decoded Plaintext
                      </span>
                      <input
                        type="text"
                        value={vigPlainGuess}
                        onChange={(e) => setVigPlainGuess(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 uppercase dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </label>
                  </div>

                  {vigPreview.error && (
                    <p
                      role="alert"
                      className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 font-mono text-xs text-rose-700 dark:text-rose-300"
                    >
                      {vigPreview.error}
                    </p>
                  )}

                  <TabulaRectaGrid
                    steps={vigPreview.steps}
                    activeStepIndex={Math.min(1, vigPreview.steps.length)}
                    mode="decrypt"
                  />

                  <button
                    type="button"
                    onClick={() => {
                      if (verifyVigenereMission(vigKeyGuess, vigPlainGuess)) {
                        recordMissionWin("vigenere-vault");
                      } else {
                        recordMissionFail(
                          "vigenere-vault",
                          "Vault combination incorrect. Test candidate 4-letter keys until English words emerge."
                        );
                      }
                    }}
                    className="rounded-lg border border-emerald-600/40 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold text-emerald-900 transition hover:bg-emerald-500/30 active:scale-[0.98] dark:border-emerald-500/50 dark:text-emerald-200"
                  >
                    Open Vigenère Vault
                  </button>
                </div>
              )}

              {/* MISSION 3: PRIME FORGE */}
              {activeMissionId === "prime-forge" && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-3 dark:border-slate-800 dark:bg-slate-950">
                    <p className="text-slate-700 dark:text-slate-300">
                      1) Use the Miller-Rabin tester below to spot which number in{" "}
                      <span className="font-mono font-semibold text-amber-700 dark:text-amber-300">
                        {"{61, 561, 104729}"}
                      </span>{" "}
                      is a Carmichael composite trap, and 2) forge two distinct primes p and q with p × q ≥ 2500.
                    </p>

                    <div className="grid gap-3 sm:grid-cols-3 font-mono">
                      <label className="space-y-1">
                        <span className="text-slate-600 dark:text-slate-400">
                          Composite Trap
                        </span>
                        <select
                          value={carmichaelChoice}
                          onChange={(e) => setCarmichaelChoice(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        >
                          <option value="61">61</option>
                          <option value="561">561</option>
                          <option value="104729">104729</option>
                        </select>
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-600 dark:text-slate-400">
                          Distinct Prime p
                        </span>
                        <input
                          type="text"
                          value={forgeP}
                          onChange={(e) => setForgeP(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                      </label>
                      <label className="space-y-1">
                        <span className="text-slate-600 dark:text-slate-400">
                          Distinct Prime q
                        </span>
                        <input
                          type="text"
                          value={forgeQ}
                          onChange={(e) => setForgeQ(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        />
                      </label>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const check = verifyPrimeForgeMission(
                          carmichaelChoice,
                          forgeP,
                          forgeQ
                        );
                        if (check.ok) {
                          recordMissionWin("prime-forge");
                        } else {
                          recordMissionFail("prime-forge", check.reason);
                        }
                      }}
                      className="rounded-lg border border-emerald-600/40 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold text-emerald-900 transition hover:bg-emerald-500/30 active:scale-[0.98] dark:border-emerald-500/50 dark:text-emerald-200"
                    >
                      Forge Prime Modulus
                    </button>
                  </div>

                  <PrimeSieveGrid initialLimit={80} initialCandidate="561" />
                </div>
              )}

              {/* MISSION 4: THE TWO KEYS */}
              {activeMissionId === "two-keys" && (
                <div className="space-y-4">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 font-mono text-xs space-y-2 dark:border-slate-800 dark:bg-slate-950">
                    <div className="font-bold text-amber-700 dark:text-amber-300">
                      INTERCEPTED PUBLIC KEY &amp; PAYLOAD
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">
                      Bob chose primes{" "}
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                        p = 61
                      </span>
                      ,{" "}
                      <span className="font-semibold text-emerald-700 dark:text-emerald-300">
                        q = 53
                      </span>
                      , public exponent{" "}
                      <span className="font-semibold text-cyan-700 dark:text-cyan-300">
                        e = 17
                      </span>
                      , modulus{" "}
                      <span className="font-semibold text-cyan-700 dark:text-cyan-300">
                        n = 3233
                      </span>
                      .
                    </p>
                    <p className="text-slate-700 dark:text-slate-300">
                      Alice encrypted integer m (&lt; n) to{" "}
                      <span className="font-bold text-amber-700 dark:text-amber-300">
                        c = 2790
                      </span>
                      .
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 font-mono text-xs">
                    <label className="space-y-1">
                      <span className="text-slate-700 dark:text-slate-300">
                        Private Exponent d = 17⁻¹ mod 3120
                      </span>
                      <input
                        type="text"
                        value={twoKeysD}
                        onChange={(e) => setTwoKeysD(e.target.value)}
                        placeholder="e.g. 2753"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-700 dark:text-slate-300">
                        Decrypted Plaintext m = 2790^d mod 3233
                      </span>
                      <input
                        type="text"
                        value={twoKeysM}
                        onChange={(e) => setTwoKeysM(e.target.value)}
                        placeholder="Integer m < 3233"
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      if (verifyTwoKeysMission(twoKeysD, twoKeysM)) {
                        recordMissionWin("two-keys");
                      } else {
                        recordMissionFail(
                          "two-keys",
                          "Private key d or decrypted m is incorrect. Hint: φ(3233) = 60 × 52 = 3120."
                        );
                      }
                    }}
                    className="rounded-lg border border-emerald-600/40 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold text-emerald-900 transition hover:bg-emerald-500/30 active:scale-[0.98] dark:border-emerald-500/50 dark:text-emerald-200"
                  >
                    Verify Private Key &amp; Decrypt
                  </button>
                </div>
              )}

              {/* MISSION 5: EVE'S HEIST */}
              {activeMissionId === "eves-heist" && (
                <div className="space-y-5">
                  <div className="rounded-xl border border-rose-500/30 bg-rose-500/5 p-4 font-mono text-xs space-y-1.5">
                    <div className="font-bold text-rose-700 dark:text-rose-300">
                      TARGET PUBLIC KEY &amp; INTERCEPTED CIPHERTEXT
                    </div>
                    <p className="text-slate-800 dark:text-slate-200">
                      Modulus n ={" "}
                      <span className="font-bold text-amber-700 dark:text-amber-300">
                        {EVES_HEIST_VECTOR.n.toString()}
                      </span>{" "}
                      · e = {EVES_HEIST_VECTOR.e.toString()}
                    </p>
                    <p className="text-slate-800 dark:text-slate-200">
                      Ciphertext c ={" "}
                      <span className="font-bold text-cyan-700 dark:text-cyan-300">
                        {EVES_HEIST_VECTOR.c.toString()}
                      </span>
                    </p>
                  </div>

                  <FactorRaceWorkerPanel
                    initialModulus={EVES_HEIST_VECTOR.n.toString()}
                    onFactored={(p, q) => {
                      setHeistP(p);
                      setHeistQ(q);
                    }}
                  />

                  {heistDerivedD && (
                    <div className="rounded-lg border border-emerald-500/35 bg-emerald-500/10 p-3 font-mono text-xs text-emerald-800 dark:text-emerald-200">
                      Derived private key d = {heistDerivedD.d.toString()} → decrypted payload m ={" "}
                      <span className="font-bold">{heistDerivedD.decrypted.toString()}</span>
                    </div>
                  )}

                  <div className="grid gap-3 sm:grid-cols-3 font-mono text-xs">
                    <label className="space-y-1">
                      <span className="text-slate-700 dark:text-slate-300">Factor p</span>
                      <input
                        type="text"
                        value={heistP}
                        onChange={(e) => setHeistP(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-700 dark:text-slate-300">Factor q</span>
                      <input
                        type="text"
                        value={heistQ}
                        onChange={(e) => setHeistQ(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </label>
                    <label className="space-y-1">
                      <span className="text-slate-700 dark:text-slate-300">
                        Recovered Secret m
                      </span>
                      <input
                        type="text"
                        value={heistM}
                        onChange={(e) => setHeistM(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                      />
                    </label>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const res = verifyEvesHeistMission(heistP, heistQ, heistM);
                      if (res.ok) {
                        recordMissionWin("eves-heist");
                      } else {
                        recordMissionFail("eves-heist", res.reason);
                      }
                    }}
                    className="rounded-lg border border-emerald-600/40 bg-emerald-500/20 px-4 py-2 font-mono text-xs font-bold text-emerald-900 transition hover:bg-emerald-500/30 active:scale-[0.98] dark:border-emerald-500/50 dark:text-emerald-200"
                  >
                    Submit Recovered Secret
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </section>

        {/* Right Sidebar: Badges + Local Exhibition Leaderboard */}
        <aside className="space-y-6">
          <div className="lab-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Award
                className="h-4 w-4 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                Cryptanalyst Badges
              </h2>
            </div>
            <div className="grid gap-2">
              {BADGES.map((badge) => {
                const unlocked = earnedBadges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`flex items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-colors ${
                      unlocked
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-950 dark:text-emerald-100"
                        : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800/80 dark:bg-slate-950/60"
                    }`}
                  >
                    <CheckCircle2
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        unlocked
                          ? "text-emerald-600 dark:text-emerald-400"
                          : "text-slate-300 dark:text-slate-700"
                      }`}
                      aria-hidden="true"
                    />
                    <div>
                      <div className="font-semibold">{badge.name}</div>
                      <div className="text-[11px] opacity-80">{badge.description}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lab-card rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Trophy
                  className="h-4 w-4 text-cyan-700 dark:text-cyan-400"
                  aria-hidden="true"
                />
                <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 dark:text-slate-100">
                  Exhibition Leaderboard
                </h2>
              </div>
              <span className="font-mono text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
                TOP 10
              </span>
            </div>

            {leaderboard.length === 0 ? (
              <p className="rounded-lg border border-slate-200 bg-slate-50 p-3 font-mono text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-400">
                No 3-minute exhibition runs saved yet. Start a run above to claim #1!
              </p>
            ) : (
              <ol className="space-y-2 font-mono text-xs">
                {leaderboard.map((entry, idx) => (
                  <li
                    key={entry.id}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-950"
                  >
                    <div>
                      <span className="mr-2 font-bold text-amber-700 dark:text-amber-400">
                        #{idx + 1}
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {entry.callsign}
                      </span>
                      <span className="ml-2 text-[10px] text-slate-500 dark:text-slate-400">
                        ({entry.missionsCleared}/5 · {formatClock(entry.timeRemainingSec)} left)
                      </span>
                    </div>
                    <span className="font-bold text-emerald-700 dark:text-emerald-300">
                      {entry.score}
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
