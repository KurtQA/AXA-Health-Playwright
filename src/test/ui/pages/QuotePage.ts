// src/test/ui/pages/QuotePage.ts
import { Page, expect, Locator } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { CookieBanner } from './CookieBanner';

export class QuotePage {
  constructor(private readonly page: Page) {}

  // =======================================================================
  // COMMON HELPERS (kept as-is, with public Next helpers)
  // =======================================================================

  // One source of truth for the footer Next button
  public footerNextBtn(): Locator {
    // Prefer AXA's data-testid, then role=button, then a DIV-like fallback
    return this.page
      .locator('button[data-testid="footer-next-button"]')
      .or(this.page.getByRole('button', { name: /^(next|continue)$/i }))
      .or(this.page.locator('[data-testid="page-navigation"] >> div:has-text("Next")'))
      .first();
  }

  // Ensure Next is actually on-screen (tall pages / large zoom)
  private async revealFooterNext(): Promise<Locator> {
    const next = this.footerNextBtn();

    // Quick path
    await next.scrollIntoViewIfNeeded().catch(() => {});

    // If still not visible, nudge the page
    if ((await next.isVisible().catch(() => false)) === false) {
      await this.page.keyboard.press('End').catch(() => {});
      await this.page.mouse.wheel(0, 1200).catch(() => {});
      await next.scrollIntoViewIfNeeded().catch(() => {});
    }

    await next.waitFor({ state: 'visible', timeout: 8000 });
    await expect(next).toBeEnabled({ timeout: 8000 });
    return next;
  }

  // NEXT: click without navigation waits (for pages that do not change URL immediately)
  public async clickNextNoWait(): Promise<void> {
    const next = await this.revealFooterNext();
    await next.click({ timeout: 8000 }).catch(async () => {
      await next.click({ force: true, timeout: 8000 });
    });
  }

