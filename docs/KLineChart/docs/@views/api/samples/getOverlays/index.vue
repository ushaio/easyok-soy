<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getOverlays" chart-id="getOverlays-chart" :code="data.js" />
</template>
