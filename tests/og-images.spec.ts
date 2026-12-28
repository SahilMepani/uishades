/** Share images: which file a color points at, and the artwork behind it. */
import { describe, it, expect } from 'vitest';
import { colorOgImages, DEFAULT_OG, DEFAULT_OG_PIN, OG_HEXES } from '../src/lib/og-images';
import { ogSvg } from '../src/lib/og-svg';
import { POPULAR_HEXES } from '../src/lib/data/popular-hexes';
import { ogJobs } from '../scripts/og-jobs';

describe('share images', () => {
  it('points generated colors at their own image and others at the default', () => {
    expect(colorOgImages('#ff0000').landscape).toBe('https://UIshades.com/og/ff0000.png');
    expect(OG_HEXES.has('#1a7f3c')).toBe(false);
    expect(colorOgImages('#1a7f3c')).toEqual({
      landscape: DEFAULT_OG,
      pin: DEFAULT_OG_PIN,
      isDefault: true,
    });
  });

  it('generates a file for every image a page can reference', () => {
    const files = new Set(ogJobs().map(([file]) => `https://UIshades.com/${file}`));
    for (const url of [DEFAULT_OG, DEFAULT_OG_PIN]) expect(files.has(url), url).toBe(true);
    for (const hex of OG_HEXES) {
      const { landscape, pin } = colorOgImages(hex);
      expect(files.has(landscape), landscape).toBe(true);
      expect(files.has(pin), pin).toBe(true);
    }
  });

  it('leaves room under the 20,000-file Workers Free limit', () => {
    // Per popular color: page, markdown, two images.
    expect(POPULAR_HEXES.length * 4).toBeLessThan(18_000);
  });

  it('draws at the advertised sizes', () => {
    expect(ogSvg('#000000', 'landscape')).toContain('width="1200" height="630"');
    expect(ogSvg('#ffffff', 'pin')).toContain('width="1000" height="1500"');
  });
});
