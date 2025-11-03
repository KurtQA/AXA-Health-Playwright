@ui @dob
Feature: Eligibility by age — user must be 18 to 75 to proceed

  Background:
    Given I open the AXA Health home page
    When I start a new quote
    And I progress to the Date of birth step

  @positive
  Scenario: A user within the allowed age range can proceed to the address step
    When I enter a valid date of birth from JSON
    And I click Next on the DOB step
    Then I should land on the address step

  @negative
  Scenario: A user under 18 sees a validation error and cannot proceed
    When I enter an under-age date of birth from JSON
    And I click Next on the DOB step
    Then I should see an age validation error on the DOB step
    And I should still be on the DOB step