export const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Standard English letter frequency percentages (A-Z), summing to ~100%.
 * Used for chi-squared cryptanalysis of monoalphabetic shifts.
 */
export const ENGLISH_FREQUENCIES: Record<string, number> = {
  A: 8.167,
  B: 1.492,
  C: 2.782,
  D: 4.253,
  E: 12.702,
  F: 2.228,
  G: 2.015,
  H: 6.094,
  I: 6.966,
  J: 0.153,
  K: 0.772,
  L: 4.025,
  M: 2.406,
  N: 6.749,
  O: 7.507,
  P: 1.929,
  Q: 0.095,
  R: 5.987,
  S: 6.327,
  T: 9.056,
  U: 2.758,
  V: 0.978,
  W: 2.36,
  X: 0.15,
  Y: 1.974,
  Z: 0.074,
};

export interface CaesarStep {
  index: number;
  inputChar: string;
  outputChar: string;
  isLetter: boolean;
  isUpperCase: boolean;
  alphaIndex: number | null;
  shiftedIndex: number | null;
  effectiveShift: number;
}

export interface LetterFrequencyEntry {
  letter: string;
  count: number;
  percentage: number;
  expectedPercentage: number;
}

export interface FrequencyAnalysisResult {
  totalLetters: number;
  entries: LetterFrequencyEntry[];
}

export interface CaesarBruteForceCandidate {
  shift: number;
  plaintext: string;
  chiSquared: number;
}

/**
 * Normalizes any finite integer shift into [0, 25].
 */
export function normalizeShift(shift: number): number {
  if (!Number.isFinite(shift)) {
    return 0;
  }
  const truncated = Math.trunc(shift);
  return ((truncated % 26) + 26) % 26;
}

function shiftChar(char: string, normalizedShift: number): string {
  const code = char.charCodeAt(0);
  if (code >= 65 && code <= 90) {
    return String.fromCharCode(((code - 65 + normalizedShift) % 26) + 65);
  }
  if (code >= 97 && code <= 122) {
    return String.fromCharCode(((code - 97 + normalizedShift) % 26) + 97);
  }
  return char;
}

/**
 * Encrypts text with the Caesar cipher.
 * Shifts A-Z and a-z only, preserving case, whitespace, digits, and punctuation.
 */
export function caesarEncrypt(plaintext: string, shift: number): string {
  const s = normalizeShift(shift);
  let out = "";
  for (let i = 0; i < plaintext.length; i += 1) {
    out += shiftChar(plaintext[i], s);
  }
  return out;
}

/**
 * Decrypts Caesar ciphertext given the encryption shift.
 */
export function caesarDecrypt(ciphertext: string, shift: number): string {
  return caesarEncrypt(ciphertext, -normalizeShift(shift));
}

/**
 * Produces a character-by-character trace for interactive animation.
 */
export function caesarTrace(
  text: string,
  shift: number,
  mode: "encrypt" | "decrypt"
): CaesarStep[] {
  const s = mode === "encrypt" ? normalizeShift(shift) : normalizeShift(-shift);
  const steps: CaesarStep[] = [];

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      const alphaIndex = code - 65;
      const shiftedIndex = (alphaIndex + s) % 26;
      steps.push({
        index: i,
        inputChar: ch,
        outputChar: String.fromCharCode(shiftedIndex + 65),
        isLetter: true,
        isUpperCase: true,
        alphaIndex,
        shiftedIndex,
        effectiveShift: s,
      });
    } else if (code >= 97 && code <= 122) {
      const alphaIndex = code - 97;
      const shiftedIndex = (alphaIndex + s) % 26;
      steps.push({
        index: i,
        inputChar: ch,
        outputChar: String.fromCharCode(shiftedIndex + 97),
        isLetter: true,
        isUpperCase: false,
        alphaIndex,
        shiftedIndex,
        effectiveShift: s,
      });
    } else {
      steps.push({
        index: i,
        inputChar: ch,
        outputChar: ch,
        isLetter: false,
        isUpperCase: false,
        alphaIndex: null,
        shiftedIndex: null,
        effectiveShift: s,
      });
    }
  }

  return steps;
}

/**
 * Computes observed A-Z letter frequencies alongside expected English distribution.
 */
export function caesarFrequencyAnalysis(text: string): FrequencyAnalysisResult {
  const counts = new Array<number>(26).fill(0);
  let totalLetters = 0;

  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      counts[code - 65] += 1;
      totalLetters += 1;
    } else if (code >= 97 && code <= 122) {
      counts[code - 97] += 1;
      totalLetters += 1;
    }
  }

  const entries: LetterFrequencyEntry[] = ALPHABET.split("").map((letter, idx) => ({
    letter,
    count: counts[idx],
    percentage: totalLetters > 0 ? (counts[idx] / totalLetters) * 100 : 0,
    expectedPercentage: ENGLISH_FREQUENCIES[letter],
  }));

  return { totalLetters, entries };
}

/**
 * Computes Pearson's chi-squared statistic comparing observed letter counts
 * against expected English letter frequencies. Lower values indicate closer match.
 */
export function scoreEnglishChiSquared(text: string): number {
  const { totalLetters, entries } = caesarFrequencyAnalysis(text);
  if (totalLetters === 0) {
    return Number.POSITIVE_INFINITY;
  }

  let chiSq = 0;
  for (const entry of entries) {
    const expectedCount = (entry.expectedPercentage / 100) * totalLetters;
    const diff = entry.count - expectedCount;
    chiSq += (diff * diff) / expectedCount;
  }
  return chiSq;
}

/**
 * Exhaustively tests all 26 Caesar shifts and ranks them by chi-squared distance
 * to English letter frequencies (best candidate first).
 */
export function caesarBruteForce(ciphertext: string): CaesarBruteForceCandidate[] {
  const candidates: CaesarBruteForceCandidate[] = [];
  for (let shift = 0; shift < 26; shift += 1) {
    const plaintext = caesarDecrypt(ciphertext, shift);
    const chiSquared = scoreEnglishChiSquared(plaintext);
    candidates.push({ shift, plaintext, chiSquared });
  }
  return candidates.sort((a, b) => a.chiSquared - b.chiSquared);
}
