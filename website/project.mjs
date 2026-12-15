import { readFileSync, readdirSync } from 'node:fs';

export const repo = 'https://github.com/pi12138/jumpcode';
export const base = '/jumpcode/';
export const read = path => readFileSync('../' + path, 'utf8').replaceAll('\r\n', '\n');

// Use the installation guide as the source of truth for download links.
export const version = read('README.md').match(/releases\/tag\/(v[\w.-]+)/)[1];
export const releases = readdirSync('../docs/releases/')
  .filter(name => /^v\d+\.\d+\.\d+(-[\w.-]+)?\.md$/.test(name) && !name.endsWith('.en.md'))
  .map(name => name.slice(0, -3))
  .sort((a, b) => b.split('-')[0].localeCompare(a.split('-')[0], 'en', { numeric: true })
    || Number(a.includes('-')) - Number(b.includes('-')) || b.localeCompare(a, 'en', { numeric: true }));
if (!releases.includes(version)) throw new Error('Missing release notes for ' + version);
export const releaseSlug = tag => 'releases/' + tag.replaceAll('.', '-');
