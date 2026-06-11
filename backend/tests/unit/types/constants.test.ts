import { describe, it, expect } from "vitest";
import {
  CONFIDENCE_THRESHOLD,
  MAX_FILE_SIZE_MB,
  ACCEPTED_IMAGE_TYPES,
  API_VERSION,
} from "../../../src/types/constants";

describe("constants", () => {
  it("matches frontend contract values", () => {
    expect(CONFIDENCE_THRESHOLD).toBe(0.7);
    expect(MAX_FILE_SIZE_MB).toBe(10);
    expect(ACCEPTED_IMAGE_TYPES).toContain("image/jpeg");
    expect(API_VERSION).toBe("v1");
  });
});
