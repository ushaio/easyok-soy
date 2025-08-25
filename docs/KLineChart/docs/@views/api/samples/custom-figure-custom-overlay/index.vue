<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="custom-figure-custom-overlay" chart-id="custom-figure-custom-overlay-chart" :code="data.js" />
</template>
