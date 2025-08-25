<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="overrideIndicator-basic" chart-id="overrideIndicator-basic-chart" :code="data.js" />
</template>
