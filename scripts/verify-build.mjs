import assert from 'node:assert/strict';
import { access, readdir, readFile } from 'node:fs/promises';

const origin = 'https://tashua314.github.io';
const dist = new URL('../dist/', import.meta.url);

// 公開されていたURLを、現在の記事設定とは独立に検証する。
const legacyPaths = [
  "/daily/2024/10/18/自分の定点観測-2024.10.html",
  "/daily/2024/09/28/自分の現在地はどこなのか.html",
  "/daily/2021/03/15/マイクロ法人-個人事業主として動いていこうと決めた日.html",
  "/daily/2021/03/10/入門-ファイルを形態素解析して単語の数を数えてみよう.html",
  "/daily/2020/02/20/squareapiとの格闘.html",
  "/daily/2017/01/05/見ている者.html",
  "/daily/2016/12/28/今-ある-ことに感謝する.html",
  "/daily/2016/12/15/幸福は自分の足元に.html",
  "/daily/2016/12/09/幸せになる言葉.html",
  "/daily/2016/12/07/あなたの一だけをひたすら書きなさい.html",
  "/daily/2016/12/05/鏡.html",
  "/daily/2016/05/28/togelack.html",
  "/daily/2016/05/24/start.html",
];

const home = await readFile(new URL('index.html', dist), 'utf8');
const homeLinks = [...home.matchAll(/<a\b[^>]*?\shref="([^"]+)"/g)].map(([, href]) => href);
for (const path of legacyPaths) {
  const canonical = new URL(path, origin);
  assert.equal(homeLinks.filter((href) => href === canonical.pathname).length, 1, `${path} のトップページリンク`);
  const html = await readFile(new URL(canonical.pathname.slice(1), dist), 'utf8');
  assert.ok(html.includes(`rel="canonical" href="${canonical.href}"`), path);
  assert.ok(html.includes(JSON.stringify(canonical.pathname)), `${path} のコメント識別子`);
}

const output = await readdir(dist, { recursive: true });
for (const file of output.filter((name) => name.endsWith('.html'))) {
  const html = await readFile(new URL(file.split('/').map(encodeURIComponent).join('/'), dist), 'utf8');
  const base = new URL(file, `${origin}/`);
  for (const [, href] of html.matchAll(/<(?:a|link|script|img)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    if (URL.canParse(href) || href.startsWith('//')) continue;
    const { pathname, hash } = new URL(href, base);
    const target = new URL(pathname.slice(1) + (pathname.endsWith('/') ? 'index.html' : ''), dist);
    await access(target).catch(() => assert.fail(`${file} → ${href} の参照先がありません。`));
    if (hash) {
      const targetHtml = await readFile(target, 'utf8');
      assert.ok(targetHtml.includes(`id="${decodeURIComponent(hash.slice(1))}"`), `${file} → ${href}`);
    }
  }
}

const feed = await readFile(new URL('feed.xml', dist), 'utf8');
const items = [...feed.matchAll(/<item>(.*?)<\/item>/gs)].map((match) => match[1]);
assert.ok(items.length > 0 && items.length <= 10, 'RSS項目数');
for (const item of items) {
  const [, link] = item.match(/<link>([^<]+)<\/link>/) ?? [];
  assert.ok(link?.startsWith(`${origin}/`), link);
  if (link.startsWith(`${origin}/daily/`)) {
    const [, guid] = item.match(/<guid[^>]*>([^<]+)<\/guid>/) ?? [];
    assert.equal(guid, `http://tashua314.github.io/${new URL(link).pathname}`);
  }
}

const sitemap = await readFile(new URL('sitemap.xml', dist), 'utf8');
assert.equal(sitemap, await readFile(new URL('sitemap-index.xml', dist), 'utf8'));
const sitemapFiles = output.filter((file) => /^sitemap-\d+\.xml$/.test(file));
const sitemapUrls = new Set();
for (const file of sitemapFiles) {
  const xml = await readFile(new URL(file, dist), 'utf8');
  for (const [, loc] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const { pathname } = new URL(loc);
    const target = new URL(pathname.slice(1) + (pathname.endsWith('/') ? 'index.html' : ''), dist);
    const html = await readFile(target, 'utf8');
    assert.ok(html.includes(`rel="canonical" href="${loc}"`), loc);
    sitemapUrls.add(loc);
  }
}
for (const path of legacyPaths) assert.ok(sitemapUrls.has(new URL(path, origin).href), path);
console.log(`旧記事 ${legacyPaths.length} 件、生成されたHTMLの内部リンク、RSS、サイトマップを確認しました。`);
