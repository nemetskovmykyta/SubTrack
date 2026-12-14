describe("Settings page", () => {
  beforeEach(() => {
    cy.loginViaUi();
    cy.getByTestId("nav-settings").click();
    cy.contains("h1", "Account Settings").should("be.visible");
  });

  it("highlights the selected settings section", () => {
    cy.contains("nav button", "Notifications & Reminders")
      .click()
      .invoke("attr", "class")
      .should("match", /active/);
    cy.contains("h2", "Notification Settings").should("be.visible");
  });

  it("saves profile and preferences and keeps them after reload", () => {
    cy.contains("label", "Full Name").find("input").clear().type("Mykyta Tester");
    cy.contains("label", "Primary Display Currency").find("select").select("EUR");
    cy.contains("label", "Language").find("select").select("EN");
    cy.get('[role="switch"][aria-label="Telegram Bot notifications"]')
      .click()
      .should("have.attr", "aria-checked", "false");

    cy.contains("button", "Save Changes").click();
    cy.contains("button", "Changes Saved").should("be.visible");
    cy.contains("Your changes have been saved.").should("be.visible");
    cy.contains("button", "Save Changes").should("be.visible");

    cy.reload();
    cy.contains("label", "Full Name").find("input").should("have.value", "Mykyta Tester");
    cy.contains("label", "Primary Display Currency").find("select").should("have.value", "EUR");
    cy.contains("label", "Language").find("select").should("have.value", "EN");
    cy.get('[role="switch"][aria-label="Telegram Bot notifications"]').should(
      "have.attr",
      "aria-checked",
      "false"
    );
    cy.get('button[aria-haspopup="menu"]').should("contain.text", "Mykyta Tester");
  });
});
