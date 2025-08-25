<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="custom-overlay-basic" chart-id="custom-overlay-basic-chart" :code="data.js" />
</template>
