<script setup>
import SiteAside from './SiteAside.vue'
import TagIndex from './TagIndex.vue'
</script>
<template>
  <div class="tag-page">
    <section class="page-banner"><h1>tags</h1></section>
    <div class="archive-layout">
      <main class="tag-card"><TagIndex /></main>
      <SiteAside />
    </div>
  </div>
</template>
