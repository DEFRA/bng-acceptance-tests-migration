/*
 * CDP Migration
 * Changes: applicant details checks can now fail; the 404 title check waits for
 *   the page to load
 */

// window is used in functions that browser.execute runs inside the page
/* global window */
const { Given, When, Then } = require('@wdio/cucumber-framework')
// Import all page objects
const pages = require('../page_objects/page_objects')

Given(/^I navigate to the "(.*)" page$/, async (page) => {
  page = page.toLowerCase()

  await pages[page].open()

  // assert against the page title
  await expect(browser).toHaveTitle(pages[page].titleText, { containing: true })
})

Given('I try to navigate to the {string} page', async (path) => {
  const pageUrl = browser.options.baseUrl + path
  await browser.url(pageUrl)
})

Given(
  'I have completed the {string} Development Information section',
  async (journey) => {
    await completeAddDevelopmentInfoSection(
      'Middlesbrough LPA',
      '1234',
      'New BNG Project',
      journey
    )
  }
)

When(
  /^I (?:am|should be) (?:shown|on|returned to) the "(.*)" page$/,
  async (page) => {
    if (page === '404') {
      await expect(browser).toHaveTitle('Page not found', { containing: true })
    } else {
      await expect(browser).toHaveTitle(pages[page].titleText, {
        containing: true
      })
    }
  }
)

When('I continue without an action', async () => {
  await pages['legal-agreement-upload'].continueButton.click()
})

When('I go back to the previous page', async () => {
  await pages['legal-agreement-upload'].backButton.click()
})

When('I refresh the page', async () => {
  await browser.execute(() => {
    window.foobar = 'not refreshed yet'
  })
  expect(await browser.execute(() => window.foobar)).toBe('not refreshed yet')
  await browser.refresh()
  // The marker is gone once the reloaded page is showing
  await browser.waitUntil(
    async () => (await browser.execute(() => window.foobar)) === undefined,
    { timeoutMsg: 'The page did not reload' }
  )
})

When('I select {string} and continue', async (option) => {
  switch (option) {
    case 'Conservation covenant':
      await pages['legal-agreement-type'].conservationCovenant.click()
      await pages['legal-agreement-type'].continueButton.click()
      break
    case 'Planning obligation':
      await pages['legal-agreement-type'].planningObligation.click()
      await pages['legal-agreement-type'].continueButton.click()
      break
    case 'I do not have a legal agreement':
      await pages['legal-agreement-type'].doNotHaveLegalDocument.click()
      break
    case 'Other role':
      await pages[
        'add-legal-agreement-parties'
      ].otherLegalPartyRoleOption.click()
      await pages['add-legal-agreement-parties'].continueButton.click()
      break
    default:
      throw new Error(`Option ${option} doesn't exist`)
  }
})

When('I confirm my role as a {string}', async (role) => {
  await pages.role.confirmRole(role)
})

When('I confirm the {string} information is correct', async (check) => {
  switch (check) {
    case 'applicant':
      await confirmApplicantDetails()
      break
    case 'land boundary':
      await confirmLandBoundaryDetails()
      break
    case 'land ownership':
      await confirmLandOwnershipDetails()
      break
    case 'check-habitat-baseline':
      await confirmMetricBaselineDetails()
      break
    case 'check-habitat-creation':
      await confirmMetricHabitatCreationDetails()
      break
    case 'check-metric-details':
      await checkMetricDetails()
      break
    case 'management plan':
      await confirmManagementPlanDetails()
      break
    case 'legal agreement':
      await confirmLegalAgreementDetails()
      break
    case 'development-details':
      await expect(browser).toHaveTitle(
        pages['credits-purchase-check-and-submit'].titleText,
        { containing: true }
      )
      await pages['credits-purchase-check-and-submit'].radioYes.click()
      await pages['credits-purchase-check-and-submit'].continueButton.click()
      break
    default:
      throw new Error(`Section ${check} doesn't exist`)
  }
})

Then('The page title should be {string}', async (pageTitle) => {
  await expect(browser).toHaveTitle(pageTitle, { containing: true })
})

async function confirmLegalAgreementDetails() {
  await pages['check-legal-agreement-details'].acceptBtn.waitForExist({
    timeout: 5000
  })
  await pages['check-legal-agreement-details'].acceptBtn.click()
}

Then('I should see the error {string}', async (message) => {
  // Wait for the error message element to exist with a timeout
  await pages['legal-agreement-upload'].errorMsg.waitForExist({ timeout: 5000 })

  const actualText = await pages['legal-agreement-upload'].errorMsg.getText()

  // Ensure the element is displayed
  const isDisplayed =
    await pages['legal-agreement-upload'].errorMsg.isDisplayed()
  if (!isDisplayed) {
    throw new Error('Error message element is not displayed.')
  }

  expect(actualText).toContain(message)
})

Then('I should see the error and the error summary displayed', async () => {
  await expect(pages['legal-agreement-upload'].errorMsg).toBeDisplayed()
  await expect(pages['legal-agreement-upload'].errorMsgSummary).toBeDisplayed()
})

