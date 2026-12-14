describe("Navigation and routing", () => {
  it("opens the login page on the root path and on /login", () => {
    cy.visit("/");
    cy.contains("h1", "Sign in to SubTrack").should("be.visible");
    cy.visit("/login");
    cy.contains("h1", "Sign in to SubTrack").should("be.visible");
    cy.title().should("not.be.empty");
  });

  it("navigates across all core pages using the top navigation", () => {
    cy.visitAsUser("/dashboard");
    cy.getByTestId("dashboard-nav").should("be.visible");
    cy.getByTestId("nav-dashboard")
      .invoke("attr", "class")
      .should("match", /active/);

    cy.getByTestId("nav-analytics").click();
    cy.location("pathname").should("eq", "/analytics");
    cy.contains("h1", "Understand where your money goes").should("be.visible");

    cy.getByTestId("nav-calendar").click();
    cy.location("pathname").should("eq", "/calendar");
    cy.contains("h1", "Payment Calendar").should("be.visible");

    cy.getByTestId("nav-settings").click();
    cy.location("pathname").should("eq", "/settings");
    cy.contains("h1", "Account Settings").should("be.visible");

    cy.getByTestId("nav-dashboard").click();
    cy.location("pathname").should("eq", "/dashboard");
    cy.contains("h1", "Good evening").should("be.visible");
  });

  it("returns to the dashboard via the logo", () => {
    cy.visitAsUser("/settings");
    cy.get('a[aria-label="SubTrack Dashboard"]').click();
    cy.location("pathname").should("eq", "/dashboard");
  });

  it("supports browser back and forward history", () => {
    cy.visitAsUser("/dashboard");
    cy.getByTestId("nav-analytics").click();
    cy.getByTestId("nav-calendar").click();
    cy.go("back");
    cy.location("pathname").should("eq", "/analytics");
    cy.go("back");
    cy.location("pathname").should("eq", "/dashboard");
    cy.go("forward");
    cy.location("pathname").should("eq", "/analytics");
  });

  it("shows the 404 page for unknown routes and links back", () => {
    cy.visit("/nonexistent-page-url");
    cy.contains("404").should("be.visible");
    cy.contains("h1", "Page Not Found").should("be.visible");
    cy.contains("a", "Sign In").click();
    cy.location("pathname").should("eq", "/");
    cy.visit("/another/missing/route");
    cy.contains("a", "Back to Dashboard").click();
    cy.location("pathname").should("eq", "/dashboard");
  });
});
