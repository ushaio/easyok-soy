<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="zoomAtCoordinate" chart-id="zoomAtCoordinate-chart" :code="data.js" />
</template>
