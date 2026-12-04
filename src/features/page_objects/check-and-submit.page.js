// CD31 https://defra.sharepoint.com/:w:/r/sites/MST-NE-BNGDigitalServicesTeam/_layouts/15/Doc.aspx?sourcedoc=%7BBB5226B0-83B5-4C5F-9E70-B6EA4B26F90B%7D&file=CD31%20%E2%80%93%20CYA%20and%20submit%20-%20LATEST%20(3).docx&action=default&mobileredirect=true
const Page = require('./page')

class CheckAndSubmit extends Page {
  get titleText () {
    return 'Check your answers before submitting your information'
  }

  // Applicant information
  get actingForClientValue () {
    return $('*[data-testid="acting-for-client-value"]')
  }

  get applicantTypeValue () {
    return $('*[data-testid="applicant-type-value"]')
  }

  get accountDetailsUpToDateValue () {
    return $('*[data-testid="account-details-up-to-date-value"]')
  }

  get clientTypeValue () {
    return $('*[data-testid="client-type-value"]')
  }

  get clientNameValue () {
    return $('*[data-testid="client-name-value"]')
  }

  get clientAddressValue () {
    return $('*[data-testid="client-address-value"]')
  }

  get clientEmailValue () {
    return $('*[data-testid="client-email-value"]')
  }

  get clientPhoneValue () {
    return $('*[data-testid="client-phone-value"]')
  }

  get authorisationFileValue () {
    return $('*[data-testid="authorisation-file-value"]')
  }

  get applicantAddressValue () {
    return $('*[data-testid="applicant-address-value"]')
  }

  // Land ownership
  get landOwnershipFileNameValue () {
    return $('*[data-testid="proof-land-ownership-file-name-value"]')
  }

  // Biodiversity gain site boundary
  get landBoundaryFilenameValue () {
    return $('*[data-testid="land-boundary-file-name-value"]')
  }

  get gridReferenceValue () {
    return $('*[data-testid="grid-reference-value"]')
  }

  get hectaresValue () {
    return $('*[data-testid="area-in-hectares-value"]')
  }

  // Statutory biodiversity metric and habitat declarations
  get metricFileNameValue () {
    return $('*[data-testid="metric-file-name-value"]')
  }

  get metricHabitatBaselineValue () {
    return $('*[data-testid="baseline-biodiversity-value-declaration"]')
  }

  get metricHabitatCreationEnhancementValue () {
    return $('*[data-testid="habitat-creation-and-enhancement-declaration"]')
  }

  // Legal information
  get legalAgreementTypeValue () {
    return $('*[data-testid="legal-agreement-type-value"]')
  }

  get legalAgreementFileNameValue () {
    return $('*[data-testid="legal-agreement-file-name-value"]')
  }

  get responsibleBodiesValue () {
    return $('*[data-testid="legal-agreement-responsible-bodies-value"]')
  }

  get localPlanningAuthoritiesValue () {
    return $('*[data-testid="local-planning-authorities"]')
  }

  get anyOtherLandownersValue () {
    return $('*[data-testid="any-other-landowner-value"]')
  }

  get legalAgreementLandownersValue () {
    return $('*[data-testid="legal-agreement-landowner-value"]')
  }

  get hmmpIncludedInLegalAgreementValue () {
    return $('*[data-testid="legal-agreement-habitatplan-type-value"]')
  }

  get hmmpFileNameValue () {
    return $('*[data-testid="habitat-plan-file-name-value"]')
  }

  get habitatWorksStartDateValue () {
    return $('*[data-testid="habitat-works-start-date-value"]')
  }

  get habitatWorksEndDateValue () {
    return $('*[data-testid="habitat-works-end-date-value"]')
  }

  get localLandChargeFileNameValue () {
    return $('*[data-testid="local-land-charge-file-name-value"]')
  }

  // The label (key) of the summary list row that holds a value element
  rowLabel (valueElement) {
    return valueElement
      .$('./ancestor::div[contains(@class, "govuk-summary-list__row")]')
      .$('.govuk-summary-list__key')
  }

  // Any summary list row label with this exact text
  labelWithText (label) {
    return $(`//dt[contains(@class, "govuk-summary-list__key") and normalize-space() = "${label}"]`)
  }

  // A section heading, and the rows of the summary list that follows it
  sectionHeading (heading) {
    return $(`//h2[normalize-space() = "${heading}"]`)
  }

  sectionRows (heading) {
    return $$(`//h2[normalize-space() = "${heading}"]/following-sibling::dl[1]/div[contains(@class, "govuk-summary-list__row")]`)
  }

  get confirmTermsAndConditionsChkBox () {
    return $("input[value='Yes']")
  }

  get confirmAndSubmitBtn () {
    return $('.govuk-button')
  }

  open () {
    return super.open('land/check-and-submit')
  }
}
module.exports = CheckAndSubmit
