<template>
  <div class="myklinecharts-container">
    <!-- 加载状态 -->
    <div v-if="loading" class="chart-loading">
      <n-spin size="large" />
      <p>加载中...</p>
    </div>
    
    <!-- 错误状态 -->
    <n-alert v-if="error" type="error" :title="error" class="chart-error" />
    
    <!-- 图表容器 -->
    <div 
      :id="chartContainerId" 
      class="chart-container"
      :style="{ height: `${height}px` }"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch, defineExpose } from 'vue';
import { NAlert, NSpin } from 'naive-ui';
import { useKlineChart } from './composables/useKlineChart';
import type { 
  MyKlineChartsProps, 
  MyKlineChartsEmits, 
  MyKlineChartsExposed,
  KLineData,
  IndicatorConfig,
  ChartConfig
} from './types';
import { DEFAULT_CONFIG } from './constants';

// Props定义
const props = withDefaults(defineProps<MyKlineChartsProps>(), {
  symbol: DEFAULT_CONFIG.symbol,
  period: DEFAULT_CONFIG.period,
  height: DEFAULT_CONFIG.height,
  showHeader: true,
  showPeriodTabs: true,
  showIndicators: true,
  dataSource: 'api',
  theme: 'auto'
});

// Emits定义
const emit = defineEmits<MyKlineChartsEmits>();

// 生成唯一的容器ID
const chartContainerId = `kline-chart-${Math.random().toString(36).substring(2, 9)}`;

// 使用组合式函数
const {
  chartInstance,
  loading,
  error,
  currentConfig,
  initChart,
  updateData: updateChartData,
  appendData: appendChartData,
  clearChart: clearChartData,
  exportImage: exportChartImage,
  updateConfig: updateChartConfig,
  getConfig: getChartConfig
} = useKlineChart(chartContainerId, {
  symbol: props.symbol,
  period: props.period,
  height: props.height,
  chartType: 'candle',
  showGrid: true,
  showCrosshair: true,
  theme: props.theme
});

// 监听props变化
watch(() => props.symbol, (newSymbol) => {
  if (newSymbol && newSymbol !== currentConfig.value.symbol) {
    updateChartConfig({ symbol: newSymbol });
    emit('symbol-change', newSymbol);
    // 这里后续需要重新加载数据
  }
});

watch(() => props.period, (newPeriod) => {
  if (newPeriod && newPeriod !== currentConfig.value.period) {
    updateChartConfig({ period: newPeriod });
    emit('period-change', newPeriod);
    // 这里后续需要重新加载数据
  }
});

watch(() => props.customData, (newData) => {
  if (props.dataSource === 'custom' && newData) {
    updateChartData(newData);
    emit('data-loaded', newData);
  }
});

// 暴露的方法
const updateData = (data: KLineData[]) => {
  updateChartData(data);
  emit('data-loaded', data);
};

const appendData = (data: KLineData | KLineData[]) => {
  appendChartData(data);
};

const clearChart = () => {
  clearChartData();
};

const exportImage = async (): Promise<Blob> => {
  return exportChartImage();
};

const addIndicator = (name: string, paneId?: string) => {
  // TODO: 实现添加指标逻辑
  console.log('Add indicator:', name, paneId);
};

const removeIndicator = (name: string) => {
  // TODO: 实现移除指标逻辑
  console.log('Remove indicator:', name);
};

const updateIndicator = (name: string, options: IndicatorConfig) => {
  // TODO: 实现更新指标逻辑
  console.log('Update indicator:', name, options);
};

const updateConfig = (config: Partial<ChartConfig>) => {
  updateChartConfig(config);
};

const getConfig = (): ChartConfig => {
  return getChartConfig();
};

// 暴露组件方法
defineExpose<MyKlineChartsExposed>({
  updateData,
  appendData,
  clearChart,
  exportImage,
  addIndicator,
  removeIndicator,
  updateIndicator,
  updateConfig,
  getConfig
});
</script>

<style scoped>
.myklinecharts-container {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--n-color);
  border-radius: var(--n-border-radius);
}

.chart-loading {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
  z-index: 10;
}

.chart-loading p {
  margin-top: 12px;
  color: var(--n-text-color-2);
}

.chart-error {
  margin: 16px;
}

.chart-container {
  flex: 1;
  width: 100%;
  min-height: 400px;
  position: relative;
  background: #fafafa;
}

/* 暗色主题适配 */
:global(.dark) .chart-container {
  background: #1a1a1a;
}
</style>