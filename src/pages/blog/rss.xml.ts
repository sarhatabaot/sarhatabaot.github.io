import { getCollection } from 'astro:content';

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export async function GET(context: { site: URL | undefined }) {
  const site = context.site ?? new URL('https://sarhatabaot.net');
  const posts = (await getCollection('blog'))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());

  const items = posts.map((post) => {
    const url = new URL(`/blog/${post.id}/`, site).toString();

    return [
      '<item>',
      `<title>${escapeXml(post.data.title)}</title>`,
      `<link>${url}</link>`,
      `<guid>${url}</guid>`,
      `<pubDate>${post.data.date.toUTCString()}</pubDate>`,
      `<description>${escapeXml(post.data.excerpt)}</description>`,
      '</item>',
    ].join('');
  }).join('');

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0">',
    '<channel>',
    '<title>Omer Oreg</title>',
    `<link>${site.toString()}</link>`,
    '<description>Notes on software, maintenance, and the process around the work.</description>',
    items,
    '</channel>',
    '</rss>',
  ].join('');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
    },
  });
}
