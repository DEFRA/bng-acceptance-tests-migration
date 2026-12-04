@regression
Feature: Task List Page

    As a Site Provider
    I need to see the status of the sections I need to complete
    So that I can track the progress of my registration.

    Scenario: BNGP-527 2, 5 - The sections on the task list page should show the status of progress.
        #Given I choose to start a new registration
        Given I choose to manage biodiversity gains
        # // nav bar manage link should really be baseurl
        And I choose to manage my gain sites
        And I choose to start a new registration
        Then I should see my progress as "You have completed 0 of 7 sections."
        And I should see the "land-ownership" section status as "Not started"
        And I should see the "land-boundary" section status as "Not started"
        And I should see the "metric" section status as "Not started"
        And I should see the "legal-agreement" section status as "Not started"
        And I should see the "local-land-charge" section status as "Not started"
        And I should see the "check-and-submit" section status as "Cannot start yet"

    #credits
    Scenario Outline: https://eaflood.atlassian.net/browse/BNGP-4128 2 - The sections on the task list page should show the status of progress.
        Given I choose to start a new credit purchase application
        Then I should see my progress as "You have completed 0 of 7 sections."
        And I should see the "credits-purchase-metric" section status as "Not started"
        And I should see the "add-credits" section status as "Not started"
        And I should see the "purchase-order" section status as "Not started"
        And I should see the "customer-due-diligence" section status as "Not started"
        And I should see the "terms-and-conditions" section status as "Not started"
        And I should see the "check-and-submit" section status as "Cannot start yet"