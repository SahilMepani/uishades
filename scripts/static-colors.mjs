// @ts-check
/**
 * Astro integration: turns the popular colors into plain static files, so
 * Cloudflare serves them without running the Worker (Workers Free allows 10 ms
 * of CPU per request, and static files are free and unlimited).
 *
 * After the build it:
 *   1. moves `popular-hex/<hex>.html` to `<hex>.html` (the real URL) and
 *      `popular-hex/<hex>.md` to `md/<hex>.md`;
 *   2. draws the share images into `og/` and `og/pin/`;
 *   3. fails the build if any color page is incomplete, or if the file count nears the Workers Free asset limit.
 */
import { mkdir, readdir, readFile, rename, rmdir, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderAsync } from '@resvg/resvg-js';
import { runnerImport } from 'vite';

const MAX_FILES = 19_000; // Workers Free allows 20,000 assets per version.
const FONTS = ['Geist-Bold.ttf', 'GeistMono-Bold.ttf'].map((f) =>
  fileURLToPath(new URL(`./fonts/${f}`, import.meta.url)),
);

/** @returns {import('astro').AstroIntegration} */
export default function staticColors() {
  return {
    name: 'static-colors',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const started = Date.now();

        const from = join(out, 'popular-hex');
        await mkdir(join(out, 'md'), { recursive: true });
        const pages = await readdir(from);
        for (const file of pages) {
          // An error page can be written in place of a color without failing the build.
          const [hex, ext] = file.split('.');
          const heading = `#${hex.toUpperCase()}`;
          const text = await readFile(join(from, file), 'utf8');
          const complete = ext === 'md' || text.includes('</html>');
          if (!complete || !text.includes(heading)) {
            throw new Error(`Prerendered ${file} is not a complete color page.`);
          }
          await rename(join(from, file), join(out, file.endsWith('.md') ? 'md' : '', file));
        }
        await rmdir(from);

        const { module } = await runnerImport(
          fileURLToPath(new URL('./og-jobs.ts', import.meta.url)),
          { configFile: false, logLevel: 'error' },
        );
        /** @type {[string, string][]} */
        const jobs = module.ogJobs();
        await mkdir(join(out, 'og', 'pin'), { recursive: true });
        let next = 0;
        await Promise.all(
          Array.from({ length: Math.min(4, availableParallelism()) }, async () => {
            while (next < jobs.length) {
              const [file, svg] = jobs[next++];
              const image = await renderAsync(svg, {
                font: { fontFiles: FONTS, loadSystemFonts: false, defaultFontFamily: 'Geist' },
              });
              await writeFile(join(out, file), image.asPng());
            }
          }),
        );

        const total = (await readdir(out, { recursive: true, withFileTypes: true })).filter((e) =>
          e.isFile(),
        ).length;
        if (total > MAX_FILES) {
          throw new Error(`${total} static files; Workers Free allows 20,000. Trim POPULAR_HEXES.`);
        }
        logger.info(
          `${pages.length} color files, ${jobs.length} share images, ${total} files total (${((Date.now() - started) / 1000).toFixed(1)}s)`,
        );
      },
    },
  };
}
