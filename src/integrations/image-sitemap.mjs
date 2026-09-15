import { readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

/**
 * Adds /sitemap-images.xml to the sitemap index that @astrojs/sitemap writes.
 *
 * The integration only knows about the HTML pages it generated, so an endpoint
 * that emits its own XML is invisible to it. Rather than hand-maintain a second
 * index — which would drift the first time a locale is added — this rewrites
 * the generated one at the end of the build, and fails the build loudly if the
 * shape it expects is not there any more.
 */
export default function imageSitemap() {
  return {
    name: 'ala-too:image-sitemap',
    hooks: {
      'astro:build:done': async ({ dir, logger }) => {
        const out = fileURLToPath(dir);
        const indexPath = join(out, 'sitemap-index.xml');
        const imagesPath = join(out, 'sitemap-images.xml');

        try {
          await access(imagesPath);
        } catch {
          throw new Error(
            'image-sitemap: sitemap-images.xml was not built. Has src/pages/sitemap-images.xml.ts been removed?',
          );
        }

        let index;
        try {
          index = await readFile(indexPath, 'utf8');
        } catch {
          throw new Error(
            'image-sitemap: no sitemap-index.xml to add to. Check the @astrojs/sitemap integration.',
          );
        }

        if (index.includes('sitemap-images.xml')) return;
        if (!index.includes('</sitemapindex>')) {
          throw new Error('image-sitemap: sitemap-index.xml is not a sitemap index.');
        }

        const site = index.match(/<loc>(https?:\/\/[^/]+)\//)?.[1];
        if (!site)
          throw new Error('image-sitemap: could not read the site origin from the index.');

        const entry = `<sitemap><loc>${site}/sitemap-images.xml</loc></sitemap>`;
        await writeFile(indexPath, index.replace('</sitemapindex>', `${entry}</sitemapindex>`));

        const images = (await readFile(imagesPath, 'utf8')).match(/<image:loc>/g)?.length ?? 0;
        logger.info(`sitemap-images.xml referenced from the index — ${images} image(s)`);
      },
    },
  };
}
