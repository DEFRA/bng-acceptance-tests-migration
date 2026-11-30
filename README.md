# biodiversity-net-gain-service-acceptance-tests

Acceptance tests for the [Biodiversity Net Gain service](https://github.com/DEFRA/bng-service-migration). They use [WebdriverIO](https://webdriver.io/) 9 and Cucumber to drive Chrome through the service's journeys.

## What you need

* Node.js 24. The tests are run with 24.22.1, the version the service uses.
* Google Chrome. WebdriverIO downloads a matching ChromeDriver itself.
* The service, running locally or deployed.

## Install

```sh
git clone https://github.com/DEFRA/bng-acceptance-tests-migration.git biodiversity-net-gain-service-acceptance-tests
cd biodiversity-net-gain-service-acceptance-tests
npm i
```

## Run the tests against the service on your machine

The tests use the webapp at `http://localhost:3000` unless `SERVICE_URL` says otherwise.

1. Run the service as its [run-locally guide](https://github.com/DEFRA/bng-service-migration/blob/master/docs/run-locally.md) describes, including the acceptance test values in its webapp settings. Restart the webapp after adding them, or it will not see them.
2. For the `@e2e` tests, start the Service Bus emulator as described below.
3. Run the tests:

   ```sh
   npm run e2e
   ```

The webapp's mock sign-in signs the tests in, so they need no Defra ID account.

## Service Bus emulator for the @e2e tests

The `@e2e` tests submit applications. When an application is submitted, the service's functions send it to one of Natural England's Azure Service Bus queues. Without a Service Bus, the tests end on "Sorry, there is a problem with the service". On your machine, the [Azure Service Bus emulator](https://learn.microsoft.com/en-us/azure/service-bus-messaging/overview-emulator) stands in for it.

From the root of the service repository, start the emulator:

```sh
ACCEPT_EULA=Y npm run docker:start-service-bus-emulator
```

`ACCEPT_EULA=Y` accepts the licence terms of the emulator and of the SQL Server it uses, and is only needed the first time. The service's [Service Bus emulator guide](https://github.com/DEFRA/bng-service-migration/blob/master/docs/service-bus-emulator.md) has the details.

Then set the connection string in the service's `packages/azure-functions/local.settings.json`:

```json
"OPERATOR_SB_CONNECTION_STRING": "Endpoint=sb://localhost;SharedAccessKeyName=RootManageSharedAccessKey;SharedAccessKey=SAS_KEY_VALUE;UseDevelopmentEmulator=true;"
```

`SAS_KEY_VALUE` is the emulator's fixed key, not a placeholder. Restart the functions to pick up the setting: Ctrl+C, then `func start` in `packages/azure-functions`.

The emulator keeps each message for an hour. Nothing reads the queues on your machine.

## Run the tests against a deployed environment

```sh
SERVICE_URL=https://<environment> BNG_FE_LOGIN_USER=<user ID> BNG_FE_LOGIN_PASSWORD=<password> npm run e2e
```

The tests sign in through Government Gateway with the Defra ID test account you give them. A deployed environment has its own Service Bus, so the `@e2e` tests send applications to its queues.

## Tags

Each npm script runs the scenarios with one tag:

| Command | Tag | Scenarios |
| --- | --- | --- |
| `npm run e2e` | `@e2e` | Complete journeys, including submitting the application |
| `npm run regression` | `@regression` | The full regression set |
| `npm run bug` | `@bug` | Tests for a known bug in the service |
| `npm run smoke` | `@smoke` | None at the moment |

`@skip()` skips a scenario, feature or step. `npm run test:ci '<tag>'` runs the tests with the settings meant for CI: up to 10 browsers at once, and JUnit reports.

## Test browsers and their temporary files

Each run keeps its browsers' profiles, uploads and logs in a folder of its own, `bng-acceptance-tests-<random characters>` in your system's temporary folder. When the run ends, it stops the browsers and chromedrivers it started, then deletes that folder. It does this whether the tests pass or fail, and when you stop the run with Ctrl+C or a test worker crashes. Your own Chrome windows are not touched.

A run that is killed outright, for example with `kill -9`, cannot clean up after itself. Runs from before this was added also left test browsers running, and left their profiles in the temporary folder, at up to 150 MB each. To clear them up, when no tests are running:

```sh
pkill -f -- '--enable-automation'; pkill -f 'chromedriver --port'; find "${TMPDIR:-/tmp}" -maxdepth 1 \( -name 'org.chromium.Chromium.scoped_dir.*' -o -name 'bng-acceptance-tests-*' \) -exec rm -rf {} +
```

This stops every browser that WebdriverIO or another test tool started, and every chromedriver. It does not stop the Chrome you browse with.

## Continuous integration

### What happened before

* The workflow in `.github/workflows/continuous-integration.yml` has never run on GitHub. It is also out of date: it uses Node.js 16, passes no tags, and its environment setting never set `SERVICE_URL`.
* The tests ran from the service's Azure DevOps release pipelines, against deployed Azure environments. Those environments had a real Azure Service Bus, so nothing was emulated.

### Decision

Recorded 27 November 2026.

Until Natural England confirm how they will receive applications after the service moves to CDP, CI will run the `@e2e` tests against a copy of the service started in the CI job, with the Azure Service Bus emulator in place of Natural England's Service Bus. The job will start the service and the emulator in the way this README describes for your machine.

This is the only option that tests submitting applications without a deployed environment, and the tests run the same way in CI as on a developer's machine. We considered two others:

* Run only tests that stop before submission in CI. That leaves submissions untested.
* Wait for a deployed environment on CDP and run the tests against it, as before. Nothing would be tested in CI until then.

What follows from the decision:

* The CI job is heavier, because it starts the service, its databases, the emulator and SQL Server.
* The emulator is for development and testing only, and Microsoft does not support it. The job accepts its licence terms and SQL Server's.
* Revisit this when Natural England's integration is known. If the service stops using Azure Service Bus, replace the emulator with whatever replaces it.

The CI job has not been built yet. It is a separate piece of work, and the existing workflow stays as it is until then.
