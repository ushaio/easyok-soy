<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getLocale" chart-id="getLocale-chart" :code="data.js" />
</template>
