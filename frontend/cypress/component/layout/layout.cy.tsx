import { MemoryRouter, Route, Routes } from "react-router-dom";
import { ReactElement } from "react";
import { DashboardNav, Logo, ProfileDropdown } from "../../../src/components/layout";

function withRouter(ui: ReactElement, route = "/") {
  return (
    <MemoryRouter initialEntries={[route]}>
      <Routes>
        <Route path="*" element={ui} />
        <Route path="/login" element={<h1>Login route</h1>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Layout components", () => {
  it("Logo links to dashboard", () => {
    cy.mount(withRouter(<Logo />));
    cy.get("a[aria-label='SubTrack Dashboard']")
      .should("have.attr", "href", "/dashboard")
      .and("contain.text", "SubTrack");
  });

  it("DashboardNav renders links and highlights active one", () => {
    const onAdd = cy.spy().as("add");
    cy.mount(withRouter(<DashboardNav active="analytics" onAddSubscription={onAdd} />, "/x"));
    cy.get("[data-testid=nav-dashboard]").should("have.attr", "href", "/dashboard");
    cy.get("[data-testid=nav-analytics]")
      .invoke("attr", "class")
      .should("match", /active/);
    cy.get("[data-testid=nav-calendar]")
      .invoke("attr", "class")
      .should("not.match", /active/);
    cy.get("[data-testid=btn-add-subscription]").click();
    cy.get("@add").should("have.been.calledOnce");
  });

  it("DashboardNav highlights each active prop", () => {
    (["dashboard", "calendar", "settings"] as const).forEach((active) => {
      cy.mount(withRouter(<DashboardNav active={active} />, "/x"));
      cy.get(`[data-testid=nav-${active}]`)
        .invoke("attr", "class")
        .should("match", /active/);
    });
  });

  it("ProfileDropdown opens menu and closes on outside click", () => {
    cy.mount(
      withRouter(<ProfileDropdown name="Ivan" email="ivan@test.com" plan="Free" initials="IV" />)
    );
    cy.get("button[aria-haspopup=menu]").click().should("have.attr", "aria-expanded", "true");
    cy.get("[role=menu]").should("contain.text", "ivan@test.com").and("contain.text", "Free");
    cy.get("body").trigger("mousedown", "bottomRight");
    cy.get("[role=menu]").should("not.exist");
  });

  it("ProfileDropdown closes menu on item click", () => {
    cy.mount(withRouter(<ProfileDropdown />));
    ["My Profile", "Account Settings", "Help & Support"].forEach((item) => {
      cy.get("button[aria-haspopup=menu]").click();
      cy.contains("[role=menuitem]", item).click();
      cy.get("[role=menu]").should("not.exist");
    });
  });

  it("ProfileDropdown logout flow: cancel then confirm", () => {
    cy.mount(withRouter(<ProfileDropdown />));
    cy.get("button[aria-haspopup=menu]").click();
    cy.contains("[role=menuitem]", "Log Out").click();
    cy.get("[role=dialog]").should("contain.text", "Log Out of SubTrack?");
    cy.contains("button", "Cancel").click();
    cy.get("[role=dialog]").should("not.exist");

    cy.get("button[aria-haspopup=menu]").click();
    cy.contains("[role=menuitem]", "Log Out").click();
    cy.get("[role=dialog]").contains("button", "Log Out").click();
    cy.contains("h1", "Login route").should("be.visible");
  });
});
