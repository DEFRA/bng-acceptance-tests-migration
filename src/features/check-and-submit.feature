
Feature: Check and Submit
    As a Site Provider
    I need to review all the application details I have provided
    So that I can confirm I am satisfied with all the entered details and submit my application

    Background: Complete all registration details
        #Given I choose to start a new registration
        Given I choose to manage biodiversity gains
        # // nav bar manage link should really be baseurl
        And I choose to manage my gain sites
        And I choose to start a new registration
        # Applicant info
        And I choose to add "applicant-info" details
        And I have completed the "landowner" applicant information section
        And I am on the "written-authorisation-upload" page
        And I upload a "written-authorisation" file
        And I confirm it is the correct file
        And I am on the "check-applicant-info" page
        And confirm the "applicant-info" details are correct
        # land ownership
        And I choose to add "land-ownership" details
        And I am on the "land-ownership-upload" page
        And I upload a "land-ownership" file
        And I confirm it is the correct file
        And I have completed the "registration" land-ownership section
        # land boundary
        And I choose to add "land-boundary" details
        And I am on the "land-boundary-upload" page
        And I upload a "land-boundary" file
        And I confirm it is the correct file
        And I have completed the land-boundary section
        # Metric
        And I choose to add "metric" details
        And I am on the "metric-upload" page
        And I upload a "metric" file
        And I confirm it is the correct file
        And I confirm the "check-habitat-baseline" information is correct
        And I confirm the "check-habitat-creation" information is correct
        And I confirm the "check-metric-details" information is correct
        And I should see the "metric" section status as "Completed"
        # Legal Agreement
        And I choose to add "legal-agreement" details
        And I upload a "legal-agreement" file
        And I confirm it is the correct file
        And I have completed the legal-agreement section
        # Local land Charges
        And I choose to add "local-land-charge" details
        And I am on the "local-land-charge-upload" page
        And I upload a "local-land-charge" file
        And I confirm it is the correct file
        # Confirm all sections complete
        And I confirm I have completed all "landowner" journey sections

        #check and submit page
        And I am on the "check-and-submit" page
        And I have agreed to the terms and conditions

    Scenario: BNGP-190 1 - I can review all sections I have completed
        Given I am on the "check-and-submit" page
        #---- Applicant information (an agent acting for an individual client)
        Then I should see the "Acting on behalf of a client" on the summary shown as "Yes"
        And I should see the "Defra account details are up to date" on the summary shown as "Confirmed"
        And I should see the "Client is an individual or organisation" on the summary shown as "Individual"
        And I should see the "Client's name" on the summary shown as "John Smith"
        And I should see the "Client's address" on the summary shown as:
            """
            horizon House
            Bristol
            BS1 5AH
            """
        And I should see the "Client's email address" on the summary shown as "landowner@example.com"
        And I should see the "Client's phone number" on the summary shown as "121312312312"
        And I should see the "Written authorisation" on the summary shown as "test_12kb.docx"
        # rows only shown when not acting for a client
        And I should not see the "Applying as individual or organisation" on the summary
        And I should not see the "Address" on the summary
        And the "Applicant information" section of the summary should have 8 rows
        #---- Land ownership
        And I should see the "Proof of land ownership file uploaded" on the summary shown as "test_12kb.docx"
        And the "Land ownership" section of the summary should have 1 row
        #---- Biodiversity gain site boundary
        And I should see the "File uploaded" on the summary shown as "test_12kb.docx"
        And I should see the "Grid reference" on the summary shown as "TL6233"
        And I should see the "Area in hectares" on the summary shown as "1231.11 ha"
        And the "Biodiversity gain site boundary" section of the summary should have 3 rows
        #---- Statutory biodiversity metric and habitat declarations
        And I should see the "Statutory biodiversity metric file uploaded" on the summary shown as "test_metric.xlsm"
        And I should see the "Habitat baseline information is correct" on the summary shown as "Yes"
        And I should see the "Habitat creation and enhancement information is correct" on the summary shown as "Yes"
        And the "Statutory biodiversity metric and habitat declarations" section of the summary should have 3 rows
        #---- Legal information
        And I should see the "Type of legal agreement" on the summary shown as "Conservation covenant"
        And I should see the "Conservation covenant file uploaded" on the summary shown as "test_12kb.docx"
        And I should see the "Responsible body" on the summary shown as "legal party 1"
        And I should see the "Other landowners or leaseholders on conservation covenant" on the summary shown as "Yes"
        And I should see the "Landowner or leaseholder" on the summary shown as "legal party 1 (landowner@email.com)"
        And I should see the "Habitat management and monitoring plan included in legal agreement" on the summary shown as "Yes"
        And I should see the "Habitat enhancement works start date" on the summary shown as "Not started yet"
        And I should see the "Habitat creation and enhancement requirement end date" on the summary shown as "No end date"
        And I should see the "Local land charge search certificate file uploaded" on the summary shown as "test_12kb.docx"
        # rows only shown for a planning obligation, or when the plan is not in the legal agreement
        And I should not see the "Local planning authority" on the summary
        And I should not see the "Habitat management and monitoring plan uploaded" on the summary
        And the "Legal information" section of the summary should have 9 rows

    Scenario: BNGP-190 2 - The summary shows every file when more than one is uploaded
        Given I add another "land-ownership" file
        And I add another "legal-agreement" file
        When I navigate to the "check-and-submit" page
        Then I should see the "Proof of land ownership files uploaded" on the summary shown as:
            """
            test_12kb.docx
            test_12kb.pdf
            """
        And I should see the "Conservation covenant files uploaded" on the summary shown as:
            """
            test_12kb.docx
            test_12kb.pdf
            """

    # @e2e: a full journey test. All tests are to be recategorised once they are in CDP.
    Scenario: BNGP-198 1 - The Biodiversity Gain Site Reference is displayed
        # AND https://eaflood.atlassian.net/browse/BNGP-3378 - 3 appropriate fee is displayed for the journey
        When I submit my application
        Then I should be on the "application-submitted" page
        And The "biodiversity gain site" reference should be displayed
        And The fee amount of "£639.00" should be displayed
        And The sort code "60 70 80" should be displayed
        And The account number "10026630" should be displayed
        And The swift code "NWBKGB2L" should be displayed

    Scenario: BNGP-3635 - On submission if the confirmation page is refreshed the details are not resubmitted or shown on the page
        And I submit my application
        And I am on the "application-submitted" page
        When I refresh the page
        Then The page title should be "You’ve submitted your application"
        And the fee amount should not be displayed

    Scenario: https://eaflood.atlassian.net/browse/BNGP-4336 BACS payment details
        When I submit my application
        And I am on the "application-submitted" page
        Then The sort code "60 70 80" should be displayed
        And The account number "10026630" should be displayed
        And The swift code "NWBKGB2L" should be displayed