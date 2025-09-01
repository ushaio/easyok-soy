<!--
  K线图源码演示页面 - 使用MyKLineChart统一组件
  展示完整的K线图功能，包括：
  - 交易对信息展示
  - 时间周期选择和图表操作
  - K线图表核心功能
  - 技术指标管理
  - 智能分页数据加载
  - 状态信息展示
-->
<template>
  <div class="kline-source-demo">
    <!-- MyKLineChart 统一组件 -->
    <MyKLineChart 
      ref="myKLineChartRef"
      :symbol="currentSymbol"
      :current-price="currentPrice"
      :price-change="priceChange"
      :price-change-percent="priceChangePercent"
      :high24h="high24h"
      :low24h="low24h" 
      :volume24h="volume24h"
      :initial-period="selectedPeriod"
      :initial-chart-type="chartType"
      :show-grid="showGrid"
      :show-crosshair="showCrosshair"
      :theme="darkMode ? 'dark' : 'light'"
      :width="'100%'"
      :height="chartHeight"
      :show-status-panel="true"
      :enabled-indicators="indicators"
      :enable-auto-update="autoUpdate"
      :auto-update-interval="updateInterval"
      :enable-persistence="true"
      :period-options="periodOptions"
      :chart-action-options="chartActionOptions"
      @chart-ready="onChartReady"
      @chart-error="onChartError"
      @chart-destroyed="onChartDestroyed"
      @data-loaded="onDataLoaded"
      @loading-status="onLoadingStatus"
      @loading-error="onLoadingError"
      @period-changed="onPeriodChanged"
      @chart-type-changed="onChartTypeChanged"
      @indicator-toggled="onIndicatorToggled"
      @success="onSuccess"
      @error="onError"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { version } from '@/components/klinechart-source';
import { useThemeStore } from '@/store/modules/theme';
import MyKLineChart from '@/components/myklinecharts/index.vue';

// 页面标题
defineOptions({
  name: 'KLineChartSourceDemo'
});

// 主题store
const themeStore = useThemeStore();
const { darkMode } = themeStore;

// ===== 响应式数据 =====
const myKLineChartRef = ref<any>(null);

// 动态高度计算 - 考虑StatusPanel的空间
const windowHeight = ref(typeof window !== 'undefined' ? window.innerHeight : 600);

const chartHeight = computed(() => {
  // 基础高度：视窗高度减去页面padding(40px)  
  const baseHeight = windowHeight.value - 40;
  // StatusPanel大约占用120px高度（包括margins）
  return `${Math.max(baseHeight - 120, 400)}px`; // 确保最小400px
});

// 监听窗口大小变化
const updateWindowHeight = () => {
  windowHeight.value = window.innerHeight;
};

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', updateWindowHeight);
    updateWindowHeight(); // 初始化设置
  }
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateWindowHeight);
  }
});

// 基础配置
const autoUpdate = ref(false);
const updateInterval = ref(3000);
const chartType = ref('candle_solid');
const selectedPeriod = ref('1d');
const showGrid = ref(true);
const showCrosshair = ref(true);

// 交易对信息
const currentSymbol = ref('BTC-USDT');
const currentPrice = ref(43250.50);
const priceChange = ref(1325.40);
const priceChangePercent = ref(3.17);
const high24h = ref(44180.00);
const low24h = ref(41900.25);
const volume24h = ref(125480000);

// 指标状态
const indicators = ref({
  // 主图指标
  MA: false, EMA: false, SMA: false, BOLL: false, SAR: false, AVP: false, BBI: false, VWAP: false,
  // 副图指标  
  VOL: false, MACD: false, RSI: false, KDJ: false, WR: false, CCI: false, DMI: false, BIAS: false,
  BRAR: false, PSY: false, MTM: false, ROC: false, CR: false, DMA: false, TRIX: false, OBV: false,
  VR: false, EMV: false, PVT: false, AO: false
});

// 时间周期选项
const periodOptions = [
  { label: '1分钟', value: '1m', type: 'minute', span: 1 },
  { label: '5分钟', value: '5m', type: 'minute', span: 5 },
  { label: '15分钟', value: '15m', type: 'minute', span: 15 },
  { label: '30分钟', value: '30m', type: 'minute', span: 30 },
  { label: '1小时', value: '1h', type: 'hour', span: 1 },
  { label: '4小时', value: '4h', type: 'hour', span: 4 },
  { label: '1天', value: '1d', type: 'day', span: 1 },
  { label: '1周', value: '1w', type: 'week', span: 1 },
  { label: '1月', value: '1M', type: 'month', span: 1 }
];

