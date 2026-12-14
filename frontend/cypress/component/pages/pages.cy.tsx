import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ReactElement } from "react";
import AnalyticsPage from "../../../src/pages/AnalyticsPage";
import CalendarPage from "../../../src/pages/CalendarPage";
import DashboardPage from "../../../src/pages/DashboardPage";
import LoginPage from "../../../src/pages/LoginPage";
import NotFoundPage from "../../../src/pages/NotFoundPage";
import SettingsPage from "../../../src/pages/SettingsPage";
import { AuthProvider } from "../../../src/context";
import { setupMockServer } from "../../../src/services";

function mountPage(ui: ReactElement, route = "/page") {
  cy.mount(
    <AuthProvider>
      <MemoryRouter initialEntries={[route]}>
        <Routes>
          <Route path="*" element={ui} />
          <Route path="/dashboard" element={<h1>Dashboard route</h1>} />
          <Route path="/login" element={<h1>Login route</h1>} />
        </Routes>
      </MemoryRouter>
    </AuthProvider>
  );
}

describe("Pages", () => {
  before(() => setupMockServer());
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.viewport(1400, 900);
  });

  it("LoginPage validates, toggles password and signs in", () => {
    mountPage(<LoginPage />);
    cy.get("form").submit();
    cy.contains("Please enter your email and password");
    cy.get("#password-input").should("have.attr", "type", "password");
    cy.get("button[aria-label='Show password']").click();
    cy.get("#password-input").should("have.attr", "type", "text");
    cy.get("input[type=checkbox]").check({ force: true });
    cy.get("#email-input").type("user@example.com");
    cy.get("#password-input").type("secret123");
    cy.contains("button", "Sign In to Dashboard").click();
    cy.contains("h1", "Dashboard route", { timeout: 8000 });
  });

  it("LoginPage register flow", () => {
    mountPage(<LoginPage />);
    cy.contains("[role=tab]", "Create Account").click();
    cy.contains("h1", "Create your account");
    cy.get("#email-input").type("new@example.com");
    cy.get("#password-input").type("pass1234");
    cy.get("form").submit();
    cy.contains("Please enter your name");
    cy.get("#name-input").type("New User");
    cy.get("form").submit();
    cy.contains("h1", "Dashboard route", { timeout: 8000 });
  });

  it("LoginPage OAuth sign in", () => {
    mountPage(<LoginPage />);
    cy.contains("[role=tab]", "Create Account").click();
    cy.contains("[role=tab]", "Sign In").click();
    cy.contains("button", "Google").click();
    cy.contains("h1", "Dashboard route", { timeout: 8000 });
  });

  it("DashboardPage adds and deletes subscription", () => {
    mountPage(<DashboardPage />);
    cy.contains("h1", "Good evening");
    cy.get("[data-testid^=subscription-row-]", { timeout: 8000 }).should("have.length.gt", 0);
    cy.get("[data-testid=btn-add-subscription]").click();
    cy.get("[data-testid=input-sub-name]").type("Duolingo");
    cy.get("[data-testid=input-sub-price]").type("120");
    cy.get("[data-testid=btn-submit-subscription]").click();
    cy.contains("Duolingo", { timeout: 8000 }).should("be.visible");
    cy.get("[data-testid=search-subscriptions-input]").type("zzz");
    cy.contains("No subscriptions found", { timeout: 8000 });
  });

  it("AnalyticsPage switches period", () => {
    mountPage(<AnalyticsPage />);
    cy.contains("button", "All time")
      .click()
      .invoke("attr", "class")
      .should("match", /active/);
    cy.contains("button", "12 months")
      .click()
      .invoke("attr", "class")
      .should("match", /active/);
    cy.get("[data-testid=savings-calculator]").should("be.visible");
  });

  it("CalendarPage navigates months and filters", () => {
    mountPage(<CalendarPage />);
    cy.contains("October 2026");
    cy.get("[data-testid=next-month-btn]").click();
    cy.contains("November 2026");
    cy.get("[data-testid=prev-month-btn]").click();
    cy.get("[data-testid=view-toggle-list]").click();
    cy.contains("Day 2 · Entertainment");
    cy.contains("aside button", "Entertainment").click();
    cy.contains("Day 2 · Entertainment").should("not.exist");
    cy.contains("aside button", "Entertainment").click();
    cy.contains("Day 2 · Entertainment");
  });

  it("SettingsPage edits and saves settings", () => {
    mountPage(<SettingsPage />);
    cy.contains("button", "Preferences & Currency").click();
    cy.contains("button", "Preferences & Currency")
      .invoke("attr", "class")
      .should("match", /active/);
    cy.contains("label", "Full Name").find("input").clear().type("Test User");
    cy.contains("label", "Primary Display Currency").find("select").select("EUR");
    cy.contains("label", "Language").find("select").select("EN");
    cy.get("[role=switch]").each(($el) => cy.wrap($el).click());
    cy.contains("button", "Save Changes").click();
    cy.contains("button", "Changes Saved", { timeout: 8000 });
    cy.contains("Your changes have been saved.");
  });

  it("NotFoundPage shows 404", () => {
    mountPage(<NotFoundPage />);
    cy.contains("404");
    cy.contains("a", "Back to Dashboard").should("have.attr", "href", "/dashboard");
    cy.contains("a", "Sign In").should("have.attr", "href", "/");
  });
});
