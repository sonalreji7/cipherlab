import { describe, expect, it } from "vitest";
import {
  crackVigenere,
  estimateKeyLengthByIoC,
  indexOfCoincidence,
  kasiskiExamination,
  sanitizeVigenereKey,
  vigenereDecrypt,
  vigenereEncrypt,
  vigenereTrace,
} from "./vigenere";

describe("Vigenère cipher", () => {
  it("matches the canonical ATTACKATDAWN / LEMON -> LXFOPVEFRNHR test vector", () => {
    expect(vigenereEncrypt("ATTACKATDAWN", "LEMON")).toBe("LXFOPVEFRNHR");
    expect(vigenereDecrypt("LXFOPVEFRNHR", "LEMON")).toBe("ATTACKATDAWN");
  });

  it("preserves case and punctuation and advances key only on letters", () => {
    const plaintext = "Attack, at dawn! 09:00";
    const ciphertext = vigenereEncrypt(plaintext, "lemon");
    expect(ciphertext).toBe("Lxfopv, ef rnhr! 09:00");
    expect(vigenereDecrypt(ciphertext, "LEMON")).toBe(plaintext);
  });

  it("sanitizes keys and throws if no A-Z letters exist", () => {
    expect(sanitizeVigenereKey("le-mon! 42")).toBe("LEMON");
    expect(() => sanitizeVigenereKey("1234!@#")).toThrow();
  });

  it("records key positions only on letters in vigenereTrace", () => {
    const steps = vigenereTrace("A B", "KEY", "encrypt");
    expect(steps[0].keyChar).toBe("K");
    expect(steps[1].isLetter).toBe(false);
    expect(steps[1].keyChar).toBeNull();
    expect(steps[2].keyChar).toBe("E");
    expect(steps[2].keyPosition).toBe(1);
  });

  it("identifies key length and cracks realistic Vigenère ciphertext", () => {
    const prose =
      "Cryptography is the practice and study of techniques for secure communication in the presence of adversarial behavior. Modern cryptographic algorithms combine number theory and computational complexity so that authorized parties can verify authenticity and confidentiality while eavesdroppers face intractable problems.";
    const key = "CIPHER";
    const ciphertext = vigenereEncrypt(prose, key);

    expect(indexOfCoincidence(prose)).toBeGreaterThan(0.058);
    expect(indexOfCoincidence(ciphertext)).toBeLessThan(0.052);

    const kasiski = kasiskiExamination(ciphertext);
    const topKasiskiLengths = kasiski.candidates.slice(0, 5).map((c) => c.length);
    expect(topKasiskiLengths).toContain(6);

    const iocCandidates = estimateKeyLengthByIoC(ciphertext, 12);
    expect(iocCandidates[0].length === 6 || iocCandidates[0].length === 12).toBe(true);

    const cracked = crackVigenere(ciphertext, 6);
    expect(cracked.key).toBe(key);
    expect(cracked.plaintext).toBe(prose);
  });
});
