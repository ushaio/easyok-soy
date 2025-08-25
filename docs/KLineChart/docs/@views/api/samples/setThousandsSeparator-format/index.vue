<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setThousandsSeparator-format" chart-id="setThousandsSeparator-format-chart" :code="data.js" />
</template>
