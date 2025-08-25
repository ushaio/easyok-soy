<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getDataList" chart-id="getDataList-chart" :code="data.js" />
</template>
