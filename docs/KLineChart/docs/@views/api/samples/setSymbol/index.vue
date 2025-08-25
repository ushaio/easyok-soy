<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setSymbol" chart-id="setSymbol-chart" :code="data.js" />
</template>
