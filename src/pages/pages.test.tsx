import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor, act } from "@testing-library/react";
import AnalyticsPage from "./AnalyticsPage";
import CalendarPage from "./CalendarPage";
import DashboardPage from "./DashboardPage";
import LoginPage from "./LoginPage";
import NotFoundPage from "./NotFoundPage";
import SettingsPage from "./SettingsPage";
import App from "../App";
import { renderWithRouter } from "../test/renderWithRouter";

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("AnalyticsPage", () => {
  it("switches between period buttons", () => {
    renderWithRouter(<AnalyticsPage />, { route: "/analytics" });
    const twelve = screen.getByRole("button", { name: "12 months" });
    const all = screen.getByRole("button", { name: "All time" });
    expect(twelve.className).toMatch(/active/);
    fireEvent.click(all);
    expect(all.className).toMatch(/active/);
    expect(twelve.className).not.toMatch(/active/);
    fireEvent.click(twelve);
    expect(twelve.className).toMatch(/active/);
  });
});

describe("CalendarPage", () => {
  it("navigates between months", () => {
    renderWithRouter(<CalendarPage />, { route: "/calendar" });
    expect(screen.getByText("October 2026")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("next-month-btn"));
    expect(screen.getByText("November 2026")).toBeInTheDocument();
    expect(screen.getByText("November overview")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("prev-month-btn"));
    fireEvent.click(screen.getByTestId("prev-month-btn"));
    expect(screen.getByText("September 2026")).toBeInTheDocument();
  });

  it("switches view and toggles category filters", () => {
    renderWithRouter(<CalendarPage />, { route: "/calendar" });
    fireEvent.click(screen.getByTestId("view-toggle-list"));
    expect(screen.getByText("Day 2 · Entertainment")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Entertainment" }));
    expect(screen.queryByText("Day 2 · Entertainment")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Entertainment" }));
    expect(screen.getByText("Day 2 · Entertainment")).toBeInTheDocument();
  });
});

describe("DashboardPage", () => {
  it("adds a subscription through the modal", async () => {
    renderWithRouter(<DashboardPage />, { route: "/app/dashboard" });
    await waitFor(() =>
      expect(screen.getAllByTestId(/^subscription-row-/).length).toBeGreaterThan(0)
    );
    const before = screen.getAllByTestId(/^subscription-row-/).length;

    fireEvent.click(screen.getByTestId("btn-add-subscription"));
    fireEvent.change(screen.getByTestId("input-sub-name"), { target: { value: "Duolingo" } });
    fireEvent.change(screen.getByTestId("input-sub-price"), { target: { value: "120" } });
    fireEvent.click(screen.getByTestId("btn-submit-subscription"));

    await waitFor(() => expect(screen.getByText("Duolingo")).toBeInTheDocument());
    expect(screen.getAllByTestId(/^subscription-row-/)).toHaveLength(before + 1);
    expect(screen.queryByTestId("add-subscription-form")).not.toBeInTheDocument();
  });

  it("closes modal with cancel and filters by search", async () => {
    renderWithRouter(<DashboardPage />, { route: "/app/dashboard" });
    await waitFor(() =>
      expect(screen.getAllByTestId(/^subscription-row-/).length).toBeGreaterThan(0)
    );
    fireEvent.click(screen.getByTestId("btn-add-subscription"));
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(screen.queryByTestId("add-subscription-form")).not.toBeInTheDocument();

    fireEvent.change(screen.getByTestId("search-subscriptions-input"), {
      target: { value: "zzz-no-match" },
    });
    await waitFor(() => expect(screen.getByText(/no subscriptions found/i)).toBeInTheDocument());
  });

  it("greets user with first name", async () => {
    renderWithRouter(<DashboardPage />, { route: "/app/dashboard" });
    expect(screen.getByRole("heading", { name: /good evening, mykyta/i })).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getAllByTestId(/^subscription-row-/).length).toBeGreaterThan(0)
    );
  });
});

