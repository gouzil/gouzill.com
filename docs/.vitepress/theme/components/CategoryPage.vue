<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useData } from 'vitepress'
import posts from '../../generated/posts.json'
import SiteAside from './SiteAside.vue'

const { params } = useData()
const selected = ref(params.value?.categoryPath || '')
const categories = computed(() => {
  const result = new Map()
  for (const post of posts.filter((item) => !item.hidden)) {
    post.categories.forEach((category, index) => {
      const path = post.categories.slice(0, index + 1).join('/')
      if (!result.has(path)) result.set(path, { name: category, depth: index, posts: [] })
      result.get(path).posts.push(post)
    })
  }
  return [...result.entries()]
})
const selectedPosts = computed(() => categories.value.find(([path, category]) => path === selected.value || category.name === selected.value)?.[1].posts || [])
function syncHash() {
  try { selected.value = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : (params.value?.categoryPath || '') } catch { selected.value = '' }
}
onMounted(() => { syncHash(); window.addEventListener('hashchange', syncHash) })
onBeforeUnmount(() => window.removeEventListener('hashchange', syncHash))
</script>
<template>
  <div class="category-page">
    <section class="page-banner"><h1>分类</h1></section>
    <div class="archive-layout">
      <main class="tag-card category-card">
        <h2>分类 - {{ categories.length }}</h2>
        <ul class="category-list">
          <li v-for="[path, category] in categories" :key="path" :style="{ marginLeft: `${category.depth * 1.5}em` }">
            <a :href="`/categories/#${encodeURIComponent(path)}`">{{ category.name }}</a> <span>{{ category.posts.length }}</span>
          </li>
        </ul>
        <section v-if="selectedPosts.length" class="selected-tag-posts">
          <h2>{{ selected.split('/').at(-1) }}</h2>
          <ul><li v-for="post in selectedPosts" :key="post.url"><a :href="post.url">{{ post.title }}</a></li></ul>
        </section>
      </main>
      <SiteAside />
    </div>
  </div>
</template>
