<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="resize" chart-id="resize-chart" :code="data.js" />
</template>
