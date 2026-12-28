/** Every share image to generate, as [path under dist/client, SVG]. */
import { OG_HEXES } from '../src/lib/og-images';
import { ogSvg } from '../src/lib/og-svg';
import type { Hex } from '../src/lib/color/types';

const BRAND: Hex = '#4040ff';
const DEFAULT_TEXT = { eyebrow: 'TINTS, SHADES &amp; PALETTES', label: 'UI Shades', labelScale: 0.8 };

export function ogJobs(): [string, string][] {
  const jobs: [string, string][] = [
    ['og/default.png', ogSvg(BRAND, 'landscape', DEFAULT_TEXT)],
    ['og/pin/default.png', ogSvg(BRAND, 'pin', DEFAULT_TEXT)],
  ];
  for (const hex of OG_HEXES) {
    jobs.push([`og/${hex.slice(1)}.png`, ogSvg(hex, 'landscape')]);
    jobs.push([`og/pin/${hex.slice(1)}.png`, ogSvg(hex, 'pin')]);
  }
  return jobs;
}
