import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'posts'>;

const dateFormatter = new Intl.DateTimeFormat('ja-JP', {
  timeZone: 'Asia/Tokyo',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export async function getPosts() {
  const posts = await getCollection('posts', ({ data }) => import.meta.env.DEV || !data.draft);
  const paths = new Set<string>();
  for (const post of posts) {
    const path = getPostPath(post);
    if (paths.has(path)) throw new Error(`記事の公開URLが重複しています: ${path}`);
    paths.add(path);
  }
  return posts.sort((left, right) =>
    right.data.publishedAt.getTime() - left.data.publishedAt.getTime() ||
    left.id.localeCompare(right.id, 'ja'),
  );
}

export function getPostPath({ data }: Post) {
  return data.legacyPath
    ? data.legacyPath.split('/').map(encodeURIComponent).join('/')
    : `/blog/${data.slug}/`;
}

export function getTags(posts: Post[]) {
  const labels = new Map(posts.flatMap(({ data }) => data.tags.map((tag) => [getTagSlug(tag), tag] as const)));
  return [...labels.values()].sort((left, right) =>
    left.localeCompare(right, 'ja'),
  );
}

export function getTagSlug(tag: string) {
  return tag.normalize('NFKC').toLowerCase()
    .replaceAll('+', '-plus')
    .replaceAll('#', '-sharp')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/-$/u, '');
}

export function getTagPath(tag: string) {
  return `/blog/tags/${encodeURIComponent(getTagSlug(tag))}/`;
}

export function formatPublishedDate(date: Date) {
  return dateFormatter.format(date);
}
