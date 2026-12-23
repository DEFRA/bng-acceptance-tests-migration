/*
 * CDP Migration
 * Changes: removed an unneeded async; title check waits for the page to load
 */

const { When, Then } = require('@wdio/cucumber-framework')
const LoginPage = require('../page_objects/login.page')
const username = process.env.BNG_FE_LOGIN_USER
const password = process.env.BNG_FE_LOGIN_PASSWORD

// The next two steps are unused: no feature file uses them, and locally the
// tests sign in with BNG's mock login. They may need reinstating when the
// tests move to CDP, if they sign in through Government Gateway there.
When('I login to the Government Gateway', async () => {
  await $('h1').waitForExist({ timeout: 5000 })

  // assert against the page title
  await expect(browser).toHaveTitle(LoginPage.titleText, { containing: true })

  // user associated to just an individual
  await LoginPage.login(username, password)

  // user associated to an org
  // await login("894836023882", "ChristopherWallace");
})

Then('I am logged in to the service', async () => {
  await LoginPage.isLoggedIn()
})

Then('I should be able to continue with my previous journey', () => {
  return 'pending'
})
