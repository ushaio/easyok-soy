<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="custom-indicator-draw" chart-id="custom-indicator-draw-chart" :code="data.js" />
</template>
