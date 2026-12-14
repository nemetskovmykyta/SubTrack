import { describe, it, expect, vi } from "vitest";
import { screen, fireEvent } from "@testing-library/react";
import { DashboardNav } from "./DashboardNav";
import { renderWithRouter } from "../../../test/renderWithRouter";

describe("DashboardNav component", () => {
  it("renders all navigation links", () => {
    renderWithRouter(<DashboardNav />);
    expect(screen.getByTestId("nav-dashboard")).toHaveAttribute("href", "/dashboard");
    expect(screen.getByTestId("nav-analytics")).toHaveAttribute("href", "/analytics");
    expect(screen.getByTestId("nav-calendar")).toHaveAttribute("href", "/calendar");
    expect(screen.getByTestId("nav-settings")).toHaveAttribute("href", "/settings");
  });

  it.each(["dashboard", "analytics", "calendar", "settings"] as const)(
    "highlights '%s' when passed as active",
    (active) => {
      renderWithRouter(<DashboardNav active={active} />, { route: "/other" });
      expect(screen.getByTestId(`nav-${active}`).className).toMatch(/active/);
    }
  );

  it("highlights link matching current route", () => {
    renderWithRouter(<DashboardNav />, { route: "/calendar" });
    expect(screen.getByTestId("nav-calendar").className).toMatch(/active/);
    expect(screen.getByTestId("nav-analytics").className).not.toMatch(/active/);
  });

  it("calls onAddSubscription when button clicked", () => {
    const onAdd = vi.fn();
    renderWithRouter(<DashboardNav onAddSubscription={onAdd} />);
    fireEvent.click(screen.getByTestId("btn-add-subscription"));
    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: "Notifications" })).toBeInTheDocument();
  });
});