  // WAIT: poll until a locator is enabled (handles disabled/aria-disabled)
  public async waitUntilEnabled(locator: Locator, timeout = 8000): Promise<void> {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (await locator.isEnabled().catch(() => false)) return;
      await this.page.waitForTimeout(120);
    }
    throw new Error('Locator did not become enabled within timeout.');
  }

  // Safe click that does NOT wait for a full page load (SPA-friendly)
  private async clickFooterNext(): Promise<void> {
    const next = await this.revealFooterNext();
    await next.click({ timeout: 8000 }).catch(async () => {
      // last resort if something overlaps
      await next.click({ force: true, timeout: 8000 });
    });
  }

  /**
   * Clicks footer Next and waits deterministically for the next step.
   * Pass either target URL regex, or heading regex (or both).
   */
  public async clickNextAndWait(opts: {
    url?: RegExp;
    headingName?: RegExp;
    timeout?: number;
  } = {}): Promise<void> {
    const { url, headingName, timeout = 15000 } = opts;

    await this.clickFooterNext();

    if (url) {
      await this.page.waitForURL(url, { timeout });
    }
    if (headingName) {
      await this.page
        .getByRole('heading', { name: headingName, exact: false })
        .first()
        .waitFor({ state: 'visible', timeout });
    }
  }

  /** Light guard to ensure we are on the expected step */
  public async ensureOn(opts: { url?: RegExp; headingName?: RegExp; timeout?: number }) {
    const { url, headingName, timeout = 15000 } = opts;
    if (url) await this.page.waitForURL(url, { timeout });
    if (headingName) {
      await this.page
        .getByRole('heading', { name: headingName, exact: false })
        .first()
        .waitFor({ state: 'visible', timeout });
    }
  }

  private loadAxaData() {
    // Your JSON path as shown in your screenshots
    const p = path.resolve(process.cwd(), 'src/helper/util/testData/axa-quote.json');
    const data = JSON.parse(fs.readFileSync(p, 'utf-8'));
    return data['axa-quote'];
  }

  // =======================================================================
  // PUBLIC FLOW METHODS (kept)
  // =======================================================================

  public async open(): Promise<void> {
    // Navigate directly to the public AXA Health homepage
    await this.page.goto('https://www.axahealth.co.uk/', { waitUntil: 'domcontentloaded' });
  }

  // Start a quote from the public home page
  public async startQuote(): Promise<void> {
    await new CookieBanner(this.page).dismiss();
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForTimeout(300);

    const cta = this.page.locator('#cta_ahpmain_corebenefits_getaquote');

    // Nudge CTA into view if needed
    for (let i = 0; i < 6; i++) {
      if (await cta.isVisible()) break;
      await this.page.mouse.wheel(0, 350);
      await this.page.waitForTimeout(120);
    }

    // Neutralize any overlay that might intercept clicks
    await this.page
      .evaluate(() => {
        document
          .querySelectorAll<HTMLElement>(
            '#evidon-background,[id*="evidon-background"],#evidon-barrier-wrapper,[id*="evidon-barrier-wrapper"]'
          )
          .forEach((n) => (n.style.pointerEvents = 'none'));
      })
      .catch(() => {});

    // Click → Enter → navigate via href as a last resort
    try {
      await cta.scrollIntoViewIfNeeded();
      await cta.click({ timeout: 5000 });
    } catch {
      try {
        await cta.focus();
        await this.page.keyboard.press('Enter');
      } catch {
        const href = await cta.getAttribute('href');
        if (!href) throw new Error('Start a Quote link not found');
        const absolute = href.startsWith('http') ? href : new URL(href, await this.page.url()).toString();
        await this.page.goto(absolute, { waitUntil: 'domcontentloaded' });
      }
    }

    // Land on quote subdomain and dismiss its banner too
    await this.page.waitForURL(/quote\.axahealth\.co\.uk/i, { timeout: 15000 });
    await new CookieBanner(this.page).dismiss();
    await this.page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
  }

  // 1) Triage: "Have you had health insurance in the last 4 months?"
  public async answerNoInsuranceLast4MonthsAndContinue(): Promise<void> {
    const triage = this.page.getByRole('heading', { name: /had health insurance in the last 4 months/i });
    if (!(await triage.first().isVisible().catch(() => false))) return;

    const noRadio = this.page.getByRole('radio', { name: /not had health insurance/i }).first();
    const noFallback = this.page.locator('[data-testid="radioButton-1"] input[type="radio"]').first();

    try {
      await noRadio.waitFor({ state: 'visible', timeout: 8000 });
      await noRadio.check({ timeout: 4000 });
    } catch {
      await noFallback.check({ force: true, timeout: 4000 });
    }
    await this.clickNextAndWait();
  }

  // 2) "Before you start"
  public async continueFromBeforeYouStart(): Promise<void> {
    const heading = this.page.getByRole('heading', { name: /before you start/i });
    if (!(await heading.first().isVisible().catch(() => false))) return;
    await this.clickNextAndWait();
  }

  // 3) "When would you like your cover to start?" (keep default date)
  public async continueFromCoverStartDate(): Promise<void> {
    await this.page.waitForURL(/\/cover-start-date/i, { timeout: 20000 });
    await this.page
      .getByRole('heading', { name: /when would you like your cover to start/i })
      .first()
      .waitFor({ state: 'visible', timeout: 10000 });
    await this.clickNextAndWait();
  }

  // -----------------------------------------------------------------------
  // NAME + DOB (both versions kept)
  // -----------------------------------------------------------------------

  /* Fill name from JSON and go to DOB (kept exactly as you had it) */
  public async fillYourNameFromJsonAndContinue(): Promise<void> {
    const person = this.loadAxaData().person;

    // Be sure we are on the correct page
    await this.page.waitForURL(/\/your-name/i, { timeout: 15000 });

    // Use the real accessible names seen in your Codegen: "firstname" / "lastname"
    const first = this.page.getByRole('textbox', { name: /firstname/i }).first();
    const last = this.page.getByRole('textbox', { name: /lastname/i }).first();

    // Make sure fields are interactable and focused
    await first.scrollIntoViewIfNeeded();
    await expect(first).toBeEditable({ timeout: 10000 });
    await first.click({ clickCount: 3 });
    await first.fill(person.firstName);

    await last.scrollIntoViewIfNeeded();
    await expect(last).toBeEditable({ timeout: 10000 });
    await last.click({ clickCount: 3 });
    await last.fill(person.lastName);

    // Continue to DOB
    await this.clickNextAndWait({ url: /\/date-of-birth/i, timeout: 15000 });
  }

  /** ORIGINAL: Fill DOB from JSON and go to the next step (kept for fallback use) */
  public async fillDobFromJsonAndContinue() {
    const p = this.loadAxaData().person;
    await this.ensureOn({ url: /\/date-of-birth/i, headingName: /when were you born/i });

    // Your Codegen selectors are fine; using regex makes it a bit safer
    await this.page.getByRole('textbox', { name: /dob\.day/i }).fill(String(p.dob.day).padStart(2, '0'));
    await this.page.getByRole('textbox', { name: /dob\.month/i }).fill(String(p.dob.month).padStart(2, '0'));
    await this.page.getByRole('textbox', { name: /dob\.year/i }).fill(String(p.dob.year));

    await this.clickNextAndWait({
      // adjust to the real next URL/heading in your flow
      url: /\/cover-start-date|\/your-address|\/start/i,
      headingName: /cover to start|address|what's your address/i
    });
  }

  // NEW: reach DOB quickly and stop there (no address fill here)
  public async goUntilDobStep(): Promise<void> {
    await this.answerNoInsuranceLast4MonthsAndContinue(); // if triage shows
    await this.continueFromBeforeYouStart();              // if "Before you start" shows
    await this.continueFromCoverStartDate();              // keep default cover start
    await this.fillYourNameFromJsonAndContinue();         // moves to DOB

    await this.ensureOn({
      url: /\/date-of-birth\b/i,
      headingName: /when were you born/i,
      timeout: 20000
    });
  }

  // NEW: fill DOB from a specific JSON key ("dobValid" or "dobUnder18")
  public async fillDobFromJsonKey(key: 'dobValid' | 'dobUnder18'): Promise<void> {
    const data = this.loadAxaData().person;
    const dob = data[key];
    if (!dob) throw new Error(`Missing DOB block "${key}" in JSON`);

    await this.ensureOn({
      url: /\/date-of-birth\b/i,
      headingName: /when were you born/i,
      timeout: 15000
    });

    await this.page.getByRole('textbox', { name: /dob\.day/i }).fill(String(dob.day).padStart(2, '0'));
    await this.page.getByRole('textbox', { name: /dob\.month/i }).fill(String(dob.month).padStart(2, '0'));
    await this.page.getByRole('textbox', { name: /dob\.year/i }).fill(String(dob.year));
  }

  // NEW: assert we are still on DOB (used by negative scenario)
  public async assertOnDobStep(): Promise<void> {
    await this.ensureOn({
      url: /\/date-of-birth\b/i,
      headingName: /when were you born/i,
      timeout: 15000
    });
  }

  // NEW: assert the age validation error is shown (under/over-age)
  public async assertDobAgeErrorVisible(): Promise<void> {
    // Prefer test id if present (per your screenshots), then fallback to text
    const testIdError = this.page.getByTestId('error-message-dob');
    const hasTestId = await testIdError.isVisible().catch(() => false);

    if (hasTestId) {
      await testIdError.waitFor({ state: 'visible', timeout: 8000 });
      return;
    }

    const msg = this.page.getByText(/you need to be over 18|between 18 and 75/i).first();
    await msg.waitFor({ state: 'visible', timeout: 8000 });
  }

  // NEW: assert that we reached the Address page (no address entry performed)
  public async assertOnAddressStep(): Promise<void> {
    await this.ensureOn({
      url: /\/address\b/i,
      headingName: /where do you live|your address/i,
      timeout: 20000
    });
  }


}