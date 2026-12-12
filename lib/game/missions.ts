import { caesarDecrypt, caesarEncrypt } from "@/lib/crypto/caesar";
import { millerRabin, modInverse, modPow } from "@/lib/crypto/numberTheory";
import { createRsaKeyPairFromPrimes, rsaDecrypt } from "@/lib/crypto/rsa";
import { vigenereDecrypt, vigenereEncrypt } from "@/lib/crypto/vigenere";
import type { StationId } from "@/lib/lab/stations";

export type MissionId =
  | "caesar-gate"
  | "vigenere-vault"
  | "prime-forge"
  | "two-keys"
  | "eves-heist";

export type RankTitle =
  | "Recruit"
  | "Codebreaker"
  | "Cryptanalyst"
  | "Cipher Master";

export interface MissionDefinition {
  id: MissionId;
  number: number;
  title: string;
  tagline: string;
  labStation: StationId;
  maxPoints: number;
  hints: Array<{ cost: number; text: string }>;
}

export interface MissionProgress {
  completed: boolean;
  bestScore: number;
  stars: 0 | 1 | 2 | 3;
  hintsUsed: number;
}

export interface BadgeDefinition {
  id: string;
  name: string;
  description: string;
}

export interface LeaderboardEntry {
  id: string;
  callsign: string;
  score: number;
  missionsCleared: number;
  timeRemainingSec: number;
  recordedAt: string;
}

export const EXHIBITION_DURATION_SEC = 180;

export const MISSIONS: MissionDefinition[] = [
  {
    id: "caesar-gate",
    number: 1,
    title: "Caesar's Gate",
    tagline: "Align the rotating alphabet rings to breach the perimeter cipher.",
    labStation: "caesar",
    maxPoints: 1000,
    hints: [
      {
        cost: 150,
        text: "Count the most frequent letter in the intercepted dispatch — in English, 'E' is the top peak.",
      },
      {
        cost: 200,
        text: "The outer gate uses shift k = 7 (so A → H, and H → A when decrypting).",
      },
    ],
  },
  {
    id: "vigenere-vault",
    number: 2,
    title: "Vigenère Vault",
    tagline: "Expose the repeating keyword via IoC and unlock the Tabula Recta.",
    labStation: "vigenere",
    maxPoints: 1000,
    hints: [
      {
        cost: 150,
        text: "Look at the repeated trigrams or test key length L = 4 with coset frequency peaks.",
      },
      {
        cost: 200,
        text: "The vault keyword is a 4-letter word meaning a secret code: 'LOCK'.",
      },
    ],
  },
  {
    id: "prime-forge",
    number: 3,
    title: "Prime Forge",
    tagline: "Defeat Carmichael traps with Miller-Rabin and forge a valid modulus.",
    labStation: "primes",
    maxPoints: 1000,
    hints: [
      {
        cost: 150,
        text: "561 = 3 × 11 × 17 and 1729 = 7 × 13 × 19 are famous Carmichael numbers — both are composite!",
      },
      {
        cost: 200,
        text: "Pick any two distinct primes ≥ 50 (such as 53 and 61, or 101 and 103) so p × q ≥ 2500.",
      },
    ],
  },
  {
    id: "two-keys",
    number: 4,
    title: "The Two Keys",
    tagline: "Derive Bob's private exponent d and decrypt Alice's RSA payload.",
    labStation: "rsa",
    maxPoints: 1000,
    hints: [
      {
        cost: 150,
        text: "With p = 61 and q = 53, φ(n) = (61 − 1)(53 − 1) = 3120. Solve 17·d ≡ 1 (mod 3120).",
      },
      {
        cost: 200,
        text: "d = 2753. Compute m = 2790^2753 mod 3233 using square-and-multiply.",
      },
    ],
  },
  {
    id: "eves-heist",
    number: 5,
    title: "Eve's Heist",
    tagline: "Factor an under-sized RSA modulus in a Web Worker to recover the secret.",
    labStation: "attacks",
    maxPoints: 1000,
    hints: [
      {
        cost: 150,
        text: "Use Pollard's Rho in the Web Worker panel below to split n = 10967535067 into p and q.",
      },
      {
        cost: 200,
        text: "10967535067 = 104723 × 104729, giving φ(n) = 10967325616 and d = 10186919153 (for e = 65537).",
      },
    ],
  },
];

