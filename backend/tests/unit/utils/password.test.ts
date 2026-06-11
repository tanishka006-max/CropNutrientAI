import { describe, it, expect } from "vitest";
import { hashPassword, verifyPassword } from "../../../src/utils/password";

describe("password", () => {
  it("hashes and verifies passwords", async () => {
    const hash = await hashPassword("secure-password-123");
    expect(hash).not.toBe("secure-password-123");
    expect(await verifyPassword("secure-password-123", hash)).toBe(true);
    expect(await verifyPassword("wrong", hash)).toBe(false);
  });
});
