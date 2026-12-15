import { existsSync, mkdirSync, writeFileSync, readdirSync, unlinkSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { base, read, repo, releases, releaseSlug, version } from '../project.mjs';

for (const en of [false, true]) {
  const prefix = en ? 'en/' : 'zh/';
  const root = 'src/content/docs/' + prefix;
  const suffix = en ? '.en.md' : '.md';
  const guide = read('README' + suffix);
  if (!guide.includes('/releases/tag/' + version + ')')) throw Error('Inconsistent README versions');
  const pages = new Map([
    ['README', 'start'], ['usage', 'usage'], ['architecture', 'architecture'],
    ['development', 'development'], ...releases.map(tag => [tag, releaseSlug(tag)]),
  ]);
  for (const [name, slug] of pages) {
    // Remove pre-migration generated pages that would shadow legacy redirects.
    const oldPath = 'src/content/docs/' + slug + '.md';
    if (!en && existsSync(oldPath)) unlinkSync(oldPath);
    let title, body;
    if (name === 'README') {
      title = en ? 'Install and get started' : '安装与快速开始';
      body = guide.match(/^## (?:安装|Installation)\n[\s\S]*?(?=^## (?:文档|Documentation)$)/m)?.[0];
    } else {
      const source = 'docs/' + (slug.startsWith('releases/') ? 'releases/' : '') + name + suffix;
      const md = read(source);
      title = md.split('\n')[0].replace(/^# /, '');
      body = md.replace(/^# .*\n\n\[.*\n\n/, '');
      if (body.includes('```mermaid')) {
        const label = en ? 'View the full diagram on GitHub' : '在 GitHub 查看完整架构图';
        body = body.replace(/```mermaid[\s\S]*?```/g,
          '`Linux · jc client .` → HTTPS → `Windows · jc server` → `VS Code` → SSH → `Linux`\n\n[' + label + '](' + repo + '/blob/main/' + source + ')');
      }
    }
    if (!body?.trim() || body.startsWith('# ')) throw Error('Check Markdown headings for ' + name);
    body = body.replaceAll("```sshconfig", "```text");
    body = body.replace(/\]\((?:\.\.\/|docs\/|releases\/)*([\w.-]+)\.md(#.*?)?\)/g, (_, file, hash = '') => {
      const target = pages.get(file.replace(/\.en$/, ''));
      if (!target) throw Error('Unknown Markdown target ' + file);
      return '](' + base + prefix + target + '/' + hash + ')';
    });
    const path = join(root, slug + '.md');
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, '---\ntitle: ' + JSON.stringify(title) + '\n---\n\n' + body);
  }
  for (const file of readdirSync(root + 'releases')) {
    if (/^v[\w-]+\.md$/.test(file) && !releases.some(tag => releaseSlug(tag) + '.md' === 'releases/' + file))
      unlinkSync(root + 'releases/' + file);
  }
  console.log(prefix || 'zh-CN', pages.size, 'pages', version);
}
