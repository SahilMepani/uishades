/**
 * /og/pin/p/[slug].png - fallback for share images that weren't generated at build time.
 *
 * Real images are static files served before the Worker (see
 * `scripts/static-colors.mjs`). Anything else is sent to the default image;
 * drawing one here would exceed the Workers Free CPU limit.
 */
export const prerender = false;

import type { APIRoute } from 'astro';

const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

export const GET: APIRoute = ({ params }) =>
  SLUG_RE.test(params.slug ?? '')
    ? new Response(null, {
        status: 302,
        headers: { Location: '/og/pin/default.png', 'Cache-Control': 'public, max-age=86400' },
      })
    : new Response('Not found', { status: 404 });
