import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Card } from "./Card";

describe("Card component", () => {
  it("renders children inside an article element", () => {
    render(<Card>Card content</Card>);
    expect(screen.getByText("Card content").tagName).toBe("ARTICLE");
  });

  it("passes custom className and html attributes", () => {
    render(
      <Card className="custom" data-testid="card" aria-label="Summary card">
        Body
      </Card>
    );
    const card = screen.getByTestId("card");
    expect(card).toHaveClass("custom");
    expect(card).toHaveAttribute("aria-label", "Summary card");
  });
});
