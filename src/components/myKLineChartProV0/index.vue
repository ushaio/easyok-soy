<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { DefaultDatafeed, KLineChartPro } from '@/components/klinecharts-pro-v0';
import type { ChartPro } from '@/components/klinecharts-pro-v0';

// 导入类型定义
import type {
  CustomDatafeedConfig,
  Datafeed,
  KLineDataItem,
  MockDataConfig,
  MyKLineChartProInstance,
  MyKLineChartProOptions,
  Period,
  SymbolInfo
} from './types';
import { DEFAULT_MOCK_CONFIG, DEFAULT_OPTIONS, DEFAULT_PERIODS, DEFAULT_SYMBOLS } from './types';

defineOptions({
  name: 'MyKLineChartProV0'
});

interface Props {
  /** 组件配置选项 */
  options?: MyKLineChartProOptions;
  /** 模拟数据配置 */
  mockConfig?: MockDataConfig;
  /** 是否使用模拟数据 */
  useMockData?: boolean;
  /** 图表高度 */
  height?: string | number;
  /** 图表宽度 */
  width?: string | number;
  /** 是否自动调整大小 */
  autoResize?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  options: () => ({}),
  mockConfig: () => DEFAULT_MOCK_CONFIG,
  useMockData: true,
  height: '600px',
  width: '100%',
  autoResize: true
});

const emit = defineEmits<{
  chartReady: [chart: ChartPro];
  symbolChange: [symbol: SymbolInfo];
  periodChange: [period: Period];
  error: [error: Error];
}>();

const chartContainer = ref<HTMLElement>();
const chartInstance = ref<ChartPro | null>(null);

