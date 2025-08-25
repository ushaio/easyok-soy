<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getSize" chart-id="getSize-chart" :code="data.js" />
</template>
