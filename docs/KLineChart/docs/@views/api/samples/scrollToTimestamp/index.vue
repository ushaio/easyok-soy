<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="scrollToTimestamp" chart-id="scrollToTimestamp-chart" :code="data.js" />
</template>
