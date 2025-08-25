<script setup>
import ChartPreview from '../../../../@components/ChartPreview.vue';
import { data } from './index.data';
</script>

<template>
  <ChartPreview title="getSupportedLocales" :hidden-chart="true" :code="data.js" />
</template>
