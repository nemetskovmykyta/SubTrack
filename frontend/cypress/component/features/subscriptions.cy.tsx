import {
  AddSubscriptionModal,
  SubscriptionRow,
  SubscriptionTable,
  SummaryGrid,
} from "../../../src/features/subscriptions";
import { Subscription } from "../../../src/types";

const SUB: Subscription = {
  id: "s1",
  name: "Netflix",
  category: "Entertainment",
  price: 200,
  currency: "UAH",
  billingCycle: "monthly",
  nextPaymentDate: "2026-10-02",
  icon: "spark",
  tone: "coral",
  status: "active",
};

describe("Subscriptions feature components", () => {
  it("SubscriptionRow renders data and fires callbacks", () => {
    const onEdit = cy.spy().as("edit");
    const onDelete = cy.spy().as("delete");
    cy.mount(<SubscriptionRow subscription={SUB} onEdit={onEdit} onDelete={onDelete} />);
    cy.contains("200 UAH");
    cy.contains("/ mo");
    cy.get("button[aria-label='Edit Netflix']").click();
    cy.get("[data-testid=delete-subscription-s1]").click();
    cy.get("@edit").should("have.been.calledWith", SUB);
    cy.get("@delete").should("have.been.calledWith", "s1");
  });

  it("SubscriptionRow yearly paused without callbacks", () => {
    cy.mount(
      <SubscriptionRow subscription={{ ...SUB, billingCycle: "yearly", status: "paused" }} />
    );
    cy.contains("/ yr");
    cy.contains("paused");
    cy.get("button[aria-label='Edit Netflix']").click();
    cy.get("button[aria-label='Delete Netflix']").click();
  });

  it("SubscriptionTable search, filter, delete and empty state", () => {
    const onSearch = cy.spy().as("search");
    const onCategory = cy.spy().as("category");
    const onDelete = cy.spy().as("delete");
    cy.mount(
      <SubscriptionTable
        subscriptions={[SUB]}
        searchQuery=""
        onSearchChange={onSearch}
        selectedCategory="all"
        onCategoryChange={onCategory}
        onDelete={onDelete}
        totalCount={3}
      />
    );
    cy.contains("Showing 1 of 3 subscriptions");
    cy.get("[data-testid=search-subscriptions-input]").type("n");
    cy.get("@search").should("have.been.calledWith", "n");
    cy.get("[data-testid=category-filter-select]").select("Work");
    cy.get("@category").should("have.been.calledWith", "Work");
    cy.get("[data-testid=delete-subscription-s1]").click();
    cy.get("@delete").should("have.been.calledWith", "s1");

    cy.mount(
      <SubscriptionTable
        subscriptions={[]}
        searchQuery="x"
        onSearchChange={() => {}}
        selectedCategory="all"
        onCategoryChange={() => {}}
        onDelete={() => {}}
        totalCount={3}
      />
    );
    cy.contains("No subscriptions found matching your query.");
  });

  it("SummaryGrid formats totals", () => {
    cy.mount(<SummaryGrid monthlyTotal={1250} yearlyTotal={15000} activeCount={6} />);
    cy.get("[data-testid=metric-monthly]").should("contain.text", "1,250");
    cy.get("[data-testid=metric-yearly]").should("contain.text", "15,000");
    cy.get("[data-testid=metric-yearly]").should("contain.text", "6");
  });

  it("AddSubscriptionModal validates and submits", () => {
    const onAdd = cy.spy().as("add");
    const onClose = cy.spy().as("close");
    cy.mount(<AddSubscriptionModal isOpen onClose={onClose} onAdd={onAdd} />);
    cy.get("[data-testid=btn-submit-subscription]").click();
    cy.contains("Please enter a service name");
    cy.get("[data-testid=input-sub-name]").type("YouTube Premium");
    cy.get("[data-testid=input-sub-price]").type("0");
    cy.get("[data-testid=btn-submit-subscription]").click();
    cy.contains("Please enter a valid price");
    cy.get("[data-testid=input-sub-price]").clear().type("199");
    cy.get("[data-testid=select-sub-category]").select("Work");
    cy.get("[data-testid=select-sub-cycle]").select("yearly");
    cy.get("[data-testid=btn-submit-subscription]").click();
    cy.get("@add").should("have.been.calledOnce");
    cy.get("@add")
      .its("firstCall.args.0")
      .should("include", { name: "YouTube Premium", price: 199, billingCycle: "yearly" });
    cy.get("@close").should("have.been.calledOnce");
    cy.contains("button", "Cancel").click();
    cy.get("@close").should("have.been.calledTwice");
  });
});
