/**
 * Shared Playwright `test`: `page.goto` also waits for the React islands to
 * hydrate. The HTML is complete before the scripts run, so a click made right
 * after navigation can land on a button that isn't wired up yet and be lost.
 */
import { test as base } from '@playwright/test';

export * from '@playwright/test';

export const test = base.extend({
  page: async ({ page, browserName }, use) => {
    // WebKit upgrades the local preview's scripts to https (CSP
    // `upgrade-insecure-requests`), so its islands never hydrate here.
    if (browserName !== 'webkit') {
      const goto = page.goto.bind(page);
      page.goto = async (url, options) => {
        const response = await goto(url, options);
        // Astro drops the `ssr` attribute once an island's hydration starts;
        // React finishes in a later task, so yield until the page is idle.
        await page.waitForFunction(
          () => !document.querySelector('astro-island[ssr][client="load"]'),
        );
        await page.evaluate(
          () => new Promise<void>((done) => requestIdleCallback(() => done(), { timeout: 1000 })),
        );
        return response;
      };
    }
    await use(page);
  },
});
