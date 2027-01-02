import "../support/commands";

describe("Account spec", () => {
  beforeEach(() => {
    cy.fixture<Record<string, unknown>>("user.json").then((user) => {
      cy.intercept("GET", `/api/user/${user["id"]}`, {
        statusCode: 200,
        body: user,
      }).as("me");

      cy.intercept("DELETE", `/api/user/${user["id"]}`, {
        statusCode: 200,
        body: null,
      }).as("delete");
    });
  });

  it("User account delete successful", () => {
    cy.login("email@gmail.com", "password", false);

    cy.get('span[data-cy="me"]').click();

    cy.wait("@me");

    cy.get('span[data-cy="delete"]').click();

    cy.wait("@delete");

    cy.url().should("include", "/login");
  });

  it("Admin account delete impossible", () => {
    cy.fixture<Record<string, unknown>>("admin.json").then((admin) => {
      cy.intercept("GET", `/api/user/${admin["id"]}`, {
        statusCode: 200,
        body: admin,
      }).as("meAdmin");
    });

    cy.login("email@gmail.com", "password", true);

    cy.get('span[data-cy="me"]').click();

    cy.wait("@meAdmin");

    cy.contains("p", "You are admin").should("be.visible");
    cy.get('span[data-cy="delete"]').should("not.exist");
  });
});
