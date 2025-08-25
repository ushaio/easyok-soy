<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="init-locale-built-in" chart-id="init-locale-built-in-chart" :code="data.js" />
</template>
