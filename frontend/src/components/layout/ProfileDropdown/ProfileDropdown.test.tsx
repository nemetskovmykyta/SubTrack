import { describe, it, expect } from "vitest";
import { screen, fireEvent, waitFor } from "@testing-library/react";
import { ProfileDropdown } from "./ProfileDropdown";
import { renderWithRouter } from "../../../test/renderWithRouter";

const openMenu = () => fireEvent.click(screen.getByRole("button", { expanded: false }));

describe("ProfileDropdown component", () => {
  it("shows fallback user data from useAuth", () => {
    renderWithRouter(<ProfileDropdown />);
    expect(screen.getByText("Mykyta Nemetskov")).toBeInTheDocument();
    expect(screen.getByText("MN")).toBeInTheDocument();
  });

  it("opens and closes menu with explicit props", () => {
    renderWithRouter(
      <ProfileDropdown name="Ivan Petrenko" email="ivan@test.com" plan="Free" initials="IP" />
    );
    const toggle = screen.getByRole("button", { expanded: false });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(screen.getByText("ivan@test.com")).toBeInTheDocument();
    expect(screen.getByText("Free")).toBeInTheDocument();
    fireEvent.click(toggle);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it.each(["My Profile", "Account Settings", "Help"])("closes menu after clicking '%s'", (item) => {
    renderWithRouter(<ProfileDropdown />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: new RegExp(item) }));
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("closes menu on outside click", () => {
    renderWithRouter(<ProfileDropdown />);
    openMenu();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
  });

  it("cancels logout from confirmation modal", () => {
    renderWithRouter(<ProfileDropdown />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /log out/i }));
    expect(screen.getByRole("dialog", { name: /log out of subtrack/i })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("closes logout modal with Escape", () => {
    renderWithRouter(<ProfileDropdown />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /log out/i }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("confirms logout and navigates to /login", async () => {
    renderWithRouter(<ProfileDropdown />);
    openMenu();
    fireEvent.click(screen.getByRole("menuitem", { name: /log out/i }));
    fireEvent.click(screen.getByRole("button", { name: "Log Out" }));
    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Login route" })).toBeInTheDocument()
    );
  });
});
