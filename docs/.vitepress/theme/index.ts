import DefaultTheme from 'vitepress/theme'
import PostArchive from './components/PostArchive.vue'
import TagIndex from './components/TagIndex.vue'
import HomePage from './components/HomePage.vue'
import TagPage from './components/TagPage.vue'
import CategoryPage from './components/CategoryPage.vue'
import Layout from './Layout.vue'
import '@fortawesome/fontawesome-free/css/all.min.css'
import './custom.css'
import { siteConfig } from './site-config'

export default {
  extends: DefaultTheme,
  Layout,
  enhanceApp({ app }) {
    if (typeof document !== 'undefined') {
      const root = document.documentElement
      root.style.setProperty('--site-font-family', siteConfig.typography.fontFamily)
      root.style.setProperty('--site-hero-height', `${siteConfig.layout.heroHeight}px`)
      root.style.setProperty('--site-content-width', `${siteConfig.layout.contentMaxWidth}px`)
      root.style.setProperty('--site-aside-width', `${siteConfig.layout.asideWidth}px`)
      root.style.setProperty('--site-card-height', `${siteConfig.layout.homeCardHeight}px`)
    }
    app.component('PostArchive', PostArchive)
    app.component('TagIndex', TagIndex)
    app.component('HomePage', HomePage)
    app.component('TagPage', TagPage)
    app.component('CategoryPage', CategoryPage)
  },
}
