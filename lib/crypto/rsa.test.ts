import { describe, expect, it } from "vitest";
import {
  createRsaKeyPairFromPrimes,
  factorPollardRho,
  factorTrialDivision,
  generateRsaKeyPair,
  rsaDecrypt,
  rsaEncrypt,
} from "./rsa";

describe("RSA BigInt implementation", () => {
  it("matches the canonical textbook RSA vector p=61, q=53, e=17, m=65 -> 2790", () => {
    const keys = createRsaKeyPairFromPrimes(61n, 53n, 17n);
    expect(keys.n).toBe(3233n);
    expect(keys.phi).toBe(3120n);
    expect(keys.d).toBe(2753n);

    const ciphertext = rsaEncrypt(65n, keys.e, keys.n);
    expect(ciphertext).toBe(2790n);

    const recovered = rsaDecrypt(ciphertext, keys.d, keys.n);
    expect(recovered).toBe(65n);
  });

  it("rejects messages where m >= n or m < 0", () => {
    expect(() => rsaEncrypt(3233n, 17n, 3233n)).toThrow(/m >= n/);
    expect(() => rsaEncrypt(5000n, 17n, 3233n)).toThrow(/m >= n/);
    expect(() => rsaEncrypt(-1n, 17n, 3233n)).toThrow();
  });

  it("validates prime inputs and distinctness", () => {
    expect(() => createRsaKeyPairFromPrimes(61n, 61n, 17n)).toThrow();
    expect(() => createRsaKeyPairFromPrimes(60n, 53n, 17n)).toThrow();
    expect(() => createRsaKeyPairFromPrimes(61n, 53n, 12n)).toThrow();
  });

  it("generates random RSA keys and round-trips messages", () => {
    const keys = generateRsaKeyPair(12);
    const m = 123456n % keys.n;
    const c = rsaEncrypt(m, keys.e, keys.n);
    expect(rsaDecrypt(c, keys.d, keys.n)).toBe(m);
  });

  it("factors composite moduli via trial division and Pollard's rho", () => {
    const trial = factorTrialDivision(3233n);
    expect(trial.complete).toBe(true);
    expect(trial.p).toBe(53n);
    expect(trial.q).toBe(61n);

    const rhoSmall = factorPollardRho(3233n);
    expect(rhoSmall.complete).toBe(true);
    expect(rhoSmall.p! * rhoSmall.q!).toBe(3233n);

    // 104723 * 104729 = 10967535067
    const semi = 104723n * 104729n;
    const rhoLarge = factorPollardRho(semi);
    expect(rhoLarge.complete).toBe(true);
    expect(rhoLarge.p).toBe(104723n);
    expect(rhoLarge.q).toBe(104729n);

    const primeCheck = factorPollardRho(104729n);
    expect(primeCheck.p).toBeNull();
    expect(primeCheck.complete).toBe(true);
  });
});
