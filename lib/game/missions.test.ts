import { describe, expect, it } from "vitest";
import {
  CAESAR_MISSION_PLAINTEXT,
  CAESAR_MISSION_SHIFT,
  EVES_HEIST_VECTOR,
  TWO_KEYS_VECTOR,
  VIGENERE_MISSION_KEY,
  VIGENERE_MISSION_PLAINTEXT,
  calculateMissionScore,
  computeRank,
  computeStars,
  verifyCaesarMission,
  verifyEvesHeistMission,
  verifyPrimeForgeMission,
  verifyTwoKeysMission,
  verifyVigenereMission,
} from "./missions";

describe("Game missions & scoring logic", () => {
  it("computes stars, hint penalties, and ranks accurately", () => {
    expect(computeStars(900)).toBe(3);
    expect(computeStars(700)).toBe(2);
    expect(computeStars(400)).toBe(1);

    expect(calculateMissionScore(1000, 150, 1)).toBe(800);
    expect(computeRank(500, 1)).toBe("Recruit");
    expect(computeRank(1200, 2)).toBe("Codebreaker");
    expect(computeRank(2700, 3)).toBe("Cryptanalyst");
    expect(computeRank(4500, 5)).toBe("Cipher Master");
  });

  it("verifies all five missions with exact crypto checks", () => {
    expect(verifyCaesarMission(CAESAR_MISSION_PLAINTEXT, CAESAR_MISSION_SHIFT)).toBe(true);
    expect(verifyCaesarMission("WRONG", 7)).toBe(false);

    expect(verifyVigenereMission(VIGENERE_MISSION_KEY, VIGENERE_MISSION_PLAINTEXT)).toBe(true);
    expect(verifyVigenereMission("KEYS", VIGENERE_MISSION_PLAINTEXT)).toBe(false);

    expect(verifyPrimeForgeMission("561", "53", "61").ok).toBe(true);
    expect(verifyPrimeForgeMission("61", "53", "61").ok).toBe(false);
    expect(verifyPrimeForgeMission("1729", "10", "300").ok).toBe(false);

    expect(verifyTwoKeysMission(TWO_KEYS_VECTOR.d.toString(), TWO_KEYS_VECTOR.m.toString())).toBe(true);
    expect(verifyTwoKeysMission("123", "65").valueOf()).toBe(false);

    expect(
      verifyEvesHeistMission(
        EVES_HEIST_VECTOR.p.toString(),
        EVES_HEIST_VECTOR.q.toString(),
        EVES_HEIST_VECTOR.secretM.toString()
      ).ok
    ).toBe(true);
  });
});
