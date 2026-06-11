import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { SeverityIndicator } from "@/components/analysis/severity-indicator";

describe("SeverityIndicator", () => {
  it("renders Mild label", () => {
    render(<SeverityIndicator severity="mild" />);
    expect(screen.getByText("Mild")).toBeInTheDocument();
  });

  it("renders Moderate label", () => {
    render(<SeverityIndicator severity="moderate" />);
    expect(screen.getByText("Moderate")).toBeInTheDocument();
  });

  it("renders Severe label", () => {
    render(<SeverityIndicator severity="severe" />);
    expect(screen.getByText("Severe")).toBeInTheDocument();
  });

  it("does not show label when showLabel=false", () => {
    render(<SeverityIndicator severity="mild" showLabel={false} />);
    expect(screen.queryByText("Mild")).not.toBeInTheDocument();
  });
});
