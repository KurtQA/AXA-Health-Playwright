// src/test/ui/hooks.ts
import { Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import type { ITestCaseHookParameter, IWorld } from '@cucumber/cucumber';
import { chromium, Browser, BrowserContext, Page } from 'playwright';
import { logger } from '../helper/util/logger';
import * as fs from 'fs/promises';

// NEW: shared optional access point for Playwright objects
import { pageFixture } from '../../src/types/pageFixture';

// -------------------- Environment & timeouts --------------------
const HEADLESS = (process.env.HEADLESS ?? 'true').toLowerCase() !== 'false';
const SLOWMO = Number(process.env.PW_SLOWMO ?? 0);

const CUKE_TIMEOUT_MS = Number(process.env.CUKE_TIMEOUT_MS ?? 60_000);
const NAV_TIMEOUT_MS  = Number(process.env.PW_NAV_TIMEOUT_MS ?? 45_000);
const STEP_TIMEOUT_MS = Number(process.env.PW_STEP_TIMEOUT_MS ?? 30_000);

// Optional flags to control artifacts
const ENABLE_TRACING = (process.env.ENABLE_TRACING ?? 'true').toLowerCase() === 'true';
const ENABLE_VIDEO   = (process.env.ENABLE_VIDEO   ?? 'true').toLowerCase() === 'true';

setDefaultTimeout(CUKE_TIMEOUT_MS);

// Run heavy UI setup only for @ui scenarios
function isUI(s: ITestCaseHookParameter) {
  return !!s.pickle.tags?.some(t => t.name === '@ui');
}

// Expose types on World (Cucumber adds them dynamically)
type WorldWithBrowser = IWorld & {
  browser?: Browser;
  context?: BrowserContext;
  page?: Page;
};

// -------------------- Before (fresh per scenario) --------------------
Before(async function (this: WorldWithBrowser, scenario: ITestCaseHookParameter) {
  logger.info(`START ${scenario.pickle.name}`, { env: process.env.ENV, headless: HEADLESS });

  if (!isUI(scenario)) return;

  // New browser/context/page per scenario
  this.browser = await chromium.launch({ headless: HEADLESS, slowMo: SLOWMO });

  this.context = await this.browser.newContext({
    viewport: { width: 1366, height: 900 },
    storageState: { cookies: [], origins: [] },
    recordVideo: ENABLE_VIDEO ? { dir: 'test-results/videos' } : undefined,
  });

  this.page = await this.context.newPage();
  this.page.setDefaultTimeout(STEP_TIMEOUT_MS);
  this.page.setDefaultNavigationTimeout(NAV_TIMEOUT_MS);

  // NEW: keep the optional fixture in sync with World (for steps that import it)
  pageFixture.browser  = this.browser;
  pageFixture.context  = this.context;
  pageFixture.page     = this.page;

  if (ENABLE_TRACING) {
    await this.context.tracing.start({
      name: scenario.pickle.name,
      title: scenario.pickle.name,
      sources: true,
      screenshots: true,
      snapshots: true,
    }).catch(() => {});
  }
});

// -------------------- After (cleanup + artifacts) --------------------
After(async function (this: WorldWithBrowser, { pickle, result }: ITestCaseHookParameter) {
  if (!isUI({ pickle } as any)) return;

  const safe = (s: string) => String(s || '').replace(/[^\w.-]+/g, '_');
  const name = safe(pickle?.name);

  try {
    if (result?.status !== 'PASSED' && this.page) {
      await fs.mkdir('test-results/screenshots', { recursive: true }).catch(() => {});
      await this.page.screenshot({
        path: `test-results/screenshots/${name}_failed.png`,
        fullPage: true,
      }).catch(() => {});
    }

    if (ENABLE_TRACING && this.context) {
      await fs.mkdir('test-results/traces', { recursive: true }).catch(() => {});
      await this.context.tracing.stop({ path: `test-results/traces/${name}.zip` }).catch(() => {});
    }
  } finally {
    // NEW: clear the optional fixture first (avoids stale references)
    pageFixture.page    = undefined;
    pageFixture.context = undefined;
    pageFixture.browser = undefined;

    // Close resources in safe order
    await this.page?.close().catch(() => {});
    await this.context?.close().catch(() => {});
    await this.browser?.close().catch(() => {});
  }

  logger.info(`END   ${pickle.name}`, { status: result?.status });
});