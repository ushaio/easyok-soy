<script setup>
import { useData } from 'vitepress';
import { defineAsyncComponent, onMounted } from 'vue';
import { data } from './index.data.js';
const Chart = defineAsyncComponent(() => import('../Chart.vue'));
const { title } = useData();
</script>

<template>
  <Chart :js="data.js" :html="data.html" :css="data.css" :title="title" />
</template>