export const BADGES: BadgeDefinition[] = [
  {
    id: "ring-whisperer",
    name: "Ring Whisperer",
    description: "Cleared Mission 1: Caesar's Gate",
  },
  {
    id: "tabula-sleuth",
    name: "Tabula Sleuth",
    description: "Cleared Mission 2: Vigenère Vault",
  },
  {
    id: "carmichael-hunter",
    name: "Carmichael Hunter",
    description: "Cleared Mission 3: Prime Forge",
  },
  {
    id: "keysmith",
    name: "Keysmith",
    description: "Cleared Mission 4: The Two Keys",
  },
  {
    id: "factor-breaker",
    name: "Factor Breaker",
    description: "Cleared Mission 5: Eve's Heist",
  },
  {
    id: "zero-hint-purist",
    name: "Zero-Hint Purist",
    description: "Earned 3 stars on any mission without buying a hint",
  },
  {
    id: "exhibition-runner",
    name: "Exhibition Sprinter",
    description: "Recorded a run in the 3-Minute Exhibition Leaderboard",
  },
  {
    id: "grand-cipher-master",
    name: "Grand Cipher Master",
    description: "Achieved Cipher Master rank across all 5 missions",
  },
];

// Deterministic mission payloads
export const CAESAR_MISSION_PLAINTEXT = "ENTER THE CRYPTO LAB";
export const CAESAR_MISSION_SHIFT = 7;
export const CAESAR_MISSION_CIPHERTEXT = caesarEncrypt(
  CAESAR_MISSION_PLAINTEXT,
  CAESAR_MISSION_SHIFT
);

export const VIGENERE_MISSION_PLAINTEXT = "MODULAR ARITHMETIC OPENS THE VAULT";
export const VIGENERE_MISSION_KEY = "LOCK";
export const VIGENERE_MISSION_CIPHERTEXT = vigenereEncrypt(
  VIGENERE_MISSION_PLAINTEXT,
  VIGENERE_MISSION_KEY
);

export const TWO_KEYS_VECTOR = (() => {
  const keys = createRsaKeyPairFromPrimes(61n, 53n, 17n);
  return {
    ...keys,
    m: 65n,
    c: 2790n,
  };
})();

export const EVES_HEIST_VECTOR = (() => {
  const p = 104723n;
  const q = 104729n;
  const e = 65537n;
  const keys = createRsaKeyPairFromPrimes(p, q, e);
  const secretM = 424242n;
  const c = modPow(secretM, e, keys.n);
  return {
    ...keys,
    secretM,
    c,
  };
})();

export function computeStars(score: number): 0 | 1 | 2 | 3 {
  if (score >= 850) return 3;
  if (score >= 650) return 2;
  if (score > 0) return 1;
  return 0;
}

export function calculateMissionScore(
  maxPoints: number,
  hintCostsSpent: number,
  wrongAttempts: number
): number {
  const raw = maxPoints - hintCostsSpent - wrongAttempts * 50;
  return Math.max(250, raw);
}

export function computeRank(
  totalScore: number,
  completedCount: number
): RankTitle {
  if (totalScore >= 4000 && completedCount === 5) return "Cipher Master";
  if (totalScore >= 2500) return "Cryptanalyst";
  if (totalScore >= 1000) return "Codebreaker";
  return "Recruit";
}

export function computeEarnedBadges(
  progress: Record<MissionId, MissionProgress>,
  leaderboardCount: number
): string[] {
  const earned: string[] = [];
  if (progress["caesar-gate"]?.completed) earned.push("ring-whisperer");
  if (progress["vigenere-vault"]?.completed) earned.push("tabula-sleuth");
  if (progress["prime-forge"]?.completed) earned.push("carmichael-hunter");
  if (progress["two-keys"]?.completed) earned.push("keysmith");
  if (progress["eves-heist"]?.completed) earned.push("factor-breaker");

  const anyPurist = Object.values(progress).some(
    (p) => p.completed && p.stars === 3 && p.hintsUsed === 0
  );
  if (anyPurist) earned.push("zero-hint-purist");
  if (leaderboardCount > 0) earned.push("exhibition-runner");

  const totalScore = Object.values(progress).reduce(
    (acc, p) => acc + p.bestScore,
    0
  );
  const cleared = Object.values(progress).filter((p) => p.completed).length;
  if (computeRank(totalScore, cleared) === "Cipher Master") {
    earned.push("grand-cipher-master");
  }
  return earned;
}

