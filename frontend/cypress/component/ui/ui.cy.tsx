import { Badge, Button, Card, Input, Modal, Toggle } from "../../../src/components/ui";

describe("UI components", () => {
  it("Button: renders variants and handles click", () => {
    const onClick = cy.spy().as("click");
    cy.mount(
      <Button variant="secondary" size="sm" icon={<span data-cy="icon">*</span>} onClick={onClick}>
        Save
      </Button>
    );
    cy.get("button").should("have.attr", "type", "button").and("contain.text", "Save");
    cy.get("[data-cy=icon]").should("exist");
    cy.get("button").click();
    cy.get("@click").should("have.been.calledOnce");
  });

  it("Button: disabled state blocks clicks", () => {
    const onClick = cy.spy().as("click");
    cy.mount(
      <Button disabled onClick={onClick}>
        Disabled
      </Button>
    );
    cy.get("button").should("be.disabled");
    cy.get("@click").should("not.have.been.called");
  });

  it("Badge: renders all variants", () => {
    cy.mount(
      <div>
        <Badge variant="active">Active</Badge>
        <Badge variant="urgent">Urgent</Badge>
        <Badge variant="positive">Positive</Badge>
        <Badge variant="savings">Savings</Badge>
        <Badge className="extra">Neutral</Badge>
      </div>
    );
    cy.contains("Active").find("span").should("have.length", 1);
    cy.contains("Urgent")
      .invoke("attr", "class")
      .should("match", /urgent/);
    cy.contains("Neutral").should("have.class", "extra");
  });

  it("Card: renders article with props", () => {
    cy.mount(
      <Card className="custom" data-cy="card">
        Card body
      </Card>
    );
    cy.get("[data-cy=card]").should("match", "article").and("have.class", "custom");
    cy.mount(<Card data-cy="plain">Plain card</Card>);
    cy.get("[data-cy=plain]").should("contain.text", "Plain card");
  });

  it("Input: label, typing, icons and error", () => {
    cy.mount(
      <Input
        label="Email Address"
        error="Invalid email"
        icon={<span data-cy="left">@</span>}
        rightElement={<span data-cy="right">!</span>}
      />
    );
    cy.get("label").should("have.attr", "for", "email-address");
    cy.get("#email-address").type("user@test.com").should("have.value", "user@test.com");
    cy.contains("Invalid email").should("be.visible");
    cy.get("[data-cy=left]").should("exist");
    cy.get("[data-cy=right]").should("exist");
  });

  it("Input: works without label", () => {
    cy.mount(<Input placeholder="Plain" />);
    cy.get("input").should("not.have.attr", "id");
  });

  it("Modal: open, overlay click and Escape close", () => {
    const onClose = cy.spy().as("close");
    cy.mount(
      <Modal isOpen onClose={onClose} title="Confirm" icon={<span>i</span>} maxWidth="500px">
        <p>Modal content</p>
      </Modal>
    );
    cy.get("[role=dialog]").should("be.visible").and("have.css", "max-width", "500px");
    cy.contains("h2", "Confirm");
    cy.get("[role=dialog]").trigger("mousedown");
    cy.get("@close").should("not.have.been.called");
    cy.get("[role=presentation]").trigger("mousedown", "topLeft");
    cy.get("@close").should("have.been.calledOnce");
    cy.document().trigger("keydown", { key: "Enter" });
    cy.document().trigger("keydown", { key: "Escape" });
    cy.get("@close").should("have.been.calledTwice");
  });

  it("Modal: renders nothing when closed", () => {
    cy.mount(
      <Modal isOpen={false} onClose={() => {}} title="Hidden">
        Hidden
      </Modal>
    );
    cy.get("[role=dialog]").should("not.exist");
  });

  it("Toggle: reflects checked state and calls onChange", () => {
    const onChange = cy.spy().as("change");
    cy.mount(<Toggle checked={false} onChange={onChange} label="Dark mode" />);
    cy.get("[role=switch]").should("have.attr", "aria-checked", "false").click();
    cy.get("@change").should("have.been.calledOnce");
    cy.mount(<Toggle checked onChange={onChange} label="Dark mode" />);
    cy.get("[role=switch]").should("have.attr", "aria-checked", "true");
  });
});
