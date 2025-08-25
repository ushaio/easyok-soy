<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getDecimalFold" chart-id="getDecimalFold-chart" :code="data.js" />
</template>
