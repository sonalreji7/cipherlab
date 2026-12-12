import { caesarBruteForce } from "./caesar";

export interface VigenereStep {
  index: number;
  inputChar: string;
  outputChar: string;
  isLetter: boolean;
  isUpperCase: boolean;
  keyChar: string | null;
  keyPosition: number | null;
  plaintextRow: number | null;
  keyCol: number | null;
  resultIndex: number | null;
}

export interface KasiskiSequence {
  sequence: string;
  positions: number[];
  spacings: number[];
}

export interface KeyLengthCandidate {
  length: number;
  score: number;
}

export interface KasiskiResult {
  sanitizedLength: number;
  sequences: KasiskiSequence[];
  candidates: KeyLengthCandidate[];
}

export interface IoCLengthCandidate {
  length: number;
  averageIoC: number;
  distanceFromEnglish: number;
}

export interface VigenereCrackResult {
  key: string;
  plaintext: string;
  columnShifts: number[];
}

export const ENGLISH_IOC = 0.0667;

/**
 * Extracts only ASCII A-Z letters in uppercase from a key string.
 * Throws if no letters remain.
 */
export function sanitizeVigenereKey(key: string): string {
  const cleaned = key.replace(/[^a-zA-Z]/g, "").toUpperCase();
  if (cleaned.length === 0) {
    throw new Error("Vigenère key must contain at least one A-Z letter.");
  }
  return cleaned;
}

/**
 * Extracts uppercase A-Z letters from text (used by Kasiski and IoC).
 */
export function extractLetters(text: string): string {
  return text.replace(/[^a-zA-Z]/g, "").toUpperCase();
}

function transformVigenere(
  text: string,
  key: string,
  mode: "encrypt" | "decrypt"
): { result: string; steps: VigenereStep[] } {
  const cleanKey = sanitizeVigenereKey(key);
  let keyCursor = 0;
  let result = "";
  const steps: VigenereStep[] = [];

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const code = ch.charCodeAt(0);
    const isUpper = code >= 65 && code <= 90;
    const isLower = code >= 97 && code <= 122;

    if (!isUpper && !isLower) {
      result += ch;
      steps.push({
        index: i,
        inputChar: ch,
        outputChar: ch,
        isLetter: false,
        isUpperCase: false,
        keyChar: null,
        keyPosition: null,
        plaintextRow: null,
        keyCol: null,
        resultIndex: null,
      });
      continue;
    }

    const base = isUpper ? 65 : 97;
    const textIdx = code - base;
    const keyPosition = keyCursor % cleanKey.length;
    const keyChar = cleanKey[keyPosition];
    const keyIdx = keyChar.charCodeAt(0) - 65;

    const outIdx =
      mode === "encrypt"
        ? (textIdx + keyIdx) % 26
        : (textIdx - keyIdx + 26) % 26;
    const outChar = String.fromCharCode(outIdx + base);

    result += outChar;
    steps.push({
      index: i,
      inputChar: ch,
      outputChar: outChar,
      isLetter: true,
      isUpperCase: isUpper,
      keyChar,
      keyPosition,
      plaintextRow: mode === "encrypt" ? textIdx : outIdx,
      keyCol: keyIdx,
      resultIndex: outIdx,
    });
    keyCursor += 1;
  }

  return { result, steps };
}

/**
 * Encrypts plaintext with the Vigenère cipher.
 * Shifts A-Z/a-z only, preserves case and punctuation, and advances the key only on letters.
 */
export function vigenereEncrypt(plaintext: string, key: string): string {
  return transformVigenere(plaintext, key, "encrypt").result;
}

/**
 * Decrypts Vigenère ciphertext with the given key.
 * Shifts A-Z/a-z only, preserves case and punctuation, and advances the key only on letters.
 */
export function vigenereDecrypt(ciphertext: string, key: string): string {
  return transformVigenere(ciphertext, key, "decrypt").result;
}

/**
 * Returns character-by-character trace for interactive Tabula Recta visualization.
 */
export function vigenereTrace(
  text: string,
  key: string,
  mode: "encrypt" | "decrypt"
): VigenereStep[] {
  return transformVigenere(text, key, mode).steps;
}

/**
 * Computes Friedman's Index of Coincidence on the A-Z letters of a string.
 * English prose is ~0.0667; uniform random text is ~0.0385 (1/26).
 */
export function indexOfCoincidence(text: string): number {
  const letters = extractLetters(text);
  const n = letters.length;
  if (n < 2) {
    return 0;
  }

  const counts = new Array<number>(26).fill(0);
  for (let i = 0; i < n; i += 1) {
    counts[letters.charCodeAt(i) - 65] += 1;
  }

  let numerator = 0;
  for (let i = 0; i < 26; i += 1) {
    numerator += counts[i] * (counts[i] - 1);
  }
  return numerator / (n * (n - 1));
}

