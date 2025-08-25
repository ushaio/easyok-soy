<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview chart-id="convertFromPixel-chart" title="convertFromPixel" :code="data.js" />
</template>