// 生成唯一ID
const chartId = computed(() => `klinecharts-pro_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);

// 状态管理
const state = reactive({
  isReady: false,
  isLoading: false,
  currentSymbol: null as SymbolInfo | null,
  currentPeriod: null as Period | null,
  error: null as Error | null
});

// 合并配置选项
const mergedOptions = computed(() => ({
  ...DEFAULT_OPTIONS,
  ...props.options,
  height: props.height || props.options.height || DEFAULT_OPTIONS.height,
  width: props.width || props.options.width || DEFAULT_OPTIONS.width,
  autoResize: props.autoResize ?? props.options.autoResize ?? DEFAULT_OPTIONS.autoResize
}));

// 计算样式
const chartStyle = computed(() => ({
  width: typeof mergedOptions.value.width === 'number' ? `${mergedOptions.value.width}px` : mergedOptions.value.width,
  height:
    typeof mergedOptions.value.height === 'number' ? `${mergedOptions.value.height}px` : mergedOptions.value.height
}));

// 模拟数据生成器
class MockDatafeed implements Datafeed {
  private config: MockDataConfig;

  constructor(config: MockDataConfig) {
    this.config = config;
  }

  async searchSymbols(search?: string): Promise<SymbolInfo[]> {
    // 返回匹配的默认交易对
    return DEFAULT_SYMBOLS.filter(
      symbol =>
        !search ||
        symbol.ticker.toLowerCase().includes(search.toLowerCase()) ||
        symbol.name?.toLowerCase().includes(search.toLowerCase())
    );
  }

  async getHistoryKLineData(symbol: SymbolInfo, period: Period, from: number, to: number): Promise<KLineDataItem[]> {
    const data: KLineDataItem[] = [];
    const periodMs = this.getPeriodMs(period);
    const { startPrice, volatility, volume, trend } = this.config;

    let currentPrice = startPrice;
    let currentTime = from;

    // 趋势因子
    const trendFactor = trend === 'up' ? 1.0001 : trend === 'down' ? 0.9999 : 1;

    while (currentTime <= to) {
      // 生成OHLC数据
      const open = currentPrice;
      const change = (Math.random() - 0.5) * volatility * currentPrice;
      const close = Math.max(open + change, 0.01);

      // 应用趋势
      currentPrice = close * trendFactor;

      const high = Math.max(open, close) * (1 + Math.random() * volatility * 0.5);
      const low = Math.min(open, close) * (1 - Math.random() * volatility * 0.5);
      const vol = Math.floor(Math.random() * (volume.max - volume.min) + volume.min);

      data.push({
        timestamp: currentTime,
        open: Number(open.toFixed(2)),
        close: Number(close.toFixed(2)),
        high: Number(high.toFixed(2)),
        low: Number(low.toFixed(2)),
        volume: vol
      });

      currentTime += periodMs;
    }

    return data;
  }

  subscribe(symbol: SymbolInfo, period: Period, callback: (data: KLineDataItem) => void): void {
    // 模拟实时数据推送
    const interval = setInterval(() => {
      const now = Date.now();
      const lastPrice = 50000; // 应该从最后一条数据获取
      const change = (Math.random() - 0.5) * 0.01 * lastPrice;
      const close = Math.max(lastPrice + change, 0.01);

      const mockData: KLineDataItem = {
        timestamp: now,
        open: lastPrice,
        close: Number(close.toFixed(2)),
        high: Number((Math.max(lastPrice, close) * 1.001).toFixed(2)),
        low: Number((Math.min(lastPrice, close) * 0.999).toFixed(2)),
        volume: Math.floor(Math.random() * 100 + 50)
      };

      callback(mockData);
    }, 5000); // 每5秒更新一次

    // 存储interval用于清理
    this.intervals.set(`${symbol.ticker}-${period.text}`, interval);
  }

  unsubscribe(symbol: SymbolInfo, period: Period): void {
    const key = `${symbol.ticker}-${period.text}`;
    const interval = this.intervals.get(key);
    if (interval) {
      clearInterval(interval);
      this.intervals.delete(key);
    }
  }

  private intervals = new Map<string, NodeJS.Timeout>();

  private getPeriodMs(period: Period): number {
    const { multiplier, timespan } = period;
    const baseMs = {
      minute: 60 * 1000,
      hour: 60 * 60 * 1000,
      day: 24 * 60 * 60 * 1000,
      week: 7 * 24 * 60 * 60 * 1000,
      month: 30 * 24 * 60 * 60 * 1000
    };
    return (baseMs[timespan] || baseMs.day) * multiplier;
  }
}

// 初始化图表
async function initChart() {
  console.log('🔄 开始初始化图表...');
  console.log('📍 chartContainer.value:', chartContainer.value);
  
  if (!chartContainer.value) {
    console.error('❌ 图表容器未找到，等待DOM渲染...');
    // 等待更长时间重试
    await new Promise(resolve => setTimeout(resolve, 100));
    if (!chartContainer.value) {
      const error = new Error('Chart container not found after retry');
      console.error('❌', error);
      state.error = error;
      emit('error', error);
      return;
    }
  }

  try {
    console.log('🚀 Initializing MyKLineChartProV0...');
    state.isLoading = true;
    state.error = null;

    // 准备数据源
    let datafeed: Datafeed;
    if (props.useMockData) {
      datafeed = new MockDatafeed(props.mockConfig);
    } else if (mergedOptions.value.datafeed) {
      datafeed = mergedOptions.value.datafeed;
    } else {
      throw new Error('No datafeed provided');
    }

    // 创建图表配置
    const chartOptions = {
      container: chartContainer.value,
      styles: mergedOptions.value.styles,
      watermark: mergedOptions.value.watermark,
      theme: mergedOptions.value.theme,
      locale: mergedOptions.value.locale,
      drawingBarVisible: mergedOptions.value.drawingBarVisible,
      symbol: mergedOptions.value.symbol,
      period: mergedOptions.value.period,
      periods: mergedOptions.value.periods,
      timezone: mergedOptions.value.timezone,
      mainIndicators: mergedOptions.value.mainIndicators,
      subIndicators: mergedOptions.value.subIndicators,
      datafeed
    };

    // 创建图表实例
    const chart = new KLineChartPro(chartOptions);
    chartInstance.value = chart;
    state.isReady = true;
    state.currentSymbol = mergedOptions.value.symbol || null;
    state.currentPeriod = mergedOptions.value.period || null;

    console.log('✅ Chart initialized successfully');

    // 触发事件
    emit('chartReady', chart);
    if (mergedOptions.value.onReady) {
      mergedOptions.value.onReady();
    }
  } catch (error) {
    console.error('❌ Chart initialization failed:', error);
    state.error = error as Error;
    emit('error', error as Error);

    if (mergedOptions.value.onError) {
      mergedOptions.value.onError(error as Error);
    }
  } finally {
    state.isLoading = false;
  }
}

// 销毁图表
function dispose() {
  if (chartInstance.value) {
    try {
      chartInstance.value.dispose();
      chartInstance.value = null;
      state.isReady = false;
      console.log('🔄 Chart disposed');
    } catch (error) {
      console.error('❌ Error disposing chart:', error);
    }
  }
}

// 调整大小
function resize() {
  if (chartInstance.value && state.isReady) {
    try {
      // KLineChartPro 可能没有直接的 resize 方法，这里可能需要重新创建
      console.log('📐 Chart resize requested');
    } catch (error) {
      console.error('❌ Error resizing chart:', error);
    }
  }
}

// 设置交易对
function setSymbol(symbol: SymbolInfo) {
  if (chartInstance.value && state.isReady) {
    try {
      chartInstance.value.setSymbol(symbol);
      state.currentSymbol = symbol;
      emit('symbolChange', symbol);

      if (mergedOptions.value.onSymbolChange) {
        mergedOptions.value.onSymbolChange(symbol);
      }
    } catch (error) {
      console.error('❌ Error setting symbol:', error);
    }
  }
}

// 设置周期
function setPeriod(period: Period) {
  if (chartInstance.value && state.isReady) {
    try {
      chartInstance.value.setPeriod(period);
      state.currentPeriod = period;
      emit('periodChange', period);

      if (mergedOptions.value.onPeriodChange) {
        mergedOptions.value.onPeriodChange(period);
      }
    } catch (error) {
      console.error('❌ Error setting period:', error);
    }
  }
}

// 设置主题
function setTheme(theme: string) {
  if (chartInstance.value && state.isReady) {
    try {
      chartInstance.value.setTheme(theme);
    } catch (error) {
      console.error('❌ Error setting theme:', error);
    }
  }
}

// 监听配置变化
watch(
  () => mergedOptions.value,
  () => {
    if (state.isReady && chartInstance.value) {
      // 可以在这里处理配置变化
      console.log('📝 Options changed');
    }
  },
  { deep: true }
);

// 自动调整大小
let resizeObserver: ResizeObserver | null = null;

onMounted(async () => {
  // 确保DOM完全渲染后再初始化
  await nextTick();
  // 再等待一个微任务，确保所有响应式更新完成
  await new Promise(resolve => setTimeout(resolve, 0));
  await initChart();

  // 设置自动调整大小
  if (props.autoResize && chartContainer.value) {
    resizeObserver = new ResizeObserver(() => {
      resize();
    });
    resizeObserver.observe(chartContainer.value);
  }
});

onUnmounted(() => {
  dispose();

  // 清理ResizeObserver
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }
});

// 暴露方法给父组件
defineExpose({
  // 图表实例和状态
  chartInstance,
  state,

  // 基础操作方法
  dispose,
  resize,

  // 主题和样式方法
  setTheme: (theme: string) => setTheme(theme),
  getTheme: () => chartInstance.value?.getTheme() || '',
  setStyles: (styles: any) => chartInstance.value?.setStyles(styles),
  getStyles: () => chartInstance.value?.getStyles(),

  // 语言和时区方法
  setLocale: (locale: string) => chartInstance.value?.setLocale(locale),
  getLocale: () => chartInstance.value?.getLocale() || '',
  setTimezone: (timezone: string) => chartInstance.value?.setTimezone(timezone),
  getTimezone: () => chartInstance.value?.getTimezone() || '',

  // 交易对和周期方法
  setSymbol,
  getSymbol: () => state.currentSymbol,
  setPeriod,
  getPeriod: () => state.currentPeriod,

  // 状态查询方法
  isReady: () => state.isReady,
  getContainer: () => chartContainer.value || null
} as MyKLineChartProInstance);
</script>

<template>
  <div class="my-kline-chart-pro-v0">
    <!-- 图表容器 - 始终渲染，避免DOM查找问题 -->
    <div :id="chartId" ref="chartContainer" class="chart-container" :style="chartStyle" />
    
    <!-- 加载状态叠加层 -->
    <div v-if="state.isLoading" class="loading-overlay">
      <div class="loading-spinner">
        <div class="spinner"></div>
        <p>正在加载图表...</p>
      </div>
    </div>

    <!-- 错误状态叠加层 -->
    <div v-else-if="state.error" class="error-overlay">
      <div class="error-content">
        <h3>图表加载失败</h3>
        <p>{{ state.error.message }}</p>
        <button class="retry-button" @click="initChart">重试</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.my-kline-chart-pro-v0 {
  position: relative;
  width: 100%;
  height: 100%;
}

.chart-container {
  background-color: #ffffff;
  border-radius: 4px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
}

.loading-overlay,
.error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.loading-spinner {
  text-align: center;
}

.spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f3f3f3;
  border-top: 4px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto 16px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.error-content {
  text-align: center;
  color: #dc3545;
}

.error-content h3 {
  margin: 0 0 12px;
  font-size: 18px;
}

.error-content p {
  margin: 0 0 16px;
  color: #6c757d;
}

.retry-button {
  background-color: #3498db;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.retry-button:hover {
  background-color: #2980b9;
}

/* 暗色主题适配 */
:global(.dark) .chart-container {
  background-color: #1f2937;
  border-color: #374151;
}

:global(.dark) .loading-overlay,
:global(.dark) .error-overlay {
  background-color: rgba(31, 41, 55, 0.9);
}

:global(.dark) .error-content h3 {
  color: #ef4444;
}

:global(.dark) .error-content p {
  color: #9ca3af;
}
</style>
