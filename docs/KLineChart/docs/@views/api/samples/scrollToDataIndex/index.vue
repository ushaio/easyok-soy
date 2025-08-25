<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="scrollToDataIndex" chart-id="scrollToDataIndex-chart" :code="data.js" />
</template>
