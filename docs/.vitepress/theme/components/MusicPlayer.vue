<script setup>
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { siteConfig } from '../site-config'

const host = ref(null)
let playerElement
let styleElement

function loadScript(src) {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`)
    if (existing?.dataset.loaded === 'true') return resolve()
    if (existing) {
      existing.addEventListener('load', resolve, { once: true })
      existing.addEventListener('error', reject, { once: true })
      return
    }
    const script = document.createElement('script')
    script.src = src
    script.onload = () => { script.dataset.loaded = 'true'; resolve() }
    script.onerror = reject
    document.head.appendChild(script)
  })
}

onMounted(async () => {
  if (!siteConfig.music.enabled || !host.value) return
  styleElement = document.createElement('link')
  styleElement.rel = 'stylesheet'
  styleElement.href = 'https://cdn.jsdelivr.net/npm/aplayer@1.10.1/dist/APlayer.min.css'
  document.head.appendChild(styleElement)
  try {
    await loadScript('https://cdn.jsdelivr.net/npm/aplayer@1.10.1/dist/APlayer.min.js')
    window.meting_api = siteConfig.music.api
    await loadScript('https://cdn.jsdelivr.net/npm/meting@2.0.1/dist/Meting.min.js')
    playerElement = document.createElement('meting-js')
    for (const [key, value] of Object.entries(siteConfig.music)) {
      if (!['enabled', 'api'].includes(key)) playerElement.setAttribute(key, value)
    }
    playerElement.setAttribute('fixed', 'true')
    playerElement.setAttribute('mini', 'true')
    playerElement.setAttribute('list-folded', 'true')
    host.value.appendChild(playerElement)
  } catch (error) {
    console.warn('[MusicPlayer] failed to load APlayer', error)
  }
})

onBeforeUnmount(() => {
  playerElement?.remove()
  styleElement?.remove()
})
</script>
<template><div ref="host" class="music-player-host" aria-label="音乐播放器" /></template>
