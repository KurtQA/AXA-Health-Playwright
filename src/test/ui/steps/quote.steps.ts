// quote.steps.ts
import { Given, When, Then } from '@cucumber/cucumber';
import { expect, Page } from '@playwright/test';
import { QuotePage } from '../pages/QuotePage';


type WorldWithPage = { page: Page };
let quotePage: QuotePage;


Given('I open the AXA Health home page', async function (this: WorldWithPage) {
  quotePage = new QuotePage(this.page);
  await quotePage.open();
});

When('I start a new quote', async function (this: WorldWithPage) {
  await quotePage.startQuote();
});

When('I progress to the Date of birth step', async function (this: WorldWithPage) {
  await quotePage.goUntilDobStep();
});

When('I enter a valid date of birth from JSON', async function (this: WorldWithPage) {
  await quotePage.fillDobFromJsonKey('dobValid');
});

When('I enter an under-age date of birth from JSON', async function (this: WorldWithPage) {
  await quotePage.fillDobFromJsonKey('dobUnder18');
});

When('I click Next on the DOB step', async function (this: WorldWithPage) {
  await quotePage.clickNextNoWait(); // do NOT wait for URL here; assertions handle it
});

Then('I should land on the address step', async function (this: WorldWithPage) {
  await quotePage.assertOnAddressStep();
});

Then('I should see an age validation error on the DOB step', async function (this: WorldWithPage) {
  await quotePage.assertDobAgeErrorVisible();
});

Then('I should still be on the DOB step', async function (this: WorldWithPage) {
  await quotePage.assertOnDobStep();
});