import {articles, permalink, dateText} from '../lib/posts';
export async function GET() {
  const {posts} = await articles();
  return Response.json(posts.map(post => ({
    href: permalink(post), title: post.data.title, date: dateText(post),
    words: [post.data.title,post.data.description,post.body].join(' ').toLocaleLowerCase(),
  })));
}
