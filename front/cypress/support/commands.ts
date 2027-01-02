// ***********************************************
// This example namespace declaration will help
// with Intellisense and code completion in your
// IDE or Text Editor.
// ***********************************************
declare namespace Cypress {
    interface Chainable<Subject = any> {
        login(email: string, password: string, admin: boolean): Chainable<void>;
    }
}

// function customCommand(param: any): void {
//   console.warn(param);
// }
//
// NOTE: You can use it like so:
// Cypress.Commands.add('customCommand', customCommand);
//
// ***********************************************
// This example commands.js shows you how to
// create various custom commands and overwrite
// existing commands.
//
// For more comprehensive examples of custom
// commands please read more here:
// https://on.cypress.io/custom-commands
// ***********************************************
//
//
// -- This is a parent command --
// Cypress.Commands.add("login", (email, password) => { ... })
//
//
// -- This is a child command --
// Cypress.Commands.add("drag", { prevSubject: 'element'}, (subject, options) => { ... })
//
//
// -- This is a dual command --
// Cypress.Commands.add("dismiss", { prevSubject: 'optional'}, (subject, options) => { ... })
//
//
// -- This will overwrite an existing command --
// Cypress.Commands.overwrite("visit", (originalFn, url, options) => { ... })

Cypress.Commands.add(
    "login",
    (email = "yoga@studio.com", password = "test!1234", admin = false) => {
        cy.intercept("POST", "/api/auth/login", {
            fixture: admin ? "admin.json" : "user.json",
        }).as("login");

        cy.fixture<Record<string, unknown>>("session.json").then((session) => {
            const now = Date.now();
            const payload = {
                ...session,
                date: now,
                createdAt: now,
                updatedAt: now,
            };

            cy.intercept("GET", "/api/session", {
                statusCode: 200,
                body: [payload],
            }).as("session");
        });

        cy.visit("/login");
        cy.get("input[formControlName=email]").type(email);
        cy.get("input[formControlName=password]").type(password);
        cy.get('button[type="submit"]').click();

        cy.wait("@login");
        cy.wait("@session");
        cy.url().should("include", "/sessions");
    },
);
