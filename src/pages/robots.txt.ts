import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nSitemap: ${new URL('/sitemap.xml', site)}\n`);
