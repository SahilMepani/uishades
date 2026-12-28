/**
 * /md/<hex>.md - markdown version of a color page.
 *
 * Static `/<hex>` pages can't negotiate on `Accept`, so a Cloudflare URL
 * rewrite rule sends `Accept: text/markdown` requests here (see
 * docs/agent-readiness.md). Popular hexes are static files; this on-demand
 * route covers the rest, so the rule works for any hex.
 */
export const prerender = false;

import type { APIRoute } from 'astro';
import { parseColor, ParseError } from '../../lib/color/parse';
import { buildColorPageData } from '../../lib/color/page-data';
import { colorPageMarkdown } from '../../lib/markdown/color-page';

const HEX_RE = /^[0-9a-f]{3}$|^[0-9a-f]{6}$|^[0-9a-f]{8}$/i;

export const GET: APIRoute = ({ params }) => {
  const raw = params.hex ?? '';
  if (!HEX_RE.test(raw)) return new Response('Invalid hex', { status: 404 });
  try {
    return new Response(colorPageMarkdown(buildColorPageData(parseColor(raw))), {
      headers: {
        'content-type': 'text/markdown; charset=utf-8',
        'cache-control': 'public, s-maxage=2592000, stale-while-revalidate=86400',
      },
    });
  } catch (e) {
    if (e instanceof ParseError) return new Response('Invalid hex', { status: 404 });
    throw e;
  }
};
