import "./commands";

// Every page load gets a spy on console.error, so runtime errors in the app fail the test.
Cypress.on("window:before:load", (win) => {
  cy.spy(win.console, "error").as("consoleError");
});

afterEach(() => {
  cy.get("@consoleError", { log: false }).then((spy) => {
    const calls = (spy as unknown as sinon.SinonSpy).getCalls().map((c) => c.args.join(" "));
    expect(calls, "console.error calls").to.have.length(0);
  });
});

export {};
