<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="isZoomEnabled" chart-id="isZoomEnabled-chart" :code="data.js" />
</template>
