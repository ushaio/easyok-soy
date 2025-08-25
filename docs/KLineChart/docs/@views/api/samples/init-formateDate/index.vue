<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="init-formatDate" chart-id="init-formatDate-chart" :code="data.js" />
</template>
