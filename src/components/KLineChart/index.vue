<template>
  <div class="kline-chart-container">
    <!-- 周期切换和操作按钮 -->
    <div v-if="showControls" class="period-tabs">
      <!-- 时间周期切换 -->
      <div v-if="showPeriodTabs" class="period-tabs-container">
        <div
          v-for="period in periodOptions"
          :key="period.value"
          class="period-tab"
          :class="{ 'period-tab--active': selectedPeriod === period.value }"
          @click="handlePeriodChange(period.value)"
        >
          <span class="period-tab-text">{{ period.label }}</span>
        </div>
      </div>

      <!-- 图表操作按钮 -->
      <div v-if="showChartActions" class="period-actions">
        <n-dropdown
          :options="chartActionOptions"
          @select="handleChartAction"
          trigger="hover"
          placement="bottom-end"
        >
          <div class="chart-menu-trigger">
            <div class="icon-carbon-chevron-down chart-menu-arrow" style="font-size: 12px;"></div>
          </div>
        </n-dropdown>
      </div>
    </div>

    <!-- 图表容器 -->
    <div class="chart-wrapper" :style="{ height: chartOptions.height + 'px' }">
      <div ref="chartContainerRef" class="chart-content"></div>
      
      <!-- 加载状态 -->
      <div v-if="loading" class="chart-loading">
        <div class="chart-loading-spinner"></div>
        <span>加载中...</span>
      </div>

      <!-- 错误状态 -->
      <div v-if="error" class="chart-error">
        <div class="chart-error-icon">⚠️</div>
        <div class="chart-error-message">{{ error }}</div>
        <button class="chart-error-retry" @click="handleRetry">重试</button>
      </div>
    </div>

    <!-- 扩展插槽 -->
    <slot name="footer"></slot>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted, h } from 'vue';
import { NDropdown } from 'naive-ui';
import { useKLineChart } from './composables/useKLineChart';
import { useChartData } from './composables/useChartData';
import type { 
  KLineChartProps, 
  KLineChartEmits,
  ChartType 
} from './types';

// Props定义
const props = withDefaults(defineProps<KLineChartProps>(), {
  initialPeriod: '1d',
  showControls: true,
  showPeriodTabs: true,
  showChartActions: true,
  theme: 'auto',
  chartOptions: () => ({
    height: 400,
    showGrid: true,
    showCrosshair: true,
    locale: 'zh-CN',
    timezone: 'Asia/Shanghai'
  })
});

// Emits定义
const emit = defineEmits<KLineChartEmits>();

// 响应式数据
const chartContainerRef = ref<HTMLElement | null>(null);
const selectedPeriod = ref(props.initialPeriod);
const currentChartType = ref<ChartType>('candle');

// 合并默认配置
const chartOptions = computed(() => ({
  height: 400,
  showGrid: true,
  showCrosshair: true,
  locale: 'zh-CN',
  timezone: 'Asia/Shanghai',
  ...props.chartOptions
}));

// 使用图表逻辑
const {
  chartInstance,
  loading: chartLoading,
  error: chartError,
  periodOptions,
  setPeriod,
  setChartType,
  loadData,
  resizeChart
} = useKLineChart(chartContainerRef, props.symbol, chartOptions.value);

// 使用数据管理
const {
  data: chartData,
  loading: dataLoading,
  error: dataError,
  refreshData
} = useChartData(props.symbol.ticker, selectedPeriod.value, props.dataSource);

// 计算总体加载和错误状态
const loading = computed(() => chartLoading.value || dataLoading.value);
const error = computed(() => chartError.value || dataError.value);

// 图表类型选项
const chartActionOptions = computed(() => [
  {
    key: 'chart-type',
    label: '图表类型',
    icon: () => h('i', { class: 'icon-tabler-chart-bar text-5' }),
    children: [
      {
        key: 'chartType-candle',
        label: `蜡烛图${currentChartType.value === 'candle' ? ' ✓' : ''}`,
        icon: () => h('i', { class: 'icon-tabler-chart-candle text-5' })
      },
      {
        key: 'chartType-area',
        label: `面积图${currentChartType.value === 'area' ? ' ✓' : ''}`,
        icon: () => h('i', { class: 'icon-tabler-chart-area text-5' })
      },
      {
        key: 'chartType-line',
        label: `线形图${currentChartType.value === 'line' ? ' ✓' : ''}`,
        icon: () => h('i', { class: 'icon-tabler-chart-line text-5' })
      },
      {
        key: 'chartType-ohlc',
        label: `OHLC图${currentChartType.value === 'ohlc' ? ' ✓' : ''}`,
        icon: () => h('i', { class: 'icon-tabler-chart-dots text-5' })
      }
    ]
  }
]);

// 事件处理
const handlePeriodChange = (period: string) => {
  selectedPeriod.value = period;
  setPeriod(period);
  emit('periodChange', period);
};

const handleChartAction = (key: string) => {
  if (key.startsWith('chartType-')) {
    const type = key.replace('chartType-', '') as ChartType;
    currentChartType.value = type;
    setChartType(type);
    emit('chartTypeChange', type);
  }
};

const handleRetry = () => {
  refreshData();
};

// 监听数据变化，加载到图表
watch(
  chartData,
  (newData) => {
    if (newData && newData.length > 0) {
      loadData(newData);
      emit('dataLoad', newData);
    }
  },
  { immediate: true }
);

// 监听图表实例准备就绪
watch(
  chartInstance,
  (instance) => {
    if (instance) {
      emit('ready', instance);
    }
  },
  { immediate: true }
);

// 监听错误状态
watch(
  error,
  (newError) => {
    if (newError) {
      emit('error', new Error(newError));
    }
  }
);

// 对外暴露的方法
defineExpose({
  chartInstance,
  resizeChart,
  refreshData,
  setPeriod: handlePeriodChange,
  setChartType: (type: ChartType) => handleChartAction(`chartType-${type}`)
});

// 组件挂载后处理
onMounted(() => {
  // 可以在这里添加一些初始化逻辑
});
</script>

<style lang="scss" scoped>
@import './styles/kline-chart.scss';
</style>