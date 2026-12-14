describe("Analytics page", () => {
  beforeEach(() => {
    cy.visitAsUser("/analytics");
  });

  it("switches the reporting period", () => {
    cy.contains("button", "All time")
      .click()
      .invoke("attr", "class")
      .should("match", /active/);
    cy.contains("button", "12 months")
      .invoke("attr", "class")
      .should("not.match", /active/);
    cy.contains("button", "12 months")
      .click()
      .invoke("attr", "class")
      .should("match", /active/);
  });

  it("recalculates savings in the simulator", () => {
    cy.getByTestId("savings-calculator").scrollIntoView().should("be.visible");
    cy.contains("That’s 12 months without Netflix").should("be.visible");
    cy.get("#service-select").select("SportLife");
    cy.getByTestId("savings-calculator")
      .should("contain.text", "9,600")
      .and("contain.text", "48,000");
    cy.getByTestId("simulate-btn").click().should("contain.text", "Simulation Active");
    cy.get("#service-select").select("iCloud");
    cy.getByTestId("simulate-btn").should("contain.text", "Simulate Cancellation");
  });
});

describe("Calendar page", () => {
  beforeEach(() => {
    cy.visitAsUser("/calendar");
  });

  it("navigates between months", () => {
    cy.getByTestId("calendar-card").should("contain.text", "October 2026");
    cy.getByTestId("next-month-btn").click();
    cy.getByTestId("calendar-card").should("contain.text", "November 2026");
    cy.contains("November overview").should("be.visible");
    cy.getByTestId("prev-month-btn").click().click();
    cy.getByTestId("calendar-card").should("contain.text", "September 2026");
  });

  it("switches Month, Week and List views", () => {
    cy.contains("TODAY").should("be.visible");
    cy.getByTestId("view-toggle-week").click();
    cy.get('[data-testid="calendar-card"] [class*="calendarDay"]').should("have.length", 7);
    cy.getByTestId("view-toggle-list").click();
    cy.contains("Day 2 · Entertainment").should("be.visible");
    cy.getByTestId("view-toggle-month").click();
    cy.get('[data-testid="calendar-card"] [class*="calendarDay"]').should("have.length", 35);
  });

  it("filters payments by category", () => {
    cy.getByTestId("view-toggle-list").click();
    cy.contains("aside button", "Entertainment").click();
    cy.contains("Day 2 · Entertainment").should("not.exist");
    cy.contains("aside button", "Entertainment").click();
    cy.contains("Day 2 · Entertainment").should("be.visible");
  });
});
