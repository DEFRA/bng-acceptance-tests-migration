/*
 * CDP Migration
 * Changes: one shared upload page instead of two; download link check can now
 *   fail; the check that a file was not uploaded waits for the error and uses
 *   the right page; metric version upload step moved here; strict equality;
 *   removed unneeded async and await
 */

const { When, Then } = require('@wdio/cucumber-framework')
const { join, basename } = require('node:path')
const pages = require('../page_objects/page_objects')
const {
  setUploadPagesForDocument,
  uploadFileForDocument,
  getFilePathForDocument
} = require('../utils/documentUploadHelper')
const fs = require('fs')
const path = require('path')
const LandOwnershipProofListPage = require('../page_objects/land_ownership/ownership-proof-list.page')
const LegalAgreementCheckAddedAllFilesPage = require('../page_objects/legal_agreement/check-you-added-all-legal-files.page')

// The pages that list a section's uploaded files and ask if all are added
const fileListPages = {
  'land-ownership': {
    page: new LandOwnershipProofListPage(),
    twoFilesTitle: 'You have added 2 proof of land ownership files'
  },
  'legal-agreement': {
    page: new LegalAgreementCheckAddedAllFilesPage(),
    twoFilesTitle: 'You have added 2 legal agreement files'
  }
}

let filename = ''
let filePath = ''
let currentUploadPage = pages['legal-agreement-cc-upload']
let currentCheckPage = pages['legal-agreement-check']

When('I upload a {string} file', async (document) => {
  // pre steps/pages needed to get to the legal agreement upload page
  if (document === 'legal-agreement') {
    // await pages['register-land-task-list'].addLegalAgreement.click()
    await expect(browser).toHaveTitle(pages['legal-agreement-type'].titleText, {
      containing: true
    })
    await pages['legal-agreement-type'].conservationCovenant.click()
    await pages['legal-agreement-type'].continueButton.click()
    await expect(browser).toHaveTitle(
      pages['need-add-all-legal-files-cc'].titleText,
      { containing: true }
    )
    await pages['need-add-all-legal-files-cc'].continueButton.click()
  }

  await uploadDocument(document)
})

When('I try to upload a {string} without choosing a file', async (document) => {
  // pre steps/pages needed to get to the legal agreement upload page
  if (document === 'legal-agreement') {
    // await pages['register-land-task-list'].addLegalAgreement.click()
    await pages['legal-agreement-type'].conservationCovenant.click()
    await pages['legal-agreement-type'].continueButton.click()
    await pages['need-add-all-legal-files'].continueButton.click()
  }

  await currentUploadPage.uploadButton.click()
})

When('I choose and upload the same file', async () => {
  const group = filePath.split('\\')
  filename = basename(group[group.length - 1])

  await currentUploadPage.govFileUpload.setFiles(filePath)
  await currentUploadPage.continueButton.click()
})

Then(
  'I should be able to upload a {string} file with a filetype of {string}',
  async (document, filetype) => {
    // pre steps/pages needed to get to the legal agreement upload page
    if (document === 'legal-agreement') {
      // await pages['register-land-task-list'].addLegalAgreement.click()
      await pages['legal-agreement-type'].conservationCovenant.click()
      await pages['legal-agreement-type'].continueButton.click()
      await pages['need-add-all-legal-files'].continueButton.click()
    }

    const { UploadPage, CheckPage } = setUploadPagesForDocument(document)
    currentUploadPage = UploadPage // Set the active upload page
    currentCheckPage = CheckPage // Set the active Check page

    if (document === 'metric') {
      filePath = join(__dirname, `../../TestFiles/test_metric.${filetype}`)
    } else {
      filePath = join(__dirname, `../../TestFiles/test_12kb.${filetype}`)
    }

    // Upload the document and get the filename
    filename = await uploadFileForDocument(currentUploadPage, filePath)

    await $('h1').waitForExist({ timeout: 5000 })
    await expect(browser).toHaveTitle(currentCheckPage.titleText, {
      containing: true
    })
  }
)

