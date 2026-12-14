import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Badge } from "./Badge";

describe("Badge component", () => {
  it("renders neutral variant by default", () => {
    render(<Badge>Neutral</Badge>);
    const badge = screen.getByText("Neutral");
    expect(badge.tagName).toBe("SPAN");
    expect(badge.className).toMatch(/neutral/);
  });

  it("renders active variant with a status dot", () => {
    const { container } = render(<Badge variant="active">Active</Badge>);
    expect(screen.getByText(/active/i)).toBeInTheDocument();
    expect(container.querySelectorAll("span").length).toBe(2);
  });

  it.each(["urgent", "positive", "savings"] as const)("applies %s variant class", (variant) => {
    render(<Badge variant={variant}>{variant}</Badge>);
    expect(screen.getByText(variant).className).toMatch(new RegExp(variant));
  });

  it("merges a custom className", () => {
    render(<Badge className="extra">Custom</Badge>);
    expect(screen.getByText("Custom")).toHaveClass("extra");
  });
});
