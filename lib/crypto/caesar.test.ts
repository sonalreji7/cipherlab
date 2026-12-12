import { describe, expect, it } from "vitest";
import {
  caesarBruteForce,
  caesarDecrypt,
  caesarEncrypt,
  caesarFrequencyAnalysis,
  caesarTrace,
  normalizeShift,
} from "./caesar";

describe("Caesar cipher", () => {
  it("encrypts and decrypts the canonical test vector HELLO -> KHOOR", () => {
    expect(caesarEncrypt("HELLO", 3)).toBe("KHOOR");
    expect(caesarDecrypt("KHOOR", 3)).toBe("HELLO");
  });

  it("shifts A-Z only while preserving case, spaces, digits, and punctuation", () => {
    const input = "Hello, World! 2026 [Test-Xyz]";
    const encrypted = caesarEncrypt(input, 5);
    expect(encrypted).toBe("Mjqqt, Btwqi! 2026 [Yjxy-Cde]");
    expect(caesarDecrypt(encrypted, 5)).toBe(input);
  });

  it("normalizes negative, large, and non-finite shifts safely modulo 26", () => {
    expect(normalizeShift(-3)).toBe(23);
    expect(normalizeShift(29)).toBe(3);
    expect(normalizeShift(Number.NaN)).toBe(0);
    expect(normalizeShift(Number.POSITIVE_INFINITY)).toBe(0);
    expect(caesarEncrypt("HELLO", 29)).toBe("KHOOR");
    expect(caesarEncrypt("KHOOR", -3)).toBe("HELLO");
  });

  it("produces step-by-step animation traces", () => {
    const steps = caesarTrace("A!z", 2, "encrypt");
    expect(steps).toHaveLength(3);
    expect(steps[0]).toMatchObject({
      inputChar: "A",
      outputChar: "C",
      isLetter: true,
      alphaIndex: 0,
      shiftedIndex: 2,
    });
    expect(steps[1]).toMatchObject({
      inputChar: "!",
      outputChar: "!",
      isLetter: false,
      alphaIndex: null,
    });
    expect(steps[2]).toMatchObject({
      inputChar: "z",
      outputChar: "b",
      isLetter: true,
      isUpperCase: false,
      alphaIndex: 25,
      shiftedIndex: 1,
    });
  });

  it("computes letter frequency analysis accurately", () => {
    const freq = caesarFrequencyAnalysis("AAB! c");
    expect(freq.totalLetters).toBe(4);
    const aEntry = freq.entries.find((e) => e.letter === "A");
    expect(aEntry?.count).toBe(2);
    expect(aEntry?.percentage).toBeCloseTo(50, 5);
  });

  it("recovers English plaintext via chi-squared brute force", () => {
    const plaintext =
      "FREQUENCY ANALYSIS BREAKS MONOALPHABETIC SUBSTITUTION CIPHERS IN MILLISECONDS";
    const ciphertext = caesarEncrypt(plaintext, 17);
    const candidates = caesarBruteForce(ciphertext);
    expect(candidates).toHaveLength(26);
    expect(candidates[0].shift).toBe(17);
    expect(candidates[0].plaintext).toBe(plaintext);
  });
});
