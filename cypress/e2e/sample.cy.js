# cypress/e2e/sample.cy.js
// Beispiel für einen E2E-Test mit Cypress

describe('Jellyfin Karaoke', () => {
  it('lädt die Login-Seite', () => {
    cy.visit('/login');
    cy.contains('Login zu Jellyfin Karaoke');
  });
});
