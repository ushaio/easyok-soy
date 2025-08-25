<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setPaneOptions-dragEnabled" chart-id="setPaneOptions-dragEnabled-chart" :code="data.js" />
</template>
