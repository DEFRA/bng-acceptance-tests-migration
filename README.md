# bng-acceptance-tests-migration

Browser tests for the Biodiversity Net Gain (BNG) service, written with WebdriverIO and Cucumber. They drive Chrome through the service's journeys.

## Run the tests against the service on your machine

### 1. Set up the service

The service is in [bng-service-migration](https://github.com/DEFRA/bng-service-migration). Follow these two guides in that repository first:

- [Run the service locally](https://github.com/DEFRA/bng-service-migration/blob/master/docs/run-locally.md): installs the tools, including Chrome, and sets up the service. Do the "Add the test values to the webapp settings" step too, because the tests need those values.
- [Service Bus emulator](https://github.com/DEFRA/bng-service-migration/blob/master/docs/service-bus-emulator.md): the tests submit applications, which fails without it.

You only need to do this once.

### 2. Start the service

These steps assume this repository and `bng-service-migration` are cloned next to each other, in the same folder. Run every command block from the root of this repository.

Start Redis, PostGIS, Azurite and the Service Bus emulator:

```sh
cd bng-service-migration
npm run docker:start-infrastructure
npm run docker:start-service-bus-emulator
```

If you have pulled new database migrations, run them:

```sh
cd bng-service-migration/packages/database-version-control
npm run local:cli-up
```

In a new terminal, start the functions:

```sh
cd bng-service-migration/packages/azure-functions
func start
```

In another new terminal, start the webapp:

```sh
cd bng-service-migration/packages/webapp
npm run local:start
```

Check that <http://localhost:3000/signin> signs you in as "John Smith".

### 3. Run the tests

From the root of this repository, using the same Node.js version as the service:

```sh
npm ci
npm test
```

`npm test` runs every feature file in `src/features`, except scenarios tagged `@skip()`. The tests run in headless Chrome against `http://localhost:3000` and sign in with the service's mock sign-in, so they need no credentials.

To run one feature file:

```sh
npm test -- --spec src/features/check-and-submit.feature
```

The tests run 3 browsers at the same time. If your machine is short of memory, run fewer:

```sh
npm test -- --maxInstances=2
```

### 4. Stop the service

Stop the functions and the webapp with Ctrl+C in their terminals. Then stop the containers:

```sh
cd ../bng-service-migration
npm run docker:stop
```

## Code style

The code is formatted with [Prettier](https://prettier.io/), set up the same way as the [CDP journey test template](https://github.com/DEFRA/cdp-node-journey-test-suite-template).

To format your changes:

```sh
npm run format
```

The code is linted with [ESLint](https://eslint.org/), also set up as in the CDP journey test template. To check it:

```sh
npm run lint
```

`npm run lint:fix` fixes what ESLint can fix by itself. The lint check doesn't pass yet, so it isn't in the pre-commit hook or the pull request checks.

`npm ci` installs a git pre-commit hook (with [Husky](https://typicode.github.io/husky/)) that runs `npm run format:check` and stops the commit if any file isn't formatted. The same check runs on every pull request.
