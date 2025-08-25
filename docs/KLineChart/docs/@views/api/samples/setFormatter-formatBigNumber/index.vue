<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setFormatter-formatBigNumber" chart-id="setFormatter-formatBigNumber-chart" :code="data.js" />
</template>
