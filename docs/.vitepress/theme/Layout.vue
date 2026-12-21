<script setup>
import DefaultTheme from 'vitepress/theme'
import { useData } from 'vitepress'
import Comments from './components/Comments.vue'
import MusicPlayer from './components/MusicPlayer.vue'
import Live2DWidget from './components/Live2DWidget.vue'
import ArticleHeader from './components/ArticleHeader.vue'
import PageHeader from './components/PageHeader.vue'
import SiteAside from './components/SiteAside.vue'
import SiteFooter from './components/SiteFooter.vue'

const { Layout } = DefaultTheme
const { frontmatter } = useData()
</script>
<template>
  <Layout>
    <template #aside-top>
      <SiteAside />
    </template>
    <template #doc-before>
      <ArticleHeader v-if="frontmatter.date" />
      <PageHeader v-else />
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
