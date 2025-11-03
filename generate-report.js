// input:  test-results/cucumber-report.json
// output: test-results/cucumber-report.html
const fs = require('fs');
const path = require('path');
const reporter = require('cucumber-html-reporter'); // or multiple-cucumber-html-reporter

const json = path.resolve('test-results/cucumber-report.json');
const html = path.resolve('test-results/cucumber-report.html');

if (!fs.existsSync(json)) {
  fs.writeFileSync(json, '[]', 'utf-8');
}

reporter.generate({
  theme: 'bootstrap',
  jsonFile: json,
  output: html,
  reportSuiteAsScenarios: true,
  metadata: {
    Environment: process.env.ENV || 'staging',
    Platform: process.platform
  }
});