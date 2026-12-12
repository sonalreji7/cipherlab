import { factorPollardRho, factorTrialDivision } from "@/lib/crypto/rsa";

export interface FactorWorkerRequest {
  id: number;
  modulus: string;
  method: "both" | "trial-division" | "pollard-rho";
}

export interface FactorWorkerResponse {
  id: number;
  status: "progress" | "done" | "error";
  trial?: {
    p: string | null;
    q: string | null;
    iterations: number;
    durationMs: number;
    complete: boolean;
    note?: string;
  };
  rho?: {
    p: string | null;
    q: string | null;
    iterations: number;
    durationMs: number;
    complete: boolean;
    note?: string;
  };
  message?: string;
}

self.onmessage = (event: MessageEvent<FactorWorkerRequest>) => {
  const { id, modulus, method } = event.data;
  try {
    const n = BigInt(modulus);
    if (n < 4n) {
      self.postMessage({
        id,
        status: "error",
        message: "Modulus must be an integer >= 4.",
      } satisfies FactorWorkerResponse);
      return;
    }

    self.postMessage({
      id,
      status: "progress",
      message: `Factoring ${n.toString()} (${n.toString(2).length}-bit) in background Web Worker...`,
    } satisfies FactorWorkerResponse);

    const response: FactorWorkerResponse = {
      id,
      status: "done",
    };

    if (method === "both" || method === "pollard-rho") {
      const rho = factorPollardRho(n, 750_000);
      response.rho = {
        p: rho.p ? rho.p.toString() : null,
        q: rho.q ? rho.q.toString() : null,
        iterations: rho.iterations,
        durationMs: rho.durationMs,
        complete: rho.complete,
        note: rho.note,
      };
    }

    if (method === "both" || method === "trial-division") {
      const trial = factorTrialDivision(n, 2_500_000);
      response.trial = {
        p: trial.p ? trial.p.toString() : null,
        q: trial.q ? trial.q.toString() : null,
        iterations: trial.iterations,
        durationMs: trial.durationMs,
        complete: trial.complete,
        note: trial.note,
      };
    }

    self.postMessage(response);
  } catch (err) {
    self.postMessage({
      id,
      status: "error",
      message: err instanceof Error ? err.message : "Worker factoring error.",
    } satisfies FactorWorkerResponse);
  }
};
