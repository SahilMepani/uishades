/**
 * /og/pin/[hex].png - fallback for share images that weren't generated at build time.
 *
 * Real images are static files served before the Worker (see
 * `scripts/static-colors.mjs`). Anything else is sent to the default image;
 * drawing one here would exceed the Workers Free CPU limit.
 */
export const prerender = false;

import type { APIRoute } from 'astro';

const HEX_RE = /^(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;

export const GET: APIRoute = ({ params }) =>
  HEX_RE.test(params.hex ?? '')
    ? new Response(null, {
        status: 302,
        headers: { Location: '/og/pin/default.png', 'Cache-Control': 'public, max-age=86400' },
      })
    : new Response('Not found', { status: 404 });
