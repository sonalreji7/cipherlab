import React, { Suspense } from "react";
import { LabWorkspace } from "@/components/LabWorkspace";

export default function LabPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10 font-mono text-sm text-slate-400">
          Loading cryptography laboratory stations...
        </div>
      }
    >
      <LabWorkspace />
    </Suspense>
  );
}
