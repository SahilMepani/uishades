/**
 * Share-image artwork as SVG strings. Build-time only: rasterised to PNG by
 * `scripts/static-colors.mjs`, never imported by a route.
 *
 *   - `landscape` (1200x630) - og:image / twitter:image.
 *   - `pin` (1000x1500) - Pinterest-optimized 2:3 portrait.
 */
import { contrastRatio } from './color/contrast';
import { oklchRamp } from './color/ramp';
import { ogStripIndices } from './og-strip';
import type { Hex } from './color/types';

export type OgVariant = 'landscape' | 'pin';

const VARIANTS = {
  landscape: { width: 1200, height: 630, swatch: 378, label: 180, eyebrow: 28, wordmark: 28, row: true },
  pin: { width: 1000, height: 1500, swatch: 1050, label: 160, eyebrow: 28, wordmark: 34, row: false },
} as const;

function inkOver(bg: Hex): '#ffffff' | '#0a0a0a' {
  return contrastRatio(bg, '#ffffff') > contrastRatio(bg, '#0a0a0a') ? '#ffffff' : '#0a0a0a';
}

export function ogSvg(
  hex: Hex,
  variant: OgVariant,
  text: { eyebrow: string; label: string; labelScale?: number } = {
    eyebrow: 'HEX COLOR',
    label: hex.toUpperCase(),
  },
): string {
  const v = VARIANTS[variant];
  const ramp = oklchRamp(hex);
  const strip = ogStripIndices(ramp.inputIndex, ramp.shades.length).map((i) => ramp.shades[i].hex);
  const ink = inkOver(hex);
  const stripHeight = v.height - v.swatch;
  const mid = v.width / 2;
  const labelSize = v.label * (text.labelScale ?? 1);

  const cells = strip
    .map((fill, i) =>
      v.row
        ? `<rect x="${(v.width / strip.length) * i}" y="${v.swatch}" width="${v.width / strip.length}" height="${stripHeight}" fill="${fill}"/>`
        : `<rect x="0" y="${v.swatch + (stripHeight / strip.length) * i}" width="${v.width}" height="${stripHeight / strip.length}" fill="${fill}"/>`,
    )
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${v.width}" height="${v.height}" viewBox="0 0 ${v.width} ${v.height}">
<rect width="${v.width}" height="${v.swatch}" fill="${hex}"/>${cells}
<text x="${mid}" y="${v.swatch / 2 - labelSize * 0.5}" text-anchor="middle" font-family="Geist" font-weight="700" font-size="${v.eyebrow}" letter-spacing="2.8" fill="${ink}" fill-opacity="0.75">${text.eyebrow}</text>
<text x="${mid}" y="${v.swatch / 2 + labelSize * 0.45}" text-anchor="middle" font-family="Geist Mono" font-weight="700" font-size="${labelSize}" letter-spacing="${-labelSize * 0.04}" fill="${ink}">${text.label}</text>
<text x="${v.width - 32}" y="${v.height - 32}" text-anchor="end" font-family="Geist" font-weight="700" font-size="${v.wordmark}" fill="${inkOver(strip[strip.length - 1])}">UIshades.com</text>
</svg>`;
}
