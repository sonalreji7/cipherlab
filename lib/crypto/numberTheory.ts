export interface SieveStep {
  stepIndex: number;
  action: "select_prime" | "cross_multiple" | "complete";
  currentPrime: number;
  targetNumber: number | null;
  crossedBy: number | null;
}

export interface SieveResult {
  limit: number;
  primes: number[];
  steps: SieveStep[];
}

export interface EuclidStep {
  stepIndex: number;
  a: bigint;
  b: bigint;
  quotient: bigint;
  remainder: bigint;
}

export interface ExtendedEuclidStep {
  stepIndex: number;
  r: bigint;
  oldR: bigint;
  quotient: bigint;
  s: bigint;
  oldS: bigint;
  t: bigint;
  oldT: bigint;
}

export interface SquareMultiplyStep {
  stepIndex: number;
  bitIndex: number;
  bit: "0" | "1";
  prevAcc: bigint;
  afterSquare: bigint;
  afterMultiply: bigint;
  didMultiply: boolean;
}

export interface MillerRabinRound {
  base: bigint;
  d: bigint;
  s: number;
  sequence: bigint[];
  passed: boolean;
  reason: string;
}

export interface MillerRabinResult {
  n: bigint;
  isPrime: boolean;
  witness: bigint | null;
  rounds: MillerRabinRound[];
}

const DETERMINISTIC_BASES_64 = [
  2n,
  3n,
  5n,
  7n,
  11n,
  13n,
  17n,
  19n,
  23n,
  29n,
  31n,
  37n,
];

function absBigInt(n: bigint): bigint {
  return n < 0n ? -n : n;
}

/**
 * Canonical modulo returning a value in [0, m - 1].
 */
export function mod(n: bigint, m: bigint): bigint {
  if (m <= 0n) {
    throw new Error("Modulus must be positive.");
  }
  return ((n % m) + m) % m;
}

/**
 * Computes primes up to `limit` using the Sieve of Eratosthenes and records
 * animation steps for interactive visualization.
 */
export function sieveOfEratosthenes(limit: number): SieveResult {
  const n = Math.trunc(limit);
  if (n < 2) {
    return { limit: n, primes: [], steps: [] };
  }
  if (n > 2000) {
    throw new Error("Animated sieve limit is capped at 2000 for interactive visualization.");
  }

  const isComposite = new Uint8Array(n + 1);
  const steps: SieveStep[] = [];
  let stepIndex = 0;

  for (let p = 2; p * p <= n; p += 1) {
    if (isComposite[p] === 0) {
      steps.push({
        stepIndex: stepIndex++,
        action: "select_prime",
        currentPrime: p,
        targetNumber: p,
        crossedBy: null,
      });

      for (let multiple = p * p; multiple <= n; multiple += p) {
        if (isComposite[multiple] === 0) {
          isComposite[multiple] = 1;
          steps.push({
            stepIndex: stepIndex++,
            action: "cross_multiple",
            currentPrime: p,
            targetNumber: multiple,
            crossedBy: p,
          });
        }
      }
    }
  }

  const primes: number[] = [];
  for (let i = 2; i <= n; i += 1) {
    if (isComposite[i] === 0) {
      primes.push(i);
    }
  }

  steps.push({
    stepIndex: stepIndex++,
    action: "complete",
    currentPrime: primes[primes.length - 1] ?? 2,
    targetNumber: null,
    crossedBy: null,
  });

  return { limit: n, primes, steps };
}

/**
 * Greatest common divisor via the Euclidean algorithm.
 */
export function gcd(a: bigint, b: bigint): bigint {
  let x = absBigInt(a);
  let y = absBigInt(b);
  while (y !== 0n) {
    const r = x % y;
    x = y;
    y = r;
  }
  return x;
}

/**
 * Euclidean algorithm with recorded division steps a = q * b + r.
 */
