<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getBarSpace" chart-id="getBarSpace-chart" :code="data.js" />
</template>
