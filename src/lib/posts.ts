import { getCollection, type CollectionEntry } from 'astro:content';

export type Post = CollectionEntry<'articles'>;
export const path = (s = '') => import.meta.env.BASE_URL.replace(/\/$/, '') + '/' + s;
export const slug = (post: Post) => post.id.split('/').at(-1)!;
export const permalink = (post: Post) => path('posts/' + slug(post) + '/');
export const dateISO = (post: Post) => post.data.date.toISOString().slice(0, 10);
export const dateText = (post: Post) => dateISO(post).replaceAll('-', '.');

export async function articles() {
  const posts = await getCollection('articles', p => p.data.published === true);
  posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf() || a.id.localeCompare(b.id));
  return { posts };
}
