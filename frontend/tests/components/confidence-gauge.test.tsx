import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { ConfidenceGauge } from "@/components/analysis/confidence-gauge";

describe("ConfidenceGauge", () => {
  it("renders confidence percentage", () => {
    render(<ConfidenceGauge confidence={0.91} />);
    expect(screen.getByText("91%")).toBeInTheDocument();
  });

  it("renders Very High label for high confidence", () => {
    render(<ConfidenceGauge confidence={0.95} />);
    expect(screen.getByText("Very High")).toBeInTheDocument();
  });

  it("renders Low label for low confidence", () => {
    render(<ConfidenceGauge confidence={0.45} />);
    expect(screen.getByText("Low")).toBeInTheDocument();
  });

  it("renders Confidence Score text", () => {
    render(<ConfidenceGauge confidence={0.75} />);
    expect(screen.getByText("Confidence Score")).toBeInTheDocument();
  });
});
