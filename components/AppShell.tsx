"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  FlaskConical,
  Moon,
  ShieldAlert,
  Sun,
  Terminal,
  Trophy,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useTheme } from "@/lib/theme";

interface AppShellProps {
  children: React.ReactNode;
}

function subscribeOnlineStatus(callback: () => void) {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const isOnline = useSyncExternalStore(
    subscribeOnlineStatus,
    () => navigator.onLine,
    () => true
  );

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Ignore service worker registration errors in unsupported/dev contexts
      });
    }
  }, []);

  const navItems = [
    { href: "/", label: "Briefing", icon: Terminal },
    { href: "/lab", label: "Lab", icon: FlaskConical },
    { href: "/game", label: "Game", icon: Trophy },
  ];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col text-slate-900 dark:text-slate-100 transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-emerald-600 focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-white dark:focus:bg-emerald-500 dark:focus:text-slate-950"
        >
          Skip to main content
        </a>

        <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/85 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#060a12]/90 transition-colors duration-200">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
            <Link
              href="/"
              className="flex min-w-0 shrink-0 items-center gap-2 rounded-xl px-1 py-1 text-left transition hover:bg-slate-100 sm:gap-2.5 sm:px-1.5 dark:hover:bg-slate-800/60"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-emerald-600/30 bg-emerald-500/10 text-emerald-700 sm:h-9 sm:w-9 dark:border-emerald-500/40 dark:bg-emerald-500/15 dark:text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.18)]">
                <ShieldAlert className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block text-xs sm:text-sm font-bold tracking-wider uppercase text-slate-900 dark:text-slate-100">
                  CipherLab
                </span>
                <span className="hidden sm:block font-mono text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                  CAN YOU BREAK IT?
                </span>
              </div>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="flex min-w-0 items-center gap-1 sm:gap-2"
            >
              {navItems.map((item) => {
                const active =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative flex shrink-0 items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-medium transition-colors duration-150 sm:gap-1.5 sm:px-3 sm:py-2 sm:text-sm ${
                      active
                        ? "text-emerald-800 dark:text-emerald-300"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cipherlab-nav-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-xl border border-emerald-600/30 bg-emerald-500/15 dark:border-emerald-500/40 dark:bg-emerald-500/15 shadow-sm"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5 sm:h-4 sm:w-4" aria-hidden="true" />
                    <span className="relative z-10">{item.label}</span>
                  </Link>
                );
              })}

              {/* Dark / Light Mode Toggle */}
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={
                  theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
                }
                title={
                  theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
                }
                className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100/90 text-slate-700 transition hover:border-slate-300 hover:bg-slate-200/80 active:scale-95 sm:h-9 sm:w-9 dark:border-slate-700/80 dark:bg-slate-900/80 dark:text-amber-300 dark:hover:border-slate-600 dark:hover:bg-slate-800"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {theme === "dark" ? (
                    <motion.span
                      key="sun"
                      initial={{ opacity: 0, rotate: -45, scale: 0.75 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 45, scale: 0.75 }}
                      transition={{ duration: 0.16 }}
                      className="flex items-center justify-center"
                    >
                      <Sun className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="moon"
                      initial={{ opacity: 0, rotate: 45, scale: 0.75 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: -45, scale: 0.75 }}
                      transition={{ duration: 0.16 }}
                      className="flex items-center justify-center text-slate-700"
                    >
                      <Moon className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <span
                title={isOnline ? "Client-side & Offline Ready" : "Offline Mode Active"}
                className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  isOnline
                    ? "border-slate-200 bg-slate-100/90 text-slate-600 dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-300"
                    : "border-amber-500/50 bg-amber-500/10 text-amber-700 dark:text-amber-300"
                }`}
              >
                {isOnline ? (
                  <Wifi
                    className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                ) : (
                  <WifiOff
                    className="h-3 w-3 text-amber-600 dark:text-amber-400"
                    aria-hidden="true"
                  />
                )}
                {isOnline ? "LOCAL ENGINE" : "OFFLINE READY"}
              </span>
            </nav>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-slate-200/90 bg-white/75 py-5 text-xs text-slate-600 dark:border-slate-800/80 dark:bg-[#05080d]/90 dark:text-slate-400 transition-colors duration-200">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 sm:flex-row sm:items-center sm:px-6">
            <p className="font-mono">
              CipherLab · 100% Client-Side MCA Cryptography Laboratory · Zero Telemetry
            </p>
            <p>
              Textbook RSA is strictly educational. Real-world encryption uses padded primitives (RSA-OAEP) &amp; post-quantum migration.
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
