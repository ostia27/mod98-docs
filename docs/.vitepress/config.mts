import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Mod98',
  description: 'Modding API for Desktop Survivors 98',
  base: process.env.DOCS_BASE ?? '/',
  themeConfig: {
    nav: [
      { text: 'Guide', link: '/guide/install' },
      { text: 'API', link: '/api/api' },
    ],
    sidebar: {
      '/guide/': [
        {
          text: 'Getting started',
          items: [
            { text: 'Install', link: '/guide/install' },
            { text: 'Your first mod', link: '/guide/first-mod' },
            { text: 'When to call', link: '/guide/lifecycle' },
          ],
        },
        {
          text: 'Modding',
          items: [
            { text: 'Content', link: '/guide/content' },
            { text: 'Zones', link: '/guide/zones' },
            { text: 'Rooms', link: '/guide/rooms' },
            { text: 'Enemies', link: '/guide/enemies' },
            { text: 'Waves', link: '/guide/waves' },
            { text: 'Cursors', link: '/guide/cursors' },
            { text: 'Packs', link: '/guide/packs' },
            { text: 'Assets', link: '/guide/assets' },
            { text: 'Effects', link: '/guide/effects' },
            { text: 'Run state', link: '/guide/run-state' },
            { text: 'Events', link: '/guide/events' },
          ],
        },
        { text: 'Troubleshooting', link: '/guide/troubleshooting' },
      ],
      '/api/': [
        {
          text: 'Reference',
          items: [
            { text: 'Api', link: '/api/api' },
            { text: 'Events', link: '/api/events' },
          ],
        },
      ],
    },
    search: { provider: 'local' },
    outline: { level: [2, 3] },
  },
})
