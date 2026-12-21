<script setup>
import { onMounted, ref } from 'vue'
import { siteConfig } from '../site-config'

const host = ref(null)
function loadScript(src) {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.src = src
    script.onload = resolve
    script.onerror = reject
    document.head.appendChild(script)
  })
}

onMounted(async () => {
  const config = siteConfig.comments
  if (!host.value || config.provider !== 'disqusjs' || !config.shortname) return
  try {
    await loadScript('https://cdn.jsdelivr.net/npm/disqusjs@3/dist/disqusjs.es2015.umd.min.js')
    const css = document.createElement('link')
    css.rel = 'stylesheet'
    css.href = 'https://cdn.jsdelivr.net/npm/disqusjs@3/dist/browser/styles/disqusjs.css'
    document.head.appendChild(css)
    const container = document.createElement('div')
    container.id = 'disqusjs'
    host.value.appendChild(container)
    // DisqusJS exposes a browser global after its UMD script loads.
    window.disqusjs = new window.DisqusJS({
      shortname: config.shortname,
      apikey: config.apikey,
      siteUrl: window.location.href,
      identifier: window.location.pathname,
      url: window.location.href,
      title: document.title,
    })
  } catch (error) {
    console.warn('[Comments] failed to load DisqusJS', error)
  }
})
</script>
<template><section v-if="siteConfig.comments.shortname" ref="host" class="comments" aria-label="评论" /></template>
