<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="setLocale-extension" chart-id="setLocale-extension-chart" :code="data.js" />
</template>
