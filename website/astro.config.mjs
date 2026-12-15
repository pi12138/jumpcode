import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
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
    defaultLocale: 'zh',
    components: { LanguageSelect: './src/components/LanguageSelect.astro' },
    locales: {
      zh: { label: '简体中文', lang: 'zh-CN' },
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
  }), sitemap({
    // Index only language-specific pages, excluding the entry point and old links.
    filter: url => ['zh', 'en'].some(lang => new URL(url).pathname.startsWith(base + lang + '/')),
    i18n: { defaultLocale: 'zh', locales: { zh: 'zh-CN', en: 'en' } },
  })],
});
