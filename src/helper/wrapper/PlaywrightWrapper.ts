import { expect, Page } from "@playwright/test";

// Ensure visible before action
async function ensureVisible(page: Page, selector: string, timeout = 5000) {
  await page.waitForSelector(selector, { state: "visible", timeout });
}

/* ── Actions ─────────────────────────────────────────────────────────────── */

export async function click(page: Page, selector: string) {
  await ensureVisible(page, selector);
  await page.click(selector);
}

export async function type(page: Page, selector: string, value: string) {
  await ensureVisible(page, selector);
  await page.fill(selector, value);
}

export async function clearAndType(page: Page, selector: string, value: string) {
  await ensureVisible(page, selector);
  const el = page.locator(selector);
  await el.fill("");
  await el.type(value);
}

export async function hover(page: Page, selector: string) {
  await ensureVisible(page, selector);
  await page.hover(selector);
}

export async function pressEnter(page: Page, selector: string) {
  await ensureVisible(page, selector);
  await page.locator(selector).press("Enter");
}

export async function selectByLabel(page: Page, selector: string, label: string) {
  await ensureVisible(page, selector);
  await page.selectOption(selector, { label });
}

export async function selectByValue(page: Page, selector: string, value: string) {
  await ensureVisible(page, selector);
  await page.selectOption(selector, { value });
}

export async function setCheckbox(page: Page, selector: string, checked: boolean) {
  await ensureVisible(page, selector);
  const box = page.locator(selector);
  if ((await box.isChecked()) !== checked) await box.click();
}

export async function dragAndDrop(page: Page, source: string, target: string) {
  await page.locator(source).dragTo(page.locator(target));
}

export async function scrollIntoView(page: Page, selector: string) {
  await page.locator(selector).scrollIntoViewIfNeeded();
}

/* ── File upload ─────────────────────────────────────────────────────────── */

export async function uploadFile(page: Page, fileInputSelector: string, filePath: string) {
  await ensureVisible(page, fileInputSelector);
  await page.setInputFiles(fileInputSelector, filePath);
}

export async function uploadWithFileChooser(page: Page, triggerSelector: string, filePath: string) {
  const [chooser] = await Promise.all([
    page.waitForEvent("filechooser"),
    page.click(triggerSelector),
  ]);
  await chooser.setFiles(filePath);
}

/* ── Assertions ─────────────────────────────────────────────────────────── */

export async function expectVisible(page: Page, selector: string) {
  await expect(page.locator(selector)).toBeVisible();
}

export async function expectHidden(page: Page, selector: string) {
  await expect(page.locator(selector)).toBeHidden();
}

export async function expectText(page: Page, selector: string, text: string | RegExp) {
  await expect(page.locator(selector)).toHaveText(text);
}

export async function expectValue(page: Page, selector: string, value: string | RegExp) {
  await expect(page.locator(selector)).toHaveValue(value);
}

export async function expectUrlContains(page: Page, fragment: string | RegExp) {
  const rx = fragment instanceof RegExp ? fragment : new RegExp(fragment);
  await expect(page).toHaveURL(rx);
}

/* ── Timing / waits ─────────────────────────────────────────────────────── */

export async function wait(page: Page, ms: number) {
  await page.waitForTimeout(ms);
}

export async function waitForVisible(page: Page, selector: string, timeout = 5000) {
  await page.waitForSelector(selector, { state: "visible", timeout });
}

export async function waitForHidden(page: Page, selector: string, timeout = 5000) {
  await page.waitForSelector(selector, { state: "hidden", timeout });
}

export async function waitForNetworkIdle(page: Page, timeout = 5000) {
  await page.waitForLoadState("networkidle", { timeout });
}

export async function waitForResponse(page: Page, pattern: string | RegExp, timeout = 10000) {
  const rx = pattern instanceof RegExp ? pattern : new RegExp(pattern);
  await page.waitForResponse(res => rx.test(res.url()), { timeout });
}

export async function measureTime<T>(label: string, action: () => Promise<T>): Promise<T> {
  const t0 = Date.now();
  const result = await action();
  console.log('[${label}] ${Date.now() - t0} ms');
  return result;
}

/* ── Retry helpers (generic, no duplication) ────────────────────────────── */

export async function retry<T>(action: () => Promise<T>, attempts = 3, delayMs = 250): Promise<T> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      return await action();
    } catch (e) {
      lastErr = e;
      if (i < attempts - 1) await new Promise(r => setTimeout(r, delayMs));
    }
  }
  throw lastErr;
}

export async function retryClick(page: Page, selector: string, attempts = 3, delayMs = 250) {
  await retry(() => click(page, selector), attempts, delayMs);
}

/* ── Utilities ──────────────────────────────────────────────────────────── */

export async function screenshotElement(page: Page, selector: string, filePath: string) {
  await page.locator(selector).screenshot({ path: filePath });
}

export async function waitTextVisible(page: Page, text: string | RegExp) {
  await expect(page.getByText(text, { exact: false })).toBeVisible();
}