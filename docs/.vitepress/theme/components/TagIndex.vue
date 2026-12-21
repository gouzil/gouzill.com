<script setup>
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import posts from '../../generated/posts.json'
import { useData } from 'vitepress'

const { params } = useData()
const selected = ref(params.value?.tagName || '')
const colors = ['#2e259c', '#69a929', '#b24b0d', '#00a0a8', '#16b982', '#9d9d4d', '#359b59', '#7b8e8d', '#92911f', '#6d93a3']
const tags = computed(() => {
  const result = new Map()
  for (const post of posts.filter((item) => !item.hidden)) for (const tag of post.tags) {
    if (!result.has(tag)) result.set(tag, [])
    result.get(tag).push(post)
  }
  return [...result.entries()]
})
const selectedPosts = computed(() => tags.value.find(([tag]) => tag === selected.value)?.[1] || [])
function syncHash() {
  try { selected.value = window.location.hash ? decodeURIComponent(window.location.hash.slice(1)) : (params.value?.tagName || '') } catch { selected.value = '' }
}
onMounted(() => { syncHash(); window.addEventListener('hashchange', syncHash) })
onBeforeUnmount(() => window.removeEventListener('hashchange', syncHash))
</script>
<template>
  <div class="tag-index">
    <div class="tag-word-cloud" aria-label="标签词云">
      <a v-for="([tag, taggedPosts], index) in tags" :key="tag" :href="`/tags/#${encodeURIComponent(tag)}`"
        :style="{ color: colors[index % colors.length], fontSize: `${1 + Math.min(taggedPosts.length - 1, 3) * 0.35}rem` }">{{ tag }}</a>
    </div>
    <section v-if="selectedPosts.length" class="selected-tag-posts">
      <h2>{{ selected }}</h2>
      <ul><li v-for="post in selectedPosts" :key="post.url"><a :href="post.url">{{ post.title }}</a></li></ul>
    </section>
  </div>
</template>
