<script>
import { dispose, init, registerLocale } from 'klinecharts';
import generatedDataList from '../generatedDataList';
import Layout from '../Layout.vue';

registerLocale('zh-HK', {
  time: '時間：',
  open: '開：',
  high: '高：',
  low: '低：',
  close: '收：',
  volume: '成交量：'
});

export default {
  name: 'ChartLanguage',
  components: { Layout },
  mounted() {
    this.chart = init('language-k-line');
    this.chart.applyNewData(generatedDataList());
  },
  unmounted() {
    dispose('language-k-line');
  },
  methods: {
    setLanguage(language) {
      this.chart.setLocale(language);
    }
  }
};
</script>

<template>
  <Layout title="多语言">
    <div id="language-k-line" class="k-line-chart" />
    <div class="k-line-chart-menu-container">
      <button @click="setLanguage('zh-CN')">简体中文</button>
      <button @click="setLanguage('zh-HK')">繁體中文</button>
      <button @click="setLanguage('en-US')">English</button>
    </div>
  </Layout>
</template>
