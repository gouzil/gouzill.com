<script setup>
import posts from '../../generated/posts.json'
import SiteAside from './SiteAside.vue'
import Hitokoto from './Hitokoto.vue'
import { siteConfig } from '../site-config'
const visible = posts.filter((post) => !post.hidden)
const fallbackCover = 'https://fastly.jsdelivr.net/gh/jerryc127/CDN@latest/cover/default_bg.png'
</script>
<template>
  <div class="home-page">
    <section class="home-banner">
      <h1>{{ siteConfig.site.title }}</h1>
      <Hitokoto />
      <a href="#home-content" class="banner-down" aria-label="查看文章">⌄</a>
    </section>
    <div id="home-content" class="home-layout">
      <main class="home-posts">
        <article v-for="post in visible" :key="post.url" class="home-post-card">
          <a class="post-cover-link" :href="post.url"><img :src="post.cover || fallbackCover" :alt="post.title" loading="lazy"></a>
          <div class="post-card-body">
            <h2><a :href="post.url">{{ post.title }}</a></h2>
            <div class="post-card-meta">
              <span class="post-meta-group"><i class="fa-regular fa-calendar-days" aria-hidden="true"></i> 发表于 <time :datetime="post.date">{{ post.dateLabel }}</time></span>
              <span v-if="post.categories.length" class="post-meta-group">
                <span class="post-meta-separator" aria-hidden="true">|</span>
                <template v-for="(category, index) in post.categories" :key="category">
                  <i v-if="index" class="fa-solid fa-angle-right post-meta-between" aria-hidden="true"></i>
                  <i class="fa-solid fa-inbox" aria-hidden="true"></i> <a :href="`/categories/#${encodeURIComponent(post.categories.slice(0, index + 1).join('/'))}`">{{ category }}</a>
                </template>
              </span>
              <span v-if="post.tags.length" class="post-meta-group">
                <span class="post-meta-separator" aria-hidden="true">|</span>
                <template v-for="(tag, index) in post.tags" :key="tag">
                  <span v-if="index" class="post-meta-between" aria-hidden="true"> · </span>
                  <i class="fa-solid fa-tag" aria-hidden="true"></i>
                  <a :href="`/tags#${encodeURIComponent(tag)}`">{{ tag }}</a>
                </template>
              </span>
            </div>
            <p>{{ post.description }}</p>
          </div>
        </article>
      </main>
      <SiteAside />
    </div>
  </div>
</template>
