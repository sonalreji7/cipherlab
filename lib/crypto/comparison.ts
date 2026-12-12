export interface CipherComparisonRow {
  id: string;
  name: string;
  era: "Classical" | "Modern Asymmetric" | "Post-Quantum";
  keyType: string;
  keySpaceFormula: string;
  exampleKeySpace: string;
  primaryAttack: string;
  asymptoticEffort: string;
  status: "Broken" | "Educational Only" | "Secure (Classical)" | "Quantum-Resistant";
}

export const CIPHER_COMPARISON_TABLE: CipherComparisonRow[] = [
  {
    id: "caesar",
    name: "Caesar Cipher",
    era: "Classical",
    keyType: "Symmetric shift (Z_26)",
    keySpaceFormula: "26 keys (25 non-trivial)",
    exampleKeySpace: "25",
    primaryAttack: "Brute force / letter frequency analysis",
    asymptoticEffort: "O(1) — 25 trials",
    status: "Broken",
  },
  {
    id: "vigenere",
    name: "Vigenère Cipher",
    era: "Classical",
    keyType: "Symmetric repeating keyword (26^L)",
    keySpaceFormula: "26^L for key length L",
    exampleKeySpace: "~1.19 × 10^7 (L=5)",
    primaryAttack: "Kasiski examination + Index of Coincidence + coset chi-squared",
    asymptoticEffort: "O(L · 26) once L is found",
    status: "Broken",
  },
  {
    id: "textbook-rsa",
    name: "Textbook RSA (no padding)",
    era: "Modern Asymmetric",
    keyType: "Public (n, e) / Private d",
    keySpaceFormula: "~2^b modulus (b bits)",
    exampleKeySpace: "2^128 … 2^2048",
    primaryAttack: "Pollard's rho / GNFS factoring; malleability & small-e attacks",
    asymptoticEffort: "Sub-exponential GNFS; O(n^(1/4)) Pollard's rho",
    status: "Educational Only",
  },
  {
    id: "rsa-oaep-2048",
    name: "RSA-OAEP (2048-bit)",
    era: "Modern Asymmetric",
    keyType: "Asymmetric + randomized OAEP padding",
    keySpaceFormula: "2048-bit modulus (~112-bit symmetric equiv.)",
    exampleKeySpace: "~3.2 × 10^616",
    primaryAttack: "GNFS classically; Shor's algorithm on large fault-tolerant quantum computer",
    asymptoticEffort: "Classical ~2^112 ops; Quantum O(b^3) gates",
    status: "Secure (Classical)",
  },
  {
    id: "ml-kem",
    name: "ML-KEM (Kyber-768)",
    era: "Post-Quantum",
    keyType: "Module-LWE lattice KEM",
    keySpaceFormula: "192-bit classical / quantum-hard lattice",
    exampleKeySpace: "~2^192",
    primaryAttack: "BKZ lattice reduction (exponential in dimension)",
    asymptoticEffort: "Exponential classically & quantumly",
    status: "Quantum-Resistant",
  },
];

export interface KeySizeEstimate {
  bits: number;
  caesarTimeLabel: string;
  vigenereL8TimeLabel: string;
  rsaPollardRhoOpsLog10: number;
  rsaGnfsOpsLog2: number;
  rsaEstimatedClassicalTime: string;
  shorsQuantumEffort: string;
}

/**
 * Estimates classical GNFS security bits (NIST SP 800-57 style approximation)
 * for an RSA modulus of `bits` bits, plus estimated attack durations at 10^12 ops/sec.
 * Note: These are analytical estimates, explicitly distinguished from live measured timings.
 */
export function estimateKeySizeEffort(bits: number): KeySizeEstimate {
  const b = Math.max(16, Math.min(4096, Math.trunc(bits)));
  // Approximate GNFS work factor in bits: (1.923 * (b * ln 2)^(1/3) * (ln(b * ln 2))^(2/3)) / ln 2
  const lnN = b * Math.LN2;
  const lnLnN = Math.log(Math.max(2, lnN));
  const gnfsBits = (1.923 * Math.cbrt(lnN) * Math.pow(lnLnN, 2 / 3)) / Math.LN2;
  const rsaPollardRhoOpsLog10 = (b / 4) * Math.LOG10E * Math.LN2;

  // Assume 10^12 operations/sec (~2^40 ops/sec) supercomputer cluster
  const log2Seconds = gnfsBits - 40;
  let rsaEstimatedClassicalTime: string;
  if (b <= 64) {
    rsaEstimatedClassicalTime = "< 1 ms (factorable in browser)";
  } else if (b <= 128) {
    rsaEstimatedClassicalTime = "Milliseconds to minutes";
  } else if (log2Seconds < 0) {
    rsaEstimatedClassicalTime = "< 1 second";
  } else if (log2Seconds < 16) {
    rsaEstimatedClassicalTime = `~${Math.round(Math.pow(2, log2Seconds)).toLocaleString()} seconds`;
  } else if (log2Seconds < 25) {
    rsaEstimatedClassicalTime = `~${Math.round(Math.pow(2, log2Seconds) / 86400).toLocaleString()} days`;
  } else {
    const log10Years = (log2Seconds * Math.LN2 - Math.log(31_536_000)) / Math.LN10;
    if (log10Years < 6) {
      rsaEstimatedClassicalTime = `~${Math.round(Math.pow(10, log10Years)).toLocaleString()} years`;
    } else {
      rsaEstimatedClassicalTime = `~10^${log10Years.toFixed(1)} years`;
    }
  }

  return {
    bits: b,
    caesarTimeLabel: "< 0.01 ms (25 shifts)",
    vigenereL8TimeLabel: "~0.5 ms (Kasiski + chi-squared)",
    rsaPollardRhoOpsLog10: Number(rsaPollardRhoOpsLog10.toFixed(2)),
    rsaGnfsOpsLog2: Number(gnfsBits.toFixed(1)),
    rsaEstimatedClassicalTime,
    shorsQuantumEffort: `O(${b}³) quantum gates (~${(b * 2).toLocaleString()} logical qubits)`,
  };
}
