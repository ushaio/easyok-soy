<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="scrollByDistance" chart-id="scrollByDistance-chart" :code="data.js" />
</template>
