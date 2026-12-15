import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import tailwindcss from '@tailwindcss/vite';
import { base, repo, releases, releaseSlug } from './project.mjs';

export default defineConfig({
  site: 'https://pi12138.github.io',
  base,
  trailingSlash: 'always',
  vite: { plugins: [tailwindcss()] },
  integrations: [starlight({
    title: 'Jumpcode',
    defaultLocale: 'root',
    locales: {
      root: { label: '简体中文', lang: 'zh-CN' },
      en: { label: 'English', lang: 'en' },
    },
    social: [{ icon: 'github', label: 'GitHub', href: repo }],
    sidebar: [
      'start', 'usage', 'architecture', 'development',
      {
        label: '更新日志', translations: { en: 'Releases' },
        items: releases.map(tag => ({ slug: releaseSlug(tag), label: tag })),
      },
    ],
  })],
});
