import { describe, expect, it } from "vitest";
import {
  extendedGcd,
  gcd,
  gcdWithSteps,
  millerRabin,
  mod,
  modInverse,
  modPow,
  modPowWithSteps,
  modularMultiplicationPairs,
  sieveOfEratosthenes,
} from "./numberTheory";

describe("Number theory utilities", () => {
  it("computes Sieve of Eratosthenes primes and animation steps", () => {
    const res = sieveOfEratosthenes(30);
    expect(res.primes).toEqual([2, 3, 5, 7, 11, 13, 17, 19, 23, 29]);
    expect(res.steps[0].action).toBe("select_prime");
    expect(res.steps[res.steps.length - 1].action).toBe("complete");
  });

  it("runs Miller-Rabin accurately on primes, composites, and Carmichael numbers", () => {
    for (const p of [2n, 3n, 5n, 53n, 61n, 65537n, 2147483647n]) {
      expect(millerRabin(p).isPrime).toBe(true);
    }
    // Includes Carmichael numbers 561, 1105, 1729, 41041
    for (const c of [0n, 1n, 4n, 9n, 561n, 1105n, 1729n, 3233n, 41041n]) {
      expect(millerRabin(c).isPrime).toBe(false);
    }
  });

  it("computes gcd and Euclidean division steps", () => {
    expect(gcd(48n, 18n)).toBe(6n);
    expect(gcd(-48n, 18n)).toBe(6n);
    const traced = gcdWithSteps(252n, 105n);
    expect(traced.gcd).toBe(21n);
    expect(traced.steps.length).toBeGreaterThan(0);
    expect(traced.steps[traced.steps.length - 1].remainder).toBe(0n);
  });

  it("satisfies Bézout's identity in extendedGcd and finds modular inverses", () => {
    const cases: Array<[bigint, bigint]> = [
      [17n, 3120n],
      [240n, 46n],
      [-35n, 64n],
      [101n, 4620n],
    ];
    for (const [a, b] of cases) {
      const res = extendedGcd(a, b);
      expect(a * res.x + b * res.y).toBe(res.gcd);
    }

    const inv = modInverse(17n, 3120n);
    expect(inv.inverse).toBe(2753n);
    expect(mod(17n * 2753n, 3120n)).toBe(1n);

    expect(modInverse(6n, 12n).inverse).toBeNull();
  });

  it("computes fast modular exponentiation and square-and-multiply trace", () => {
    expect(modPow(65n, 17n, 3233n)).toBe(2790n);
    expect(modPow(2790n, 2753n, 3233n)).toBe(65n);

    const traced = modPowWithSteps(65n, 17n, 3233n);
    expect(traced.binaryExponent).toBe("10001");
    expect(traced.result).toBe(2790n);
    expect(traced.steps).toHaveLength(5);
    expect(traced.steps[traced.steps.length - 1].afterMultiply).toBe(2790n);
  });

  it("generates modular multiplication circle pairs", () => {
    const pairs = modularMultiplicationPairs(2, 10);
    expect(pairs).toHaveLength(10);
    expect(pairs[7]).toEqual({ from: 7, to: 4 });
  });
});