describe("LoginPage", () => {
  it("shows validation error for empty form", async () => {
    renderWithRouter(<LoginPage />, { withAuth: true });
    fireEvent.submit(screen.getByRole("button", { name: /sign in to dashboard/i }));
    expect(await screen.findByText("Please enter your email and password")).toBeInTheDocument();
  });

  it("toggles password visibility and remember me", () => {
    renderWithRouter(<LoginPage />, { withAuth: true });
    const password = screen.getByLabelText("Password");
    expect(password).toHaveAttribute("type", "password");
    fireEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: "Hide password" }));
    expect(password).toHaveAttribute("type", "password");
    const remember = screen.getByRole("checkbox");
    fireEvent.click(remember);
    expect(remember).toBeChecked();
  });

  it("signs in with valid credentials and redirects", async () => {
    renderWithRouter(<LoginPage />, { withAuth: true });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "test@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "secret123" } });
    fireEvent.click(screen.getByRole("button", { name: /sign in to dashboard/i }));
    expect(await screen.findByRole("heading", { name: "Dashboard route" })).toBeInTheDocument();
  });

  it("switches to register tab, validates name and registers", async () => {
    renderWithRouter(<LoginPage />, { withAuth: true });
    fireEvent.click(screen.getByRole("tab", { name: "Create Account" }));
    expect(screen.getByRole("heading", { name: "Create your account" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email Address"), { target: { value: "new@test.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "pass1234" } });
    fireEvent.submit(screen.getByLabelText("Password").closest("form")!);
    expect(await screen.findByText("Please enter your name")).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Full Name"), { target: { value: "New User" } });
    fireEvent.submit(screen.getByLabelText("Password").closest("form")!);
    expect(await screen.findByRole("heading", { name: "Dashboard route" })).toBeInTheDocument();
  });

  it("returns to sign in tab", () => {
    renderWithRouter(<LoginPage />, { withAuth: true });
    fireEvent.click(screen.getByRole("tab", { name: "Create Account" }));
    fireEvent.click(screen.getByRole("tab", { name: "Sign In" }));
    expect(screen.getByRole("heading", { name: "Sign in to SubTrack" })).toBeInTheDocument();
  });

  it.each(["Google", "Apple"])("signs in with %s OAuth", async (provider) => {
    renderWithRouter(<LoginPage />, { withAuth: true });
    fireEvent.click(screen.getByRole("button", { name: provider }));
    expect(await screen.findByRole("heading", { name: "Dashboard route" })).toBeInTheDocument();
  });

  it("shows server error when login fails", async () => {
    const failing = async () =>
      new Response(JSON.stringify({ message: "Invalid credentials" }), {
        status: 401,
        headers: { "Content-Type": "application/json" },
      });
    vi.spyOn(globalThis, "fetch").mockImplementation(failing);
    vi.spyOn(window, "fetch").mockImplementation(failing);
    renderWithRouter(<LoginPage />, { withAuth: true });
    fireEvent.change(screen.getByLabelText("Email Address"), { target: { value: "a@b.com" } });
    fireEvent.change(screen.getByLabelText("Password"), { target: { value: "wrong" } });
    fireEvent.click(screen.getByRole("button", { name: /sign in to dashboard/i }));
    expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Google" }));
    fireEvent.click(screen.getByRole("tab", { name: "Create Account" }));
    fireEvent.change(screen.getByLabelText("Full Name"), { target: { value: "X Y" } });
    fireEvent.submit(screen.getByLabelText("Password").closest("form")!);
    expect(await screen.findByText(/invalid credentials/i)).toBeInTheDocument();
  });
});

describe("NotFoundPage", () => {
  it("renders 404 with navigation links", () => {
    renderWithRouter(<NotFoundPage />, { route: "/missing" });
    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /back to dashboard/i })).toHaveAttribute(
      "href",
      "/dashboard"
    );
    expect(screen.getByRole("link", { name: "Sign In" })).toHaveAttribute("href", "/");
  });
});

describe("SettingsPage", () => {
  it("switches active settings section", async () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    renderWithRouter(<SettingsPage />, { route: "/settings", withAuth: true });
    const notifications = screen.getByRole("button", { name: /notifications & reminders/i });
    fireEvent.click(notifications);
    expect(notifications.className).toMatch(/active/);
    expect(scrollIntoView).toHaveBeenCalled();
    await waitFor(() => expect(screen.getByRole("button", { name: "Save Changes" })).toBeEnabled());
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
  });

  it("edits fields, toggles switches and saves changes", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    renderWithRouter(<SettingsPage />, { route: "/settings", withAuth: true });

    fireEvent.change(screen.getByLabelText("Full Name"), { target: { value: "Test User" } });
    fireEvent.change(screen.getByLabelText("Email Address"), {
      target: { value: "test.user@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Primary Display Currency"), {
      target: { value: "USD" },
    });
    fireEvent.change(screen.getByLabelText("Language"), { target: { value: "EN" } });
    fireEvent.change(screen.getByDisplayValue("1 day before payment"), {
      target: { value: "7" },
    });

    const autoConvert = screen.getByRole("switch", { name: "Auto-convert foreign currencies" });
    const emailSwitch = screen.getByRole("switch", { name: "Email payment reminders" });
    const telegram = screen.getByRole("switch", { name: "Telegram Bot notifications" });
    const initial = autoConvert.getAttribute("aria-checked");
    fireEvent.click(autoConvert);
    fireEvent.click(emailSwitch);
    fireEvent.click(telegram);
    expect(autoConvert.getAttribute("aria-checked")).not.toBe(initial);
    expect(screen.getByText("Receive reminders at test.user@example.com.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(await screen.findByRole("button", { name: "Changes Saved" })).toBeInTheDocument();
    expect(screen.getByText("Your changes have been saved.")).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(2500);
    });
    expect(screen.getByRole("button", { name: "Save Changes" })).toBeInTheDocument();
  });
});

describe("App", () => {
  it("renders router inside AuthProvider", async () => {
    render(<App />);
    expect(
      await screen.findByRole("heading", { name: /sign in to subtrack/i })
    ).toBeInTheDocument();
  });
});
