<script lang="ts">
import { defineComponent, ref, onMounted, onUnmounted, watch } from "vue";
import { NCard } from "naive-ui";
import * as echarts from "echarts";

export default defineComponent({
  name: 'DistributionChart',
  props: {
    portfolioType: {
      type: String,
      default: 'all'
    }
  },
  emits: ['update:portfolioType'],
  setup(props, { emit }) {
    // 图表实例引用
    let pieChart: echarts.ECharts | null = null;

    // 模拟数据 - 资产分布数据
    const getPieChartData = (type: string) => {
      const data: any = {
        all: [
          { value: 40, name: "BTC" },
          { value: 30, name: "ETH" },
          { value: 20, name: "USDT" },
          { value: 10, name: "USDC" },
        ],
      };
      return data[type as keyof typeof data];
    };

    // 初始化饼图
    const initPieChart = () => {
      const chartDom = document.getElementById("pie-chart");
      if (!chartDom) return;

      if (pieChart) pieChart.dispose();

      pieChart = echarts.init(chartDom);
      const data = getPieChartData(props.portfolioType);

      // 设置图表选项
      pieChart.setOption({
        tooltip: {
          trigger: "item",
          formatter: "{a} <br/>{b}: {c} ({d}%)",
        },
        legend: {
          orient: "vertical",
          right: 10,
          top: "center",
          data: data.map((item: any) => item.name),
        },
        color: ["#3388ff", "#36c", "#47c", "#59f", "#8af"],
        series: [
          {
            name: "资产分布",
            type: "pie",
            radius: ["50%", "70%"],
            avoidLabelOverlap: false,
            label: {
              show: false,
              position: "center",
            },
            emphasis: {
              label: {
                show: true,
                fontSize: "16",
                fontWeight: "bold",
              },
            },
            labelLine: {
              show: false,
            },
            data,
          },
        ],
      });
    };

    // 更改资产类型
    const changePortfolioType = (value: string) => {
      emit('update:portfolioType', value);
    };

    // 窗口调整大小处理
    const handleResize = () => {
      if (pieChart) pieChart.resize();
    };

    // 监听portfolioType变化
    watch(() => props.portfolioType, () => {
      if (pieChart) {
        initPieChart(); // 重新初始化饼图
      }
    });

    // 组件挂载
    onMounted(() => {
      // 延迟初始化图表
      setTimeout(() => {
        initPieChart();
        window.addEventListener("resize", handleResize);
      }, 300);
    });

    // 组件卸载
    onUnmounted(() => {
      window.removeEventListener("resize", handleResize);
      if (pieChart) {
        pieChart.dispose();
        pieChart = null;
      }
    });

    return {
      changePortfolioType
    };
  }
});
</script>

<template>
  <NCard
    class="chart-card asset-distribution-card"
    hoverable
    :bordered="false"
  >
    <template #header>
      <div class="card-header">
        <span>资产分布</span>
      </div>
    </template>
    <div id="pie-chart" class="chart"></div>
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

.chart {
  height: 220px;
}
</style> 