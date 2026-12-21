<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'

import { siteConfig } from '../site-config'

const fallback = siteConfig.site.tagline
const displayed = ref('')
const source = ref('')
const currentSource = ref('')
const typingMs = 70
let rotationTimer
let typingTimer

function typeText(value) {
  if (typingTimer) window.clearInterval(typingTimer)
  displayed.value = ''
  source.value = ''
  let index = 0
  typingTimer = window.setInterval(() => {
    displayed.value += value[index++]
    if (index >= value.length) {
      window.clearInterval(typingTimer)
      typingTimer = undefined
      source.value = currentSource.value
    }
  }, typingMs)
}

async function loadSentence() {
  let sentence = fallback
  currentSource.value = ''
  try {
    const response = await fetch('https://v1.hitokoto.cn/?c=a&c=b&c=c&c=d&c=i&c=k&c=l&encode=json', { headers: { Accept: 'application/json' } })
    if (!response.ok) throw new Error(`Hitokoto ${response.status}`)
    const data = await response.json()
    sentence = data.hitokoto || fallback
    currentSource.value = data.from || ''
  } catch (error) {
    console.warn('[Hitokoto] using fallback text', error)
  }
  typeText(sentence)
}

onMounted(() => {
  loadSentence()
  // Butterfly's one-liner keeps changing; refresh every 10 seconds.
  rotationTimer = window.setInterval(loadSentence, 10000)
})

onBeforeUnmount(() => {
  if (rotationTimer) window.clearInterval(rotationTimer)
  if (typingTimer) window.clearInterval(typingTimer)
})
</script>
<template>
  <p class="hitokoto-text"><span>{{ displayed }}</span><span class="hitokoto-cursor" aria-hidden="true">|</span><small v-if="source"> —— {{ source }}</small></p>
</template>
