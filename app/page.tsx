import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  FlaskConical,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  Terminal,
  Trophy,
} from "lucide-react";
import { LAB_STATIONS } from "@/lib/lab/stations";
import { MISSIONS } from "@/lib/game/missions";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12 space-y-10">
      {/* Hero Section */}
      <section className="lab-card relative overflow-hidden rounded-3xl p-6 sm:p-10">
        {/* Subtle decorative aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-indigo-500/15 blur-3xl dark:bg-indigo-500/20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-teal-500/10 blur-3xl dark:bg-teal-400/15"
        />

        <div className="relative z-10 grid gap-8 lg:grid-cols-[1.35fr_1fr] lg:items-center">
          <div className="space-y-5">
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3.5 py-1 font-mono text-[11px] font-semibold text-indigo-800 dark:border-indigo-400/40 dark:text-indigo-200">
              <Terminal className="h-3.5 w-3.5" aria-hidden="true" />
              <span>MCA INTERACTIVE CRYPTOGRAPHY STUDIO</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.12]">
              CipherLab:{" "}
              <span className="bg-gradient-to-r from-indigo-600 via-teal-500 to-amber-500 dark:from-indigo-400 dark:via-teal-300 dark:to-amber-300 bg-clip-text text-transparent">
                Can You Break It?
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              See the math behind every lock—without black boxes. Trace rotating Caesar shifts, 26×26 Vigenère tables, deterministic Miller-Rabin witness chains, wrapping modular clocks, animated BigInt RSA channels, and Web Crypto RSA-OAEP in one offline studio.
            </p>

            {/* Two Primary Entry Points */}
            <div className="flex flex-col gap-3 pt-1 sm:flex-row">
              <Link
                href="/lab"
                className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-indigo-600/30 bg-indigo-600 px-6 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-10px_rgba(79,70,229,0.55)] transition duration-200 hover:-translate-y-0.5 hover:bg-indigo-500 active:scale-[0.98] dark:border-indigo-400/50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
              >
                <FlaskConical className="h-5 w-5" aria-hidden="true" />
                <span>Open Cryptography Lab</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <Link
                href="/game"
                className="inline-flex items-center justify-center gap-2.5 rounded-xl border border-amber-500/45 bg-amber-500/12 px-6 py-3.5 text-sm font-bold text-amber-900 transition duration-200 hover:-translate-y-0.5 hover:bg-amber-500/20 active:scale-[0.98] dark:border-amber-400/50 dark:bg-amber-500/15 dark:text-amber-200 dark:hover:bg-amber-500/25"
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

          {/* Concrete Number-Theory-to-Security Signal Card */}
          <div className="lab-inset rounded-2xl p-4 sm:p-5 space-y-3 font-mono text-xs">
            <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Live Cryptographic Pipeline
              </span>
              <span className="text-teal-700 dark:text-teal-300">BigInt Ready</span>
            </div>

            <div className="space-y-2">
              <Link
                href="/lab?station=primes"
                className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 transition hover:border-indigo-500/40 dark:border-slate-800 dark:bg-slate-900/80"
              >
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    01 · PRIMALITY ENGINE
                  </div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    p = 61, q = 53 (Miller-Rabin)
                  </div>
                </div>
                <span className="rounded-md bg-teal-500/15 px-2 py-0.5 text-[10px] font-bold text-teal-800 dark:text-teal-300">
                  PRIME ✓
                </span>
              </Link>

              <Link
                href="/lab?station=modular"
                className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 transition hover:border-indigo-500/40 dark:border-slate-800 dark:bg-slate-900/80"
              >
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    02 · MODULAR INVERSE
                  </div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    17 · d ≡ 1 (mod 3120) → d = 2753
                  </div>
                </div>
                <span className="rounded-md bg-indigo-500/15 px-2 py-0.5 text-[10px] font-bold text-indigo-800 dark:text-indigo-300">
                  Euclid
                </span>
              </Link>

              <Link
                href="/lab?station=rsa"
                className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white px-3 py-2.5 transition hover:border-indigo-500/40 dark:border-slate-800 dark:bg-slate-900/80"
              >
                <div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400">
                    03 · RSA CHANNEL &amp; SIGNATURES
                  </div>
                  <div className="font-bold text-slate-900 dark:text-slate-100">
                    65¹⁷ mod 3233 = 2790 ↔ 65
                  </div>
                </div>
                <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:text-amber-300">
                  OAEP + Sign
                </span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Two Modes Comparison Cards */}
      <section className="grid gap-6 md:grid-cols-2">
        <div className="lab-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/35 bg-indigo-500/10 text-indigo-700 dark:border-indigo-400/40 dark:bg-indigo-500/15 dark:text-indigo-300">
                <FlaskConical className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Cryptography Lab
                </h2>
                <p className="font-mono text-xs font-medium text-indigo-700 dark:text-indigo-300">
                  FREE EXPLORATION · NO TIMERS OR SCORES
                </p>
              </div>
            </div>
            <Link
              href="/lab"
              className="font-mono text-xs font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
            >
              Enter →
            </Link>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Scrub, play, pause, or step through concrete visual math at 0.5x–4x speed across 7 interactive stations:
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {LAB_STATIONS.map((st) => (
              <Link
                key={st.id}
                href={`/lab?station=${st.id}`}
                className="rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2.5 transition-all duration-150 hover:-translate-y-0.5 hover:border-indigo-500/45 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/75 dark:hover:border-indigo-400/50 dark:hover:bg-slate-900"
              >
                <div className="font-mono text-[10px] font-semibold text-indigo-700 dark:text-indigo-300">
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
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/12 text-amber-700 dark:border-amber-400/40 dark:bg-amber-500/15 dark:text-amber-300">
                <Trophy className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Codebreaking Game
                </h2>
                <p className="font-mono text-xs font-medium text-amber-700 dark:text-amber-300">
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
            Crack real cipher dispatches to climb from Recruit to Cipher Master and set records on the local 3-minute exhibition leaderboard:
          </p>
          <div className="grid gap-2">
            {MISSIONS.map((m) => (
              <Link
                key={m.id}
                href={`/game?mission=${m.id}`}
                className="flex items-center justify-between rounded-xl border border-slate-200/90 bg-white/90 px-3 py-2 transition-all duration-150 hover:-translate-y-0.5 hover:border-amber-500/45 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900/75 dark:hover:border-amber-400/50 dark:hover:bg-slate-900"
              >
                <div>
                  <span className="mr-2 font-mono text-[10px] font-semibold text-amber-700 dark:text-amber-300">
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
        <div className="lab-panel rounded-2xl p-5 space-y-2 hover:-translate-y-0.5">
          <KeyRound className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Concrete Number Theory Diagrams
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Visual Miller-Rabin witness chains, wrapping modular clocks, Extended Euclid equation ladders, and bit-by-bit Square-and-Multiply pipelines.
          </p>
        </div>

        <div className="lab-panel rounded-2xl p-5 space-y-2 hover:-translate-y-0.5">
          <ShieldCheck
            className="h-5 w-5 text-teal-600 dark:text-teal-400"
            aria-hidden="true"
          />
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Textbook Flaws vs RSA-OAEP
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Live malleability tampering &amp; signature verification paired with a 2048-bit Web Crypto RSA-OAEP (SHA-256) sandbox.
          </p>
        </div>

        <div className="lab-panel rounded-2xl p-5 space-y-2 hover:-translate-y-0.5">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-rose-600 dark:text-rose-400" aria-hidden="true" />
            <Lock className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Web Worker &amp; Quantum Scaling
          </h3>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            Non-blocking background Pollard&apos;s rho factoring races alongside analytical GNFS vs Shor&apos;s algorithm effort scaling.
          </p>
        </div>
      </section>
    </div>
  );
}
