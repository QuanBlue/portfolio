import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  output: 'static',
  site: 'https://thanhquan.dev',
  vite: {
    plugins: [tailwindcss()],
    server: {
      watch: {
        ignored: ['**/tmp/**', '**/docs/**', '**/*.md', '**/*.png', '**/*.json'],
      },
    },
  },
  integrations: [
    mdx(),
    sitemap({
      filter: (page) =>
        !page.includes('/admin') &&
        !page.includes('/404') &&
        !page.includes('/blog/view'),
    }),
  ],
});
