<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setDecimalFold-threshold" chart-id="setDecimalFold-threshold-chart" :code="data.js" />
</template>
