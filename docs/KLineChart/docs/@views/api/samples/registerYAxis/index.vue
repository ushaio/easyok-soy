<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="custom-y-axis-basic" chart-id="custom-y-axis-basic-chart" :code="data.js" />
</template>
