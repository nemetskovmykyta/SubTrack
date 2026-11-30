import { describe, it, expect } from "vitest";
import { screen } from "@testing-library/react";
import { Logo } from "./Logo";
import { renderWithRouter } from "../../../test/renderWithRouter";

describe("Logo component", () => {
  it("links to dashboard and shows brand name", () => {
    renderWithRouter(<Logo />);
    const link = screen.getByRole("link", { name: /subtrack dashboard/i });
    expect(link).toHaveAttribute("href", "/dashboard");
    expect(link).toHaveTextContent("SubTrack");
    expect(screen.getByTestId("icon-wallet")).toBeInTheDocument();
  });
});
