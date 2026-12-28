/**
 * Static markdown for POPULAR_HEXES, moved to `/md/<hex>.md` after the build.
 * See `src/pages/md/[hex].md.ts` for how agents reach it.
 */
import type { APIRoute, GetStaticPaths } from 'astro';
import { buildColorPageData } from '../../lib/color/page-data';
import { colorPageMarkdown } from '../../lib/markdown/color-page';
import { POPULAR_HEXES } from '../../lib/data/popular-hexes';
import type { Hex } from '../../lib/color/types';

export const getStaticPaths: GetStaticPaths = () =>
  POPULAR_HEXES.map((hex) => ({ params: { hex: hex.slice(1) }, props: { hex } }));

export const GET: APIRoute = ({ props }) =>
  new Response(colorPageMarkdown(buildColorPageData(props.hex as Hex)), {
    headers: { 'content-type': 'text/markdown; charset=utf-8' },
  });
