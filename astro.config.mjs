import { copyFile } from 'node:fs/promises';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';

const keepSitemapPath = {
  name: 'keep-sitemap-path',
  hooks: {
    // 登録済みの sitemap.xml でも、分割されたサイトマップを引き続き参照できるようにする。
    'astro:build:done': ({ dir }) =>
      copyFile(new URL('sitemap-index.xml', dir), new URL('sitemap.xml', dir)),
  },
};

export default defineConfig({
  site: 'https://tashua314.github.io',
  output: 'static',
  // 旧記事の .html と新しいブログのディレクトリURLを同じサイトで配信する。
  build: { format: 'preserve' },
  integrations: [
    sitemap({
      serialize(item) {
        const url = new URL(item.url);
        // 拡張子を省いたルート名を、実際に配信する正規URLに揃える。
        if (url.pathname.startsWith('/daily/') && !url.pathname.endsWith('.html')) {
          url.pathname = `${url.pathname.replace(/\/$/u, '')}.html`;
        } else if (!url.pathname.endsWith('.html') && !url.pathname.endsWith('/')) {
          url.pathname += '/';
        }
        return { ...item, url: url.href };
      },
    }),
    keepSitemapPath,
  ],
  vite: { plugins: [tailwindcss()] },
});
