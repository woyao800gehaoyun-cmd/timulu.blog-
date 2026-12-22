import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://timulu.blog',
  trailingSlash: 'always',
  compressHTML: true,
  integrations: [
    mdx(),
    sitemap({
      changefreq: 'weekly',
      priority: 0.7,
      lastmod: new Date('2026-12-22'),
      filter: (page) => !page.includes('/404'),
      serialize(item) {
        if (item.url === 'https://timulu.blog/') {
          return { ...item, priority: 1.0, changefreq: 'daily' };
        }
        if (
          item.url.includes('/rankings/') ||
          item.url.includes('/airports/') ||
          item.url.includes('/compare/')
        ) {
          return { ...item, priority: 0.9, changefreq: 'weekly' };
        }
        if (item.url.includes('/reviews/') || item.url.includes('/guides/')) {
          return { ...item, priority: 0.85, changefreq: 'weekly' };
        }
        return item;
      },
    }),
  ],
  markdown: {
    shikiConfig: {
      theme: 'github-light',
      wrap: true,
    },
  },
});
