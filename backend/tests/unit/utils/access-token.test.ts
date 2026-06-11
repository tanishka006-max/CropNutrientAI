import { describe, it, expect } from "vitest";
import {
  signAccessToken,
  verifyAccessToken,
  getAccessTokenExpiresInSeconds,
} from "../../../src/utils/tokens";

describe("access tokens", () => {
  it("signs and verifies access tokens", () => {
    const token = signAccessToken({ userId: "u1", role: "farmer" });
    const payload = verifyAccessToken(token);
    expect(payload.userId).toBe("u1");
    expect(payload.role).toBe("farmer");
  });

  it("parses expiry duration", () => {
    expect(getAccessTokenExpiresInSeconds()).toBe(900);
  });
});