// 图表操作选项
const chartActionOptions = computed(() => [
  {
    label: '图表类型',
    key: 'chartType-parent',
    children: [
      { label: `实心蜡烛图${chartType.value === 'candle_solid' ? ' ✓' : ''}`, key: 'chartType-candle_solid' },
      { label: `空心蜡烛图${chartType.value === 'candle_stroke' ? ' ✓' : ''}`, key: 'chartType-candle_stroke' },
      { label: `涨空心蜡烛图${chartType.value === 'candle_up_stroke' ? ' ✓' : ''}`, key: 'chartType-candle_up_stroke' },
      { label: `跌空心蜡烛图${chartType.value === 'candle_down_stroke' ? ' ✓' : ''}`, key: 'chartType-candle_down_stroke' },
      { label: `面积图${chartType.value === 'area' ? ' ✓' : ''}`, key: 'chartType-area' },
      { label: `OHLC图${chartType.value === 'ohlc' ? ' ✓' : ''}`, key: 'chartType-ohlc' }
    ]
  },
  {
    label: '样式设置',
    key: 'style-parent',
    children: [
      { label: `显示网格${showGrid.value ? ' ✓' : ''}`, key: 'style-grid' },
      { label: `显示十字线${showCrosshair.value ? ' ✓' : ''}`, key: 'style-crosshair' }
    ]
  },
  {
    label: '数据更新',
    key: 'update-parent',
    children: [
      { label: `自动更新${autoUpdate.value ? ' ✓' : ''}`, key: 'update-auto' },
      { label: '手动更新', key: 'update-manual' }
    ]
  },
  { type: 'divider' },
  { label: '重新加载图表', key: 'reload' },
  { label: '调试信息', key: 'debug' },
  { label: '重置缩放', key: 'resetZoom' },
  { label: '滚动到最新', key: 'scrollToLatest' },
  { type: 'divider' },
  { label: '导出图片', key: 'exportChart' }
]);

// ===== 事件处理函数 =====

// 图表事件
const onChartReady = (chartInstance: any) => {
  console.log('📈 K线图表组件就绪', chartInstance);
};

const onChartError = (error: string) => {
  console.error('📉 K线图表出错:', error);
};

const onChartDestroyed = () => {
  console.log('🗑️ K线图表已销毁');
};

// 数据事件
const onDataLoaded = (data: any[]) => {
  console.log('📊 数据加载完成:', data.length);
};

const onLoadingStatus = (status: string) => {
  console.log('⏳ 加载状态:', status);
};

const onLoadingError = (error: string) => {
  console.error('❌ 数据加载错误:', error);
};

// 交互事件
const onPeriodChanged = (period: string) => {
  console.log('📅 时间周期变化:', period);
  selectedPeriod.value = period;
};

const onChartTypeChanged = (type: string) => {
  console.log('🎨 图表类型变化:', type);
  chartType.value = type;
};

const onIndicatorToggled = (indicatorName: string, enabled: boolean) => {
  console.log('📊 指标切换:', indicatorName, enabled);
  indicators.value[indicatorName] = enabled;
};

// 状态事件
const onSuccess = (message: string) => {
  console.log('✅ 成功:', message);
};

const onError = (error: string) => {
  console.error('❌ 错误:', error);
};

// ===== 对外暴露的方法（供调试使用） =====
defineExpose({
  // MyKLineChart组件实例
  getMyKLineChart: () => myKLineChartRef.value,
  
  // 获取图表实例
  getChartInstance: () => myKLineChartRef.value?.getChartInstance(),
  
  // 获取加载统计
  getLoadingStats: () => myKLineChartRef.value?.getLoadingStats(),
  
  // 图表操作
  changeChartType: (type: string) => myKLineChartRef.value?.changeChartType(type),
  changePeriod: (period: string) => myKLineChartRef.value?.changePeriod(period),
  resetZoom: () => myKLineChartRef.value?.resetZoom(),
  exportChart: () => myKLineChartRef.value?.exportChart(),
  
  // 当前状态
  getCurrentPeriod: () => myKLineChartRef.value?.getCurrentPeriod(),
  getCurrentChartType: () => myKLineChartRef.value?.getCurrentChartType(),
  getIndicators: () => myKLineChartRef.value?.getIndicators()
});

// 在控制台输出一些调试信息
console.log('🚀 K线图源码演示页面已加载');
console.log('📋 支持的图表操作:', chartActionOptions.value);
console.log('📊 klinecharts版本:', version);
</script>

<style scoped>
.kline-source-demo {
  padding: 20px;
  height: 100vh;
  background: var(--bg-color, #f5f5f5);
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 防止页面滚动 */
}

/* 暗色主题适配 */
:global(.dark) .kline-source-demo {
  background: #1a1a1a;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .kline-source-demo {
    padding: 10px;
  }
  
  /* 移动端适配高度计算 */
  .kline-source-demo :deep(.my-kline-chart) {
    min-height: calc(100vh - 20px);
  }
}
</style>