import { chromium, firefox, webkit, type Browser, type BrowserContext, type Page } from "playwright";
import { ENV } from "../env/env"; 

let browser: Browser | null = null;
let context: BrowserContext | null = null;
let page: Page | null = null;

/** Launches a browser (singleton) and prepares a fresh context+page. */
export async function openBrowser() {
  const engine = (ENV.BROWSER || "chromium").toLowerCase();
  const headless = !ENV.HEAD;

  if (engine === "firefox") browser = await firefox.launch({ headless });
  else if (engine === "webkit") browser = await webkit.launch({ headless });
  else browser = await chromium.launch({ headless });

  context = await browser.newContext();
  page = await context.newPage();

  return { browser, context, page };
}

/** Returns the current page or throws if not opened. */
export function getPage(): Page {
  if (!page) throw new Error("Browser not opened. Call openBrowser() first.");
  return page;
}

/** Closes context/browser and resets the manager. */
export async function closeBrowser() {
  try {
    if (context) await context.close();
  } finally {
    if (browser) await browser.close();
    browser = context = page = null;
  }
}