Then('There should be a link to download the {string}', async (_document) => {
  await currentCheckPage.downloadLink.waitForExist({ timeout: 5000 })
  const link = await currentCheckPage.downloadLink
  await expect(link).toHaveText(filename)
  await expect(link).toHaveAttribute('href')
})

Then('I can download the {string}', async (_document) => {
  await currentCheckPage.downloadLink.waitForExist({ timeout: 5000 })
  const link = await currentCheckPage.downloadLink
  await link.click()

  // The worker's download folder, set in beforeSession
  const downloadPath = path.join(process.env.DOWNLOAD_DIR, filename)

  // Wait and check if the file is downloaded
  const fileExists = await browser.waitUntil(
    () => fs.existsSync(downloadPath),
    {
      timeout: 10000,
      timeoutMsg: 'expected file to be downloaded after 10s'
    }
  )

  expect(fileExists).toBe(true)
  // The download is the file that was uploaded
  expect(fs.readFileSync(downloadPath)).toEqual(fs.readFileSync(filePath))
})

Then(
  'I should be able to see the filesize of the document as {string}',
  async (filesize) => {
    // get actual filesize of test file
    await expect(currentCheckPage.filesizeIndicator).toHaveText(filesize)
  }
)

When('I upload a file that contains malware or a virus', async () => {
  filePath = join(
    __dirname,
    '../../TestFiles/test_eicar-adobe-acrobat-attachment.pdf'
  )

  await browser.url(currentUploadPage.path)

  await currentUploadPage.govFileUpload.setFiles(filePath)
  await currentUploadPage.continueButton.click()
})

When(
  'I choose a file type that is not in the specified format for the {string}',
  async (document) => {
    const { UploadPage, CheckPage } = setUploadPagesForDocument(document)
    currentUploadPage = UploadPage // Set the active upload page
    currentCheckPage = CheckPage // Set the active upload check page

    filePath = join(__dirname, '../../TestFiles/test.txt')
    await browser.url(UploadPage.path)

    await UploadPage.govFileUpload.setFiles(filePath)
    await UploadPage.continueButton.click()
  }
)

Then('I should not be able to upload the file', async () => {
  // Wait for the reply to the upload, or the title is still the upload page's
  await currentUploadPage.errorMsg.waitForExist({ timeout: 5000 })
  await expect(browser).not.toHaveTitle(currentCheckPage.titleText, {
    containing: true
  })
})

Then('I am informed that the file is empty', async () => {
  await currentUploadPage.errorMsg.waitForExist({ timeout: 5000 })
  await expect(currentUploadPage.errorMsg).toHaveText(
    expect.stringContaining('The selected file is empty')
  )
})

Then(
  'I am informed that the selected file does not have enough data',
  async () => {
    await currentUploadPage.errorMsg.waitForExist({ timeout: 5000 })
    await expect(currentUploadPage.errorMsg).toHaveText(
      expect.stringContaining('The selected file does not have enough data')
    )
  }
)

Then('I am informed that the selected file is not a valid Metric', async () => {
  await currentUploadPage.errorMsg.waitForExist({ timeout: 5000 })
  await expect(currentUploadPage.errorMsg).toHaveText(
    expect.stringContaining('The selected file is not a valid Metric')
  )
})

Then('I am informed of what the allowed file types should be', async () => {
  await currentUploadPage.errorMsg.waitForDisplayed({ timeout: 5000 })

  let errorTxt

  switch (currentUploadPage) {
    case pages['land-boundary-upload']:
      errorTxt = 'The selected file must be a DOC, DOCX, JPG, PNG or PDF'
      break
    case pages['developer-metric-upload']:
    case pages['metric-upload']:
      errorTxt = 'The selected file must be an XLSM or XLSX'
      break
    default:
      errorTxt = 'The selected file must be a DOC, DOCX or PDF'
  }

  await expect(currentUploadPage.errorMsg).toHaveText(
    expect.stringContaining(errorTxt)
  )
})

