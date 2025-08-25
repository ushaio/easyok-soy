<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="resetData" chart-id="resetData-chart" :code="data.js" />
</template>
