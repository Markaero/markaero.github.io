import { defineConfig } from 'astro/config';

// GitHub's personal site lives at /, project sites at /<repo>/.
const [owner, repo] = (process.env.GITHUB_REPOSITORY || 'Markaero/markaero.github.io').split('/');
const host = owner.toLowerCase() + '.github.io';
const site = process.env.SITE_URL || 'https://' + host;
const base = process.env.SITE_URL || repo.toLowerCase() === host ? '/' : '/' + repo + '/';

export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false }
});
