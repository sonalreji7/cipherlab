export type StationId =
  | "caesar"
  | "vigenere"
  | "primes"
  | "modular"
  | "rsa"
  | "attacks"
  | "comparison";

export interface StationMeta {
  id: StationId;
  number: number;
  title: string;
  subtitle: string;
  missionId?: string;
}

export const LAB_STATIONS: StationMeta[] = [
  {
    id: "caesar",
    number: 1,
    title: "Caesar Rings",
    subtitle: "Dual rotating rings & mod-26 shift",
    missionId: "caesar-gate",
  },
  {
    id: "vigenere",
    number: 2,
    title: "Vigenère Tabula",
    subtitle: "Polyalphabetic Tabula Recta & key tape",
    missionId: "vigenere-vault",
  },
  {
    id: "primes",
    number: 3,
    title: "Prime Forge",
    subtitle: "Animated sieve & Miller-Rabin",
    missionId: "prime-forge",
  },
  {
    id: "modular",
    number: 4,
    title: "Modular Arithmetic",
    subtitle: "Clock, circle chords, inverse & modPow",
    missionId: "prime-forge",
  },
  {
    id: "rsa",
    number: 5,
    title: "RSA Cryptosystem",
    subtitle: "Keys, Alice/Bob/Eve & RSA-OAEP",
    missionId: "two-keys",
  },
  {
    id: "attacks",
    number: 6,
    title: "Cryptanalysis & Attacks",
    subtitle: "Frequency bars & Web Worker factoring",
    missionId: "eves-heist",
  },
  {
    id: "comparison",
    number: 7,
    title: "Classical vs Modern",
    subtitle: "Key space, scaling & measured vs estimated",
  },
];
