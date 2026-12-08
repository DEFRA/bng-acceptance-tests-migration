const { Given, When, Then } = require('@wdio/cucumber-framework')
const BasePage = require('../page_objects/check-and-submit.page')
const CheckAndSubmitPage = require('../page_objects/check-and-submit.page')

const basePage = new BasePage()
const checkAndSubmitPage = new CheckAndSubmitPage()

Given('I have agreed to the terms and conditions', async () => {
  // assert against the page title
  await expect(browser).toHaveTitle(checkAndSubmitPage.titleText, {
    containing: true
  })
  await checkAndSubmitPage.confirmTermsAndConditionsChkBox.click()
})

When('I submit my application', async () => {
  await browser.waitUntil(
    async () => await basePage.govContinueButton.isDisplayed(),
    {
      timeout: 10000,
      timeoutMsg: 'govContinueButton was not displayed in time'
    }
  )
  await basePage.govContinueButton.click()
})

// Each summary row the tests check, by the label the page shows for it
const summaryRows = {
  // Applicant information
  'Acting on behalf of a client': 'actingForClientValue',
  'Applying as individual or organisation': 'applicantTypeValue',
  'Defra account details are up to date': 'accountDetailsUpToDateValue',
  'Client is an individual or organisation': 'clientTypeValue',
  "Client's name": 'clientNameValue',
  "Client's address": 'clientAddressValue',
  "Client's email address": 'clientEmailValue',
  "Client's phone number": 'clientPhoneValue',
  'Written authorisation': 'authorisationFileValue',
  Address: 'applicantAddressValue',
  // Land ownership
  'Proof of land ownership file uploaded': 'landOwnershipFileNameValue',
  'Proof of land ownership files uploaded': 'landOwnershipFileNameValue',
  // Biodiversity gain site boundary
  'File uploaded': 'landBoundaryFilenameValue',
  'Grid reference': 'gridReferenceValue',
  'Area in hectares': 'hectaresValue',
  // Statutory biodiversity metric and habitat declarations
  'Statutory biodiversity metric file uploaded': 'metricFileNameValue',
  'Habitat baseline information is correct': 'metricHabitatBaselineValue',
  'Habitat creation and enhancement information is correct':
    'metricHabitatCreationEnhancementValue',
  // Legal information
  'Type of legal agreement': 'legalAgreementTypeValue',
  'Conservation covenant file uploaded': 'legalAgreementFileNameValue',
  'Conservation covenant files uploaded': 'legalAgreementFileNameValue',
  'Responsible body': 'responsibleBodiesValue',
  'Local planning authority': 'localPlanningAuthoritiesValue',
  'Other landowners or leaseholders on conservation covenant':
    'anyOtherLandownersValue',
  'Landowner or leaseholder': 'legalAgreementLandownersValue',
  'Habitat management and monitoring plan included in legal agreement':
    'hmmpIncludedInLegalAgreementValue',
  'Habitat management and monitoring plan uploaded': 'hmmpFileNameValue',
  'Habitat enhancement works start date': 'habitatWorksStartDateValue',
  'Habitat creation and enhancement requirement end date':
    'habitatWorksEndDateValue',
  'Local land charge search certificate file uploaded':
    'localLandChargeFileNameValue'
}

function summaryValue(label) {
  const getter = summaryRows[label]
  if (!getter) {
    throw new Error('Summary row ' + label + " doesn't exist")
  }
  return checkAndSubmitPage[getter]
}

async function checkSummaryRow(label, value) {
  const valueElement = summaryValue(label)
  await expect(valueElement).toHaveText(value)
  await expect(checkAndSubmitPage.rowLabel(valueElement)).toHaveText(label)
}

Then(
  'I should see the {string} on the summary shown as {string}',
  checkSummaryRow
)

// For values on more than one line, such as addresses
Then('I should see the {string} on the summary shown as:', checkSummaryRow)

// Found by label, not test ID: a wrong or renamed test ID would always be
// missing, so the check would pass without proving anything
Then('I should not see the {string} on the summary', async (label) => {
  summaryValue(label) // fails for a label this file doesn't know, e.g. a typo
  await expect(checkAndSubmitPage.labelWithText(label)).not.toBeExisting()
})

// With each row checked one by one, the count shows there are no others
Then(
  'the {string} section of the summary should have {int} row(s)',
  async (heading, count) => {
    await expect(checkAndSubmitPage.sectionHeading(heading)).toBeExisting()
    await expect(
      checkAndSubmitPage.sectionRows(heading)
    ).toBeElementsArrayOfSize(count)
  }
)
