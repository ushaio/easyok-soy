<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { KLineChartPro } from '@/components/klinecharts-pro-v0';
import type { ChartPro } from '@/components/klinecharts-pro-v0';

// 导入类型定义
import type {
  Datafeed,
  KLineDataItem,
  MyKLineChartProInstance,
  MyKLineChartProOptions,
  Period,
  SymbolInfo
} from './types';
import { DEFAULT_OPTIONS, DEFAULT_PERIODS, DEFAULT_SYMBOLS } from './types';

defineOptions({
  name: 'MyKLineChartProV0'
});

interface Props {
  /** 组件配置选项 */
  options?: MyKLineChartProOptions;
  /** K线数据 */
  data?: KLineDataItem[];
  /** 图表高度 */
  height?: string | number;
  /** 图表宽度 */
  width?: string | number;
  /** 是否自动调整大小 */
  autoResize?: boolean;
  /** 默认周期 */
  defaultPeriod?: string;
}

const props = withDefaults(defineProps<Props>(), {
  options: () => ({}),
  data: () => ([]),
  height: '600px',
  width: '100%',
  autoResize: true,
  defaultPeriod: '1d'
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

// 简化数据获取器，只提供基本结构
class SimpleDatafeed implements Datafeed {
  async searchSymbols(search?: string): Promise<SymbolInfo[]> {
    return DEFAULT_SYMBOLS.filter(
      symbol =>
        !search ||
        symbol.ticker.toLowerCase().includes(search.toLowerCase()) ||
        symbol.name?.toLowerCase().includes(search.toLowerCase())
    );
  }

  async getHistoryKLineData(symbol: SymbolInfo, period: Period, from: number, to: number): Promise<KLineDataItem[]> {
    // 检查是否有外部传入的数据
    if (props.data && props.data.length > 0) {
      console.log(`📊 使用外部传入的数据，共 ${props.data.length} 条`);
      return props.data.map(item => ({
        timestamp: item[0] || item.timestamp || Date.now(),
        open: Number(item[1] || item.open || 0),
        high: Number(item[2] || item.high || 0),
        low: Number(item[3] || item.low || 0),
        close: Number(item[4] || item.close || 0),
        volume: Number(item[5] || item.volume || 0)
      }));
    }
    
    // 如果没有外部数据，返回一些默认的模拟数据以避免初始化错误
    const now = Date.now();
    const mockData: KLineDataItem[] = [];
    const basePrice = 50000;
    
    for (let i = 29; i >= 0; i--) {
      const timestamp = now - i * 86400000; // 每天间隔
      const price = basePrice + Math.random() * 1000 - 500;
      const open = price + Math.random() * 100 - 50;
      const high = Math.max(open, price) + Math.random() * 50;
      const low = Math.min(open, price) - Math.random() * 50;
      const close = price;
      const volume = Math.random() * 1000;
      
      mockData.push({
        timestamp,
        open,
        high,
        low,
        close,
        volume
      });
    }
    
    console.log(`📊 使用模拟数据，共 ${mockData.length} 条`);
    return mockData;
  }

  subscribe(symbol: SymbolInfo, period: Period, callback: (data: KLineDataItem) => void): void {
    // 实时数据功能已移除，此处仅保留接口兼容性
  }

  unsubscribe(symbol: SymbolInfo, period: Period): void {
    // 实时数据功能已移除，此处仅保留接口兼容性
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

    // 准备简化数据源
    console.log('🔗 创建简化数据源...');
    const datafeed = new SimpleDatafeed();
    
    if (!datafeed) {
      throw new Error('Failed to create datafeed');
    }

    // 创建最简化的图表配置
    const chartOptions = {
      container: chartContainer.value,
      datafeed,
      symbol: DEFAULT_SYMBOLS[0], // 确保有默认交易对
      period: DEFAULT_PERIODS[6]  // 确保有默认周期 (1D)
    };

    console.log('📋 图表配置:', chartOptions);

    // 创建图表实例
    console.log('📦 开始创建KLineChartPro实例...');
    console.log('📦 KLineChartPro构造函数:', KLineChartPro);
    
    const chart = new KLineChartPro(chartOptions);
    console.log('✅ KLineChartPro实例创建成功:', chart);
    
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

// 监听数据变化
watch(
  () => props.data,
  (newData) => {
    if (chartInstance.value && state.isReady && newData && newData.length > 0) {
      console.log(`📊 接收到新数据 ${newData.length} 条，更新图表`);
      try {
        // 转换数据格式到KLineChartPro需要的格式
        const klineData = newData.map(item => ({
          timestamp: item[0] || item.timestamp || Date.now(),
          open: Number(item[1] || item.open || 0),
          high: Number(item[2] || item.high || 0),
          low: Number(item[3] || item.low || 0),
          close: Number(item[4] || item.close || 0),
          volume: Number(item[5] || item.volume || 0)
        }));
        
        // 更新图表数据 - 尝试不同的方法
        if (chartInstance.value.loadMore) {
          // 清空现有数据并加载新数据
          chartInstance.value.clearData();
          chartInstance.value.loadMore(klineData, true); // true表示是更多历史数据
        } else if (chartInstance.value.updateData) {
          chartInstance.value.updateData(klineData);
        } else if (chartInstance.value.setData) {
          chartInstance.value.setData(klineData);
        } else {
          console.warn('⚠️ 图表实例没有数据更新方法');
          console.log('📋 可用的方法:', Object.getOwnPropertyNames(chartInstance.value));
        }
      } catch (error) {
        console.error('❌ 更新图表数据失败:', error);
        state.error = error as Error;
        emit('error', error as Error);
      }
    }
  },
  { deep: true }
);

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
