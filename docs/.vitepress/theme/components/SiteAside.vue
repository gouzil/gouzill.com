<script setup>
import { computed } from 'vue'
import posts from '../../generated/posts.json'
import { siteConfig } from '../site-config'

const visible = computed(() => posts.filter((post) => !post.hidden))
const tags = computed(() => {
  const map = new Map()
  for (const post of visible.value) for (const tag of post.tags) map.set(tag, (map.get(tag) || 0) + 1)
  return [...map.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], 'zh-CN'))
})
const categories = computed(() => {
  const map = new Map()
  for (const post of visible.value) for (const category of post.categories) map.set(category, (map.get(category) || 0) + 1)
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b, 'zh-CN'))
})
const archives = computed(() => {
  const map = new Map()
  for (const post of visible.value) {
    const month = post.dateLabel.slice(0, 7)
    map.set(month, (map.get(month) || 0) + 1)
  }
  return [...map.entries()].sort(([a], [b]) => b.localeCompare(a))
})
</script>
<template>
  <aside class="site-aside">
    <section class="author-card">
      <img class="author-avatar" :src="siteConfig.site.avatar" :alt="siteConfig.site.title">
      <h2>{{ siteConfig.site.title }}</h2>
      <p>{{ siteConfig.site.tagline }}</p>
      <div class="author-stats">
        <a href="/archive"><span>文章</span><strong>{{ visible.length }}</strong></a>
        <a href="/tags"><span>标签</span><strong>{{ tags.length }}</strong></a>
        <a href="/categories/"><span>分类</span><strong>{{ categories.length }}</strong></a>
      </div>
      <a class="follow-button" :href="siteConfig.site.followUrl" target="_blank" rel="noreferrer"><i class="fa-brands fa-github"></i>&nbsp; {{ siteConfig.site.followText }}</a>
      <div class="author-links">
        <a v-for="item in siteConfig.social" :key="item.href" :href="item.href" :aria-label="item.label" target="_blank" rel="noreferrer"><i :class="item.icon === 'github' ? 'fa-brands fa-github' : item.icon === 'mail' ? 'fa-solid fa-envelope' : item.icon === 'music' ? 'fa-solid fa-compact-disc' : item.icon === 'sitemap' ? 'fa-solid fa-sitemap' : 'fa-solid fa-rss'"></i></a>
      </div>
    </section>
    <section class="announcement-card"><h3><i class="fa-solid fa-bullhorn"></i> 公告</h3><p>{{ siteConfig.site.announcement }}</p></section>
    <section class="aside-list-card">
      <h3><i class="fa-solid fa-clock"></i> 最近文章</h3>
      <a v-for="post in visible.slice(0, 5)" :key="post.url" :href="post.url">{{ post.title }}</a>
    </section>
    <section class="aside-list-card">
      <h3><i class="fa-solid fa-folder-open"></i> 分类</h3>
      <a v-for="[category, count] in categories" :key="category" :href="`/categories/#${encodeURIComponent(category)}`">{{ category }} <span>{{ count }}</span></a>
    </section>
    <section class="aside-list-card tag-cloud">
      <h3><i class="fa-solid fa-tags"></i> 标签</h3>
      <a v-for="[tag, count] in tags" :key="tag" :href="`/tags#${encodeURIComponent(tag)}`">{{ tag }} <span>{{ count }}</span></a>
    </section>
    <section class="aside-list-card">
      <h3><i class="fa-solid fa-calendar-days"></i> 归档</h3>
      <a v-for="[month, count] in archives" :key="month" href="/archive">{{ month }} <span>{{ count }}</span></a>
    </section>
    <section class="aside-list-card web-info">
      <h3><i class="fa-solid fa-chart-line"></i> 站点信息</h3>
      <p>文章：{{ visible.length }}</p><p>最后更新：{{ visible[0]?.dateLabel }}</p>
    </section>
  </aside>
</template>
