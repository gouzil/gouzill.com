<script setup>
import { onMounted } from 'vue'
import { siteConfig } from '../site-config'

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
  if (!siteConfig.live2d.enabled || window.matchMedia('(max-width: 768px)').matches) return
  try {
    await loadScript('https://cdn.jsdelivr.net/npm/live2d-widget@3.x/lib/L2Dwidget.min.js')
    window.L2Dwidget?.init({
      model: { jsonPath: siteConfig.live2d.model, scale: 1 },
      display: { position: 'right', width: 150, height: 300, hOffset: 60, vOffset: -50 },
      mobile: { show: false, scale: 0.5 },
      react: { opacityDefault: 0.85, opacityOnHover: 1 },
    })
  } catch (error) {
    console.warn('[Live2DWidget] failed to load widget', error)
  }
})
</script>
<template><span class="live2d-widget-host" aria-hidden="true" /></template>
