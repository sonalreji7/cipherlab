import React, { Suspense } from "react";
import { GameWorkspace } from "@/components/GameWorkspace";

export default function GamePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 font-mono text-sm text-slate-400">
          Initializing codebreaking missions...
        </div>
      }
    >
      <GameWorkspace />
    </Suspense>
  );
}
