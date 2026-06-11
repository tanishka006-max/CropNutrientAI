import { describe, it, expect } from "vitest";
import {
  mapAiDeficiencyClass,
  mapAiSeverity,
  mapClassProbabilities,
} from "../../../src/utils/ai-mapper";

describe("ai-mapper", () => {
  it("maps AI deficiency classes to frontend types", () => {
    expect(mapAiDeficiencyClass("Nitrogen Deficient")).toBe("nitrogen");
    expect(mapAiDeficiencyClass("Healthy")).toBe("healthy");
  });

  it("maps AI severity labels", () => {
    expect(mapAiSeverity("Moderate")).toBe("moderate");
    expect(mapAiSeverity("Unknown")).toBe("mild");
  });

  it("maps class probabilities", () => {
    const result = mapClassProbabilities({
      nitrogen_deficient: 0.8,
      phosphorus_deficient: 0.05,
      potassium_deficient: 0.05,
      iron_deficient: 0.05,
      zinc_deficient: 0.03,
      healthy: 0.02,
    });
    expect(result).toHaveLength(6);
    expect(result[0]?.deficiency).toBe("nitrogen");
    expect(result[0]?.probability).toBe(0.8);
  });
});