Then('I should not see an error message displayed', async () => {
  await expect(pages['legal-agreement-upload'].errorMsg).not.toBeDisplayed()
  await expect(
    pages['legal-agreement-upload'].errorMsgSummary
  ).not.toBeDisplayed()
})

Then('the other role value should not be {string}', async (input) => {
  await expect(
    pages['legal-agreement-upload'].otherRoleTextBox
  ).not.toHaveValue(input)
})

async function confirmLandOwnershipDetails() {
  await pages['land-ownership-check'].continueButton.waitForExist({
    timeout: 5000
  })
  await pages['land-ownership-check'].continueButton.click()
}

async function checkMetricDetails() {
  await pages['check-metric-details'].continueButton.waitForExist({
    timeout: 5000
  })
  await pages['check-metric-details'].continueButton.click()
}

async function confirmMetricBaselineDetails() {
  await pages['check-habitat-baseline'].continueButton.waitForExist({
    timeout: 5000
  })
  await pages['check-habitat-baseline'].continueButton.click()
}

async function confirmMetricHabitatCreationDetails() {
  await pages['check-habitat-created'].continueButton.waitForExist({
    timeout: 5000
  })
  await pages['check-habitat-created'].continueButton.click()
}

async function confirmManagementPlanDetails() {
  await pages[
    'check-management-monitoring-details'
  ].continueButton.waitForExist({ timeout: 5000 })
  await pages['check-management-monitoring-details'].continueButton.click()
}

async function confirmLandBoundaryDetails() {
  await pages['check-land-boundary-details'].continueButton.waitForExist({
    timeout: 5000
  })
  await pages['check-land-boundary-details'].continueButton.click()
}

async function confirmApplicantDetails() {
  await pages['check-your-details'].continueButton.waitForExist({
    timeout: 5000
  })
  await expect(pages['check-your-details'].fullnameValue).toHaveText(
    expect.stringMatching(/\S/)
  )
  await expect(pages['check-your-details'].roleValue).toHaveText(
    expect.stringMatching(/\S/)
  )
  await expect(pages['check-your-details'].emailValue).toHaveText(
    expect.stringMatching(/\S/)
  )
  await pages['check-your-details'].continueButton.click()
}

async function completeAddDevelopmentInfoSection(
  lpa,
  applicationNumber,
  projectName,
  journey
) {
  switch (journey) {
    case 'credits': {
      await expect(browser).toHaveTitle(
        pages['credits-development-project-information'].titleText,
        { containing: true }
      )
      // add lpa
      await pages[
        'credits-development-project-information'
      ].localPlanningAuthority.addValue(lpa)
      // add planning reference
      await pages[
        'credits-development-project-information'
      ].planningApplicationNumber.addValue(applicationNumber)
      // add development name
      await pages[
        'credits-development-project-information'
      ].developmentName.addValue(projectName)

      await pages[
        'credits-development-project-information'
      ].continueButton.click()
      // tasklist add development information section shows as complete
      await expect(browser).toHaveTitle(
        pages['credits-purchase-tasklist'].titleText,
        { containing: true }
      )
      await expect(
        pages['credits-purchase-tasklist'].addDevelopmentInformationStatus
      ).toHaveText('Completed')
      break
    }
    case 'allocation': {
      await expect(browser).toHaveTitle(
        pages['development-project-details'].titleText,
        { containing: true }
      )
      // add lpa
      await pages[
        'development-project-details'
      ].localPlanningAuthority.addValue(lpa)
      // add planning reference
      await pages[
        'development-project-details'
      ].planningApplicationNumber.addValue(applicationNumber)
      // add development name
      await pages['development-project-details'].developmentName.addValue(
        projectName
      )

      await pages['development-project-details'].continueButton.click()
      // tasklist add development information section shows as complete
      await expect(browser).toHaveTitle(pages['developer/tasklist'].titleText, {
        containing: true
      })
      await expect(
        pages['developer/tasklist'].addDevelopmentInformationStatus
      ).toHaveText('Completed')
      break
    }
    case 'combined-case': {
      await expect(browser).toHaveTitle(
        pages['development-project-details'].titleText,
        { containing: true }
      )
      // add lpa
      await pages[
        'combined-case-project-details'
      ].localPlanningAuthority.addValue(lpa)
      // add planning reference
      await pages[
        'combined-case-project-details'
      ].planningApplicationNumber.addValue(applicationNumber)
      // add development name
      await pages['combined-case-project-details'].developmentName.addValue(
        projectName
      )

      await pages['combined-case-project-details'].continueButton.click()
      // tasklist add development information section shows as complete
      await expect(browser).toHaveTitle(
        pages['combined-case/tasklist'].titleText,
        { containing: true }
      )
      await expect(
        pages['combined-case/tasklist'].addDevelopmentInformationStatus
      ).toHaveText('Completed')
      break
    }
    default: {
      throw new Error(`Journey ${journey} doesn't exist`)
    }
  }
}
