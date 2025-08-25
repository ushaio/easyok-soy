<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getConvertPictureUrl" chart-id="getConvertPictureUrl-chart" :code="data.js" />
</template>
