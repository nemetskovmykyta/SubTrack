import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Button } from "./Button";

describe("Button component", () => {
  it("renders with children text", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole("button", { name: /click me/i })).toBeInTheDocument();
  });

  it("handles onClick event", () => {
    const handleClick = vi.fn();
    render(<Button onClick={handleClick}>Submit</Button>);
    fireEvent.click(screen.getByRole("button", { name: /submit/i }));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("renders disabled state correctly", () => {
    render(<Button disabled>Disabled Button</Button>);
    const btn = screen.getByRole("button", { name: /disabled button/i });
    expect(btn).toBeDisabled();
  });

  it("renders icon, variant, size and custom type", () => {
    render(
      <Button variant="danger" size="lg" type="submit" icon={<span data-testid="btn-icon" />}>
        Delete
      </Button>
    );
    const btn = screen.getByRole("button", { name: /delete/i });
    expect(btn).toHaveAttribute("type", "submit");
    expect(btn.className).toMatch(/danger/);
    expect(btn.className).toMatch(/lg/);
    expect(screen.getByTestId("btn-icon")).toBeInTheDocument();
  });
});
