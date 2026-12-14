import { describe, it, expect, vi } from "vitest";
import { createRef } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import { Input } from "./Input";

describe("Input component", () => {
  it("links label with input using generated id", () => {
    render(<Input label="Email Address" />);
    expect(screen.getByLabelText("Email Address")).toHaveAttribute("id", "email-address");
  });

  it("prefers an explicit id over generated one", () => {
    render(<Input label="Name" id="custom-id" />);
    expect(screen.getByLabelText("Name")).toHaveAttribute("id", "custom-id");
  });

  it("renders without label and id", () => {
    render(<Input placeholder="No label" />);
    expect(screen.getByPlaceholderText("No label")).not.toHaveAttribute("id");
  });

  it("shows error message, left icon and right element", () => {
    render(
      <Input
        label="Password"
        error="Required field"
        icon={<span data-testid="left-icon" />}
        rightElement={<button type="button">Show</button>}
      />
    );
    expect(screen.getByText("Required field")).toBeInTheDocument();
    expect(screen.getByTestId("left-icon")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Show" })).toBeInTheDocument();
    const input = screen.getByLabelText("Password");
    expect(input.className).toMatch(/hasLeftIcon/);
    expect(input.className).toMatch(/hasRightIcon/);
  });

  it("forwards ref and handles change events", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    render(<Input label="Search" ref={ref} onChange={onChange} />);
    fireEvent.change(screen.getByLabelText("Search"), { target: { value: "Netflix" } });
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(ref.current?.value).toBe("Netflix");
  });
});
