 # Playwright Cucumber TS Framework

 ## Overview
 
  This framework is built with Playwright, TypeScript and Cucumber to run end-to-end UI tests, with API testing planned for future integration. It demonstrates a maintainable, reusable and extendable automation structure that can be configured for different environments and automatically generates test reports.

 ## Installation and Setup

  Install all project dependencies using npm install before running tests so that the test runner, support libraries and tools are available locally.

  Playwright browser binaries are installed separately using npx playwright install with the appropriate platform dependencies to ensure Chromium, Firefox and WebKit run correctly on the host.

  Select the environment file you want to use from src/helper/env prior to execution. For example, the dotenv utility can be used to load src/helper/env/.env.staging when running tests against the staging configuration.

## Running the tests

Run both positive and negative DOB UI flows together

```bash

npm run ui:dob

```

Run only the positive DOB UI flow

```bash

npm run ui:dob:positive

```

Run only the negative DOB UI flow

```bash

npm run ui:dob:negative

```

Rerun only the failed scenarios from the last run

```bash

npm run rerun:failed

```

Open the latest Playwright trace for quick debugging

```bash

npm run trace:open-latest

```

Show a specific Playwright trace

```bash

npx playwright show-trace "test-results/traces A_user_within_the_allowed_age_range_can_proceed_to_the_address_step.zip"

```

Generate the Cucumber HTML report and open it

```bash

npm run report:html
npm run report:open

```

Run the DOB UI suite and open the HTML report

```bash

npm run test:dob:report

```

The HEADLESS mode is controlled by the environment configuration. Set HEADLESS to false in the selected .env file if you want to open the browser during execution. Failed scenarios are recorded in rerun.txt automatically, allowing focused retesting without re-executing the full test suite.

## Reporting

After each test run, the framework writes cucumber.json to the reports directory. The generate-report.js utility builds an HTML report under test results, and the provided script opens it directly in your browser. Screenshots, videos, and traces are stored under test results to support debugging and post-run analysis.

## Framework behaviour

  Hooks open and close the browser context for each scenario, load environment data and collect logs after execution so that scenarios run in isolated contexts and test runs are traceable. The framework uses stable locators and visibility checks to improve reliability and reduce flakiness, and helpers centralise common actions to keep step definitions concise. Test data is currently provided from JSON files stored inside the project, and sensitive values can be managed through environment variables and GitHub Secrets in CI pipelines when needed.

## Folder Structure

 ```text
 playwright-cucumber-ts/
  .github/
    workflows/
      ci.yml
  src/
    api/
      authClient.ts
    helper/
      auth/
      browsers/
      credentials/
      env/
        .env.local
        .env.preprod
        .env.prod
        .env.qa
        .env.staging
        .env.uat
        env.ts
      types/
        env.d.ts
      util/
        testData/
          axa-quote.json
          auth.json
        apiUtils.ts
        credentials.ts
        data.ts
        logger.ts
      wrapper/
        PlaywrightWrapper.ts
    hooks/
      hooks.ts
    test/
      api/
        features/
        steps/
      ui/
        features/
          axa-quote.feature
        pages/
          QuotePage.ts
        steps/
          quote.steps.ts
      types/
        multiple-cucumber-html-reporter.d.ts
        pageFixture.ts
  test-results/
    logs/
    traces/
    videos/
  cucumber-report.json
  cucumber-report.html
  rerun.txt
  cucumber.js
  generate-report.js
  package-lock.json
  package.json
  tsconfig.json
  README.md
 ```

## Summary

  This project combines UI and API testing in a single, maintainable repository focused on reliability, clear reporting and flexible environment control.