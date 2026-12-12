"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  RSA_SECURITY_NOTICE,
  SHORS_ALGORITHM_NOTE,
  createRsaKeyPairFromPrimes,
  generateRsaKeyPair,
  rsaDecrypt,
  rsaEncrypt,
} from "@/lib/crypto/rsa";
import {
  decryptRsaOaep,
  encryptRsaOaep,
  generateRsaOaep2048,
  isWebCryptoAvailable,
} from "@/lib/crypto/webCryptoRsa";
import { PlaybackControls, type PlaybackSpeed } from "./PlaybackControls";
import {
  AlertTriangle,
  Cpu,
  FileSignature,
  KeyRound,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Unlock,
  UserCheck,
  UserX,
} from "lucide-react";

const TOTAL_RSA_STEPS = 6;

export function RsaFlowVisualizer() {
  const [pInput, setPInput] = useState("61");
  const [qInput, setQInput] = useState("53");
  const [eInput, setEInput] = useState("17");

  const [mode, setMode] = useState<"encrypt" | "decrypt">("encrypt");
  const [valueInput, setValueInput] = useState("65");

  const [stepIndex, setStepIndex] = useState(TOTAL_RSA_STEPS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<PlaybackSpeed>(1);

  const [packetStage, setPacketStage] = useState<"alice" | "eve" | "bob">("bob");
  const [tamperFactor, setTamperFactor] = useState<2 | 3 | 5>(2);
  const [signTampered, setSignTampered] = useState(false);

  const [oaepBundle, setOaepBundle] = useState<{
    publicKeyPem: string;
    keyPair: CryptoKeyPair;
  } | null>(null);
  const [oaepMessage, setOaepMessage] = useState("Authenticated padded secret!");
  const [oaepCipher1, setOaepCipher1] = useState("");
  const [oaepCipher2, setOaepCipher2] = useState("");
  const [oaepDecrypted, setOaepDecrypted] = useState("");
  const [oaepBusy, setOaepBusy] = useState(false);
  const [oaepError, setOaepError] = useState<string | null>(null);

  const keySetup = useMemo(() => {
    if (!/^\d+$/.test(pInput.trim()) || !/^\d+$/.test(qInput.trim())) {
      return { keys: null, error: "p and q must be positive prime integers." };
    }
    try {
      const p = BigInt(pInput.trim());
      const q = BigInt(qInput.trim());
      if (p > 10n ** 24n || q > 10n ** 24n) {
        return {
          keys: null,
          error:
            "Keep interactive primes p and q ≤ 10^24 for deterministic Miller-Rabin verification.",
        };
      }
      const e = eInput.trim() ? BigInt(eInput.trim()) : undefined;
      const keys = createRsaKeyPairFromPrimes(p, q, e);
      return { keys, error: null };
    } catch (err) {
      return {
        keys: null,
        error: err instanceof Error ? err.message : "Invalid RSA parameters.",
      };
    }
  }, [pInput, qInput, eInput]);

  const cryptoResult = useMemo(() => {
    if (!keySetup.keys) return { output: null, error: null };
    const trimmed = valueInput.trim();
    if (!/^-?\d+$/.test(trimmed)) {
      return { output: null, error: "Enter an integer message or ciphertext." };
    }
    try {
      const val = BigInt(trimmed);
      const output =
        mode === "encrypt"
          ? rsaEncrypt(val, keySetup.keys.e, keySetup.keys.n)
          : rsaDecrypt(val, keySetup.keys.d, keySetup.keys.n);
      return { output, error: null };
    } catch (err) {
      return {
        output: null,
        error: err instanceof Error ? err.message : "RSA operation failed.",
      };
    }
  }, [keySetup.keys, valueInput, mode]);

  useEffect(() => {
    if (!isPlaying || stepIndex >= TOTAL_RSA_STEPS) return;
    const id = window.setInterval(() => {
      setStepIndex((prev) => {
        const next = Math.min(TOTAL_RSA_STEPS, prev + 1);
        if (next <= 3) setPacketStage("alice");
        else if (next <= 5) setPacketStage("eve");
        else setPacketStage("bob");

        if (next >= TOTAL_RSA_STEPS) {
          setIsPlaying(false);
        }
        return next;
      });
    }, Math.round(950 / speed));
    return () => window.clearInterval(id);
  }, [isPlaying, speed, stepIndex]);

  const handleGenerateRandom = () => {
    const generated = generateRsaKeyPair(10);
    setPInput(generated.p.toString());
    setQInput(generated.q.toString());
    setEInput(generated.e.toString());
    setValueInput("65");
    setStepIndex(1);
    setPacketStage("alice");
  };

  const handleRunOaepDemo = async () => {
    if (!isWebCryptoAvailable()) {
      setOaepError("Web Crypto API (crypto.subtle) requires a secure context (HTTPS or localhost).");
      return;
    }
    setOaepBusy(true);
    setOaepError(null);
    try {
      const bundle = oaepBundle ?? (await generateRsaOaep2048());
      if (!oaepBundle) setOaepBundle(bundle);
      const c1 = await encryptRsaOaep(bundle.keyPair.publicKey, oaepMessage);
      const c2 = await encryptRsaOaep(bundle.keyPair.publicKey, oaepMessage);
      const dec = await decryptRsaOaep(bundle.keyPair.privateKey, c1.ciphertextBase64);
      setOaepCipher1(c1.ciphertextBase64);
      setOaepCipher2(c2.ciphertextBase64);
      setOaepDecrypted(dec);
    } catch (err) {
      setOaepError(err instanceof Error ? err.message : "Web Crypto RSA-OAEP failed.");
    } finally {
      setOaepBusy(false);
    }
  };

  const keys = keySetup.keys;

  const rsaSteps = keys
    ? [
        { label: "1. Choose Prime p", value: `p = ${keys.p}` },
        { label: "2. Choose Prime q", value: `q = ${keys.q}` },
        { label: "3. Modulus n = p × q", value: `n = ${keys.n}` },
        { label: "4. Totient φ(n) = (p−1)(q−1)", value: `φ(n) = ${keys.phi}` },
        { label: "5. Public Exponent e", value: `e = ${keys.e} (gcd(e, φ(n)) = 1)` },
        { label: "6. Private Exponent d = e⁻¹ mod φ(n)", value: `d = ${keys.d}` },
      ]
    : [];

  return (
    <div className="space-y-6">
      {/* Security Disclaimer Banner */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs sm:text-sm text-amber-950 dark:text-amber-100"
      >
        <AlertTriangle
          className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
          aria-hidden="true"
        />
        <div className="space-y-1">
          <p className="font-semibold text-amber-800 dark:text-amber-300">
            Educational Textbook RSA Notice
          </p>
          <p className="leading-relaxed opacity-90">{RSA_SECURITY_NOTICE}</p>
        </div>
      </div>

      {/* Controls & Key Generation */}
      <div className="grid gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="lab-panel rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Key Generation Parameters
            </h3>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setPInput("61");
                  setQInput("53");
                  setEInput("17");
                  setMode("encrypt");
                  setValueInput("65");
                }}
                className="rounded border border-slate-300 bg-white px-2.5 py-1 font-mono text-[11px] text-slate-700 hover:border-emerald-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
              >
                Canonical (61, 53, 17)
              </button>
              <button
                type="button"
                onClick={handleGenerateRandom}
                className="rounded border border-cyan-600/35 bg-cyan-500/15 px-2.5 py-1 font-mono text-[11px] font-semibold text-cyan-800 hover:bg-cyan-500/25 dark:border-cyan-500/40 dark:text-cyan-300"
              >
                Random Primes
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 font-mono text-xs">
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Prime p</span>
              <input
                type="text"
                value={pInput}
                onChange={(e) => setPInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Prime q</span>
              <input
                type="text"
                value={qInput}
                onChange={(e) => setQInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <label className="space-y-1">
              <span className="text-slate-600 dark:text-slate-400">Exponent e</span>
              <input
                type="text"
                value={eInput}
                onChange={(e) => setEInput(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
          </div>

          {keySetup.error && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2.5 text-xs text-rose-700 dark:text-rose-300">
              {keySetup.error}
            </p>
          )}

          <PlaybackControls
            label="RSA key derivation"
            isPlaying={isPlaying}
            onTogglePlay={() => {
              if (stepIndex >= TOTAL_RSA_STEPS) setStepIndex(0);
              setIsPlaying((p) => !p);
            }}
            onStep={() => {
              setIsPlaying(false);
              setStepIndex((s) => {
                const next = Math.min(TOTAL_RSA_STEPS, s + 1);
                setPacketStage(next <= 3 ? "alice" : next <= 5 ? "eve" : "bob");
                return next;
              });
            }}
            onReset={() => {
              setIsPlaying(false);
              setStepIndex(0);
              setPacketStage("alice");
            }}
            speed={speed}
            onSpeedChange={setSpeed}
            currentStep={stepIndex}
            totalSteps={TOTAL_RSA_STEPS}
          />

          <div className="grid gap-2 sm:grid-cols-2">
            {rsaSteps.map((st, idx) => {
              const revealed = idx < stepIndex;
              return (
                <div
                  key={st.label}
                  className={`rounded-lg border px-3 py-2 font-mono text-xs transition-all duration-200 ${
                    revealed
                      ? "border-emerald-500/35 bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100"
                      : "border-slate-200 bg-slate-100/60 text-slate-400 dark:border-slate-800/60 dark:bg-slate-950/30 dark:text-slate-600"
                  }`}
                >
                  <div className="text-[10px] uppercase text-slate-500 dark:text-slate-400">
                    {st.label}
                  </div>
                  <div className="mt-0.5 font-bold text-amber-700 dark:text-amber-300">
                    {revealed ? st.value : "Pending step..."}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Encrypt / Decrypt Workbench */}
        <div className="lab-panel rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
              Encrypt &amp; Decrypt Message
            </h3>
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs font-mono dark:border-slate-700 dark:bg-slate-950">
              <button
                type="button"
                onClick={() => setMode("encrypt")}
                className={`rounded-md px-2.5 py-1 transition ${
                  mode === "encrypt"
                    ? "bg-emerald-500/20 font-semibold text-emerald-800 dark:text-emerald-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                Encrypt
              </button>
              <button
                type="button"
                onClick={() => setMode("decrypt")}
                className={`rounded-md px-2.5 py-1 transition ${
                  mode === "decrypt"
                    ? "bg-cyan-500/20 font-semibold text-cyan-800 dark:text-cyan-300"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
                }`}
              >
                Decrypt
              </button>
            </div>
          </div>

          <label className="block space-y-1.5 font-mono text-xs">
            <span className="text-slate-700 dark:text-slate-300">
              {mode === "encrypt"
                ? `Integer Plaintext m (must satisfy 0 ≤ m < ${keys ? keys.n.toString() : "n"})`
                : `Integer Ciphertext c (0 ≤ c < ${keys ? keys.n.toString() : "n"})`}
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={valueInput}
              onChange={(e) => setValueInput(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <div className="flex flex-wrap gap-1.5 font-mono text-[11px]">
            <button
              type="button"
              onClick={() => {
                setMode("encrypt");
                setValueInput("65");
              }}
              className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-700 transition hover:border-emerald-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              ASCII &apos;A&apos; (65)
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("encrypt");
                setValueInput("72");
              }}
              className="rounded border border-slate-200 bg-white px-2 py-0.5 text-slate-700 transition hover:border-emerald-500/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              ASCII &apos;H&apos; (72)
            </button>
            {keys && (
              <button
                type="button"
                onClick={() => {
                  setMode("encrypt");
                  setValueInput(keys.n.toString());
                }}
                className="rounded border border-rose-500/35 bg-rose-500/10 px-2 py-0.5 text-rose-700 transition hover:bg-rose-500/20 dark:text-rose-300"
              >
                Test Wrap Trap (m = n)
              </button>
            )}
          </div>

          {cryptoResult.error && (
            <div
              role="alert"
              className="rounded-lg border border-rose-500/50 bg-rose-500/10 p-3 text-xs text-rose-800 dark:text-rose-200"
            >
              {cryptoResult.error}
            </div>
          )}

          {keys && cryptoResult.output !== null && (
            <div className="space-y-2 rounded-xl border border-emerald-500/35 bg-white p-3.5 font-mono dark:bg-slate-950/90">
              <div className="text-[11px] text-slate-500 dark:text-slate-400">
                {mode === "encrypt"
                  ? `c = ${valueInput}^${keys.e} mod ${keys.n}`
                  : `m = ${valueInput}^${keys.d} mod ${keys.n}`}
              </div>
              <div className="text-xl font-bold text-emerald-700 dark:text-emerald-300">
                {mode === "encrypt" ? "c" : "m"} = {cryptoResult.output.toString()}
              </div>
              <button
                type="button"
                onClick={() => {
                  setValueInput(cryptoResult.output!.toString());
                  setMode(mode === "encrypt" ? "decrypt" : "encrypt");
                }}
                className="mt-1 rounded border border-slate-300 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-cyan-700 hover:border-cyan-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-cyan-300"
              >
                Send output to {mode === "encrypt" ? "Decrypt" : "Encrypt"} →
              </button>
            </div>
          )}

          {/* Alice, Bob & Eve Animation */}
          <div className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-3 dark:border-slate-800 dark:bg-slate-950/90">
            <div className="flex items-center justify-between text-[11px] font-mono">
              <span className="text-slate-500 dark:text-slate-400">
                ALICE → EVE (INTERCEPT) → BOB
              </span>
              <div className="flex gap-1">
                {(["alice", "eve", "bob"] as const).map((stage) => (
                  <button
                    key={stage}
                    type="button"
                    onClick={() => setPacketStage(stage)}
                    className={`rounded px-2 py-0.5 uppercase transition ${
                      packetStage === stage
                        ? "border border-amber-500/40 bg-amber-500/15 font-semibold text-amber-800 dark:text-amber-300"
                        : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-300"
                    }`}
                  >
                    {stage}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center font-mono text-[11px]">
              <motion.div
                animate={{
                  scale: packetStage === "alice" ? 1.03 : 1,
                }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={`rounded-lg border p-2.5 transition-colors ${
                  packetStage === "alice"
                    ? "border-emerald-500/70 bg-emerald-500/10"
                    : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80"
                }`}
              >
                <UserCheck
                  className="mx-auto mb-1 h-4 w-4 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <div className="font-bold text-emerald-700 dark:text-emerald-300">Alice</div>
                <div className="mt-1 text-slate-600 dark:text-slate-400">
                  Locks with Public (n, e)
                </div>
                <div className="mt-1 truncate font-semibold text-cyan-700 dark:text-cyan-300">
                  {keys && cryptoResult.output !== null
                    ? mode === "encrypt"
                      ? `c = ${cryptoResult.output}`
                      : `c = ${valueInput}`
                    : "—"}
                </div>
              </motion.div>

              <motion.div
                animate={{
                  scale: packetStage === "eve" ? 1.03 : 1,
                }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={`rounded-lg border p-2.5 transition-colors ${
                  packetStage === "eve"
                    ? "border-rose-500/70 bg-rose-500/10"
                    : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80"
                }`}
              >
                <UserX
                  className="mx-auto mb-1 h-4 w-4 text-rose-600 dark:text-rose-400"
                  aria-hidden="true"
                />
                <div className="font-bold text-rose-700 dark:text-rose-300">Eve</div>
                <div className="mt-1 text-slate-600 dark:text-slate-400">
                  Only sees (n, e, c)
                </div>
                <div className="mt-1 flex items-center justify-center gap-1 font-semibold text-rose-700 dark:text-rose-400">
                  <Lock className="h-3 w-3" aria-hidden="true" />
                  <span>No d!</span>
                </div>
              </motion.div>

              <motion.div
                animate={{
                  scale: packetStage === "bob" ? 1.03 : 1,
                }}
                transition={{ type: "spring", stiffness: 320, damping: 24 }}
                className={`rounded-lg border p-2.5 transition-colors ${
                  packetStage === "bob"
                    ? "border-cyan-500/70 bg-cyan-500/10"
                    : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/80"
                }`}
              >
                <KeyRound
                  className="mx-auto mb-1 h-4 w-4 text-cyan-600 dark:text-cyan-400"
                  aria-hidden="true"
                />
                <div className="font-bold text-cyan-700 dark:text-cyan-300">Bob</div>
                <div className="mt-1 text-slate-600 dark:text-slate-400">
                  Unlocks with Private d
                </div>
                <div className="mt-1 flex items-center justify-center gap-1 truncate font-semibold text-emerald-700 dark:text-emerald-300">
                  <Unlock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>
                    {keys && cryptoResult.output !== null
                      ? mode === "encrypt"
                        ? `m = ${valueInput}`
                        : `m = ${cryptoResult.output}`
                      : "—"}
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Digital Signature & Malleability Tamper Workbench */}
      {keys && (
        <div className="grid gap-6 lg:grid-cols-2">
          {(() => {
            const sampleM = 65n < keys.n ? 65n : 2n;
            const rawSig = rsaDecrypt(sampleM, keys.d, keys.n);
            const sentSig = signTampered ? (rawSig + 1n) % keys.n : rawSig;
            const verifiedM = rsaEncrypt(sentSig, keys.e, keys.n);
            const sigValid = verifiedM === sampleM;

            const k = BigInt(tamperFactor);
            const validMsg =
              mode === "encrypt" &&
              cryptoResult.output !== null &&
              /^\d+$/.test(valueInput.trim()) &&
              BigInt(valueInput.trim()) < keys.n
                ? BigInt(valueInput.trim())
                : sampleM;
            const validCipher = rsaEncrypt(validMsg, keys.e, keys.n);
            const kEncrypted = rsaEncrypt(k % keys.n, keys.e, keys.n);
            const tamperedCipher = (validCipher * kEncrypted) % keys.n;
            const tamperedPlain = rsaDecrypt(tamperedCipher, keys.d, keys.n);

            return (
              <>
                {/* Digital Signatures */}
                <div className="lab-panel rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <FileSignature
                        className="h-5 w-5 text-cyan-600 dark:text-cyan-400"
                        aria-hidden="true"
                      />
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
                        RSA Digital Signature (Sign with d, Verify with e)
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSignTampered((t) => !t)}
                      className={`rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition active:scale-95 ${
                        signTampered
                          ? "border-rose-500/50 bg-rose-500/15 text-rose-800 dark:text-rose-200"
                          : "border-slate-300 bg-white text-slate-700 hover:border-amber-500/50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                      }`}
                    >
                      {signTampered ? "Restore Authentic Sig" : "Tamper Signature (+1)"}
                    </button>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Signatures reverse the key roles: Bob signs integer digest m with{" "}
                    <span className="font-mono font-semibold">d</span>; anyone with public{" "}
                    <span className="font-mono font-semibold">(n, e)</span> checks{" "}
                    <span className="font-mono">s^e mod n ≡ m</span>.
                  </p>
                  <div
                    className={`rounded-lg border p-3 font-mono text-xs space-y-1 ${
                      sigValid
                        ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-900 dark:text-emerald-200"
                        : "border-rose-500/40 bg-rose-500/10 text-rose-900 dark:text-rose-200"
                    }`}
                  >
                    <div>
                      Sign: s = {sampleM.toString()}^{keys.d.toString()} mod {keys.n.toString()} ={" "}
                      <span className="font-bold">{rawSig.toString()}</span>
                    </div>
                    <div>
                      Verify ({signTampered ? "Tampered s'" : "Authentic s"} ={" "}
                      {sentSig.toString()}): s^e mod n ={" "}
                      <span className="font-bold">{verifiedM.toString()}</span>
                    </div>
                    <div className="font-bold">
                      Status:{" "}
                      {sigValid
                        ? "VALID — Authentic private key signature verified!"
                        : `REJECTED — Expected ${sampleM.toString()}, got ${verifiedM.toString()}!`}
                    </div>
                  </div>
                </div>

                {/* Ciphertext Malleability Tamper */}
                <div className="lab-panel rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <ShieldAlert
                        className="h-5 w-5 text-rose-600 dark:text-rose-400"
                        aria-hidden="true"
                      />
                      <h3 className="text-sm font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                        Live Malleability Attack (Unpadded RSA)
                      </h3>
                    </div>
                    <div className="flex items-center gap-1 font-mono text-[11px]">
                      <span className="text-slate-500 dark:text-slate-400">Factor k:</span>
                      {([2, 3, 5] as const).map((factor) => (
                        <button
                          key={factor}
                          type="button"
                          onClick={() => setTamperFactor(factor)}
                          className={`rounded px-2 py-0.5 transition ${
                            tamperFactor === factor
                              ? "border border-rose-500/50 bg-rose-500/15 font-bold text-rose-800 dark:text-rose-200"
                              : "border border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
                          }`}
                        >
                          ×{factor}
                        </button>
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Without knowing <span className="font-mono">d</span> or{" "}
                    <span className="font-mono">m</span>, Eve multiplies intercepted ciphertext c by{" "}
                    <span className="font-mono">{tamperFactor}^e mod n</span>, silently altering Bob&apos;s decrypted message!
                  </p>
                  <div className="rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs space-y-1 dark:border-slate-800 dark:bg-slate-950">
                    <div className="text-slate-600 dark:text-slate-400">
                      Original m = {validMsg.toString()} → c = {validCipher.toString()}
                    </div>
                    <div className="text-rose-700 dark:text-rose-300">
                      Eve injects c&apos; = (c × {tamperFactor}^e) mod {keys.n.toString()} ={" "}
                      <span className="font-bold">{tamperedCipher.toString()}</span>
                    </div>
                    <div className="font-bold text-amber-700 dark:text-amber-300">
                      Bob decrypts (c&apos;)^d mod n = {tamperedPlain.toString()} (= {tamperFactor} ×{" "}
                      {validMsg.toString()} mod n!)
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* Real-world Web Crypto RSA-OAEP 2048-bit + Shor's Algorithm */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="lab-panel rounded-xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck
                className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Real-World Demo: Web Crypto RSA-OAEP (2048-bit)
              </h3>
            </div>
            <button
              type="button"
              onClick={handleRunOaepDemo}
              disabled={oaepBusy}
              className="rounded-lg border border-emerald-600/35 bg-emerald-500/15 px-3 py-1.5 font-mono text-xs font-semibold text-emerald-800 transition hover:bg-emerald-500/25 active:scale-[0.98] disabled:opacity-50 dark:border-emerald-500/40 dark:text-emerald-300"
            >
              {oaepBusy ? "Running..." : "Generate & Encrypt Twice"}
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Unlike deterministic textbook RSA,{" "}
            <span className="font-semibold text-slate-900 dark:text-slate-200">
              RSA-OAEP (SHA-256)
            </span>{" "}
            injects random padding before exponentiation—encrypting the exact same message twice yields completely different 256-byte ciphertexts.
          </p>
          <input
            type="text"
            value={oaepMessage}
            onChange={(e) => setOaepMessage(e.target.value)}
            aria-label="Message for Web Crypto RSA-OAEP demo"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          {oaepError && <p className="text-xs text-rose-700 dark:text-rose-300">{oaepError}</p>}
          {oaepCipher1 && (
            <div className="space-y-2 rounded-lg border border-slate-200 bg-white p-3 font-mono text-[11px] dark:border-slate-800 dark:bg-slate-950">
              <div>
                <span className="font-semibold text-cyan-700 dark:text-cyan-400">
                  Ciphertext #1 (Base64):{" "}
                </span>
                <span className="break-all text-slate-700 dark:text-slate-300">
                  {oaepCipher1.slice(0, 72)}…
                </span>
              </div>
              <div>
                <span className="font-semibold text-amber-700 dark:text-amber-400">
                  Ciphertext #2 (Base64):{" "}
                </span>
                <span className="break-all text-slate-700 dark:text-slate-300">
                  {oaepCipher2.slice(0, 72)}…
                </span>
              </div>
              <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                Decrypted #1: &quot;{oaepDecrypted}&quot; (Identical plaintext, randomized ciphertexts!)
              </div>
            </div>
          )}
        </div>

        <div className="lab-panel rounded-xl p-4 space-y-3">
          <div className="flex items-center gap-2">
            <Cpu className="h-5 w-5 text-cyan-600 dark:text-cyan-400" aria-hidden="true" />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-cyan-700 dark:text-cyan-300">
              Quantum Threat: Shor&apos;s Algorithm
            </h3>
          </div>
          <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
            {SHORS_ALGORITHM_NOTE}
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
            <div className="rounded-lg border border-slate-200 bg-white p-2.5 dark:border-slate-800 dark:bg-slate-950">
              <div className="text-slate-500 dark:text-slate-400">Classical (GNFS)</div>
              <div className="mt-1 font-bold text-emerald-700 dark:text-emerald-300">
                Sub-exponential
              </div>
              <div className="text-slate-500">2048-bit stays safe today</div>
            </div>
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/5 p-2.5">
              <div className="text-slate-500 dark:text-slate-400">Quantum (Shor&apos;s)</div>
              <div className="mt-1 font-bold text-rose-700 dark:text-rose-300">
                Polynomial O((log N)³)
              </div>
              <div className="text-slate-500">Breaks RSA &amp; ECC at scale</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
