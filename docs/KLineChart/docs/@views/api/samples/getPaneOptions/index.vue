<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getPaneOptions" chart-id="getPaneOptions-chart" :code="data.js" />
</template>
