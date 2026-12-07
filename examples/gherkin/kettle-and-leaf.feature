# Six example tests for Kettle & Leaf, written in Gherkin. Import this file into TestPilot.
# Addresses like "shop" are relative to the site you test, so the same file works on the clean or the buggy shop.
Feature: Kettle & Leaf tea shop

  Scenario: Browse a category from the home page
    Given I go to "./"
    When I click "Chai" link
    Then the address should contain "cat=chai"
    And I should see "2 teas"

  Scenario: Show only green teas that are in stock
    Given I go to "shop"
    When I click "Green"
    Then I should see "4 teas"
    When I click "In stock only"
    Then I should see "3 teas"
    And I should see "Sikkim Temi Green"

  Scenario: Search teas by flavour
    Given I go to "shop"
    When I fill in "Search teas" with "rose"
    And I click "Search" button
    Then I should see "1 tea matching"
    And I should see "Rose Cardamom Green"

  Scenario: Apply a coupon in the cart
    Given I go to "tea/masala-chai-blend"
    When I click "Add to cart" button
    Then I should see "Added 1 × 100 g to your cart."
    When I go to "cart"
    And I fill in "Coupon code" with "CHAI10"
    And I click "Apply" button
    Then I should see "CHAI10 applied"
    And I should see "₹427"

  Scenario: Sign-up refuses an email with no domain ending
    Given I go to "signup"
    When I fill in "Name" with "Asha Rao"
    And I fill in "Email" with "asha@example"
    And I click "Create account" button
    Then I should see "Enter a valid email address."

  Scenario: Your account needs a login
    Given I go to "account"
    Then the address should contain "login"
    And I should see "Log in"
    When I click "Create an account" link
    Then the address should contain "signup"
