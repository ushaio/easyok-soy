<script lang="ts">
import { defineComponent, ref, onMounted, onUnmounted, watch } from "vue";
import { NCard } from "naive-ui";
import * as echarts from "echarts";

export default defineComponent({
  name: 'TrendChart',
  props: {
    timeframe: {
      type: String,
      default: '7d'
    }
  },
  emits: ['update:timeframe'],
  setup(props, { emit }) {
    // 图表实例引用
    let lineChart: echarts.ECharts | null = null;

    // 模拟数据 - 资产走势数据
    const getLineChartData = (period: string) => {
      // 生成不同周期的数据
      const data: any = {
        "7d": {
          xAxis: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
          series: [150, 160, 155, 170, 165, 180, 190],
        },
        "30d": {
          xAxis: Array.from({ length: 30 }, (_, i) => `${i + 1}日`),
          series: Array.from(
            { length: 30 },
            (_, i) => 200 + i * 2 + (Math.random() * 60 - 30)
          ),
        },
      };

      return data[period as keyof typeof data];
    };

    // 初始化折线图
    const initLineChart = () => {
      const chartDom = document.getElementById("line-chart");
      if (!chartDom) return;

      if (lineChart) lineChart.dispose();

      lineChart = echarts.init(chartDom);
      const data = getLineChartData(props.timeframe);

      // 设置图表选项
      lineChart.setOption({
        tooltip: {
          trigger: "axis",
        },
        grid: {
          left: "3%",
          right: "4%",
          bottom: "3%",
          containLabel: true,
        },
        xAxis: {
          type: "category",
          boundaryGap: false,
          data: data.xAxis,
          axisLine: {
            lineStyle: {
              color: "#ddd",
            },
          },
        },
        yAxis: {
          type: "value",
          axisLine: {
            lineStyle: {
              color: "#ddd",
            },
          },
        },
        series: [
          {
            data: data.series,
            type: "line",
            smooth: true,
            areaStyle: {
              color: {
                type: "linear",
                x: 0,
                y: 0,
                x2: 0,
                y2: 1,
                colorStops: [
                  {
                    offset: 0,
                    color: "rgba(51, 136, 255, 0.5)",
                  },
                  {
                    offset: 1,
                    color: "rgba(51, 136, 255, 0.1)",
                  },
                ],
              },
            },
            itemStyle: {
              color: "#3388ff",
            },
            lineStyle: {
              color: "#3388ff",
              width: 2,
            },
          },
        ],
      });
    };

    // 切换时间段
    const changeTimeframe = (value: string) => {
      emit('update:timeframe', value);
    };

    // 窗口调整大小处理
    const handleResize = () => {
      if (lineChart) lineChart.resize();
    };

    // 监听timeframe变化
    watch(() => props.timeframe, (newValue) => {
      if (lineChart) {
        const data = getLineChartData(newValue);
        lineChart.setOption({
          xAxis: { data: data.xAxis },
          series: [{ data: data.series }],
        });
      }
    });

    // 组件挂载
    onMounted(() => {
      // 延迟初始化图表
      setTimeout(() => {
        initLineChart();
        window.addEventListener("resize", handleResize);
      }, 300);
    });

    // 组件卸载
    onUnmounted(() => {
      window.removeEventListener("resize", handleResize);
      if (lineChart) {
        lineChart.dispose();
        lineChart = null;
      }
    });

    return {
      changeTimeframe
    };
  }
});
</script>

<template>
  <NCard
    class="chart-card income-trend-card"
    hoverable
    :bordered="false"
  >
    <template #header>
      <div class="card-header">
        <span>收益趋势</span>
        <div class="time-filters">
          <span
            :class="{ 'active-filter': timeframe === '7d' }"
            @click="changeTimeframe('7d')"
            >7天</span
          >
          <span
            :class="{ 'active-filter': timeframe === '30d' }"
            @click="changeTimeframe('30d')"
            >30天</span
          >
        </div>
      </div>
    </template>
    <div id="line-chart" class="chart"></div>
  </NCard>
</template>

<style scoped>
/* 图表区域样式 */
.chart-card {
  height: 280px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-filters {
  display: flex;
  gap: 8px;
}

.time-filters span {
  padding: 2px 8px;
  font-size: 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
}

.active-filter {
  background-color: rgba(51, 136, 255, 0.1);
  color: var(--primary-color);
}

.chart {
  height: 220px;
}
</style> 