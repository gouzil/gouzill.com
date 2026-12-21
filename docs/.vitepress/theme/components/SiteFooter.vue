<script setup>
import { siteConfig } from '../site-config'
const footer = siteConfig.footer
</script>
<template>
  <footer class="site-footer">
    <div>©{{ footer.since }} - {{ footer.year }} By {{ footer.author }}</div>
    <div>{{ footer.textBeforeLink }}<a :href="footer.linkUrl" target="_blank" rel="noopener">{{ footer.linkText }}</a>{{ footer.textAfterLink }}</div>
  </footer>
</template>
