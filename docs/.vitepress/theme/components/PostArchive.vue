<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'
import posts from '../../generated/posts.json'
import SiteAside from './SiteAside.vue'
const { params } = useData()
const visible = computed(() => posts.filter((item) => !item.hidden && (!params.value?.year || item.dateLabel.startsWith(params.value.month ? `${params.value.year}-${params.value.month}` : params.value.year))))
const years = computed(() => {
  const grouped = new Map()
  for (const post of visible.value) {
    const year = post.dateLabel.slice(0, 4)
    if (!grouped.has(year)) grouped.set(year, [])
    grouped.get(year).push(post)
  }
  return [...grouped.entries()]
})
</script>
<template>
  <div class="archive-page">
    <section class="page-banner archive-banner"><h1>归档</h1></section>
    <div class="archive-layout">
      <main class="archive-card">
        <h2>文章总览 - {{ visible.length }}</h2>
        <section v-for="[year, yearPosts] in years" :key="year" class="archive-year">
          <h3>{{ year }}</h3>
          <div v-for="post in yearPosts" :key="post.url" class="archive-item">
            <img v-if="post.cover" :src="post.cover" alt="" loading="lazy">
            <div><time>{{ post.dateLabel }}</time><a :href="post.url">{{ post.title }}</a></div>
          </div>
        </section>
      </main>
      <SiteAside />
    </div>
  </div>
</template>
