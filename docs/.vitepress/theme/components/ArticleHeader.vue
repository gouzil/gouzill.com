<script setup>
import { computed } from 'vue'
import { useData } from 'vitepress'

const { frontmatter } = useData()
const post = computed(() => frontmatter.value.date && frontmatter.value.title)
const dateLabel = computed(() => {
  if (!frontmatter.value.date) return ''
  return String(frontmatter.value.date).slice(0, 10)
})
const tags = computed(() => Array.isArray(frontmatter.value.tags) ? frontmatter.value.tags : [])
const categories = computed(() => Array.isArray(frontmatter.value.categories) ? frontmatter.value.categories : [])
</script>
<template>
  <header v-if="post" class="article-header page-banner" :style="frontmatter.cover ? { '--article-cover': `url(${frontmatter.cover})` } : {}">
    <img v-if="frontmatter.cover" class="article-cover" :src="frontmatter.cover" alt="" loading="lazy">
    <h1>{{ frontmatter.title }}</h1>
    <div class="article-meta">
      <time :datetime="String(frontmatter.date)">{{ dateLabel }}</time>
      <span v-if="categories.length">分类：<template v-for="(category, index) in categories" :key="index"><span v-if="index"> / </span><a :href="`/categories/#${encodeURIComponent(categories.slice(0, index + 1).join('/'))}`">{{ category }}</a></template></span>
      <span v-if="tags.length" class="article-tags">
        标签：<a v-for="tag in tags" :key="tag" :href="`/tags#${encodeURIComponent(tag)}`">{{ tag }}</a>
      </span>
    </div>
    <p v-if="frontmatter.description" class="article-description">{{ frontmatter.description }}</p>
  </header>
</template>
