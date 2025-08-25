<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="init-timezone" chart-id="init-timezone-chart" :code="data.js" />
</template>
