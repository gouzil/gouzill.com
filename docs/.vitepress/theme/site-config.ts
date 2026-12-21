export const siteConfig = {
  site: {
    title: 'Hi,gouzi',
    tagline: '哪有什么岁月静好，只是有人为你负重前行',
    avatar: 'https://avatars.githubusercontent.com/u/66515297?v=4',
    followText: 'Follow Me',
    followUrl: 'https://github.com/gouzil',
    announcement: '啊吧啊吧',
  },
  footer: {
    since: 2020,
    year: 2024,
    author: 'gouzi',
    textBeforeLink: 'Hi, welcome to my ',
    linkText: 'blog',
    linkUrl: 'https://gouzill.com/',
    textAfterLink: '!',
  },
  layout: {
    heroHeight: 400,
    contentMaxWidth: 1170,
    asideWidth: 290,
    homeCardHeight: 235,
    navHeight: 64,
  },
  typography: {
    fontFamily: `-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Helvetica Neue', Lato, Roboto, 'PingFang SC', 'Microsoft YaHei', sans-serif`,
  },
  social: [
    { icon: 'github', label: 'Github', href: 'https://github.com/gouzil' },
    { icon: 'mail', label: 'Email', href: 'mailto:gouzill@163.com' },
    { icon: 'music', label: '网易云音乐', href: 'https://music.163.com/#/user/home?id=436123801' },
    { icon: 'sitemap', label: '站点地图', href: '/sitemap.xml' },
    { icon: 'rss', label: 'RSS 订阅', href: '/atom.xml' },
  ],
  music: {
    enabled: true,
    server: 'netease',
    type: 'playlist',
    id: '7663037065',
    api: 'https://api.injahow.cn/meting/?server=:server&type=:type&id=:id&r=:r',
  },
  live2d: {
    enabled: true,
    model: 'https://cdn.jsdelivr.net/npm/live2d-widget-model-hijiki@1.0.5/assets/hijiki.model.json',
  },
  comments: {
    provider: 'disqusjs',
    shortname: '',
    apikey: '',
  },
}
