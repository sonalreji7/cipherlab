import { describe, expect, it } from "vitest";
import { CIPHER_COMPARISON_TABLE, estimateKeySizeEffort } from "./comparison";

describe("Cipher comparison & key-size estimation", () => {
  it("contains classical, modern asymmetric, and post-quantum rows", () => {
    const eras = new Set(CIPHER_COMPARISON_TABLE.map((r) => r.era));
    expect(eras.has("Classical")).toBe(true);
    expect(eras.has("Modern Asymmetric")).toBe(true);
    expect(eras.has("Post-Quantum")).toBe(true);
  });

  it("scales GNFS and Pollard rho work factors monotonically with bit length", () => {
    const e512 = estimateKeySizeEffort(512);
    const e1024 = estimateKeySizeEffort(1024);
    const e2048 = estimateKeySizeEffort(2048);

    expect(e1024.rsaGnfsOpsLog2).toBeGreaterThan(e512.rsaGnfsOpsLog2);
    expect(e2048.rsaGnfsOpsLog2).toBeGreaterThan(e1024.rsaGnfsOpsLog2);
    expect(e2048.rsaPollardRhoOpsLog10).toBeGreaterThan(e1024.rsaPollardRhoOpsLog10);
  });
});
