// CookieBanner.ts
// Purpose: Handles AXA Health cookie consent banner so tests are never blocked.

import { Page, Frame } from '@playwright/test';

export class CookieBanner {
  constructor(private page: Page) {}

  async dismiss(): Promise<void> {
    // Try to detect any cookie banner or Evidon overlay
    const banner = this.page.locator(
      '#evidon-banner, #evidon-banner-wrapper, #evidon-prefdiag, [id*="evidon"], [class*="cookie"], iframe[src*="evidon"]'
    );

    if ((await banner.count()) === 0) return;

    // Try clicking in page
    if (await this.clickInPage()) return;

    // Try clicking inside iframe
    if (await this.clickInIframe()) return;

    // Last fallback: hide overlay layers to unblock page
    await this.page.evaluate(() => {
      const selectors = [
        '#evidon-banner',
        '#evidon-banner-wrapper',
        '#evidon-background',
        '#evidon-barrier-wrapper',
        '[id*="evidon"]',
        '[class*="cookie"]',
      ];
      document.querySelectorAll<HTMLElement>(selectors.join(',')).forEach(el => {
        el.style.display = 'none';
        el.style.pointerEvents = 'none';
      });
    });
  }

  private async clickInPage(): Promise<boolean> {
    const button = this.page.locator(
      'button:has-text("Accept All"), button:has-text("Allow All"), button:has-text("I Accept"), button:has-text("Agree")'
    );
    if (await button.first().isVisible()) {
      await button.first().click({ timeout: 3000 }).catch(() => {});
      return true;
    }
    return false;
  }

  private async clickInIframe(): Promise<boolean> {
    const frames = this.page.frames();
    for (const frame of frames) {
      const btn = frame.locator(
        'button:has-text("Accept All"), button:has-text("Allow All"), button:has-text("I Accept"), button:has-text("Agree")'
      );
      if (await btn.first().isVisible()) {
        await btn.first().click({ timeout: 3000 }).catch(() => {});
        return true;
      }
    }
    return false;
  }
}