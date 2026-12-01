import rss from '@astrojs/rss';
import type { APIRoute } from 'astro';
import { getPosts, getPostPath } from '../lib/posts';
import { site } from '../lib/site';

export const GET: APIRoute = async (context) => {
  const posts = (await getPosts()).slice(0, 10);
  return rss({
    title: site.name,
    description: site.description,
    site: context.site!,
    xmlns: { atom: 'http://www.w3.org/2005/Atom' },
    customData: `<language>ja</language><atom:link href="${new URL('/feed.xml', context.site)}" rel="self" type="application/rss+xml"/>`,
    items: posts.map((post) => {
      const link = getPostPath(post);
      const legacy = Boolean(post.data.legacyPath);
      return {
        title: post.data.title,
        link,
        pubDate: post.data.publishedAt,
        description: legacy ? post.rendered?.html ?? post.data.description : post.data.description,
        categories: post.data.tags,
        // RSSリーダーが旧記事を新着扱いしないよう、公開済みのGUIDを引き継ぐ。
        customData: legacy ? `<guid isPermaLink="false">http://tashua314.github.io/${link}</guid>` : undefined,
      };
    }),
  });
};
