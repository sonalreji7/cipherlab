export interface WebCryptoOaepBundle {
  publicKeyPem: string;
  keyPair: CryptoKeyPair;
}

export interface WebCryptoCipherResult {
  ciphertextBase64: string;
  byteLength: number;
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

function formatPem(base64: string, label: string): string {
  const lines = base64.match(/.{1,64}/g) ?? [];
  return `-----BEGIN ${label}-----\n${lines.join("\n")}\n-----END ${label}-----`;
}

export function isWebCryptoAvailable(): boolean {
  return (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.subtle !== "undefined"
  );
}

/**
 * Generates a real 2048-bit RSA-OAEP (SHA-256) key pair using the browser's Web Crypto API.
 */
export async function generateRsaOaep2048(): Promise<WebCryptoOaepBundle> {
  if (!isWebCryptoAvailable()) {
    throw new Error("Web Crypto API (crypto.subtle) is unavailable in this environment.");
  }

  const keyPair = await globalThis.crypto.subtle.generateKey(
    {
      name: "RSA-OAEP",
      modulusLength: 2048,
      publicExponent: new Uint8Array([1, 0, 1]), // 65537
      hash: "SHA-256",
    },
    true,
    ["encrypt", "decrypt"]
  );

  const spki = await globalThis.crypto.subtle.exportKey("spki", keyPair.publicKey);
  const publicKeyPem = formatPem(arrayBufferToBase64(spki), "PUBLIC KEY");

  return { publicKeyPem, keyPair };
}

/**
 * Encrypts UTF-8 text with RSA-OAEP (SHA-256). Note that each encryption adds
 * fresh random OAEP padding, so identical plaintexts produce different ciphertexts.
 */
export async function encryptRsaOaep(
  publicKey: CryptoKey,
  plaintext: string
): Promise<WebCryptoCipherResult> {
  const encoded = new TextEncoder().encode(plaintext);
  const encrypted = await globalThis.crypto.subtle.encrypt(
    { name: "RSA-OAEP" },
    publicKey,
    encoded
  );
  return {
    ciphertextBase64: arrayBufferToBase64(encrypted),
    byteLength: encrypted.byteLength,
  };
}

/**
 * Decrypts a Base64-encoded RSA-OAEP ciphertext back to UTF-8 text.
 */
export async function decryptRsaOaep(
  privateKey: CryptoKey,
  ciphertextBase64: string
): Promise<string> {
  const buffer = base64ToArrayBuffer(ciphertextBase64);
  const decrypted = await globalThis.crypto.subtle.decrypt(
    { name: "RSA-OAEP" },
    privateKey,
    buffer
  );
  return new TextDecoder().decode(decrypted);
}
