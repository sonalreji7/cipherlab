import {
  gcd,
  millerRabin,
  modInverse,
  modPow,
  modPowWithSteps,
  type SquareMultiplyStep,
} from "./numberTheory";

export const RSA_SECURITY_NOTICE =
  "Textbook RSA (raw m^e mod n) is strictly educational and cryptographically insecure without randomized padding such as RSA-OAEP: it is deterministic, malleable (c1 * c2 = (m1 * m2)^e mod n), and vulnerable to small-exponent and chosen-ciphertext attacks.";

export const SHORS_ALGORITHM_NOTE =
  "Shor's quantum algorithm factors an n-bit RSA modulus N in polynomial time O((log N)^3) using a Quantum Fourier Transform to find the period of f(x) = a^x mod N. A sufficiently large fault-tolerant quantum computer would break RSA regardless of classical key size, which is why modern standards migrate toward post-quantum cryptography (e.g., ML-KEM / ML-DSA).";

export interface RsaKeyPair {
  p: bigint;
  q: bigint;
  n: bigint;
  phi: bigint;
  e: bigint;
  d: bigint;
  bitLength: number;
}

export interface RsaStepTrace {
  result: bigint;
  binaryExponent: string;
  steps: SquareMultiplyStep[];
}

export interface FactorResult {
  n: bigint;
  p: bigint | null;
  q: bigint | null;
  iterations: number;
  durationMs: number;
  method: "trial-division" | "pollard-rho";
  complete: boolean;
  note?: string;
}

function defaultRng(): number {
  if (typeof globalThis.crypto?.getRandomValues === "function") {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] / 0x100000000;
  }
  return Math.random();
}

function randomBigIntBits(bits: number, rng: () => number): bigint {
  if (bits < 2) {
    throw new Error("Bit length must be at least 2.");
  }
  let value = 1n << BigInt(bits - 1); // ensure MSB is 1
  for (let i = 1; i < bits - 1; i += 1) {
    if (rng() >= 0.5) {
      value |= 1n << BigInt(i);
    }
  }
  value |= 1n; // ensure odd
  return value;
}

/**
 * Generates a probable/deterministic prime with the requested bit length.
 */
export function generateRandomPrime(
  bits: number,
  rng: () => number = defaultRng
): bigint {
  if (bits < 3 || bits > 64) {
    throw new Error("Interactive prime bit length must be between 3 and 64 bits.");
  }

  let candidate = randomBigIntBits(bits, rng);
  const maxVal = 1n << BigInt(bits);
  const minVal = 1n << BigInt(bits - 1);

  for (let attempts = 0; attempts < 5000; attempts += 1) {
    if (millerRabin(candidate).isPrime) {
      return candidate;
    }
    candidate += 2n;
    if (candidate >= maxVal) {
      candidate = minVal | 1n;
    }
  }

  throw new Error(`Failed to find a ${bits}-bit prime within attempt budget.`);
}

/**
 * Selects a standard valid public exponent e coprime to phi(n).
 */
export function choosePublicExponent(phi: bigint): bigint {
  if (phi <= 2n) {
    throw new Error("phi(n) must be greater than 2.");
  }
  if (65537n < phi && gcd(65537n, phi) === 1n) {
    return 65537n;
  }
  for (const preferred of [17n, 3n, 5n, 7n, 11n, 13n]) {
    if (preferred < phi && gcd(preferred, phi) === 1n) {
      return preferred;
    }
  }
  for (let e = 3n; e < phi; e += 2n) {
    if (gcd(e, phi) === 1n) {
      return e;
    }
  }
  throw new Error("Unable to find a valid public exponent e coprime to phi(n).");
}

/**
 * Constructs an educational RSA key pair from explicit primes p and q (and optional e).
 */
export function createRsaKeyPairFromPrimes(
  p: bigint,
  q: bigint,
  requestedE?: bigint
): RsaKeyPair {
  if (p <= 1n || q <= 1n) {
    throw new Error("Primes p and q must both be greater than 1.");
  }
  if (p === q) {
    throw new Error("Primes p and q must be distinct.");
  }
  if (!millerRabin(p).isPrime) {
    throw new Error(`p = ${p} is not prime.`);
  }
  if (!millerRabin(q).isPrime) {
    throw new Error(`q = ${q} is not prime.`);
  }

  const n = p * q;
  const phi = (p - 1n) * (q - 1n);
  const e = requestedE !== undefined ? requestedE : choosePublicExponent(phi);

  if (e <= 1n || e >= phi) {
    throw new Error(`Public exponent e (${e}) must satisfy 1 < e < phi(n) (${phi}).`);
  }
  if (gcd(e, phi) !== 1n) {
    throw new Error(`Public exponent e (${e}) is not coprime to phi(n) (${phi}).`);
  }

  const inv = modInverse(e, phi);
  if (inv.inverse === null) {
    throw new Error("Failed to compute modular inverse d = e^-1 mod phi(n).");
  }

  return {
    p,
    q,
    n,
    phi,
    e,
    d: inv.inverse,
    bitLength: n.toString(2).length,
  };
}

/**
 * Generates an educational RSA key pair with two distinct primes of `primeBits` each.
 */
export function generateRsaKeyPair(
  primeBits = 16,
  rng: () => number = defaultRng
): RsaKeyPair {
  const p = generateRandomPrime(primeBits, rng);
  let q = generateRandomPrime(primeBits, rng);
  let guard = 0;
  while (q === p && guard < 20) {
    q = generateRandomPrime(primeBits, rng);
    guard += 1;
  }
  if (q === p) {
    throw new Error("Could not generate two distinct primes.");
  }
  return createRsaKeyPairFromPrimes(p, q);
}

