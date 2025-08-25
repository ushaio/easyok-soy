<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setPaneOptions-state" chart-id="setPaneOptions-state-chart" :code="data.js" />
</template>
