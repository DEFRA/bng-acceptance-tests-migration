/*
 * CDP Migration
 * Changes: moved the metric version upload step to upload-documents.steps.js
 */

const { Given, Then } = require('@wdio/cucumber-framework')
// Import all page objects
const pages = require('../page_objects/page_objects')

Then(
  'The total for {string} on the {string} page should be {string}',
  async (habitatType, page, total) => {
    switch (habitatType) {
      case 'Habitat type and condition': {
        await expect(pages[page].habitatTotal).toHaveText(total)
        break
      }
      case 'Hedgerow type and condition': {
        await expect(pages[page].hedgeTotal).toHaveText(total)
        break
      }
      case 'River type and condition': {
        await expect(pages[page].riverTotal).toHaveText(total)
        break
      }
    }
  }
)

Given('I have completed the biodiversity metric section', async () => {
  await completeBiodiversityMetricSection()
})

async function completeBiodiversityMetricSection() {
  // todo: refine multiple ands
  // And I upload a "metric" file
  //       #And I confirm it is the correct file
  //       And I check the habitat baseline information is correct
  //       And I check the created and enhanced information is correct
  //       And I confirm the check "metric" details are correct
}
