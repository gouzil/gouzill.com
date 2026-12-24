<script setup>
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import { onMounted, onBeforeUnmount, watch } from 'vue'
import mediumZoom from 'medium-zoom'
import Comments from './components/Comments.vue'
import MusicPlayer from './components/MusicPlayer.vue'
import Live2DWidget from './components/Live2DWidget.vue'
import ArticleHeader from './components/ArticleHeader.vue'
import PageHeader from './components/PageHeader.vue'
import SiteAside from './components/SiteAside.vue'
import SiteFooter from './components/SiteFooter.vue'

const { Layout } = DefaultTheme
const { frontmatter, page } = useData()

let readingKey = null
let restoreFrame
let imageZoom

function zoomWithKeyboard(event) {
  if ((event.key === 'Enter' || event.key === ' ') && imageZoom.getImages().includes(event.target)) {
    event.preventDefault()
    imageZoom.toggle({ target: event.target })
  }
}

function saveReadingPosition() {
  if (!readingKey) return
  try {
    localStorage.setItem(readingKey, String(window.scrollY))
  } catch {
    // Reading still works when browser storage is unavailable.
  }
}

onMounted(() => {
  imageZoom = mediumZoom({ margin: 24, background: 'var(--vp-c-bg)' })
  document.addEventListener('keydown', zoomWithKeyboard)
  watch(() => page.value.relativePath, (path) => {
    imageZoom.detach()
    readingKey = null
    cancelAnimationFrame(restoreFrame)
    if (!frontmatter.value.date) return

    const images = document.querySelectorAll('.VPDoc .vp-doc img:not(a img)')
    for (const image of images) {
      image.tabIndex = 0
      image.setAttribute('role', 'button')
      if (!image.alt) image.setAttribute('aria-label', '放大图片')
    }
    imageZoom.attach(images)

    const key = `reading-position:${path}`
    // Wait for VitePress to finish scrolling to the new page.
    restoreFrame = requestAnimationFrame(() => {
      if (!window.location.hash) {
        try {
          const position = Number(localStorage.getItem(key))
          if (Number.isFinite(position) && position > 0) {
            window.scrollTo(0, position)
          }
        } catch {
          // Browser storage may be disabled.
        }
      }
      readingKey = key
    })
  }, { immediate: true, flush: 'post' })

  window.addEventListener('scroll', saveReadingPosition, { passive: true })
  window.addEventListener('pagehide', saveReadingPosition)
})

onBeforeUnmount(() => {
  imageZoom?.detach()
  document.removeEventListener('keydown', zoomWithKeyboard)
  cancelAnimationFrame(restoreFrame)
  window.removeEventListener('scroll', saveReadingPosition)
  window.removeEventListener('pagehide', saveReadingPosition)
})
</script>
<template>
  <Layout>
    <template #aside-top>
      <SiteAside />
    </template>
    <template #doc-top>
      <ArticleHeader v-if="frontmatter.date" />
    </template>
    <template #doc-before>
      <PageHeader v-if="!frontmatter.date" />
    </template>
    <template #doc-after>
      <Comments v-if="frontmatter.comments !== false" />
    </template>
    <template #layout-bottom>
      <SiteFooter />
      <MusicPlayer />
      <Live2DWidget />
    </template>
  </Layout>
</template>
