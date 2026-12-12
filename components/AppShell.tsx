"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  FlaskConical,
  Moon,
  ShieldCheck,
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
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-indigo-600 focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-white dark:focus:bg-indigo-500"
        >
          Skip to main content
        </a>

        <header className="sticky top-0 z-40 border-b border-slate-200/90 bg-white/85 backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#070910]/88 transition-colors duration-200">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
            <Link
              href="/"
              className="group flex min-w-0 shrink-0 items-center gap-2 rounded-xl px-1 py-1 text-left transition hover:bg-slate-100/80 sm:gap-2.5 sm:px-1.5 dark:hover:bg-slate-800/50"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-indigo-500/35 bg-gradient-to-br from-indigo-500/15 via-teal-500/15 to-amber-500/10 text-indigo-700 shadow-[0_0_22px_rgba(99,102,241,0.22)] transition-transform duration-200 group-hover:scale-105 sm:h-9 sm:w-9 dark:border-indigo-400/40 dark:text-indigo-300">
                <ShieldCheck className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block text-xs sm:text-sm font-extrabold tracking-wider uppercase text-slate-900 dark:text-white">
                  CipherLab
                </span>
                <span className="hidden sm:block font-mono text-[10px] font-semibold tracking-widest text-teal-700 dark:text-teal-300">
                  CRYPTOGRAPHY STUDIO
                </span>
              </div>
            </Link>

            <nav
              aria-label="Primary navigation"
              className="flex min-w-0 items-center gap-1 sm:gap-1.5"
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
                    className={`relative flex shrink-0 items-center gap-1 rounded-xl px-2 py-1.5 text-xs font-semibold transition-colors duration-150 sm:gap-1.5 sm:px-3.5 sm:py-2 sm:text-sm ${
                      active
                        ? "text-indigo-800 dark:text-indigo-200"
                        : "text-slate-600 hover:bg-slate-100/90 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/60 dark:hover:text-white"
                    }`}
                  >
                    {active && (
                      <motion.span
                        layoutId="cipherlab-nav-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-xl border border-indigo-500/35 bg-gradient-to-r from-indigo-500/15 to-teal-500/15 shadow-sm dark:border-indigo-400/45 dark:from-indigo-500/25 dark:to-teal-500/20"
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
                className="relative inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100/90 text-slate-700 transition hover:border-indigo-400/50 hover:bg-indigo-50 active:scale-95 sm:h-9 sm:w-9 dark:border-slate-700/80 dark:bg-slate-900/90 dark:text-amber-300 dark:hover:border-indigo-400/50 dark:hover:bg-slate-800"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {theme === "dark" ? (
                    <motion.span
                      key="sun"
                      initial={{ opacity: 0, rotate: -45, scale: 0.7 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: 45, scale: 0.7 }}
                      transition={{ duration: 0.16 }}
                      className="flex items-center justify-center"
                    >
                      <Sun className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  ) : (
                    <motion.span
                      key="moon"
                      initial={{ opacity: 0, rotate: 45, scale: 0.7 }}
                      animate={{ opacity: 1, rotate: 0, scale: 1 }}
                      exit={{ opacity: 0, rotate: -45, scale: 0.7 }}
                      transition={{ duration: 0.16 }}
                      className="flex items-center justify-center text-indigo-700"
                    >
                      <Moon className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>

              <span
                title={isOnline ? "PWA Offline-Capable Studio" : "Offline Mode Active"}
                className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] transition-colors ${
                  isOnline
                    ? "border-teal-500/30 bg-teal-500/10 text-teal-800 dark:border-teal-400/30 dark:text-teal-300"
                    : "border-amber-500/50 bg-amber-500/10 text-amber-800 dark:text-amber-300"
                }`}
              >
                {isOnline ? (
                  <Wifi className="h-3 w-3" aria-hidden="true" />
                ) : (
                  <WifiOff className="h-3 w-3" aria-hidden="true" />
                )}
                {isOnline ? "PWA READY" : "OFFLINE"}
              </span>
            </nav>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-slate-200/90 bg-white/80 py-5 text-xs text-slate-600 dark:border-slate-800/80 dark:bg-[#05070d]/90 dark:text-slate-400 transition-colors duration-200">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 sm:flex-row sm:items-center sm:px-6">
            <p className="font-mono">
              CipherLab · Interactive MCA Cryptography Studio
            </p>
            <p>
              Textbook RSA is strictly educational. Production cryptography uses padded RSA-OAEP &amp; post-quantum primitives.
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
