<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { NButton, NButtonGroup, NDropdown, NIcon, NSpin } from "naive-ui";
import { dispose, init } from "klinecharts";
import { useKLineStore } from "@/store/modules/kline";

// K线数据接口
interface KLineData {
  timestamp: number;
  open: number;
  close: number;
  high: number;
  low: number;
  volume?: number;
  turnover?: number;
}

interface Props {
  // 图表容器ID
  chartId?: string;
  // 图表高度
  height?: string;
  // 主题
  theme?: "light" | "dark";
  // K线数据数组（由父组件提供）
  dataList: KLineData[];
  // 交易对符号
  symbol?: string;
  // 周期信息
  period?: { span: number; type: 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year' };
  // 样式配置
  styles?: any;
  // 语言设置
  locale?: string;
  // 时区
  timezone?: string;
  // 数据加载器（由父组件提供）
  dataLoader?: {
    getBars: (params: { callback: (dataList: KLineData[]) => void }) => void;
    subscribeBar?: (params: any) => void;
    unsubscribeBar?: (params: any) => void;
  };
}

const props = withDefaults(defineProps<Props>(), {
  chartId: "",
  height: "500px",
  theme: "light",
  dataList: () => [],
  symbol: "BTC-USDT",
  period: () => ({ span: 1, type: 'hour' as const }),
  locale: "zh-CN",
});

// 使用pinia store
const klineStore = useKLineStore();

// 加载状态
const loading = ref(false);
const error = ref<string>("");

// 容器和图表相关
const chartContainerId = ref(
  props.chartId || `kline-chart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
);

// 计算最新价格信息
const latestPrice = computed(() => {
  if (!props.dataList || props.dataList.length === 0) {
    return null;
  }

  const latest = props.dataList[props.dataList.length - 1];
  const previous = props.dataList.length > 1 ? props.dataList[props.dataList.length - 2] : null;

  const change = previous ? latest.close - previous.close : 0;
  const changePercent = previous && previous.close !== 0 ? (change / previous.close) * 100 : 0;

  return {
    open: latest.open,
    high: latest.high,
    low: latest.low,
    close: latest.close,
    volume: latest.volume || 0,
    change,
    changePercent,
    timestamp: latest.timestamp,
  };
});

// K线图表实例
let klineChart: any = null;

// 实时数据更新方法
function updateData(klineData: KLineData) {
  try {
    if (!klineChart) {
      console.warn("图表实例不存在，跳过数据更新");
      return;
    }

    klineChart.updateData(klineData);
    console.log("K线图表数据已更新:", klineData.timestamp, klineData.close);
  } catch (error) {
    console.error("更新K线图表失败:", error);
    error.value = "更新数据失败";
  }
}

// 批量设置数据
function applyNewData(dataList: KLineData[]) {
  try {
    if (!klineChart) {
      console.warn("图表实例不存在，跳过数据设置");
      return;
    }

    klineChart.setDataLoader({
      getBars: ({ callback }) => {
        callback(dataList);
      }
    });
    
    console.log(`K线图表设置数据: ${dataList.length} 条`);
  } catch (error) {
    console.error("设置K线图表数据失败:", error);
    error.value = "设置数据失败";
  }
}

// 获取图表样式配置
function getChartStyles() {
  // 如果父组件提供了样式配置，优先使用
  if (props.styles) {
    return props.styles;
  }

  // 默认样式配置
  const baseStyles: any = {
    candle: {
      bar: {
        upColor: "#26a69a",
        upBorderColor: "#26a69a",
        upWickColor: "#26a69a",
        downColor: "#ef5350",
        downBorderColor: "#ef5350",
        downWickColor: "#ef5350",
      },
    },
    grid: {
      horizontal: {
        color: props.theme === "dark" ? "#2a2a2a" : "#f0f0f0",
      },
      vertical: {
        color: props.theme === "dark" ? "#2a2a2a" : "#f0f0f0",
      },
    },
  };

  return baseStyles;
}

// 初始化图表
async function initChart() {
  try {
    const container = document.getElementById(chartContainerId.value);
    if (!container) {
      console.error("K线图表容器不存在");
      error.value = "图表容器不存在";
      return;
    }

    // 销毁现有图表实例
    if (klineChart) {
      dispose(chartContainerId.value);
      klineChart = null;
    }

    // 初始化配置
    const initOptions: any = {
      styles: getChartStyles(),
      locale: props.locale,
    };

    if (props.timezone) {
      initOptions.timezone = props.timezone;
    }

    // 初始化K线图表
    klineChart = init(chartContainerId.value, initOptions);

    // 设置交易对
    if (props.symbol) {
      klineChart.setSymbol({ ticker: props.symbol });
    }

    // 设置周期
    if (props.period) {
      klineChart.setPeriod(props.period);
    }

    // 设置数据加载器
    if (props.dataLoader) {
      klineChart.setDataLoader(props.dataLoader);
    } else if (props.dataList && props.dataList.length > 0) {
      // 如果没有提供数据加载器，但有数据，则直接设置数据
      applyNewData(props.dataList);
    }

    console.log("K线图表初始化成功:", {
      symbol: props.symbol,
      period: props.period,
      dataCount: props.dataList?.length || 0
    });
  } catch (err: any) {
    console.error("K线图表初始化失败:", err);
    error.value = err.message || "图表初始化失败";
  }
}

// 更新图表配置
function updateChart() {
  if (!klineChart) return;

  try {
    // 更新交易对
    if (props.symbol) {
      klineChart.setSymbol({ ticker: props.symbol });
    }

    // 更新周期
    if (props.period) {
      klineChart.setPeriod(props.period);
    }

    // 更新样式
    klineChart.setStyles(getChartStyles());

    // 更新数据加载器或数据
    if (props.dataLoader) {
      klineChart.setDataLoader(props.dataLoader);
    } else if (props.dataList && props.dataList.length > 0) {
      applyNewData(props.dataList);
    }

    console.log("图表配置更新完成");
  } catch (err: any) {
    console.error("更新图表配置失败:", err);
    error.value = err.message || "更新图表失败";
  }
}

// 重新渲染图表
function resize() {
  if (klineChart) {
    klineChart.resize();
  }
}

// 获取图表数据
function getDataList() {
  return klineChart?.getDataList() || [];
}

// 获取图表实例
function getChartInstance() {
  return klineChart;
}

// 监听数据变化
watch(
  () => props.dataList,
  (newData) => {
    if (klineChart && newData && newData.length > 0) {
      applyNewData(newData);
    }
  },
  { deep: true }
);

// 监听符号变化
watch(
  () => props.symbol,
  (newSymbol) => {
    if (klineChart && newSymbol) {
      klineChart.setSymbol({ ticker: newSymbol });
    }
  }
);

// 监听周期变化
watch(
  () => props.period,
  (newPeriod) => {
    if (klineChart && newPeriod) {
      klineChart.setPeriod(newPeriod);
    }
  },
  { deep: true }
);

// 监听主题变化
watch(
  () => props.theme,
  () => {
    if (klineChart) {
      klineChart.setStyles(getChartStyles());
    }
  }
);

// 监听数据加载器变化
watch(
  () => props.dataLoader,
  (newDataLoader) => {
    if (klineChart && newDataLoader) {
      klineChart.setDataLoader(newDataLoader);
    }
  }
);

// 组件挂载时初始化
onMounted(() => {
  nextTick(() => {
    initChart();
  });

  // 监听窗口大小变化
  window.addEventListener("resize", resize);
});

// 组件卸载时清理资源
onUnmounted(() => {
  if (klineChart) {
    dispose(chartContainerId.value);
    klineChart = null;
  }

  window.removeEventListener("resize", resize);
});

// 暴露组件方法
defineExpose({
  // 图表操作
  updateChart,
  resize,
  getDataList,
  getChartInstance,
  // 数据更新
  updateData, // 更新单条数据
  applyNewData, // 设置批量数据
  // 状态获取
  getLoadingState: () => ({ loading: loading.value, error: error.value }),
  // 样式操作
  setStyles: (styles: any) => {
    if (klineChart) {
      klineChart.setStyles(styles);
    }
  },
});
</script>

<template>
  <div class="kline-chart-wrapper">
    <!-- 价格信息显示区域 -->
    <div v-if="latestPrice" class="price-info-bar">
      <div class="price-main">
        <span class="symbol-name">{{ props.symbol || "BTC-USDT" }}</span>
        <span
          class="current-price"
          :class="{
            'price-up': latestPrice.change > 0,
            'price-down': latestPrice.change < 0,
          }"
        >
          {{
            latestPrice.close.toLocaleString("zh-CN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 8,
            })
          }}
        </span>
        <span
          class="price-change"
          :class="{
            'change-up': latestPrice.change > 0,
            'change-down': latestPrice.change < 0,
          }"
        >
          {{ latestPrice.change >= 0 ? "+" : ""
          }}{{ latestPrice.change.toFixed(4) }} ({{
            latestPrice.changePercent >= 0 ? "+" : ""
          }}{{ latestPrice.changePercent.toFixed(2) }}%)
        </span>
      </div>
      <div class="price-details">
        <span class="price-item">
          <label>开:</label>
          <span>{{
            latestPrice.open.toLocaleString("zh-CN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 8,
            })
          }}</span>
        </span>
        <span class="price-item">
          <label>高:</label>
          <span class="price-high">{{
            latestPrice.high.toLocaleString("zh-CN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 8,
            })
          }}</span>
        </span>
        <span class="price-item">
          <label>低:</label>
          <span class="price-low">{{
            latestPrice.low.toLocaleString("zh-CN", {
              minimumFractionDigits: 2,
              maximumFractionDigits: 8,
            })
          }}</span>
        </span>
        <span class="price-item">
          <label>量:</label>
          <span>{{
            latestPrice.volume.toLocaleString("zh-CN", {
              maximumFractionDigits: 2,
            })
          }}</span>
        </span>
        <span class="price-item">
          <label>时间:</label>
          <span class="timestamp">{{
            new Date(latestPrice.timestamp).toLocaleTimeString()
          }}</span>
        </span>
      </div>
    </div>

    <!-- K线图表容器 -->
    <div
      :id="chartContainerId"
      class="kline-chart-container"
      :style="{ height: props.height, width: '100%' }"
    >
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-overlay">
        <NSpin size="large">
          <template #description>正在加载图表...</template>
        </NSpin>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-overlay">
        <div class="error-content">
          <p class="error-message">{{ error }}</p>
          <NButton size="small" @click="initChart">重新初始化</NButton>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kline-chart-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 6px;
  overflow: hidden;
}

/* 价格信息显示区域样式 */
.price-info-bar {
  padding: 12px 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.price-main {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.symbol-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.current-price {
  font-size: 20px;
  font-weight: 700;
  font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
  transition: all 0.3s ease;
}

.price-up {
  color: #059669;
  text-shadow: 0 0 8px rgba(5, 150, 105, 0.3);
}

.price-down {
  color: #dc2626;
  text-shadow: 0 0 8px rgba(220, 38, 38, 0.3);
}

.price-change {
  font-size: 14px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
  transition: all 0.3s ease;
}

.change-up {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
  color: #059669;
  border: 1px solid rgba(5, 150, 105, 0.2);
}

.change-down {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  color: #dc2626;
  border: 1px solid rgba(220, 38, 38, 0.2);
}

.price-details {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.price-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  padding: 4px 8px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 6px;
  border: 1px solid rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.price-item:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.price-item label {
  color: #6b7280;
  font-weight: 500;
  min-width: 20px;
}

.price-item span:not(label) {
  color: #374151;
  font-weight: 600;
  font-family: "Monaco", "Menlo", "Ubuntu Mono", monospace;
}

.price-high {
  color: #059669 !important;
}

.price-low {
  color: #dc2626 !important;
}

.timestamp {
  color: #6b7280 !important;
  font-size: 12px !important;
}

/* 移除周期选择器相关样式 */

.kline-chart-container {
  flex: 1;
  width: 100%;
  background-color: #fff;
  position: relative;
  min-height: 300px;
}

.loading-overlay,
.error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.9);
  z-index: 10;
}

.error-content {
  text-align: center;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .kline-chart-wrapper {
    background-color: #1a1a1a;
  }

  .price-info-bar {
    background: linear-gradient(135deg, #374151 0%, #1f2937 100%);
    border-bottom-color: #3a3a3a;
  }

  .symbol-name {
    color: #f3f4f6;
    background: linear-gradient(135deg, #60a5fa 0%, #3b82f6 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
  }

  .current-price {
    color: #f3f4f6;
  }

  .price-up {
    color: #10b981;
    text-shadow: 0 0 8px rgba(16, 185, 129, 0.4);
  }

  .price-down {
    color: #ef4444;
    text-shadow: 0 0 8px rgba(239, 68, 68, 0.4);
  }

  .change-up {
    background: linear-gradient(
      135deg,
      rgba(16, 185, 129, 0.2) 0%,
      rgba(16, 185, 129, 0.1) 100%
    );
    color: #10b981;
    border-color: rgba(16, 185, 129, 0.3);
  }

  .change-down {
    background: linear-gradient(
      135deg,
      rgba(239, 68, 68, 0.2) 0%,
      rgba(239, 68, 68, 0.1) 100%
    );
    color: #ef4444;
    border-color: rgba(239, 68, 68, 0.3);
  }

  .price-item {
    background: rgba(55, 65, 81, 0.7);
    border-color: rgba(75, 85, 99, 0.3);
  }

  .price-item:hover {
    background: rgba(55, 65, 81, 0.9);
  }

  .price-item label {
    color: #9ca3af;
  }

  .price-item span:not(label) {
    color: #d1d5db;
  }

  .price-high {
    color: #10b981 !important;
  }

  .price-low {
    color: #ef4444 !important;
  }

  .timestamp {
    color: #9ca3af !important;
  }

  .period-selector {
    background-color: #2a2a2a;
    border-bottom-color: #3a3a3a;
  }

  .period-label {
    color: #ccc;
  }

  .kline-chart-container {
    background-color: #1a1a1a;
  }
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .price-info-bar {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .price-details {
    gap: 12px;
  }
}

@media (max-width: 768px) {
  .price-info-bar {
    padding: 10px 12px;
    gap: 10px;
  }

  .price-main {
    gap: 8px;
  }

  .symbol-name {
    font-size: 14px;
  }

  .current-price {
    font-size: 18px;
  }

  .price-change {
    font-size: 12px;
    padding: 3px 6px;
  }

  .price-details {
    gap: 8px;
  }

  .price-item {
    font-size: 12px;
    padding: 3px 6px;
  }
}

  /* 移除周期选择器相关样式 */

@media (max-width: 480px) {
  .price-info-bar {
    padding: 8px 10px;
  }

  .price-main {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .current-price {
    font-size: 16px;
  }

  .price-details {
    flex-wrap: wrap;
    gap: 6px;
  }

  .price-item {
    font-size: 11px;
    padding: 2px 4px;
  }
}
</style>