export function verifyCaesarMission(guessPlaintext: string, shift: number): boolean {
  const cleanGuess = guessPlaintext.trim().toUpperCase();
  return (
    cleanGuess === CAESAR_MISSION_PLAINTEXT &&
    caesarDecrypt(CAESAR_MISSION_CIPHERTEXT, shift) === CAESAR_MISSION_PLAINTEXT
  );
}

export function verifyVigenereMission(guessKey: string, guessPlaintext: string): boolean {
  const cleanKey = guessKey.trim().toUpperCase();
  const cleanPlain = guessPlaintext.trim().toUpperCase();
  return (
    cleanKey === VIGENERE_MISSION_KEY &&
    vigenereDecrypt(VIGENERE_MISSION_CIPHERTEXT, cleanKey) === VIGENERE_MISSION_PLAINTEXT &&
    cleanPlain === VIGENERE_MISSION_PLAINTEXT
  );
}

export function verifyPrimeForgeMission(
  trapChoiceComposite: string,
  pStr: string,
  qStr: string
): { ok: boolean; reason: string } {
  if (trapChoiceComposite !== "561" && trapChoiceComposite !== "1729") {
    return {
      ok: false,
      reason: "Identify one of the Carmichael composites (561 or 1729) first.",
    };
  }
  if (!/^\d+$/.test(pStr.trim()) || !/^\d+$/.test(qStr.trim())) {
    return { ok: false, reason: "Enter valid positive integers for p and q." };
  }
  const p = BigInt(pStr.trim());
  const q = BigInt(qStr.trim());
  if (p === q) {
    return { ok: false, reason: "p and q must be distinct primes." };
  }
  if (!millerRabin(p).isPrime || !millerRabin(q).isPrime) {
    return { ok: false, reason: "Both p and q must pass Miller-Rabin primality." };
  }
  if (p * q < 2500n) {
    return { ok: false, reason: "Modulus p × q must be at least 2500." };
  }
  return { ok: true, reason: `Valid RSA modulus forged: n = ${(p * q).toString()}` };
}

export function verifyTwoKeysMission(dStr: string, mStr: string): boolean {
  if (!/^\d+$/.test(dStr.trim()) || !/^\d+$/.test(mStr.trim())) return false;
  const d = BigInt(dStr.trim());
  const m = BigInt(mStr.trim());
  return (
    d === TWO_KEYS_VECTOR.d &&
    rsaDecrypt(TWO_KEYS_VECTOR.c, d, TWO_KEYS_VECTOR.n) === TWO_KEYS_VECTOR.m &&
    m === TWO_KEYS_VECTOR.m
  );
}

export function verifyEvesHeistMission(
  pStr: string,
  qStr: string,
  mStr: string
): { ok: boolean; reason: string } {
  if (
    !/^\d+$/.test(pStr.trim()) ||
    !/^\d+$/.test(qStr.trim()) ||
    !/^\d+$/.test(mStr.trim())
  ) {
    return { ok: false, reason: "Enter integer values for p, q, and decrypted m." };
  }
  const p = BigInt(pStr.trim());
  const q = BigInt(qStr.trim());
  const m = BigInt(mStr.trim());

  if (p <= 1n || q <= 1n || p * q !== EVES_HEIST_VECTOR.n) {
    return { ok: false, reason: "p × q does not equal intercepted modulus n." };
  }
  const phi = (p - 1n) * (q - 1n);
  const inv = modInverse(EVES_HEIST_VECTOR.e, phi);
  if (!inv.inverse) {
    return { ok: false, reason: "Could not invert e modulo φ(n)." };
  }
  if (m !== EVES_HEIST_VECTOR.secretM) {
    return {
      ok: false,
      reason: `Private key d = ${inv.inverse.toString()}, check c^d mod n carefully.`,
    };
  }
  return { ok: true, reason: "Modulus factored and payload recovered!" };
}
