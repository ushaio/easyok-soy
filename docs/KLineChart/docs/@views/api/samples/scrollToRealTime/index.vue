<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="scrollToRealTime" chart-id="scrollToRealTime-chart" :code="data.js" />
</template>
