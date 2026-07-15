import { defineConfig } from 'vitepress'

const REPO = 'https://github.com/anilkumarthakur60/debounce'
const DEMOS = 'https://anil-labs-debounce.vercel.app'

export default defineConfig({
  // '/' for local dev and custom domains; the Pages workflow sets DOCS_BASE
  // to '/debounce/' for the GitHub Pages project site.
  base: process.env.DOCS_BASE ?? '/',
  title: '@anil-labs/debounce',
  description:
    'Strictly-typed, framework-agnostic debounce & throttle utilities — leading/trailing/maxWait, AbortSignal, rafThrottle, idleDebounce, debounceByKey and debounceAsync — for React, Vue, Svelte, Solid, Angular, Preact, Qwik and Lit.',
  lang: 'en-US',
  cleanUrls: true,
  lastUpdated: true,
  head: [
    ['meta', { name: 'theme-color', content: '#8b7dff' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: '@anil-labs/debounce' }],
    [
      'meta',
      {
        property: 'og:description',
        content:
          'Strictly-typed debounce & throttle utilities with React, Vue, Svelte, Solid, Angular, Preact, Qwik and Lit bindings.',
      },
    ],
  ],
  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/getting-started' },
      { text: 'Utilities', link: '/guide/debounce' },
      { text: 'Frameworks', link: '/frameworks/react' },
      { text: 'Reference', link: '/reference/api' },
      { text: 'Demos', link: DEMOS },
      {
        text: '0.1.0',
        items: [
          { text: 'Changelog', link: `${REPO}/releases` },
          { text: 'npm', link: 'https://www.npmjs.com/package/@anil-labs/debounce-core' },
        ],
      },
    ],
    sidebar: {
      '/': [
        {
          text: 'Introduction',
          items: [
            { text: 'What is it?', link: '/guide/introduction' },
            { text: 'Getting Started', link: '/guide/getting-started' },
          ],
        },
        {
          text: 'Utilities',
          items: [
            { text: 'debounce', link: '/guide/debounce' },
            { text: 'throttle', link: '/guide/throttle' },
            { text: 'rafThrottle', link: '/guide/raf-throttle' },
            { text: 'idleDebounce', link: '/guide/idle-debounce' },
            { text: 'debounceByKey', link: '/guide/debounce-by-key' },
            { text: 'debounceAsync', link: '/guide/debounce-async' },
          ],
        },
        {
          text: 'Frameworks',
          items: [
            { text: 'Vanilla / CDN', link: '/frameworks/vanilla' },
            { text: 'React', link: '/frameworks/react' },
            { text: 'Vue 3', link: '/frameworks/vue' },
            { text: 'Svelte', link: '/frameworks/svelte' },
            { text: 'Solid', link: '/frameworks/solid' },
            { text: 'Angular', link: '/frameworks/angular' },
            { text: 'Preact', link: '/frameworks/preact' },
            { text: 'Qwik', link: '/frameworks/qwik' },
            { text: 'Lit', link: '/frameworks/lit' },
          ],
        },
        {
          text: 'Reference',
          items: [{ text: 'API & Options', link: '/reference/api' }],
        },
      ],
    },
    socialLinks: [{ icon: 'github', link: REPO }],
    editLink: {
      pattern: `${REPO}/edit/main/docs/:path`,
      text: 'Edit this page on GitHub',
    },
    search: { provider: 'local' },
    footer: {
      message: 'Released under the MIT License.',
      copyright: 'Copyright © 2026 Er. Anil Kumar Thakur',
    },
  },
})
