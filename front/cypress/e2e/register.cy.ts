describe("Register spec", () => {
  it("Register successful", () => {
    cy.intercept("POST", "/api/auth/register", {
      statusCode: 201,
      body: {},
    }).as("register");

    cy.visit("/register");

    cy.get("input[formControlName=firstName]").type("firstName");
    cy.get("input[formControlName=lastName]").type("lastName");
    cy.get("input[formControlName=email]").type("yoga@studio.com");
    cy.get("input[formControlName=password]").type("test!1234{enter}");

    cy.wait("@register").its("response.statusCode").should("be.oneOf", [200, 201]);

    cy.url().should("include", "/login");
  });
});