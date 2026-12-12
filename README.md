# CipherLab: Can You Break It?

An MCA-level interactive cryptography laboratory connecting number theory, algorithms, and cybersecurity. Everything runs **100% client-side** in the browser with zero backend, database, login, or AI API dependencies.

> **Live Demo:** _[Deploy on Vercel — Zero Configuration](https://cipherlab-demo.vercel.app)_ *(replace with your deployment URL after `vercel` deploy)*

---

## Features

- **Pure, Typed Crypto Core (`/lib/crypto`)**: Zero UI imports, BigInt RSA arithmetic, deterministic Miller-Rabin, Extended Euclid, square-and-multiply, Kasiski examination, Index of Coincidence, trial division, Pollard's rho, and Web Crypto RSA-OAEP (2048-bit).
- **Interactive Lab (`/lab`)**: Free exploration with **no scores or timers** across 7 stations, each featuring play, pause, single-step, and `0.5x–4x` speed controls plus both encryption and decryption:
  1. **Caesar Rings**: Two draggable rotating alphabet rings + keyboard arrow support.
  2. **Vigenère Tabula**: Highlighted 26×26 Tabula Recta with key stream advancing only on `A–Z` letters.
  3. **Prime Forge**: Animated Sieve of Eratosthenes + Miller-Rabin primality tester catching Carmichael numbers (`561`, `1729`).
  4. **Modular Arithmetic**: Modular clock, modular multiplication chord circle, Extended Euclid inverse stepper, and binary square-and-multiply stepper.
  5. **RSA Cryptosystem**: Step-by-step $p, q, n, \varphi(n), e, d$ derivation, animated Alice/Bob/Eve channel, explicit $m \ge n$ rejection, real **Web Crypto RSA-OAEP (2048-bit)** demo, and **Shor's algorithm** quantum context.
  6. **Cryptanalysis & Attacks**: Live Recharts letter frequency bars, chi-squared Caesar sweep, Vigenère Kasiski + IoC cracker, and a **Web Worker** factor race (Trial Division vs Pollard's rho).
  7. **Classical vs Modern Comparison**: Key type, key space, attack methods, interactive key-size slider, and clearly separated **Measured (Local Browser)** vs **Estimated (Analytical)** timings.
- **Codebreaking Game (`/game`)**:
  - 5 progressive missions: **Caesar's Gate**, **Vigenère Vault**, **Prime Forge**, **The Two Keys**, and **Eve's Heist**.
  - 3-star scoring, point-costing hints, ranks (`Recruit` → `Codebreaker` → `Cryptanalyst` → `Cipher Master`), 8 unlockable badges, and a **3-Minute Exhibition Mode** with local `localStorage` leaderboard and reset button.
  - Bidirectional links between every mission and its corresponding Lab station.
- **Codebreaking Room Design & PWA**: Dual-theme palette (Obsidian Dark & Clean Blueprint Light switch in the header), responsive layout, smooth Framer Motion transitions with `prefers-reduced-motion` support, keyboard accessibility, and offline service worker caching (`/sw.js` + `/manifest.webmanifest`).

---

## Screenshots

| Home Briefing | Interactive Lab (Caesar & RSA) | Codebreaking Game & Exhibition |
| --- | --- | --- |
| *Briefing room linking `/lab` and `/game`* | *7 interactive stations with step controls* | *5 missions, badges, and 3:00 leaderboard* |

*(Add captured PNG screenshots under `docs/screenshots/` once deployed.)*

---

## Architecture Diagram

```mermaid
flowchart TB
  subgraph UI["Next.js App Router (Client-Side)"]
    Home["/ (Home Briefing)"]
    Lab["/lab (7 Free Exploration Stations)"]
    Game["/game (5 Missions + Exhibition Mode)"]
  end

  subgraph Shared["Shared Interactive Visualizers (/components)"]
    Wheel["CipherWheel (Dual Draggable Rings)"]
    Tabula["TabulaRectaGrid"]
    Sieve["PrimeSieveGrid"]
    Clock["ModularClock & Steppers"]
    RsaViz["RsaFlowVisualizer + Web Crypto OAEP"]
    Charts["FrequencyBarChart & CipherComparisonPanel"]
    WorkerUI["FactorRaceWorkerPanel"]
  end

  subgraph Core["Pure Crypto Core (/lib/crypto — Zero UI Imports)"]
    Caesar["caesar.ts"]
    Vigenere["vigenere.ts"]
    NT["numberTheory.ts"]
    RSA["rsa.ts (BigInt)"]
    WebCrypto["webCryptoRsa.ts (RSA-OAEP 2048)"]
    Comp["comparison.ts"]
  end

  subgraph BG["Background Thread"]
    Worker["lib/workers/factor.worker.ts"]
  end

  Home --> Lab
  Home --> Game
  Lab <-->|"Bidirectional Station/Mission Links"| Game
  Lab --> Shared
  Game --> Shared
  Shared --> Core
  WorkerUI --> Worker
  Worker --> RSA
```

---

## Mathematics Explained

### 1. Classical Ciphers (`Z_26`)
- **Caesar**: Shifts letters $x \in [0, 25]$ by key $k$ via $E_k(x) = (x + k) \bmod 26$ and $D_k(y) = (y - k) \bmod 26$. Case and non-alphabetic characters are preserved untouched. Broken via Pearson's $\chi^2$ fit against English letter frequencies.
- **Vigenère**: Applies a repeating keyword $K = k_0 k_1 \dots k_{L-1}$ only on alphabetic characters: $E_K(x_i) = (x_i + k_{j \bmod L}) \bmod 26$. Key length $L$ is recovered using **Kasiski examination** (divisors of distances between repeated $n$-grams) and Friedman's **Index of Coincidence**:
  $$\text{IC} = \frac{\sum_{i=0}^{25} f_i(f_i - 1)}{N(N - 1)}$$
  English text clusters near $\approx 0.0667$, whereas uniform random letters yield $1/26 \approx 0.0385$.

### 2. Number Theory & Primality
- **Sieve of Eratosthenes**: Eliminates multiples starting at $p^2$ up to $\sqrt{N}$ in $O(N \log \log N)$ time.
- **Miller-Rabin Primality Test**: Writes $n - 1 = d \cdot 2^s$ with $d$ odd and checks bases $a \in \{2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37\}$, which is **deterministic** for all $n < 3.317 \times 10^{24}$ and catches Carmichael numbers (such as $561 = 3 \cdot 11 \cdot 17$).
- **Extended Euclidean Algorithm**: Finds integers $(x, y)$ satisfying Bézout's identity $ax + my = \gcd(a, m)$. When $\gcd(a, m) = 1$, $a^{-1} \equiv x \pmod m$.
- **Square-and-Multiply**: Evaluates $b^e \bmod n$ in $O(\log e)$ modular multiplications by scanning bits of $e$.

### 3. RSA, Factoring, Padding, and Quantum Attacks
- **Textbook RSA (`BigInt`)**: Picks distinct primes $p, q$, computes $n = pq$ and $\varphi(n) = (p-1)(q-1)$, selects $e$ with $\gcd(e, \varphi(n)) = 1$, and sets $d = e^{-1} \bmod \varphi(n)$. Encryption requires $0 \le m < n$ (messages with $m \ge n$ wrap modulo $n$ and are rejected).
- **Pollard's Rho**: Uses Floyd cycle detection on $x_{i+1} = (x_i^2 + c) \bmod n$ and checks $\gcd(|x - y|, n)$ to split $n$ in expected $O(n^{1/4})$ steps — orders of magnitude faster than $O(\sqrt{n})$ trial division.
- **Why Textbook RSA is Insecure**: Raw $m^e \bmod n$ is deterministic and multiplicatively homomorphic ($c_1 c_2 \equiv (m_1 m_2)^e \pmod n$). Production systems use randomized padding such as **RSA-OAEP (SHA-256)**, demonstrated live via the browser's `crypto.subtle` API.
- **Quantum Threat (Shor's Algorithm)**: A large fault-tolerant quantum computer solves integer factorization in $O((\log N)^3)$ time via period-finding with the Quantum Fourier Transform, motivating migration to post-quantum cryptography (e.g., ML-KEM).

---

## Verified Test Vectors

| Algorithm | Input | Output |
| --- | --- | --- |
| Caesar | `"HELLO"`, shift `3` | `"KHOOR"` |
| Vigenère | `"ATTACKATDAWN"`, key `"LEMON"` | `"LXFOPVEFRNHR"` |
| RSA | `p=61, q=53, e=17, m=65` | `n=3233, d=2753, c=2790` |

---

## Engineering Decisions Made

1. **TypeScript `target: ES2022`**: Upgraded `tsconfig.json` from `ES2017` to `ES2022` so native `BigInt` literals (`2n`, `65537n`) compile cleanly in strict mode.
2. **Turbopack-Compatible Web Worker**: Implemented factoring in `lib/workers/factor.worker.ts` using standard `new Worker(new URL("../lib/workers/factor.worker.ts", import.meta.url))` so it shares `lib/crypto/rsa.ts` directly without duplicating code.
3. **Next.js 16 `cacheComponents` & Clean CI Typecheck**: Wrapped client workspace hooks (`useSearchParams`) in `<Suspense>` boundaries, typed `RootLayout` with explicit `ReactNode` props, and configured `npm run typecheck` as `next typegen && tsc --noEmit` so fresh CI clones pass without prebuilt `.next` caches.
4. **Vector PWA Icon & Vercel-Tuned Headers**: Used a crisp vector SVG icon (`/icons/icon.svg`), lightweight network-first navigation / cache-first asset service worker (`/sw.js`), `images: { unoptimized: true }`, and security/service-worker `Cache-Control` headers in `next.config.ts` for zero-config Vercel deployments.

---

## Local Development & Verification

```bash
npm install
npm run lint
npm run typecheck
npm test
npm run build
npm run dev
```

## Deploying to Vercel

CipherLab deploys to Vercel with **zero configuration**:

1. Push this repository to GitHub (`main` branch).
2. Import the repository in [Vercel](https://vercel.com/new) and click **Deploy** (no environment variables or backend services needed).
3. Or deploy directly from the CLI:
   ```bash
   npx vercel --prod
   ```
