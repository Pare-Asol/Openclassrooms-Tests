import "../support/commands";

describe("Detail spec", () => {
  beforeEach(() => {
    cy.login("yoga@studio.com", "test!1234", true);

    cy.intercept("GET", "/api/teacher/1", {
      statusCode: 200,
      fixture: "user.json",
    }).as("teacher");

    cy.fixture<Record<string, unknown>>("session.json").then((session) => {
      const now = Date.now();
      const payload = { ...session, date: now, createdAt: now, updatedAt: now };

      cy.intercept("GET", "/api/session/2", { statusCode: 200, body: payload })
        .as("detail");
    });

    cy.intercept("DELETE", "/api/session/2", {
      statusCode: 200,
      body: null,
    }).as("delete");
  });

  it("Detail delete successful", () => {
    cy.get('span[data-cy="detail"]').click();

    cy.wait("@teacher");

    cy.get('button[data-cy="delete"]').click();

    cy.url().should("include", "/sessions");
  });
});
