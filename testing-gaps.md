# Testing gaps

Gaps in BNG's tests that we found and plan to close, with where each new test should go. Wider journey test coverage (which pages and functions the journey tests reach) is in `findings.md`, "Journey tests against local BNG".

BNG code is linked at `bng-service-migration` `37a58e10`; acceptance test code at `bng-acceptance-tests-migration` `c7983b7`.

## Date checks (found 2026-12-04)

The removed legal agreement and monitoring start date pages had journey tests for bad dates. The pages are gone, but the check they tested, `validateDate` in [`webapp/src/utils/helpers.js`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/utils/helpers.js#L34), is still used by `land/enhancement-works-start-date`, `land/habitat-enhancements-end-date` and `credits-purchase/date-of-birth`.

Unit tests (`utils/__tests__/test-helpers.spec.js` and the three pages' route tests) already cover empty fields, letters instead of numbers and a month of 23. Not covered:

- dates that don't exist: 31/11/2022, 29/02/2022, 30/02/2022 (were BNGP-188 9 "I cannot add an invalid start date");
- 1-digit day or month, e.g. 15/1/2022 (were BNGP-2172; the fix is the `padStart` in [`parsePayload`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/utils/helpers.js#L12-L21)).

**Plan:** add these as unit tests of `validateDate` in `bng-service-migration`, not as journey tests: it's plain logic, and the unit tests run in milliseconds against about 10 s for a browser test.

Also, no journey test types a date into any of these pages: the journeys answer "no" on the enhancement works start date and end date pages ([`legal-agreement.steps.js`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/step_definitions/legal-agreement.steps.js#L217-L225)). **Plan:** change one journey to answer "yes" and enter a date, so the page and its date fields are checked together.

The "must be after" minimum date check (`getMinDateCheckError`, was BNGP-1851) needs no test: nothing calls it any more.

## Planning obligation (section 106) route (found 2026-12-04)

No journey test takes the planning obligation route past its first page. The journeys all use conservation covenant. Not tested: uploading the planning obligation, the planning authority pages (add, list, check), and the planning obligation landowner pages.

The old test BNGP-188 3 "I should be able to add multiple legal parties" started down this route. Run against BNG locally, it passes the steps the `legal-agreement.feature` outline already covers (choose "Planning obligation", reach `need-add-all-legal-files`), then fails at the upload: the test helper sends `planning-obligation` to the conservation covenant page object ([`documentUploadHelper.js`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/utils/documentUploadHelper.js#L18-L23)), so the rest of the route never ran. Its last steps use the legal party pages BNG removed (BNGP-4691). It has been removed, not revived: nothing in it was both working and not covered elsewhere.

**Plan:** a new journey test in `bng-acceptance-tests-migration` that completes the legal agreement section as a planning obligation and checks it on check-and-submit. Needs a page object for the planning obligation upload page.

## Check-and-submit page content (found 2026-12-04)

Only one test checks what the registration check-and-submit page shows: BNGP-190 1 in [`check-and-submit.feature`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/check-and-submit.feature#L60-L88) (skipped at `c7983b7`). The journey itself is covered by BNGP-198 1, which walks the same steps and submits; BNGP-190 1 adds the check that the page shows what was entered. The developer, credits and combined case check pages are only passed through, never checked.

Even updated to the current page, BNGP-190 1 checks no rows in the applicant information section ([`applicant-information.html`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/views/common/applicant-information.html)). Its old applicant checks were commented out. The test journey answers as an agent acting for an individual client ([`applicant-info.steps.js`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/step_definitions/applicant-info.steps.js#L55-L94)), so the page shows about 8 applicant rows, none checked:

- acting on behalf of a client;
- Defra account details are up to date;
- client is an individual or organisation;
- client's name, address, email and phone number;
- written authorisation file.

The other sections are checked: land ownership file; land boundary file, grid reference and hectares; metric file and both declarations; the legal agreement rows shown for a conservation covenant; local land charge file. Only values are checked, not row labels. The planning obligation rows (e.g. local planning authority) are never checked; see "Planning obligation (section 106) route" above.

**Being closed (2026-12-04)** by the revived BNGP-190 1 and a new BNGP-190 2. BNGP-190 1 now checks:

- the 8 applicant rows above;
- each row's label as well as its value. Some labels depend on the answers, e.g. "Conservation covenant file uploaded" and "Other landowners or leaseholders on conservation covenant";
- that rows this journey shouldn't show are not shown: the applicant's own "Applying as individual or organisation" and "Address" (only when not acting for a client), "Local planning authority" (planning obligation only) and "Habitat management and monitoring plan uploaded" (only when the plan isn't in the legal agreement). These are found by label, not test ID, so a wrong or renamed test ID can't make them pass;
- each section's heading and number of rows, so a row that shouldn't be there is caught.

BNGP-190 2 uploads a second land ownership file and a second legal agreement file, and checks the plural labels ("Proof of land ownership files uploaded", "Conservation covenant files uploaded") and that both file names are listed.

Still not covered by any journey test, and not for BNGP-190 1 because they need different journeys: the next two sections, and the planning obligation rows above.

## Race in the "add another file" step (found 2026-12-04)

The step [`I add another {string} file`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c2b9de64045db711b12becaaa3e749981e56624c/src/features/step_definitions/upload-documents.steps.js#L304-L323) ends by clicking Continue on the file list page and doesn't wait for the page that comes next. The next step then opens another page straight away, so the browser's request for it can reach BNG before the form has been saved. Only BNGP-190 2 in [`check-and-submit.feature`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c2b9de64045db711b12becaaa3e749981e56624c/src/features/check-and-submit.feature#L107-L110) uses this step, twice in a row and then "I navigate to the "check-and-submit" page", so the race can happen at both points.

Seen in BNG's request log while comparing test runs before and after the lint fixes (PR #23): on some runs `GET /land/check-and-submit` arrives before the legal agreement list is saved, and BNG redirects it to the task list because the section isn't complete. The test still passed every time, but which page the browser ends up on depends on timing, so it can fail or check the wrong page.

**Plan:** end the step by waiting for the page it lands on (`toHaveTitle`), as the other steps do since the local-service fixes, before the next step navigates.

## Applicant information variants (found 2026-12-04)

Every registration journey test answers applicant information the same way: an agent, acting for an individual client, with a UK address ([`applicant-info.steps.js`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/step_definitions/applicant-info.steps.js#L55-L94)). No journey test:

- applies as the landowner, not an agent: the "Applying as individual or organisation" and "Address" rows ([`applicant-information.html`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/views/common/applicant-information.html)) are never shown;
- acts for an organisation client: the organisation name page, and the client email and phone rows being hidden;
- gives a non-UK address: the non-UK address page and how it's shown ([`applicant-information.js`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/routes/land/helpers/applicant-information.js#L15-L32)).

The route unit tests (`routes/__tests__/land/check-applicant-information.spec.js` and the pages' own tests) cover these with the session mocked.

**Plan:** a journey test (a scenario outline would suit) that completes applicant information each other way and checks the rows on the check applicant information page or check-and-submit, using the same steps as BNGP-190 1.

## Change links on check pages (found 2026-12-04)

No journey test clicks a "Change" link on check-and-submit (or any other check page) and comes back. Not tested: that each link goes to the right page, that the answer is filled in there, and that after changing it the journey returns to check-and-submit showing the new value (BNG uses `CHECK_AND_SUBMIT_JOURNEY_ROUTE` and the `journey-start-answer-id` query for this, [`check-and-submit.js`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/routes/land/check-and-submit.js#L26)).

**Plan:** a new journey test in `check-and-submit.feature` that changes one or two answers (e.g. grid reference, client's name) from check-and-submit and checks the new values with the BNGP-190 1 steps. Not added to BNGP-190 1: that test checks what the page shows; changing answers is a separate behaviour.

## Remove pages for lists (found 2026-12-04)

`land/remove-landowner`, `land/remove-local-planning-authority` and `land/remove-responsible-body` have route unit tests but no journey test. The old BNGP-188 4 and 5/6 tested removing legal parties and the "at least one" rule on the removed legal party pages; both were skipped and never ran, so removing them lost nothing.

**Plan:** a new journey test that adds two entries to a list, removes one and checks the list. Could build on the planning obligation test above.

## Skipped acceptance tests (found 2026-12-04)

Four acceptance tests are still skipped. What each would test, and what covers it instead:

- **File over 50 MB is rejected** (BNGP-515, [`upload-documents.feature`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/upload-documents.feature#L116-L123)). The route unit tests (e.g. `routes/__tests__/land/upload-ownership-proof.spec.js`) check the error page, but they send the request in-process, not from a browser. Gap: what a user's browser sees. Run against BNG locally with the step fixed, Chrome never shows the error page: [`uploadFile`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/utils/upload.js#L18-L23) answers as soon as the file part starts, before the upload has been read. This may be a real bug for users; not yet checked on a deployed environment. On CDP the CDP Uploader does the size check instead.
  The revived test now expects the error "The selected file must not be larger than 50MB", but because it is still skipped, that check has never been seen to pass. The land ownership upload takes its limit from `MAX_GEOSPATIAL_LAND_BOUNDARY_UPLOAD_MB` ([`upload-ownership-proof.js`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/routes/land/upload-ownership-proof.js#L54)), which is 50 in the local settings template; the deployed value is set outside the repo and not checked.
  The test's 52.43 MB file only reaches one of BNG's two size checks. The upload routes accept requests up to the limit plus 1 MB ([`maxBytes`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/utils/generate-payload-options.js#L6), 51 MB = 53,477,376 bytes), and the file is under that, so it is rejected by `uploadFile`'s 50 MB check. A file over 51 MB is rejected earlier, by Hapi before the route runs, and shown the error page by the route's `failAction` ([`generate-payload-options.js`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/utils/generate-payload-options.js#L12-L17)), with the same message. Not tested from a browser either; it also answers before the upload has been read, so the same browser problem probably applies.
- **File with a virus is rejected** (BNGP-3637, [`upload-documents.feature`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/upload-documents.feature#L124-L130)). BNG skips the malware scan when run locally, so this can't pass locally. Unit tests (`utils/__tests__/azure-storage.spec.js`, `upload-error-handler.spec.js`) cover reading the scan result and showing the error, with the scan mocked. Gap: no test uploads a real test virus through a real scan. The test is also broken: its test file `test_eicar-adobe-acrobat-attachment.pdf` isn't in the repo, and [its step](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/step_definitions/upload-documents.steps.js#L106-L112) uses an upload page that is never set. On CDP the CDP Uploader does the scan instead.
- **Gain site number statuses** (BNGP-5068, [`developer-Journey.feature`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/developer-Journey.feature#L60-L72)). Small gap: `routes/__tests__/developer/biodiversity-gain-site-number.spec.js` has a unit test for each status's error message; only the error on the real page is untested. It doesn't need Natural England's API: BNG has a fake gain site API (`routes/test/api/gainsite.js`) that returns these statuses and is the default `BACKEND_API_BASE_URL`, but it is only loaded when `NODE_ENV` is `development` or `test` ([`constants.js`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/utils/constants.js#L223)). Run unskipped against BNG locally without that setting, 5 of 6 examples fail (only "doesNotExist" passes).
- **Returning user continues an application** ([`login.feature`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/login.feature#L6-L10)). Its steps were never written. No other journey test reopens a saved application: the dashboard tests only start new ones. This is the GetApplicationSession gap in `findings.md`, "Journey tests against local BNG"; the route unit tests (e.g. `routes/__tests__/land/continue-registration.spec.js`) mock it. A test that signs out and back in can't work with the mock login, which gives a new contact ID at every sign-in ([`auth-mock.js`](https://github.com/DEFRA/bng-service-migration/blob/37a58e10622779976363b6fa46ec0ea87b463c3e/packages/webapp/src/utils/auth-mock.js#L13)), so BNG sees a different user.

## Commented-out credits estimate test (found 2026-12-04, to look into)

A second BNGP-2814 scenario in [`credits-journey.feature`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/credits-journey.feature#L70-L83) is commented out, not tagged `@skip`, so it never runs and isn't in the skipped list above. It looks like an older version of the live outline just above it ([lines 55-68](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/credits-journey.feature#L55-L68)), which adds one credit tier at a time and checks that tier's cost. What the commented one would add:

- credits for several tiers in one go: its step `I add credits for my application` (with a table) was never written;
- the total estimated cost: the step [`I should see the total estimated cost of`](https://github.com/DEFRA/bng-acceptance-tests-migration/blob/c7983b71e884c14ec01656de3062f12d31a8fa05/src/features/step_definitions/credits-journey.steps.js#L120) exists, but no test uses it.

**To look into:** whether the total and the several-tiers case are worth a journey test or are already covered by unit tests of `credits-purchase/estimated-cost-statutory-biodiversity-credits`; then either revive it or delete it. Separately, the credits estimation pages (`credits-estimation/credits-tier`, `credits-cost`) have no journey test at all (0% in the coverage run in `findings.md`).
