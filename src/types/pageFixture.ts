// Lightweight shared holder for Playwright objects (optional convenience).
import type { Page, BrowserContext, Browser, APIRequestContext } from '@playwright/test';

class Fixture {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
  api?: APIRequestContext;
}
export const pageFixture = new Fixture();