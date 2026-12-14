import { MemoryRouter } from "react-router-dom";
import {
  AnalyticsMetrics,
  CategoryBreakdownCard,
  CategoryDonutChart,
  NextChargesList,
  SavingsSimulator,
  SpendingBarChart,
} from "../../../src/features/analytics";

describe("Analytics feature components", () => {
  it("AnalyticsMetrics shows three metric cards", () => {
    cy.mount(<AnalyticsMetrics />);
    cy.get("section[aria-label='Financial overview'] article").should("have.length", 3);
    cy.contains("Save 24%");
  });

  it("CategoryBreakdownCard shows legend", () => {
    cy.mount(<CategoryBreakdownCard />);
    cy.contains("h2", "Expenses by Category");
    cy.contains("562.50 UAH");
    cy.contains("312.50 UAH");
  });

  it("CategoryDonutChart shows default and custom totals", () => {
    cy.mount(<CategoryDonutChart />);
    cy.get("[data-testid=category-card] strong").first().should("contain.text", "1");
    cy.mount(<CategoryDonutChart totalAmount={999} />);
    cy.get("[data-testid=category-card]").should("contain.text", "999");
  });

  it("NextChargesList renders default and custom charges", () => {
    cy.mount(
      <MemoryRouter>
        <NextChargesList />
      </MemoryRouter>
    );
    cy.contains("Tomorrow")
      .invoke("attr", "class")
      .should("match", /tomorrow/);
    cy.contains("a", "View all").should("have.attr", "href", "/calendar");

    cy.mount(
      <MemoryRouter>
        <NextChargesList
          charges={[
            {
              name: "iCloud",
              category: "Cloud",
              price: "50 UAH",
              dueText: "Next week",
              logo: "i",
              tone: "none",
            },
          ]}
        />
      </MemoryRouter>
    );
    cy.get("[data-testid=charges-card]").should("contain.text", "iCloud");
  });

  it("SavingsSimulator recalculates and toggles simulation", () => {
    cy.mount(<SavingsSimulator />);
    cy.contains("12 months without Netflix");
    cy.contains("2,400");
    cy.get("#service-select").select("SportLife");
    cy.contains("9,600");
    cy.get("[data-testid=simulate-btn]").click().should("contain.text", "Simulation Active");
    cy.get("[data-testid=savings-calculator]")
      .invoke("attr", "class")
      .should("match", /simulated/);
    cy.get("#service-select").select("Spotify");
    cy.get("[data-testid=simulate-btn]").should("contain.text", "Simulate Cancellation");
  });

  it("SpendingBarChart renders months and peaks", () => {
    cy.mount(<SpendingBarChart />);
    cy.contains("small", "Jan");
    cy.contains("1,840");
    cy.contains("1,660");
    cy.mount(<SpendingBarChart data={[{ label: "Q1", value: 50 }]} />);
    cy.contains("Q1").prev().should("have.attr", "style").and("contain", "height: 50%");
  });
});
