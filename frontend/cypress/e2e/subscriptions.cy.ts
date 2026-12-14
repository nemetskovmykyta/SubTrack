import { STORAGE_KEYS } from "../support/commands";

describe("Dashboard: subscriptions management", () => {
  beforeEach(() => {
    cy.visitAsUser("/dashboard");
    cy.subscriptionRows().should("have.length", 10);
  });

  it("shows summary cards and the subscriptions table", () => {
    cy.getByTestId("metric-monthly").should("contain.text", "UAH");
    cy.getByTestId("metric-yearly").should("contain.text", "active subscriptions");
    cy.getByTestId("subscriptions-table-section").should("contain.text", "Showing 10 of 10");
  });

  it("validates the add subscription form", () => {
    cy.getByTestId("btn-add-subscription").click();
    cy.get('[role="dialog"]').should("contain.text", "Add New Subscription");
    cy.getByTestId("btn-submit-subscription").click();
    cy.contains("Please enter a service name").should("be.visible");
    cy.getByTestId("input-sub-name").type("Apple Music");
    cy.getByTestId("input-sub-price").type("0");
    cy.getByTestId("btn-submit-subscription").click();
    cy.contains("Please enter a valid price").should("be.visible");
    cy.get("body").type("{esc}");
    cy.get('[role="dialog"]').should("not.exist");
  });

  it("adds a subscription, updates totals and persists it after reload", () => {
    let monthlyBefore = "";
    cy.getByTestId("metric-monthly")
      .find("h2")
      .invoke("text")
      .then((text) => {
        monthlyBefore = text;
      });

    cy.getByTestId("btn-add-subscription").click();
    cy.getByTestId("input-sub-name").type("Apple Music");
    cy.getByTestId("select-sub-category").select("Entertainment");
    cy.getByTestId("input-sub-price").type("99");
    cy.getByTestId("select-sub-cycle").select("monthly");
    cy.getByTestId("btn-submit-subscription").click();

    cy.get('[role="dialog"]').should("not.exist");
    cy.subscriptionRows().should("have.length", 11).first().should("contain.text", "Apple Music");
    cy.getByTestId("metric-monthly")
      .find("h2")
      .invoke("text")
      .should((text) => expect(text).not.to.eq(monthlyBefore));

    cy.reload();
    cy.subscriptionRows().should("have.length", 11);
    cy.contains('[data-testid^="subscription-row-"]', "Apple Music").should("be.visible");
    cy.window().then((win) => {
      const stored = JSON.parse(win.localStorage.getItem(STORAGE_KEYS.SUBSCRIPTIONS) || "[]");
      expect(stored[0].name).to.eq("Apple Music");
    });
  });

  it("searches subscriptions by name", () => {
    cy.getByTestId("search-subscriptions-input").type("net");
    cy.subscriptionRows().should("have.length", 1).and("contain.text", "Netflix");
    cy.getByTestId("search-subscriptions-input").clear().type("zzz");
    cy.contains("No subscriptions found matching your query.").should("be.visible");
    cy.getByTestId("search-subscriptions-input").clear();
    cy.subscriptionRows().should("have.length", 10);
  });

  it("filters subscriptions by category", () => {
    cy.getByTestId("category-filter-select").select("Entertainment");
    cy.subscriptionRows().should("have.length", 4);
    cy.subscriptionRows().each(($row) => {
      cy.wrap($row).should("contain.text", "Entertainment");
    });
    cy.getByTestId("category-filter-select").select("Work");
    cy.subscriptionRows().should("have.length", 2);
    cy.getByTestId("category-filter-select").select("all");
    cy.subscriptionRows().should("have.length", 10);
  });

  it("deletes a subscription and keeps it deleted after reload", () => {
    cy.getByTestId("delete-subscription-sub-1").click();
    cy.getByTestId("subscription-row-sub-1").should("not.exist");
    cy.subscriptionRows().should("have.length", 9);
    cy.reload();
    cy.subscriptionRows().should("have.length", 9);
    cy.contains('[data-testid^="subscription-row-"]', "SportLife").should("not.exist");
  });
});
