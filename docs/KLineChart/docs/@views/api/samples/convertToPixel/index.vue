<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="convertToPixel" chart-id="convertToPixel-chart" :code="data.js" />
</template>
