# ゆーちゃんの開発ノート

Astro と Tailwind CSS で作ったエンジニアブログです。

## ローカルで開く

`.tool-versions` に記載の Node.js を使います。

```sh
npm ci
npm run dev
```

[http://localhost:4321](http://localhost:4321) でプレビューできます。

## 記事を書く

`src/content/posts/` に Markdown ファイルを作ります。例えば `astro-notes.md` の先頭に次の項目を書きます。

```yaml
---
title: "Astroで記事を書く"
description: "AstroでMarkdownの記事を公開する流れをまとめます。"
publishedAt: "2026-12-01"
slug: astro-notes
tags: ["Astro", "Markdown"]
draft: true
---
```

- この記事の公開URLは `/blog/astro-notes/` です。公開後は `slug` を維持します。
- 日付だけを指定すると日本時間の午前0時になります。時刻も指定する場合は `2026-12-01T19:00:00+09:00` の形式を使います。
- `draft: true` の記事は `npm run dev` でプレビューできます。本番の一覧、記事ページ、RSSの生成からは除外されます。
- 既存記事の `legacyPath` は、公開URL・Disqusの識別子・RSS項目IDの引き継ぎに使っています。

## 検証と公開

```sh
npm run check
npm run build
npm run verify
```

GitHub Pages の公開元は GitHub Actions を選びます。`master` への反映後、検証済みの `dist/` を公開します。[公開サイト](https://tashua314.github.io/)
