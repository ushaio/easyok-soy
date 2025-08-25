<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="zoomAtDataIndex" chart-id="zoomAtDataIndex-chart" :code="data.js" />
</template>
