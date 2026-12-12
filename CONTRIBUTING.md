# Contributing to CipherLab

Thank you for contributing to **CipherLab: Can You Break It?**!

## Development Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Architectural Rules

1. **Zero UI imports in `/lib/crypto`**: Keep all cryptographic, number-theoretic, and statistical functions pure, strictly typed, and testable in Node via Vitest.
2. **Client-side only**: Do not introduce server APIs, databases, login flows, or external AI endpoints. All computation must run locally in the browser or Web Workers.
3. **Shared visualizers**: Components shared between `/app/lab` and `/app/game` belong in `/components`.
4. **Accuracy & Safety**:
   - Classical ciphers (`caesar`, `vigenere`) shift `A–Z`/`a–z` only, preserve case and punctuation, and advance the Vigenère key only on letters.
   - Textbook RSA must always reject messages where `m >= n` or `m < 0`.
   - Maintain educational warnings distinguishing textbook RSA from padded Web Crypto `RSA-OAEP`.
5. **Accessibility & Reduced Motion**: Ensure keyboard navigation works for all interactive rings, sliders, and controls, and honor `prefers-reduced-motion`.

## Verification Before Opening a Pull Request

Run the full CI suite locally:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

All four commands must pass without warnings or errors.
