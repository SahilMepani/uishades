/**
 * Which share image a color page points at.
 *
 * Share images are generated at build time by `scripts/static-colors.mjs` for
 * the colors listed here; every other color uses the default image. Nothing is
 * drawn at request time - that doesn't fit the Workers Free 10 ms CPU limit.
 */
import { NAMED_COLORS } from './data/named-colors';
import { POPULAR_HEXES } from './data/popular-hexes';
import type { Hex } from './color/types';

const ORIGIN = 'https://UIshades.com';

export const DEFAULT_OG = `${ORIGIN}/og/default.png`;
export const DEFAULT_OG_PIN = `${ORIGIN}/og/pin/default.png`;
export const DEFAULT_OG_ALT = 'UI Shades - tints, shades and palettes';

export const OG_HEXES: ReadonlySet<Hex> = new Set<Hex>([
  ...POPULAR_HEXES,
  ...NAMED_COLORS.map((c) => c.hex),
]);

export function colorOgImages(hex: Hex): {
  landscape: string;
  pin: string;
  isDefault: boolean;
} {
  if (!OG_HEXES.has(hex)) {
    return { landscape: DEFAULT_OG, pin: DEFAULT_OG_PIN, isDefault: true };
  }
  const name = hex.slice(1);
  return { landscape: `${ORIGIN}/og/${name}.png`, pin: `${ORIGIN}/og/pin/${name}.png`, isDefault: false };
}