/**
 * Textbook RSA encryption: c = m^e mod n.
 * Strictly rejects messages outside [0, n - 1].
 */
export function rsaEncrypt(m: bigint, e: bigint, n: bigint): bigint {
  if (n <= 1n) {
    throw new Error("RSA modulus n must be greater than 1.");
  }
  if (m < 0n || m >= n) {
    throw new Error(
      `RSA message m (${m}) must satisfy 0 <= m < n (${n}). Messages with m >= n wrap modulo n and cannot be uniquely decrypted.`
    );
  }
  return modPow(m, e, n);
}

/**
 * Textbook RSA decryption: m = c^d mod n.
 */
export function rsaDecrypt(c: bigint, d: bigint, n: bigint): bigint {
  if (n <= 1n) {
    throw new Error("RSA modulus n must be greater than 1.");
  }
  if (c < 0n || c >= n) {
    throw new Error(`RSA ciphertext c (${c}) must satisfy 0 <= c < n (${n}).`);
  }
  return modPow(c, d, n);
}

/**
 * Textbook RSA encryption with square-and-multiply step trace.
 */
export function rsaEncryptWithSteps(m: bigint, e: bigint, n: bigint): RsaStepTrace {
  if (m < 0n || m >= n) {
    throw new Error(`RSA message m (${m}) must satisfy 0 <= m < n (${n}).`);
  }
  return modPowWithSteps(m, e, n);
}

/**
 * Textbook RSA decryption with square-and-multiply step trace.
 */
export function rsaDecryptWithSteps(c: bigint, d: bigint, n: bigint): RsaStepTrace {
  if (c < 0n || c >= n) {
    throw new Error(`RSA ciphertext c (${c}) must satisfy 0 <= c < n (${n}).`);
  }
  return modPowWithSteps(c, d, n);
}

/**
 * Factors composite integer `n` by trial division up to sqrt(n) or `maxIterations`.
 */
export function factorTrialDivision(
  n: bigint,
  maxIterations = 2_000_000
): FactorResult {
  const start = performance.now();
  if (n < 4n) {
    return {
      n,
      p: null,
      q: null,
      iterations: 0,
      durationMs: performance.now() - start,
      method: "trial-division",
      complete: true,
      note: "Number is less than 4.",
    };
  }
  if (n % 2n === 0n) {
    return {
      n,
      p: 2n,
      q: n / 2n,
      iterations: 1,
      durationMs: performance.now() - start,
      method: "trial-division",
      complete: true,
    };
  }

  let iterations = 0;
  for (let d = 3n; d * d <= n; d += 2n) {
    iterations += 1;
    if (n % d === 0n) {
      return {
        n,
        p: d,
        q: n / d,
        iterations,
        durationMs: performance.now() - start,
        method: "trial-division",
        complete: true,
      };
    }
    if (iterations >= maxIterations) {
      return {
        n,
        p: null,
        q: null,
        iterations,
        durationMs: performance.now() - start,
        method: "trial-division",
        complete: false,
        note: `Stopped after ${maxIterations.toLocaleString()} trial divisions.`,
      };
    }
  }

  return {
    n,
    p: null,
    q: null,
    iterations,
    durationMs: performance.now() - start,
    method: "trial-division",
    complete: true,
    note: `${n} appears to be prime.`,
  };
}

/**
 * Factors composite integer `n` using Pollard's rho algorithm with deterministic seed restarts.
 */
export function factorPollardRho(
  n: bigint,
  maxIterations = 500_000
): FactorResult {
  const start = performance.now();

  if (n < 4n) {
    return {
      n,
      p: null,
      q: null,
      iterations: 0,
      durationMs: performance.now() - start,
      method: "pollard-rho",
      complete: true,
      note: "Number is less than 4.",
    };
  }
  if (n % 2n === 0n) {
    return {
      n,
      p: 2n,
      q: n / 2n,
      iterations: 1,
      durationMs: performance.now() - start,
      method: "pollard-rho",
      complete: true,
    };
  }
  if (millerRabin(n).isPrime) {
    return {
      n,
      p: null,
      q: null,
      iterations: 1,
      durationMs: performance.now() - start,
      method: "pollard-rho",
      complete: true,
      note: `${n} is prime.`,
    };
  }

  let iterations = 0;
  const cSeeds = [1n, 3n, 5n, 7n, 11n, 13n];
  const xSeeds = [2n, 3n, 5n, 7n, 11n];

  for (const c of cSeeds) {
    for (const x0 of xSeeds) {
      let x = x0 % n;
      let y = x;
      let d = 1n;

      while (d === 1n) {
        iterations += 1;
        x = (x * x + c) % n;
        y = (y * y + c) % n;
        y = (y * y + c) % n;
        const diff = x > y ? x - y : y - x;
        d = gcd(diff, n);

        if (iterations >= maxIterations) {
          return {
            n,
            p: null,
            q: null,
            iterations,
            durationMs: performance.now() - start,
            method: "pollard-rho",
            complete: false,
            note: `Stopped after ${maxIterations.toLocaleString()} rho iterations.`,
          };
        }
      }

      if (d > 1n && d < n) {
        const p = d;
        const q = n / d;
        return {
          n,
          p: p < q ? p : q,
          q: p < q ? q : p,
          iterations,
          durationMs: performance.now() - start,
          method: "pollard-rho",
          complete: true,
        };
      }
    }
  }

  return {
    n,
    p: null,
    q: null,
    iterations,
    durationMs: performance.now() - start,
    method: "pollard-rho",
    complete: false,
    note: "Could not find a non-trivial factor with the current seed set.",
  };
}
