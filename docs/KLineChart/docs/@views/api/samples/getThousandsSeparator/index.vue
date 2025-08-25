<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getThousandsSeparator" chart-id="getThousandsSeparator-chart" :code="data.js" />
</template>
