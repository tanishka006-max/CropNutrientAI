import {
  formatConfidence,
  getDeficiencyLabel,
  getDeficiencyColor,
  isLowConfidence,
  truncateText,
  formatFileSize,
} from "@/lib/utils";

describe("formatConfidence", () => {
  it("formats 0.91 as 91.0%", () => {
    expect(formatConfidence(0.91)).toBe("91.0%");
  });
  it("formats 0 as 0.0%", () => {
    expect(formatConfidence(0)).toBe("0.0%");
  });
  it("formats 1 as 100.0%", () => {
    expect(formatConfidence(1)).toBe("100.0%");
  });
});

describe("getDeficiencyLabel", () => {
  it("returns correct label for nitrogen", () => {
    expect(getDeficiencyLabel("nitrogen")).toBe("Nitrogen (N) Deficiency");
  });
  it("returns Healthy Crop for healthy", () => {
    expect(getDeficiencyLabel("healthy")).toBe("Healthy Crop");
  });
});

describe("getDeficiencyColor", () => {
  it("returns green for healthy", () => {
    expect(getDeficiencyColor("healthy")).toBe("#22C55E");
  });
  it("returns blue for nitrogen", () => {
    expect(getDeficiencyColor("nitrogen")).toBe("#3B82F6");
  });
});

describe("isLowConfidence", () => {
  it("returns true for confidence below 0.7", () => {
    expect(isLowConfidence(0.65)).toBe(true);
  });
  it("returns false for confidence above 0.7", () => {
    expect(isLowConfidence(0.85)).toBe(false);
  });
  it("returns false for exactly 0.7", () => {
    expect(isLowConfidence(0.7)).toBe(false);
  });
});

describe("truncateText", () => {
  it("does not truncate short text", () => {
    expect(truncateText("Hello", 10)).toBe("Hello");
  });
  it("truncates long text with ellipsis", () => {
    const result = truncateText("Hello World Foo Bar", 10);
    expect(result.endsWith("…")).toBe(true);
    expect(result.length).toBeLessThanOrEqual(11);
  });
});

describe("formatFileSize", () => {
  it("formats bytes correctly", () => {
    expect(formatFileSize(0)).toBe("0 Bytes");
    expect(formatFileSize(1024)).toBe("1 KB");
    expect(formatFileSize(1048576)).toBe("1 MB");
  });
});
