<template>
  <div class="p-4">
    <!-- 顶部两个卡片：K线图和控制面板 -->
    <div class="top-layout">
      <!-- K线图表卡片（左侧） -->
      <n-card class="kline-chart-card">
        <!-- 交易对信息头部 -->
        <div class="trading-info-header">
          <!-- 交易对和基础信息 -->
          <div class="symbol-info">
            <div class="symbol-name">{{ currentSymbol }}</div>
            <div class="symbol-tag">永续</div>
          </div>

          <!-- 价格信息 -->
          <div class="price-info">
            <div class="current-price">
              <span class="price-value">{{ formatPrice(currentPrice) }}</span>
              <span class="price-currency">USDT</span>
            </div>
            <div class="price-change" :class="priceChangeClass">
              <span class="change-percent">{{ formatPercent(priceChangePercent) }}</span>
              <span class="change-value">{{ formatPriceChange(priceChange) }}</span>
            </div>
          </div>

          <!-- 24h统计信息 -->
          <div class="stats-info">
            <div class="stat-item">
              <span class="stat-label">24h最高</span>
              <span class="stat-value">{{ formatPrice(high24h) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">24h最低</span>
              <span class="stat-value">{{ formatPrice(low24h) }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">24h成交量</span>
              <span class="stat-value">{{ formatVolume(volume24h) }}</span>
            </div>
          </div>
        </div>

        <!-- 使用新的K线图组件 -->
        <KLineChart
          ref="klineChartRef"
          :symbol="symbolInfo"
          :initial-period="selectedPeriod"
          :chart-options="chartOptions"
          :show-controls="true"
          :show-period-tabs="true"
          :show-chart-actions="true"
          :theme="themeMode"
          :data-source="dataSourceConfig"
          @period-change="handlePeriodChange"
          @chart-type-change="handleChartTypeChange"
          @data-load="handleDataLoad"
          @error="handleChartError"
          @ready="handleChartReady"
        >
          <!-- 可以通过插槽扩展 -->
          <template #footer>
            <!-- 指标开关区域可以放在这里 -->
          </template>
        </KLineChart>
      </n-card>

      <!-- 图表控制卡片（右侧） - 保持原有的控制面板功能 -->
      <n-card title="数据设置" class="control-panel-card">
        <!-- 自动更新数据 -->
        <div class="control-section">
          <h4>数据更新</h4>
          <n-space vertical size="small">
            <n-switch v-model:value="autoUpdate" @update:value="toggleAutoUpdate">
              <template #checked>自动更新开启</template>
              <template #unchecked>自动更新关闭</template>
            </n-switch>
            <n-input-number 
              v-model:value="updateInterval" 
              :min="1000" 
              :max="10000" 
              :step="1000" 
              size="small"
              placeholder="更新间隔(ms)" 
            />
          </n-space>
        </div>

        <!-- 图表显示设置 -->
        <div class="control-section">
          <h4>显示设置</h4>
          <n-space vertical size="small">
            <n-switch v-model:value="showGrid" @update:value="handleGridChange">
              <template #checked>显示网格</template>
              <template #unchecked>隐藏网格</template>
            </n-switch>
            <n-switch v-model:value="showCrosshair" @update:value="handleCrosshairChange">
              <template #checked>显示十字线</template>
              <template #unchecked>隐藏十字线</template>
            </n-switch>
          </n-space>
        </div>

        <!-- 图表类型选择 -->
        <div class="control-section">
          <h4>图表类型</h4>
          <n-radio-group v-model:value="chartType" @update:value="handleChartTypeChange">
            <n-radio value="candle">蜡烛图</n-radio>
            <n-radio value="area">面积图</n-radio>
            <n-radio value="line">线形图</n-radio>
            <n-radio value="ohlc">OHLC图</n-radio>
          </n-radio-group>
        </div>

        <!-- 操作按钮 -->
        <div class="control-section">
          <h4>操作</h4>
          <n-space vertical size="small">
            <n-button @click="handleRefreshData" :loading="loading" type="primary">
              刷新数据
            </n-button>
            <n-button @click="handleResetChart" type="default">
              重置图表
            </n-button>
          </n-space>
        </div>

        <!-- 调试信息 -->
        <div v-if="showDebugInfo" class="control-section">
          <h4>调试信息</h4>
          <div class="debug-info">
            <p><strong>当前交易对:</strong> {{ currentSymbol }}</p>
            <p><strong>当前周期:</strong> {{ selectedPeriod }}</p>
            <p><strong>图表类型:</strong> {{ chartType }}</p>
            <p><strong>数据更新:</strong> {{ autoUpdate ? '开启' : '关闭' }}</p>
            <p><strong>最后更新:</strong> {{ lastUpdateTime || '未更新' }}</p>
          </div>
        </div>
      </n-card>
    </div>

    <!-- 状态消息 -->
    <div v-if="success || error" class="status-messages">
      <n-alert v-if="success" type="success" :show-icon="false" closable>
        {{ success }}
      </n-alert>
      <n-alert v-if="error" type="error" :show-icon="false" closable>
        {{ error }}
      </n-alert>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { NCard, NButton, NSpace, NAlert, NSwitch, NRadioGroup, NRadio, NInputNumber } from 'naive-ui';
import { useThemeStore } from '@/store/modules/theme';
import {
  formatPrice,
  formatPercent,
  formatPriceChange,
  formatVolume
} from '@/utils/myKLineChartsUtil';
import KLineChart from '@/components/KLineChart/index.vue';
import type { ChartType } from '@/components/KLineChart/types';

// 主题store
const themeStore = useThemeStore();
const { darkMode } = themeStore;

// 响应式数据
const klineChartRef = ref();
const loading = ref(false);
const error = ref('');
const success = ref('');
const showDebugInfo = ref(true); // 调试信息开关

// 控制面板数据
const autoUpdate = ref(false);
const updateInterval = ref(3000);
const chartType = ref<ChartType>('candle');
const selectedPeriod = ref('1d');
const showGrid = ref(true);
const showCrosshair = ref(true);
const lastUpdateTime = ref<string>('');

// 交易对信息
const currentSymbol = ref('BTC-USDT'); // 当前交易对

// 交易数据信息
const currentPrice = ref(43250.50);      // 当前价格
const priceChange = ref(1325.40);        // 24h价格变化
const priceChangePercent = ref(3.17);    // 24h涨跌幅百分比
const high24h = ref(44180.00);           // 24h最高价
const low24h = ref(41900.25);            // 24h最低价
const volume24h = ref(125480000);        // 24h成交量

// 计算属性
const priceChangeClass = computed(() => {
  return priceChange.value >= 0 ? 'price-up' : 'price-down';
});

const themeMode = computed(() => {
  return darkMode ? 'dark' : 'light';
});

// K线图组件配置
const symbolInfo = computed(() => ({
  ticker: currentSymbol.value,
  pricePrecision: 2,
  volumePrecision: 0
}));

const chartOptions = computed(() => ({
  height: 500,
  showGrid: showGrid.value,
  showCrosshair: showCrosshair.value,
  locale: 'zh-CN',
  timezone: 'Asia/Shanghai'
}));

const dataSourceConfig = computed(() => ({
  enableRealtime: autoUpdate.value,
  updateInterval: updateInterval.value,
  loadData: async (symbol: string, period: string) => {
    // 这里可以实现真实的数据加载逻辑
    // 目前使用组件内置的模拟数据
    return null; // 返回null使用默认模拟数据
  }
}));

// 事件处理函数
const handlePeriodChange = (period: string) => {
  selectedPeriod.value = period;
  success.value = `时间周期已切换至: ${period}`;
  setTimeout(() => { success.value = ''; }, 3000);
};

const handleChartTypeChange = (type: ChartType) => {
  chartType.value = type;
  success.value = `图表类型已切换至: ${type}`;
  setTimeout(() => { success.value = ''; }, 3000);
};

const handleDataLoad = (data: any[]) => {
  lastUpdateTime.value = new Date().toLocaleTimeString();
  console.log('数据加载完成:', data.length, '条记录');
};

const handleChartError = (err: Error) => {
  error.value = err.message;
  setTimeout(() => { error.value = ''; }, 5000);
};

const handleChartReady = (chartInstance: any) => {
  console.log('K线图组件初始化完成:', chartInstance);
  success.value = 'K线图初始化成功';
  setTimeout(() => { success.value = ''; }, 3000);
};

const toggleAutoUpdate = (enabled: boolean) => {
  autoUpdate.value = enabled;
  success.value = `自动更新已${enabled ? '开启' : '关闭'}`;
  setTimeout(() => { success.value = ''; }, 3000);
};

const handleGridChange = (show: boolean) => {
  showGrid.value = show;
  // 这里会通过响应式系统自动更新chartOptions
};

const handleCrosshairChange = (show: boolean) => {
  showCrosshair.value = show;
  // 这里会通过响应式系统自动更新chartOptions
};

const handleRefreshData = () => {
  if (klineChartRef.value) {
    loading.value = true;
    klineChartRef.value.refreshData().finally(() => {
      loading.value = false;
    });
  }
};

const handleResetChart = () => {
  // 重置所有设置到默认值
  selectedPeriod.value = '1d';
  chartType.value = 'candle';
  showGrid.value = true;
  showCrosshair.value = true;
  autoUpdate.value = false;
  updateInterval.value = 3000;
  
  // 通知图表重置
  if (klineChartRef.value) {
    klineChartRef.value.setPeriod('1d');
    klineChartRef.value.setChartType('candle');
  }
  
  success.value = '图表设置已重置';
  setTimeout(() => { success.value = ''; }, 3000);
};

// 模拟价格数据更新
let priceUpdateTimer: NodeJS.Timeout | null = null;

const startPriceUpdate = () => {
  if (priceUpdateTimer) return;
  
  priceUpdateTimer = setInterval(() => {
    // 模拟价格波动
    const basePrice = 43000;
    const variation = (Math.random() - 0.5) * 2000;
    const newPrice = basePrice + variation;
    
    const oldPrice = currentPrice.value;
    currentPrice.value = newPrice;
    priceChange.value = newPrice - oldPrice;
    priceChangePercent.value = ((newPrice - oldPrice) / oldPrice) * 100;
    
    // 更新24h数据
    high24h.value = Math.max(high24h.value, newPrice);
    low24h.value = Math.min(low24h.value, newPrice);
    volume24h.value += Math.random() * 100000;
  }, 5000);
};

const stopPriceUpdate = () => {
  if (priceUpdateTimer) {
    clearInterval(priceUpdateTimer);
    priceUpdateTimer = null;
  }
};

// 生命周期
onMounted(() => {
  startPriceUpdate();
});

onUnmounted(() => {
  stopPriceUpdate();
});
</script>

<style scoped>
/* 顶部布局：K线图表（左）和控制面板（右） */
.top-layout {
  display: flex;
  gap: 16px;
  align-items: flex-start;
  margin-bottom: 16px;
}

/* 交易信息头部样式 */
.trading-info-header {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  background-color: #fafafa;
  min-height: 80px;
}

/* 交易对信息 */
.symbol-info {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.symbol-name {
  font-size: 16px;
  font-weight: 600;
  color: #1f2937;
}

.symbol-tag {
  display: inline-block;
  padding: 2px 6px;
  background-color: #3b82f6;
  color: white;
  font-size: 10px;
  border-radius: 3px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  width: fit-content;
}

/* 价格信息 */
.price-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 160px;
}

.current-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-value {
  font-size: 20px;
  font-weight: 700;
  color: #1f2937;
}

.price-currency {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.price-change {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 500;
}

.price-change.price-up {
  color: #10b981;
}

.price-change.price-down {
  color: #ef4444;
}

.change-percent {
  font-weight: 600;
}

.change-value::before {
  content: '';
  margin-right: 2px;
}

/* 统计信息 */
.stats-info {
  display: flex;
  gap: 24px;
  flex: 1;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 100px;
}

.stat-label {
  font-size: 11px;
  color: #6b7280;
  font-weight: 500;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.stat-value {
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

/* K线图卡片 */
.kline-chart-card {
  flex: 1;
  height: 70vh;
  min-height: 600px;
  max-height: calc(100vh - 100px);
}

.kline-chart-card :deep(.n-card__content) {
  height: calc(100% - 120px);
  padding: 0;
  overflow: hidden;
}

/* 图表控制卡片样式 */
.control-panel-card {
  width: 280px;
  flex-shrink: 0;
  height: 70vh;
  min-height: 600px;
  max-height: calc(100vh - 100px);
}

.control-panel-card :deep(.n-card__content) {
  height: calc(100% - 40px);
  overflow-y: auto;
}

.control-section {
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.control-section:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

.control-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #374151;
}

.debug-info {
  font-size: 12px;
  color: #6b7280;
}

.debug-info p {
  margin: 4px 0;
  padding: 2px 0;
  border-bottom: 1px solid #f3f4f6;
}

.debug-info p:last-child {
  border-bottom: none;
}

.status-messages {
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;
  max-width: 400px;
}

/* 深色主题支持 */
.dark .trading-info-header {
  background-color: #1f2937;
  border-bottom-color: #374151;
}

.dark .symbol-name,
.dark .price-value,
.dark .stat-value {
  color: #f9fafb;
}

.dark .control-section {
  border-bottom-color: #374151;
}

.dark .control-section h4 {
  color: #f3f4f6;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .top-layout {
    flex-direction: column;
  }

  .control-panel-card {
    width: 100%;
    height: auto;
    order: -1;
  }

  .kline-chart-card {
    height: calc(100vh - 200px);
    min-height: 400px;
    max-height: calc(100vh - 150px);
  }

  .trading-info-header {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
    padding: 12px 16px;
    min-height: auto;
  }

  .stats-info {
    gap: 16px;
    overflow-x: auto;
  }

  .stat-item {
    min-width: 80px;
    flex-shrink: 0;
  }
}
</style>