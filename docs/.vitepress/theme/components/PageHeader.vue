<script setup>
import { useData } from 'vitepress'
const { page } = useData()
</script>
<template>
  <header class="page-banner generic-page-banner"><h1>{{ page.title }}</h1></header>
</template>
