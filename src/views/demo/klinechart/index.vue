<template>
  <div
    class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto"
  >
    <NCard style="height: 500px;">
      <div
        id="custom-theme-k-line"
        class="k-line-chart"
        v-bind:style="{ backgroundColor: theme === 'dark' ? '#1f2126' : '' }"
      />
      <div id="y-axis-k-line" class="k-line-chart" />
    </NCard>
  </div>
</template>

<script>
// klinecharts v10版本导入方式未变
import { dispose, init } from "klinecharts";
import generatedDataList from "./generatedDataList";

export default {
  name: "ChartTheme",
  data: function () {
    return {
      types: [
        { key: "normal", text: "线性轴" },
        { key: "percentage", text: "百分比轴" },
        { key: "log", text: "对数轴" },
      ],
    };
  },
  mounted: function () {
    this.chart = init("y-axis-k-line");
    this.chart.applyNewData(generatedDataList());
  },
  methods: {
    setYAxisType: function (type) {
      this.chart.setStyles({
        yAxis: { type },
      });
    },
  },
  unmounted: function () {
    dispose("y-axis-k-line");
  },
};
</script>

<style lang="scss">

</style>