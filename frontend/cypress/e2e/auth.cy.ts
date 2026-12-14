import { STORAGE_KEYS } from "../support/commands";

describe("Authentication flow", () => {
  beforeEach(() => {
    cy.visit("/login");
  });

  it("blocks submit of an empty form with native validation", () => {
    cy.contains("button", "Sign In to Dashboard").click();
    cy.location("pathname").should("eq", "/login");
    cy.get("#email-input").then(($input) => {
      expect(($input[0] as HTMLInputElement).checkValidity()).to.eq(false);
    });
  });

  it("rejects an invalid email format", () => {
    cy.get("#email-input").type("not-an-email");
    cy.get("#password-input").type("secret123");
    cy.contains("button", "Sign In to Dashboard").click();
    cy.location("pathname").should("eq", "/login");
    cy.get("#email-input:invalid").should("exist");
  });

  it("toggles password visibility", () => {
    cy.get("#password-input").type("secret123").should("have.attr", "type", "password");
    cy.get('button[aria-label="Show password"]').click();
    cy.get("#password-input").should("have.attr", "type", "text");
    cy.get('button[aria-label="Hide password"]').click();
    cy.get("#password-input").should("have.attr", "type", "password");
  });

  it("signs in, stores the session token and opens the dashboard", () => {
    cy.loginViaUi("alex@example.com", "password123");
    cy.contains("h1", "Good evening").should("be.visible");
    cy.window().then((win) => {
      expect(win.localStorage.getItem(STORAGE_KEYS.TOKEN)).to.match(/token-/);
    });
  });

  it("keeps the session after a page reload", () => {
    cy.loginViaUi();
    cy.reload();
    cy.location("pathname").should("eq", "/dashboard");
    cy.get('button[aria-haspopup="menu"]').click();
    cy.get('[role="menu"]').should("contain.text", "mykyta@example.com");
  });

  it("registers a new account and shows the user's name", () => {
    cy.contains('[role="tab"]', "Create Account").click();
    cy.contains("h1", "Create your account").should("be.visible");
    cy.get("#name-input").type("Olena Kovalenko");
    cy.get("#email-input").type("olena@example.com");
    cy.get("#password-input").type("strongPass1");
    cy.get("form").contains("button", "Create Account").click();
    cy.location("pathname").should("eq", "/dashboard");
    cy.contains("h1", "Good evening, Olena").should("be.visible");
    cy.get('button[aria-haspopup="menu"]').should("contain.text", "OK");
  });

  it("signs in with an OAuth provider button", () => {
    cy.contains("button", "Google").click();
    cy.location("pathname").should("eq", "/dashboard");
  });

  it("logs out through the profile menu with confirmation", () => {
    cy.loginViaUi();
    cy.get('button[aria-haspopup="menu"]').click();
    cy.contains('[role="menuitem"]', "Log Out").click();
    cy.get('[role="dialog"]').should("contain.text", "Log Out of SubTrack?");
    cy.contains('[role="dialog"] button', "Cancel").click();
    cy.get('[role="dialog"]').should("not.exist");

    cy.get('button[aria-haspopup="menu"]').click();
    cy.contains('[role="menuitem"]', "Log Out").click();
    cy.contains('[role="dialog"] button', "Log Out").click();
    cy.location("pathname").should("eq", "/login");
    cy.window().then((win) => {
      expect(win.localStorage.getItem(STORAGE_KEYS.TOKEN)).to.eq(null);
    });
  });
});
