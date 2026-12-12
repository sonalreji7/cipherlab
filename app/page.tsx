import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  FlaskConical,
  KeyRound,
  Lock,
  ShieldCheck,
  Terminal,
  Trophy,
} from "lucide-react";
import { LAB_STATIONS } from "@/lib/lab/stations";
import { MISSIONS } from "@/lib/game/missions";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 space-y-12">
      {/* Hero Section */}
      <section className="lab-card relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="relative z-10 max-w-3xl space-y-5">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-600/30 bg-emerald-500/10 px-3.5 py-1 font-mono text-xs font-medium text-emerald-800 dark:border-emerald-500/40 dark:text-emerald-300">
            <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
            <span>MCA INTERACTIVE CRYPTOGRAPHY LABORATORY · 100% CLIENT-SIDE</span>
          </div>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            CipherLab:{" "}
            <span className="bg-gradient-to-r from-emerald-600 via-cyan-600 to-amber-600 dark:from-emerald-400 dark:via-cyan-300 dark:to-amber-300 bg-clip-text text-transparent">
              Can You Break It?
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            Connect classical substitution ciphers, modular number theory, BigInt RSA key generation, Web Worker cryptanalysis, and modern padded Web Crypto RSA-OAEP inside one offline-ready codebreaking room.
          </p>

          {/* Two Primary Entry Points */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <Link
              href="/lab"
              className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-emerald-600/30 bg-emerald-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_12px_28px_-10px_rgba(16,185,129,0.55)] transition hover:-translate-y-0.5 hover:bg-emerald-500 active:scale-[0.98] dark:border-emerald-400/60 dark:bg-emerald-500 dark:text-slate-950 dark:hover:bg-emerald-400"
            >
              <FlaskConical className="h-5 w-5" aria-hidden="true" />
              <span>Open Cryptography Lab</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/game"
              className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-amber-600/40 bg-amber-500/15 px-6 py-3.5 text-sm font-bold text-amber-900 transition hover:-translate-y-0.5 hover:bg-amber-500/25 active:scale-[0.98] dark:border-amber-400/60 dark:text-amber-200"
            >
              <Trophy
                className="h-5 w-5 text-amber-600 dark:text-amber-400"
                aria-hidden="true"
              />
              <span>Play Codebreaking Game</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Two Modes Comparison Cards */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="lab-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-600/30 bg-emerald-500/10 text-emerald-700 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-300">
                <FlaskConical className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  The Lab (/lab)
                </h2>
                <p className="font-mono text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  FREE EXPLORATION · NO TIMERS OR SCORES
                </p>
              </div>
            </div>
            <Link
              href="/lab"
              className="font-mono text-xs font-semibold text-emerald-700 hover:underline dark:text-emerald-300"
            >
              Enter →
            </Link>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Step through every algorithm at 0.5x–4x speed with play, pause, and single-step controls across 7 dedicated stations:
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {LAB_STATIONS.map((st) => (
              <Link
                key={st.id}
                href={`/lab?station=${st.id}`}
                className="rounded-xl border border-slate-200 bg-white/80 px-3 py-2 transition-all duration-150 hover:-translate-y-0.5 hover:border-emerald-500/40 hover:bg-white dark:border-slate-800 dark:bg-slate-950/70 dark:hover:bg-slate-900"
              >
                <div className="font-mono text-[10px] font-semibold text-emerald-700 dark:text-emerald-400">
                  0{st.number} · {st.title}
                </div>
                <div className="truncate text-xs text-slate-600 dark:text-slate-400">
                  {st.subtitle}
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="lab-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-600/30 bg-amber-500/10 text-amber-700 dark:border-amber-500/40 dark:bg-amber-500/15 dark:text-amber-300">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  The Game (/game)
                </h2>
                <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-400">
                  5 MISSIONS · 3-STAR SCORING · 3-MIN EXHIBITION
                </p>
              </div>
            </div>
            <Link
              href="/game"
              className="font-mono text-xs font-semibold text-amber-700 hover:underline dark:text-amber-300"
            >
              Play →
            </Link>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Apply mathematical cryptanalysis to unlock 5 escalating missions, earn ranks from Recruit to Cipher Master, and compete on the local 3-minute exhibition leaderboard:
          </p>
          <div className="grid gap-2">
            {MISSIONS.map((m) => (
              <Link
                key={m.id}
                href={`/game?mission=${m.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-white/80 px-3 py-2 transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-500/40 hover:bg-white dark:border-slate-800 dark:bg-slate-950/70 dark:hover:bg-slate-900"
              >
                <div>
                  <span className="mr-2 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                    M0{m.number}
                  </span>
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {m.title}
                  </span>
                </div>
                <span className="font-mono text-[10px] text-slate-500 dark:text-slate-400">
                  Lab: {m.labStation} →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="lab-panel rounded-2xl p-5 space-y-2 transition hover:-translate-y-0.5">
          <KeyRound className="h-5 w-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Pure BigInt Crypto Core
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Deterministic Miller-Rabin primality, Extended Euclid modular inverses, binary square-and-multiply, Kasiski examination, and Pollard&apos;s rho factoring tested with Vitest.
          </p>
        </div>

        <div className="lab-panel rounded-2xl p-5 space-y-2 transition hover:-translate-y-0.5">
          <ShieldCheck
            className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Textbook vs Real RSA-OAEP
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Explicitly demonstrates why unpadded textbook RSA is malleable and insecure, paired with a live 2048-bit Web Crypto RSA-OAEP (SHA-256) sandbox.
          </p>
        </div>

        <div className="lab-panel rounded-2xl p-5 space-y-2 transition hover:-translate-y-0.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Web Worker &amp; Quantum Context
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Runs non-blocking background factoring races off the main thread and compares classical GNFS effort against Shor&apos;s quantum algorithm.
          </p>
        </div>
      </section>
    </div>
  );
}