export function gcdWithSteps(
  a: bigint,
  b: bigint
): { gcd: bigint; steps: EuclidStep[] } {
  let x = absBigInt(a);
  let y = absBigInt(b);
  const steps: EuclidStep[] = [];
  let stepIndex = 0;

  while (y !== 0n) {
    const quotient = x / y;
    const remainder = x % y;
    steps.push({
      stepIndex: stepIndex++,
      a: x,
      b: y,
      quotient,
      remainder,
    });
    x = y;
    y = remainder;
  }

  return { gcd: x, steps };
}

/**
 * Extended Euclidean Algorithm returning { gcd, x, y } such that a*x + b*y = gcd >= 0.
 */
export function extendedGcd(
  a: bigint,
  b: bigint
): { gcd: bigint; x: bigint; y: bigint; steps: ExtendedEuclidStep[] } {
  const signA = a < 0n ? -1n : 1n;
  const signB = b < 0n ? -1n : 1n;
  let oldR = absBigInt(a);
  let r = absBigInt(b);
  let oldS = 1n;
  let s = 0n;
  let oldT = 0n;
  let t = 1n;

  const steps: ExtendedEuclidStep[] = [];
  let stepIndex = 0;

  while (r !== 0n) {
    const quotient = oldR / r;
    const nextR = oldR - quotient * r;
    const nextS = oldS - quotient * s;
    const nextT = oldT - quotient * t;

    steps.push({
      stepIndex: stepIndex++,
      r,
      oldR,
      quotient,
      s,
      oldS,
      t,
      oldT,
    });

    oldR = r;
    r = nextR;
    oldS = s;
    s = nextS;
    oldT = t;
    t = nextT;
  }

  return {
    gcd: oldR,
    x: oldS * signA,
    y: oldT * signB,
    steps,
  };
}

/**
 * Computes the modular multiplicative inverse of `a` modulo `m`, or null if gcd(a, m) !== 1.
 */
export function modInverse(
  a: bigint,
  m: bigint
): { inverse: bigint | null; gcd: bigint; steps: ExtendedEuclidStep[] } {
  if (m <= 1n) {
    return { inverse: null, gcd: gcd(a, m), steps: [] };
  }

  const aNorm = mod(a, m);
  const ext = extendedGcd(aNorm, m);
  if (ext.gcd !== 1n) {
    return { inverse: null, gcd: ext.gcd, steps: ext.steps };
  }

  return {
    inverse: mod(ext.x, m),
    gcd: 1n,
    steps: ext.steps,
  };
}

/**
 * Fast modular exponentiation via binary square-and-multiply (BigInt).
 */
export function modPow(base: bigint, exponent: bigint, modulus: bigint): bigint {
  if (modulus <= 0n) {
    throw new Error("Modulus must be positive.");
  }
  if (exponent < 0n) {
    throw new Error("Exponent must be non-negative.");
  }
  if (modulus === 1n) {
    return 0n;
  }

  let result = 1n;
  let b = mod(base, modulus);
  let e = exponent;

  while (e > 0n) {
    if ((e & 1n) === 1n) {
      result = (result * b) % modulus;
    }
    e >>= 1n;
    if (e > 0n) {
      b = (b * b) % modulus;
    }
  }
  return result;
}

/**
 * Left-to-right binary square-and-multiply modular exponentiation with step-by-step trace.
 */
export function modPowWithSteps(
  base: bigint,
  exponent: bigint,
  modulus: bigint
): {
  result: bigint;
  binaryExponent: string;
  steps: SquareMultiplyStep[];
} {
  if (modulus <= 0n) {
    throw new Error("Modulus must be positive.");
  }
  if (exponent < 0n) {
    throw new Error("Exponent must be non-negative.");
  }
  if (modulus === 1n) {
    return { result: 0n, binaryExponent: exponent.toString(2), steps: [] };
  }

  const binaryExponent = exponent.toString(2);
  const normBase = mod(base, modulus);
  let acc = 1n;
  const steps: SquareMultiplyStep[] = [];

  if (exponent === 0n) {
    return { result: 1n, binaryExponent: "0", steps: [] };
  }

  for (let i = 0; i < binaryExponent.length; i += 1) {
    const bit = binaryExponent[i] === "1" ? "1" : "0";
    const prevAcc = acc;
    const afterSquare = (prevAcc * prevAcc) % modulus;
    const didMultiply = bit === "1";
    const afterMultiply = didMultiply
      ? (afterSquare * normBase) % modulus
      : afterSquare;

    steps.push({
      stepIndex: i,
      bitIndex: binaryExponent.length - 1 - i,
      bit,
      prevAcc,
      afterSquare,
      afterMultiply,
      didMultiply,
    });
    acc = afterMultiply;
  }

  return {
    result: acc,
    binaryExponent,
    steps,
  };
}

