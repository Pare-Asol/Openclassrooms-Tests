import "../support/commands";

describe("Form spec", () => {
  beforeEach(() => {
    cy.login("yoga@studio.com", "test!1234", true);

    cy.intercept("GET", "/api/teacher", {
      statusCode: 200,
      fixture: "teachers.json",
    }).as("teachers");

    cy.intercept("POST", `/api/session`, {
      statusCode: 200,
      body: null,
    }).as("create");

    cy.intercept("PUT", `/api/session/2`, {
      statusCode: 200,
      body: null,
    }).as("create");

    cy.fixture<Record<string, unknown>>("session.json").then((session) => {
      const now = Date.now();
      const payload = { ...session, date: now, createdAt: now, updatedAt: now };

      cy.intercept("GET", "/api/session/2", { statusCode: 200, body: payload })
        .as("detail");
    });
  });

  it("Session create successful", () => {
    cy.get('span[data-cy="create"]').click();

    cy.wait("@teachers");

    cy.get("input[formControlName=name]").type("Super session");
    cy.get("input[formControlName=date]").type("2027-04-12");
    cy.get("mat-form-field[data-cy=dropdown-teachers]").click();
    cy.contains("mat-option[data-cy=teacher]", "adminFirstName").click();

    cy.get("textarea[formControlName=description]").type("Une session genial");

    cy.get('button[type="submit"]').click();

    cy.url().should("include", "/sessions");
  });

  it("Session update successful", () => {
    cy.get('span[data-cy="edit"]').click();

    cy.wait("@teachers");

    cy.get("mat-form-field[data-cy=dropdown-teachers]").click();
    cy.contains("mat-option[data-cy=teacher]", "adminFirstNameTwo").click();

    cy.get("textarea[formControlName=description]").type(". Et c'est super");

    cy.get('button[type="submit"]').click();

    cy.url().should("include", "/sessions");
  });
});
