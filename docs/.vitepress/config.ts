import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'Hi,gouzi',
  description: '哪有什么岁月静好，只是有人为你负重前行',
  lang: 'zh-CN',
  cleanUrls: true,
  scrollOffset: { selector: ['.VPLocalNav:not(.empty)', '.VPNav'], padding: 16 },
  lastUpdated: true,
  head: [
    ['link', { rel: 'icon', href: 'https://avatars.githubusercontent.com/u/66515297?v=4' }],
    ['link', { rel: 'alternate', type: 'application/atom+xml', title: 'Atom feed', href: '/atom.xml' }],
  ],
  themeConfig: {
    siteTitle: 'Hi,gouzi',
    logo: 'https://avatars.githubusercontent.com/u/66515297?v=4',
    nav: [
      { text: '首页', link: '/' },
      { text: '归档', link: '/archive' },
      { text: '标签', link: '/tags' },
      { text: '分类', link: '/categories/' },
      { text: '关于', link: '/about/' },
      { text: 'RSS', link: '/atom.xml' },
    ],
    search: { provider: 'local' },
    outline: { level: [2, 3], label: '目录' },
    returnToTopLabel: '返回顶部',
    socialLinks: [{ icon: 'github', link: 'https://github.com/gouzil/gouzill.com' }],
  },
})
