

Feature: Legal Agreement

    As a Site Provider
    I need to answer questions about my legal agreement
    So that I can provide the data required for registration

    Background:
        #Given I choose to start a new registration
        Given I choose to manage biodiversity gains
        # // nav bar manage link should really be baseurl
        And I choose to manage my gain sites
        And I choose to start a new registration
        And I choose to add "legal-agreement" details

    Scenario Outline: BNGP-188 2 I have a choice between 2 types of legal agreement or not having one
        When I select "<legal-agreement-type>" and continue
        Then I should be on the "<destination>" page
        Examples:
            | legal-agreement-type            | destination                 |
            | Conservation covenant           | need-add-all-legal-files-cc |
            | Planning obligation             | need-add-all-legal-files    |
            | I do not have a legal agreement | need-legal-agreement        |

    Scenario: https://eaflood.atlassian.net/browse/BNGP-5489 - Bug - 1
        # Uploading a "legal-agreement" file chooses a conservation covenant first
        When I upload a "legal-agreement" file
        And I confirm it is the correct file
        And I confirm all legal agreement files are added
        And I add the responsible body "legal party 2" listed on the legal agreement
        And I confirm other landowners or leaseholders are listed on the legal agreement as "false"
        Then I should be on the "habitat-plan-legal-agreement" page
# And I add another landowner or leaseholder as an organisation
