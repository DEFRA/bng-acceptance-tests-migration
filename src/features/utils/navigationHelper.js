/*
 * CDP Migration
 * Changes: title checks wait for the page to load
 */

const pages = require('../page_objects/page_objects')

async function startNewRegistrationJourney() {
  // // And I choose to manage my biodiversity gains
  //   // nav bar manage link should really be baseurl
  //   await pages['manage-biodiversity-gains'].manageBngNavLink.click();

  //   // And I choose to manage my gain sites
  //   // # And I am on the "biodiversity-gain-sites" page
  //   await pages['manage-biodiversity-gains'].manageGainSitesLink.click();

  //   expect(await browser.getTitle()).toContain(pages['biodiversity-gain-sites'].titleText);

  // And I choose to start a new registration
  await pages['biodiversity-gain-sites'].registerNewGainSiteLink.click()

  // expect(await browser.getTitle()).toContain(pages['register-land-task-list'].titleText);
}

async function startNewCreditsPurchaseJourney() {
  // And I choose to manage my biodiversity gains
  // nav bar manage link should really be baseurl
  await pages['manage-biodiversity-gains'].manageBngNavLink.click()

  // And I choose to manage my gain sites
  // # And I am on the "biodiversity-gain-sites" page
  await pages['manage-biodiversity-gains'].manageCreditApplicationsLink.click()

  await expect(browser).toHaveTitle(
    pages['check-statutory-biodiversity-credits'].titleText,
    { containing: true }
  )

  // And I choose to start a new credit purchase application
  await pages[
    'check-statutory-biodiversity-credits'
  ].buyStatutoryCreditsLink.click()

  await expect(browser).toHaveTitle(
    pages['credits-purchase-tasklist'].titleText,
    { containing: true }
  )
}

module.exports = {
  startNewRegistrationJourney,
  startNewCreditsPurchaseJourney
}
