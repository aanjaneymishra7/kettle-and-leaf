// Six example tests for Kettle & Leaf. Run them with Cypress, or import this file into TestPilot.
// The site address is baseUrl in cypress.config.js, so the same tests run on the clean or the buggy shop.

describe('Kettle & Leaf', () => {
  it('Browse a category from the home page', () => {
    cy.visit('./');
    cy.contains('a', 'Chai').click();
    cy.url().should('include', 'cat=chai');
    cy.contains('2 teas').should('be.visible');
  });

  it('Show only green teas that are in stock', () => {
    cy.visit('shop');
    cy.contains('label', 'Green').click();
    cy.contains('4 teas').should('be.visible');
    cy.contains('label', 'In stock only').click();
    cy.contains('3 teas').should('be.visible');
    cy.contains('Sikkim Temi Green').should('be.visible');
  });

  it('Search teas by flavour', () => {
    cy.visit('shop');
    cy.get('[placeholder="Search teas"]').type('rose');
    cy.contains('button', 'Search').click();
    cy.contains('1 tea matching').should('be.visible');
    cy.contains('Rose Cardamom Green').should('be.visible');
  });

  it('Apply a coupon in the cart', () => {
    cy.visit('tea/masala-chai-blend');
    cy.contains('button', 'Add to cart').click();
    cy.contains('Added 1 × 100 g to your cart.').should('be.visible');
    cy.visit('cart');
    cy.get('[placeholder="Coupon code"]').type('CHAI10');
    cy.contains('button', 'Apply').click();
    cy.contains('CHAI10 applied').should('be.visible');
    cy.get('[data-testid="total"]').should('have.text', '₹427');
  });

  it('Sign-up refuses an email with no domain ending', () => {
    cy.visit('signup');
    cy.get('[name="name"]').type('Asha Rao');
    cy.get('[name="email"]').type('asha@example');
    cy.contains('button', 'Create account').click();
    cy.contains('Enter a valid email address.').should('be.visible');
  });

  it('Your account needs a login', () => {
    cy.visit('account');
    cy.url().should('include', 'login');
    cy.contains('Log in').should('be.visible');
    cy.contains('a', 'Create an account').click();
    cy.url().should('include', 'signup');
  });
});
