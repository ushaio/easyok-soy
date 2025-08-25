<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setRightMinVisibleBarCount" chart-id="setRightMinVisibleBarCount-chart" :code="data.js" />
</template>
