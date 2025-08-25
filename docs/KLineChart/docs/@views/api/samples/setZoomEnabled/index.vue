<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setZoomEnabled" chart-id="setZoomEnabled-chart" :code="data.js" />
</template>
