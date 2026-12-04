@regression
Feature: Land Boundary

    As a Site Provider
    I need to provide the location and boundary of the land I am registering
    So that I can provide the Register Operator with the data in a file type consistent with technology I already use

    @bug
    Scenario Outline: https://eaflood.atlassian.net/browse/BNGP-3755 status not updating when geospatial disabled.
        And I navigate to the "register-land-task-list" page
        And I choose to add "<section>" details
        And I am on the "<section>" page
        When I go back to the previous page
        Then I should see the "<section>" section status as "Not started"
        Examples:
            | section           |
            | land-ownership    |
            | land-boundary     |
            | metric            |
            # | management-plan   |
            | legal-agreement   |
            | local-land-charge |
