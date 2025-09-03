﻿<!--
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
      :klineData="klineData"
      :initial-period="selectedPeriod"
      :initial-chart-type="chartType"
      :show-grid="showGrid"
      :show-crosshair="showCrosshair"
      :width="'100%'"
      :height="chartHeight"
      :show-status-panel="true"
      :enable-auto-update="autoUpdate"
      :auto-update-interval="updateInterval"
      :enable-persistence="true"
      @chart-ready="onChartReady"
      @chart-error="onChartError"
      @chart-destroyed="onChartDestroyed"
      @data-loaded="onDataLoaded"
      @loading-status="onLoadingStatus"
      @loading-error="onLoadingError"
      @request-more-data="onRequestMoreData"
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

// ===== 数据状态 =====
// K线数据
const klineData = ref<any[]>([]);
const isLoading = ref(false);

// ===== 响应式数据 =====
const myKLineChartRef = ref<any>(null);

// 动态高度计算 - 考虑StatusPanel的空间
const windowHeight = ref(typeof window !== 'undefined' ? window.innerHeight : 600);

const chartHeight = computed(() => {
  // 基础高度：视窗高度减去页面padding(40px)
  const baseHeight = windowHeight.value - 40;
  // StatusPanel优化后约占用80px高度（包括margins）
  return `${Math.max(baseHeight - 80, 400)}px`; // 确保最小400px
});

// 监听窗口大小变化
const updateWindowHeight = () => {
  windowHeight.value = window.innerHeight;
};

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', updateWindowHeight);
    updateWindowHeight(); // 初始化设置
    
    // 初始加载K线数据
    loadKLineData(selectedPeriod.value);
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

// ===== 数据加载功能 =====

// 根据周期获取数据源URL
const getDataSourceUrl = (period: string) => {
  // 根据时间周期选择数据源
  if (period === '1m') {
    return '/src/views/demo/klinechartsource/klinedata-1min.json';
  } else if (['1d', '1w', '1M'].includes(period)) {
    return '/src/views/demo/klinechartsource/klinedata.json';
  } else {
    // 其他周期使用日线数据
    console.warn(`⚠️ 周期 ${period} 暂无对应粒度数据，使用日线数据替代`);
    return '/src/views/demo/klinechartsource/klinedata.json';
  }
};

// 加载K线数据
const loadKLineData = async (period: string = '1d') => {
  try {
    isLoading.value = true;
    console.log('📡 开始加载K线数据...', period);
    
    const dataUrl = getDataSourceUrl(period);
    console.log(`📊 根据周期 ${period} 选择数据源: ${dataUrl}`);
    
    const response = await fetch(dataUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    
    const data = await response.json();
    klineData.value = data.sort((a: any, b: any) => a.timestamp - b.timestamp);
    
    console.log('✅ K线数据加载完成:', {
      周期: period,
      数据源: dataUrl,
      数据量: klineData.value.length,
      时间范围: {
        开始: new Date(klineData.value[0]?.timestamp).toLocaleString(),
        结束: new Date(klineData.value[klineData.value.length - 1]?.timestamp).toLocaleString()
      }
    });
  } catch (error) {
    console.error('❌ K线数据加载失败:', error);
    klineData.value = [];
  } finally {
    isLoading.value = false;
  }
};

// 处理更多数据请求（由MyKLineChart组件发起）
const onRequestMoreData = (params: { symbol: string; period: string; before?: number; limit?: number }) => {
  console.log('📊 收到数据请求:', params);
  // 在真实应用中，这里会调用API获取更多数据
  // 现在只是简单重新加载当前周期的数据
  loadKLineData(params.period);
};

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
  // 周期变化时重新加载数据
  loadKLineData(period);
};

const onChartTypeChanged = (type: string) => {
  console.log('🎨 图表类型变化:', type);
  chartType.value = type;
};

const onIndicatorToggled = (indicatorName: string, enabled: boolean) => {
  console.log('📊 指标切换:', indicatorName, enabled);
  // 不再需要更新indicators状态，由子组件管理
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
  getCurrentChartType: () => myKLineChartRef.value?.getCurrentChartType()
});

// 在控制台输出一些调试信息
console.log('🚀 K线图源码演示页面已加载');
console.log('📊 klinecharts版本:', version);
console.log('🔧 数据由业务页面提供，组件不再内置数据源');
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
