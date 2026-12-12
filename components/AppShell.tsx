"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { MotionConfig } from "framer-motion";
import { FlaskConical, ShieldAlert, Trophy, Wifi, WifiOff, Terminal } from "lucide-react";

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
      <div className="min-h-screen flex flex-col text-slate-100">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-emerald-500 focus:px-3 focus:py-2 focus:text-sm focus:font-semibold focus:text-slate-950"
        >
          Skip to main content
        </a>

        <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#060a10]/90 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition hover:bg-slate-800/50"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-emerald-500/40 bg-emerald-500/10 text-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]">
                <ShieldAlert className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <span className="block text-sm font-bold tracking-wider uppercase text-slate-100">
                  CipherLab
                </span>
                <span className="block font-mono text-[11px] text-emerald-400/90">
                  CAN YOU BREAK IT?
                </span>
              </div>
            </Link>

            <nav aria-label="Primary navigation" className="flex items-center gap-1.5 sm:gap-2">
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
                    className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs sm:text-sm font-medium transition ${
                      active
                        ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300 shadow-[0_0_16px_rgba(16,185,129,0.16)]"
                        : "border border-transparent text-slate-300 hover:border-slate-700 hover:bg-slate-800/60 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}

              <span
                title={isOnline ? "Client-side & Offline Ready" : "Offline Mode Active"}
                className={`hidden md:inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[11px] ${
                  isOnline
                    ? "border-slate-700/80 bg-slate-900/70 text-slate-300"
                    : "border-amber-500/50 bg-amber-500/10 text-amber-300"
                }`}
              >
                {isOnline ? (
                  <Wifi className="h-3 w-3 text-emerald-400" aria-hidden="true" />
                ) : (
                  <WifiOff className="h-3 w-3 text-amber-400" aria-hidden="true" />
                )}
                {isOnline ? "LOCAL ENGINE" : "OFFLINE READY"}
              </span>
            </nav>
          </div>
        </header>

        <main id="main-content" className="flex-1">
          {children}
        </main>

        <footer className="border-t border-slate-800/80 bg-[#05080d]/90 py-5 text-xs text-slate-400">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 sm:flex-row sm:items-center sm:px-6">
            <p className="font-mono">
              CipherLab · 100% Client-Side MCA Cryptography Laboratory · Zero Telemetry
            </p>
            <p className="text-slate-400">
              Textbook RSA is strictly educational. Real-world encryption uses padded primitives (RSA-OAEP) &amp; post-quantum migration.
            </p>
          </div>
        </footer>
      </div>
    </MotionConfig>
  );
}
