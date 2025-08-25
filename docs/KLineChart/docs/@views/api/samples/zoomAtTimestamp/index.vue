<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="zoomAtTimestamp" chart-id="zoomAtTimestamp-chart" :code="data.js" />
</template>