When('I choose a different file', async () => {
  await currentCheckPage.radioNo.waitForExist({ timeout: 5000 })
  await currentCheckPage.radioNo.click()
  await currentCheckPage.continueButton.click()
})

When('I confirm it is the correct file', async () => {
  await currentCheckPage.radioYes.waitForExist({ timeout: 5000 })
  await currentCheckPage.radioYes.click()
  await currentCheckPage.continueButton.click()
})

When('I confirm the correct file', async () => {
  await currentCheckPage.radioYes.waitForExist({ timeout: 5000 })
  await currentCheckPage.radioYes.click()
  await currentCheckPage.continueButton.click()
})

When('I choose an empty {string} file', async (document) => {
  filePath = join(__dirname, '../../TestFiles/test_1k_empty.pdf')

  if (document === 'metric') {
    filePath = join(__dirname, '../../TestFiles/test_empty_non_metric.xlsx')
  }

  const { UploadPage, CheckPage } = setUploadPagesForDocument(document)
  currentUploadPage = UploadPage // Set the active upload page
  currentCheckPage = CheckPage // Set the active Check page

  const group = filePath.split('\\')
  filename = basename(group[group.length - 1])

  await browser.url(currentUploadPage.path)

  await currentUploadPage.govFileUpload.setFiles(filePath)
  await currentUploadPage.continueButton.click()
})

When('I choose a metric file with no data', async () => {
  filePath = join(__dirname, '../../TestFiles/test_metric_empty.xlsm')

  const group = filePath.split('\\')
  filename = basename(group[group.length - 1])

  currentUploadPage = pages['metric-upload']
  currentCheckPage = pages['metric-check']
  await browser.url(currentUploadPage.path)

  await currentUploadPage.govFileUpload.setFiles(filePath)
  await currentUploadPage.continueButton.click()
})

When('I choose to upload a {string} metric file', async (version) => {
  currentUploadPage = pages['metric-upload']
  currentCheckPage = pages['metric-check']

  switch (version) {
    case '3.0': {
      filePath = join(__dirname, '../../TestFiles/test_metric_3.0.xlsm')
      break
    }
    case '4.0': {
      filePath = join(__dirname, '../../TestFiles/test_metric_4.0.xlsm')
      break
    }
    case 'Draft 4.1': {
      filePath = join(__dirname, '../../TestFiles/test_metric_draft_4.1.xlsm')
      break
    }
  }

  filename = await uploadFileForDocument(currentUploadPage, filePath)
})

When('I upload a {string} file of {word}', async (document, filesize) => {
  const { UploadPage } = setUploadPagesForDocument(document)
  filePath = join(__dirname, `../../TestFiles/test_${filesize}_decimal.pdf`)
  filename = await uploadFileForDocument(UploadPage, filePath)
})

Then('The original document should be deleted', function () {
  return 'pending'
})

async function uploadDocument(document) {
  const { UploadPage, CheckPage } = setUploadPagesForDocument(document)
  currentUploadPage = UploadPage // Set the active upload page
  currentCheckPage = CheckPage // Set the active Check page

  filePath = getFilePathForDocument(document)

  // Upload the document and get the filename
  filename = await uploadFileForDocument(currentUploadPage, filePath)
}

// From the list of a section's files: add a second file (a .pdf, so its name
// differs from the first), then answer that all files are added
When('I add another {string} file', async (document) => {
  const { page: listPage, twoFilesTitle } = fileListPages[document]
  await listPage.open()
  await expect(browser).toHaveTitle(listPage.titleText, { containing: true })
  await listPage.radioNo.click()
  await listPage.continueButton.click()

  const { UploadPage, CheckPage } = setUploadPagesForDocument(document)
  await uploadFileForDocument(
    UploadPage,
    getFilePathForDocument(document, 'pdf')
  )
  await expect(browser).toHaveTitle(CheckPage.titleText, { containing: true })
  await CheckPage.radioYes.click()
  await CheckPage.continueButton.click()

  await expect(browser).toHaveTitle(twoFilesTitle, { containing: true })
  await listPage.radioYes.click()
  await listPage.continueButton.click()
})