/**
 * Evaluates candidate key lengths 1..maxLen by partitioning ciphertext letters into
 * `length` cosets and measuring the mean Index of Coincidence.
 */
export function estimateKeyLengthByIoC(
  ciphertext: string,
  maxLen = 16
): IoCLengthCandidate[] {
  const letters = extractLetters(ciphertext);
  if (letters.length < 2) {
    return [];
  }

  const boundedMax = Math.min(maxLen, Math.max(1, Math.floor(letters.length / 2)));
  const candidates: IoCLengthCandidate[] = [];

  for (let len = 1; len <= boundedMax; len += 1) {
    let sumIoC = 0;
    for (let col = 0; col < len; col += 1) {
      let coset = "";
      for (let i = col; i < letters.length; i += len) {
        coset += letters[i];
      }
      sumIoC += indexOfCoincidence(coset);
    }
    const averageIoC = sumIoC / len;
    candidates.push({
      length: len,
      averageIoC,
      distanceFromEnglish: Math.abs(averageIoC - ENGLISH_IOC),
    });
  }

  return candidates.sort((a, b) => a.distanceFromEnglish - b.distanceFromEnglish);
}

/**
 * Performs Kasiski examination by finding repeated n-grams (default 3-grams and 4-grams)
 * in the stripped A-Z ciphertext and tallying divisors of the spacings between occurrences.
 */
export function kasiskiExamination(
  ciphertext: string,
  minGram = 3,
  maxGram = 4,
  maxKeyLength = 20
): KasiskiResult {
  const letters = extractLetters(ciphertext);
  const occurrenceMap = new Map<string, number[]>();

  for (let gramLen = minGram; gramLen <= maxGram; gramLen += 1) {
    for (let i = 0; i <= letters.length - gramLen; i += 1) {
      const gram = letters.slice(i, i + gramLen);
      const existing = occurrenceMap.get(gram);
      if (existing) {
        existing.push(i);
      } else {
        occurrenceMap.set(gram, [i]);
      }
    }
  }

  const sequences: KasiskiSequence[] = [];
  const factorCounts = new Map<number, number>();

  for (const [sequence, positions] of occurrenceMap.entries()) {
    if (positions.length < 2) {
      continue;
    }
    const spacings: number[] = [];
    for (let i = 1; i < positions.length; i += 1) {
      const diff = positions[i] - positions[i - 1];
      spacings.push(diff);
      const upper = Math.min(diff, maxKeyLength);
      for (let factor = 2; factor <= upper; factor += 1) {
        if (diff % factor === 0) {
          // Weight longer n-grams slightly higher as they are less likely coincidental.
          const weight = sequence.length >= 4 ? 2 : 1;
          factorCounts.set(factor, (factorCounts.get(factor) ?? 0) + weight);
        }
      }
    }
    sequences.push({ sequence, positions, spacings });
  }

  sequences.sort(
    (a, b) =>
      b.positions.length - a.positions.length ||
      b.sequence.length - a.sequence.length
  );

  const candidates: KeyLengthCandidate[] = Array.from(factorCounts.entries())
    .map(([length, score]) => ({ length, score }))
    .sort((a, b) => b.score - a.score || a.length - b.length);

  return {
    sanitizedLength: letters.length,
    sequences: sequences.slice(0, 20),
    candidates: candidates.slice(0, 10),
  };
}

/**
 * Recovers the most likely Vigenère key of a given length using per-coset
 * chi-squared Caesar frequency analysis, then decrypts the original ciphertext.
 */
export function crackVigenere(
  ciphertext: string,
  keyLength: number
): VigenereCrackResult {
  if (!Number.isInteger(keyLength) || keyLength < 1) {
    throw new Error("Key length must be a positive integer.");
  }

  const letters = extractLetters(ciphertext);
  if (letters.length === 0) {
    throw new Error("Ciphertext must contain at least one letter.");
  }

  let key = "";
  const columnShifts: number[] = [];

  for (let col = 0; col < keyLength; col += 1) {
    let coset = "";
    for (let i = col; i < letters.length; i += keyLength) {
      coset += letters[i];
    }
    const best = caesarBruteForce(coset)[0];
    const shift = best ? best.shift : 0;
    columnShifts.push(shift);
    key += String.fromCharCode(65 + shift);
  }

  return {
    key,
    plaintext: vigenereDecrypt(ciphertext, key),
    columnShifts,
  };
}
