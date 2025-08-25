<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setPeriod" chart-id="setPeriod-chart" :code="data.js" />
</template>