/**
 * Miller-Rabin primality test (deterministic for all n < 3.317 * 10^24 using the
 * first 12 prime bases, and probabilistic with high confidence for larger n).
 */
export function millerRabin(
  n: bigint,
  customBases?: bigint[]
): MillerRabinResult {
  if (n < 2n) {
    return { n, isPrime: false, witness: null, rounds: [] };
  }
  if (n === 2n || n === 3n) {
    return {
      n,
      isPrime: true,
      witness: null,
      rounds: [
        {
          base: n,
          d: 1n,
          s: 0,
          sequence: [n],
          passed: true,
          reason: `${n} is prime by definition.`,
        },
      ],
    };
  }
  if (n % 2n === 0n) {
    return {
      n,
      isPrime: false,
      witness: 2n,
      rounds: [
        {
          base: 2n,
          d: n / 2n,
          s: 1,
          sequence: [0n],
          passed: false,
          reason: "Even integer greater than 2 is divisible by 2.",
        },
      ],
    };
  }

  // Write n - 1 = d * 2^s with d odd
  let d = n - 1n;
  let s = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    s += 1;
  }

  const candidateBases = (customBases ?? DETERMINISTIC_BASES_64).filter(
    (a) => a >= 2n && a < n
  );
  const rounds: MillerRabinRound[] = [];

  for (const base of candidateBases) {
    if (gcd(base, n) !== 1n) {
      rounds.push({
        base,
        d,
        s,
        sequence: [],
        passed: false,
        reason: `Base ${base} shares a non-trivial factor with ${n}.`,
      });
      return { n, isPrime: false, witness: base, rounds };
    }

    let x = modPow(base, d, n);
    const sequence: bigint[] = [x];

    if (x === 1n || x === n - 1n) {
      rounds.push({
        base,
        d,
        s,
        sequence,
        passed: true,
        reason:
          x === 1n
            ? `${base}^d ≡ 1 (mod ${n})`
            : `${base}^d ≡ -1 (mod ${n})`,
      });
      continue;
    }

    let foundMinusOne = false;
    for (let r = 1; r < s; r += 1) {
      x = (x * x) % n;
      sequence.push(x);
      if (x === n - 1n) {
        foundMinusOne = true;
        break;
      }
      if (x === 1n) {
        break;
      }
    }

    if (foundMinusOne) {
      rounds.push({
        base,
        d,
        s,
        sequence,
        passed: true,
        reason: `Squaring reached ${n - 1n} (≡ -1 mod ${n}).`,
      });
    } else {
      rounds.push({
        base,
        d,
        s,
        sequence,
        passed: false,
        reason: `${base} is a Miller-Rabin witness proving ${n} is composite.`,
      });
      return { n, isPrime: false, witness: base, rounds };
    }
  }

  return { n, isPrime: true, witness: null, rounds };
}

/**
 * Computes modular multiplication pairs i -> (i * multiplier) mod modulus
 * for cardioid / times-table circle visualization.
 */
export function modularMultiplicationPairs(
  multiplier: number,
  modulus: number
): Array<{ from: number; to: number }> {
  const m = Math.max(2, Math.trunc(modulus));
  const k = Math.trunc(multiplier);
  const pairs: Array<{ from: number; to: number }> = [];
  for (let i = 0; i < m; i += 1) {
    pairs.push({
      from: i,
      to: ((i * k) % m + m) % m,
    });
  }
  return pairs;
}
