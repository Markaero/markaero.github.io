import {articles, permalink, path} from '../lib/posts';
import {site} from '../site';
import type { APIRoute } from 'astro';
const esc = (v:string) => v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
export const GET: APIRoute = async ({site:origin}) => {
  const {posts} = await articles();
  const items = posts.map(post => {
    const link = esc(new URL(permalink(post), origin).href);
    return '<item><title>'+esc(post.data.title)+'</title><link>'+link+'</link><guid>'+link+
      '</guid><pubDate>'+post.data.date.toUTCString()+'</pubDate><description>'+
      esc(post.data.description)+'</description></item>';
  });
  return new Response('<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>'+
    esc(site.name)+'</title><link>'+esc(new URL(path(),origin).href)+'</link><description>'+
    esc(site.description)+'</description><language>zh-TW</language>'+items.join('')+'</channel></rss>',
    {headers:{'Content-Type':'application/rss+xml; charset=utf-8'}});
}
