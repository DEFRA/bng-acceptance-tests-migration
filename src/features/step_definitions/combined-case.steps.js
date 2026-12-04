const { Given, When, Then } = require('@wdio/cucumber-framework')
const CombinedCaseApplicationListPage = require('../page_objects/combined_case/combined-case-projects.page.js')
const combinedCaseApplicationListPage = new CombinedCaseApplicationListPage()

const CombinedCaseMatchHabitatsPage = require('../page_objects/combined_case/match-habitats.page.js')
const combinedCaseMatchHabitatsPage = new CombinedCaseMatchHabitatsPage()

const CombinedCaseMatchAllocationSummaryPage = require('../page_objects/combined_case/match-allocation-summary.page.js')
const combinedCaseMatchAllocationSummaryPage =
  new CombinedCaseMatchAllocationSummaryPage()

When(
  'I choose to register a gain site and allocate to a development',
  async () => {
    // assert against the page title
    // await $("h1").waitForExist({ timeout: 5000 });
    await expect(browser).toHaveTitle(
      combinedCaseApplicationListPage.titleText,
      { containing: true }
    )

    await combinedCaseApplicationListPage.registerNewGainSiteAndAllocateLink.click()
  }
)

When('I match my habitats', async () => {
  await expect(browser).toHaveTitle(combinedCaseMatchHabitatsPage.titleText, {
    containing: true
  })

  await combinedCaseMatchHabitatsPage.radioMatch1.click()
  await combinedCaseMatchHabitatsPage.continueButton.click()

  // Each habitat is matched on a page with the same title, so wait for the URL
  await expect(browser).toHaveUrl('?page=2', { containing: true })
  await expect(browser).toHaveTitle(combinedCaseMatchHabitatsPage.titleText, {
    containing: true
  })

  await combinedCaseMatchHabitatsPage.radioMatch1.click()
  await combinedCaseMatchHabitatsPage.continueButton.click()

  await expect(browser).toHaveUrl('?page=3', { containing: true })
  await expect(browser).toHaveTitle(combinedCaseMatchHabitatsPage.titleText, {
    containing: true
  })

  await combinedCaseMatchHabitatsPage.radioMatch1.click()
  await combinedCaseMatchHabitatsPage.continueButton.click()

  await expect(browser).toHaveTitle(
    combinedCaseMatchAllocationSummaryPage.titleText,
    { containing: true }
  )
  await combinedCaseMatchAllocationSummaryPage.continueButton.click()
})
