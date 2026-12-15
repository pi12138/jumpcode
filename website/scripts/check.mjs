import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { base, releases, releaseSlug } from '../project.mjs';

const pages = new Map();
for (const file of readdirSync('dist', { recursive: true })) {
  if (file.endsWith('index.html')) {
    pages.set(base + file.replaceAll('\\', '/').slice(0, -10), readFileSync('dist/' + file, 'utf8'));
  }
}
const errors = new Set();
const sitemap = readFileSync('dist/sitemap-0.xml', 'utf8');
for (const locale of ['', 'zh/', 'en/']) {
  for (const slug of ['', 'start', 'usage', 'development', 'architecture', ...releases.map(releaseSlug)]) {
    const url = base + locale + (slug ? slug + '/' : '');
    if (!pages.has(url)) errors.add('Missing page ' + url);
    if (sitemap.includes(url + '</loc>') !== Boolean(locale)) errors.add('Unexpected sitemap entry status ' + url);
    if (!locale && slug && !pages.get(url)?.includes('href="' + base + 'zh/' + slug + '/"'))
      errors.add('Missing Chinese fallback ' + url);
  }
}
for (const [path, html] of pages) {
  for (const [, href] of html.matchAll(/<(?:a|img|script|link)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
    const url = new URL(href, 'https://pi12138.github.io' + path);
    if (url.origin !== 'https://pi12138.github.io') continue;
    const target = pages.get(url.pathname);
    const id = decodeURIComponent(url.hash.slice(1));
    if (!url.pathname.startsWith(base) || (!target && !existsSync('dist/' + url.pathname.slice(base.length)))
      || (target && id && !target.includes('id="' + id + '"'))) errors.add(path + ' → ' + href);
  }
}
if (errors.size) throw Error([...errors].join('\n'));
console.log('Verified internal links across ' + pages.size + ' pages');
