/** Popular colors are static files; everything else still works on demand. */
import { test, expect } from '@playwright/test';

const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47]);

for (const path of ['/og/ff0000.png', '/og/pin/ff0000.png', '/og/default.png', '/og/1a7f3c.png', '/og/pin/1a7f3c.png', '/og/p/any-palette.png']) {
  test(`${path} is a real PNG`, async ({ request }) => {
    const res = await request.get(path);
    expect(res.status()).toBe(200);
    const body = await res.body();
    expect(body.subarray(0, 4).equals(PNG)).toBe(true);
    expect(body.length).toBeGreaterThan(5_000);
  });
}

test('invalid share-image hex is a 404', async ({ request }) => {
  expect((await request.get('/og/nothex.png')).status()).toBe(404);
});

for (const hex of ['ff0000', '1a7f3c']) {
  test(`/${hex} renders and has a markdown version`, async ({ page, request }) => {
    await page.goto(`/${hex}`);
    await expect(page.locator('h1')).toContainText(`#${hex.toUpperCase()}`);
    const md = await request.get(`/md/${hex}.md`);
    expect(md.headers()['content-type']).toContain('text/markdown');
    expect(await md.text()).toContain(`#${hex.toUpperCase()}`);
  });
}

test('?view=ramp still applies on a static color page', async ({ page, browserName }) => {
  // WebKit applies the CSP's `upgrade-insecure-requests` to http://127.0.0.1, so
  // no page script loads from the local preview server.
  test.fixme(browserName === 'webkit', 'webkit upgrades local http scripts to https');
  await page.goto('/ff0000?view=ramp');
  await expect(page.locator('[data-ramp-mode]').first()).toBeVisible();
});
