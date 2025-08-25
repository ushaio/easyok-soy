<script>
import { dispose, init } from 'klinecharts';
import generatedDataList from '../generatedDataList';
import Layout from '../Layout.vue';

export default {
  name: 'ChartTheme',
  components: { Layout },
  data() {
    return {
      theme: 'light'
    };
  },
  mounted() {
    this.chart = init('custom-theme-k-line');
    this.chart.applyNewData(generatedDataList());
  },
  unmounted() {
    dispose('custom-theme-k-line');
  },
  methods: {
    setTheme(theme) {
      this.theme = theme;
      this.chart.setStyles(theme);
    }
  }
};
</script>

<template>
  <Layout title="主题">
    <div
      id="custom-theme-k-line"
      class="k-line-chart"
      :style="{ backgroundColor: theme === 'dark' ? '#1f2126' : '' }"
    />
    <div class="k-line-chart-menu-container">
      <button @click="setTheme('dark')">深色</button>
      <button @click="setTheme('light')">浅色</button>
    </div>
  </Layout>
</template>
