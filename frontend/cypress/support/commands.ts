/// <reference types="cypress" />

const STORAGE_KEYS = {
  TOKEN: "subtrack_auth_token",
  USER: "subtrack_current_user",
  SUBSCRIPTIONS: "subtrack_subscriptions",
  SETTINGS: "subtrack_user_settings",
};

declare global {
  namespace Cypress {
    interface Chainable {
      /** Signs in through the real login form. */
      loginViaUi(email?: string, password?: string): Chainable<void>;
      /** Opens a page with an already authenticated session (token in localStorage). */
      visitAsUser(path: string): Chainable<void>;
      /** Selects an element by its data-testid attribute. */
      getByTestId(id: string): Chainable<JQuery<HTMLElement>>;
      /** Returns all subscription rows of the dashboard table. */
      subscriptionRows(): Chainable<JQuery<HTMLElement>>;
    }
  }
}

Cypress.Commands.add("getByTestId", (id: string) => cy.get(`[data-testid="${id}"]`));

Cypress.Commands.add("subscriptionRows", () => cy.get('[data-testid^="subscription-row-"]'));

Cypress.Commands.add("loginViaUi", (email = "mykyta@example.com", password = "password123") => {
  cy.visit("/login");
  cy.get("#email-input").clear().type(email);
  cy.get("#password-input").clear().type(password, { log: false });
  cy.contains("button", "Sign In to Dashboard").click();
  cy.location("pathname").should("eq", "/dashboard");
});

Cypress.Commands.add("visitAsUser", (path: string) => {
  cy.visit(path, {
    onBeforeLoad(win) {
      win.localStorage.setItem(STORAGE_KEYS.TOKEN, JSON.stringify("e2e-session-token"));
    },
  });
});

export { STORAGE_KEYS };
