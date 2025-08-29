<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { NAlert, NButton, NCard, NDivider, NPageHeader, NSelect, NSpace, NTabPane, NTabs } from 'naive-ui';
import { useThemeStore } from '@/store/modules/theme';
import KLineChart from '@/components/myklinechart/index.js';
import generatedDataList from './generatedDataList.js';

// 主题store
const themeStore = useThemeStore();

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

// 交易对配置
const tradingPairs = [
  { label: 'BTC/USDT', value: 'BTC-USDT' },
  { label: 'ETH/USDT', value: 'ETH-USDT' },
  { label: 'BNB/USDT', value: 'BNB-USDT' },
  { label: 'ADA/USDT', value: 'ADA-USDT' },
  { label: 'SOL/USDT', value: 'SOL-USDT' },
  { label: 'DOT/USDT', value: 'DOT-USDT' },
  { label: 'LINK/USDT', value: 'LINK-USDT' },
  { label: 'MATIC/USDT', value: 'MATIC-USDT' }
];

// 图表配置
const chartConfig = reactive({
  symbol: 'BTC-USDT',
  period: { span: 1, type: 'hour' as const },
  chartType: 'candle_solid' as string,
  theme: 'light' as 'light' | 'dark'
});

// K线数据
const klineData = ref<KLineData[]>([]);
const loading = ref(false);
const error = ref('');

// 周期选项
const periodOptions = [
  { label: '1分钟', value: { span: 1, type: 'minute' as const } },
  { label: '5分钟', value: { span: 5, type: 'minute' as const } },
  { label: '15分钟', value: { span: 15, type: 'minute' as const } },
  { label: '30分钟', value: { span: 30, type: 'minute' as const } },
  { label: '1小时', value: { span: 1, type: 'hour' as const } },
  { label: '4小时', value: { span: 4, type: 'hour' as const } },
  { label: '1天', value: { span: 1, type: 'day' as const } }
];

// 图表高度选项
const chartHeights = [
  { label: '400px', value: '400px' },
  { label: '500px', value: '500px' },
  { label: '600px', value: '600px' },
  { label: '700px', value: '700px' },
  { label: '800px', value: '800px' }
];
const selectedHeight = ref('600px');

// 图表类型选项
const chartTypes = [
  { label: '🕯️ 蜡烛实心', value: 'candle_solid' },
  { label: '🕯️ 蜡烛空心', value: 'candle_stroke' },
  { label: '📈 蜡烛涨空心', value: 'candle_up_stroke' },
  { label: '📉 蜡烛跌空心', value: 'candle_down_stroke' },
  { label: '📊 OHLC', value: 'ohlc' },
  { label: '📈 面积图', value: 'area' }
];

// K线图表组件引用
const klineChartRef = ref<any>();

// 组件状态管理
const componentState = reactive({
  isLoading: false,
  lastUpdateTime: null as Date | null,
  errorMessage: '',
  dataStats: {
    totalBars: 0,
    loadedBars: 0
  }
});

// 生成K线数据
async function generateKLineData(symbol: string, period: any): Promise<KLineData[]> {
  try {
    loading.value = true;
    error.value = '';

    // 根据不同交易对设置不同的基础价格
    const basePrice =
      symbol === 'BTC-USDT'
        ? 50000
        : symbol === 'ETH-USDT'
          ? 3000
          : symbol === 'BNB-USDT'
            ? 300
            : symbol === 'ADA-USDT'
              ? 0.5
              : symbol === 'SOL-USDT'
                ? 100
                : symbol === 'DOT-USDT'
                  ? 8
                  : symbol === 'LINK-USDT'
                    ? 15
                    : symbol === 'MATIC-USDT'
                      ? 1
                      : 2000;

    // 根据周期调整数据量
    const dataSize = period.type === 'minute' ? 500 : period.type === 'hour' ? 300 : 150;

    // 生成虚拟K线数据
    const mockData = generatedDataList(Date.now(), basePrice, dataSize);
    console.log(`生成虚拟K线数据: ${mockData.length} 条，基础价格: ${basePrice}，周期:`, period);

    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 200));

    return mockData;
  } catch (err: any) {
    console.error('生成虚拟数据失败:', err);
    error.value = err.message || '生成数据失败';
    return [];
  } finally {
    loading.value = false;
  }
}

// 页面功能
const handlePairChange = async (value: string) => {
  chartConfig.symbol = value;
  componentState.lastUpdateTime = new Date();
  console.log('切换交易对:', value);
  await loadData();
};

const handlePeriodChange = async (value: any) => {
  chartConfig.period = value;
  componentState.lastUpdateTime = new Date();
  console.log('切换周期:', value);
  await loadData();
};

// 加载数据
async function loadData() {
  try {
    componentState.isLoading = true;
    const newData = await generateKLineData(chartConfig.symbol, chartConfig.period);
    klineData.value = newData;
    componentState.dataStats.totalBars = newData.length;
    componentState.dataStats.loadedBars = newData.length;
  } catch (err: any) {
    componentState.errorMessage = err.message || '加载数据失败';
  } finally {
    componentState.isLoading = false;
  }
}

// 图表类型切换处理
const handleChartTypeChange = (value: string) => {
  chartConfig.chartType = value;
  componentState.lastUpdateTime = new Date();
  console.log('图表类型:', value);

  // 调用K线图组件的样式设置方法
  if (klineChartRef.value && klineChartRef.value.setStyles) {
    klineChartRef.value.setStyles({
      candle: {
        type: value
      }
    });
  }
};

const handleRefresh = async () => {
  console.log('手动刷新数据');
  await loadData();
};

const handleResync = async () => {
  console.log('重新同步数据');
  await loadData();
};

// 获取图表状态信息
const getChartInfo = () => {
  if (klineChartRef.value) {
    const loadingState = klineChartRef.value.getLoadingState();
    console.log('图表状态信息:', loadingState);
    componentState.dataStats = {
      totalBars: klineData.value.length,
      loadedBars: klineData.value.length
    };
  }
};

// 重置配置到默认值
const resetConfig = async () => {
  Object.assign(chartConfig, {
    symbol: 'BTC-USDT',
    period: { span: 1, type: 'hour' as const },
    chartType: 'candle_solid',
    theme: 'light' as 'light' | 'dark'
  });
  selectedHeight.value = '600px';
  componentState.lastUpdateTime = new Date();
  console.log('配置已重置为默认值');
  await loadData();
};

// 获取当前主题
const currentTheme = ref<'light' | 'dark'>('light');

// 创建数据加载器
const dataLoader = computed(() => {
  return {
    getBars: ({ callback }: { callback: (dataList: KLineData[]) => void }) => {
      callback(klineData.value);
    }
  };
});

// 监听数据变化，自动更新图表
watch(
  () => klineData.value,
  newData => {
    if (klineChartRef.value && newData.length > 0) {
      klineChartRef.value.applyNewData(newData);
    }
  },
  { deep: true }
);

onMounted(async () => {
  // 根据系统主题设置
  const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  currentTheme.value = isDark ? 'dark' : 'light';
  chartConfig.theme = currentTheme.value;

  // 监听主题变化
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
    currentTheme.value = e.matches ? 'dark' : 'light';
    chartConfig.theme = currentTheme.value;
  });

  // 初始加载数据
  await loadData();
});
</script>

<template>
  <div class="kline-demo-container">
    <!-- 页面标题 -->
    <NPageHeader title="K线图表示例" subtitle="基于KLineChart组件的完整K线图表演示">
      <template #extra>
        <NSpace>
          <NButton size="small" quaternary @click="getChartInfo">📊 获取状态</NButton>
          <NButton size="small" secondary @click="resetConfig">🔄 重置配置</NButton>
          <NButton size="small" secondary :loading="componentState.isLoading" @click="handleRefresh">
            🔁 刷新数据
          </NButton>
          <NButton size="small" type="warning" :loading="componentState.isLoading" @click="handleResync">
            ⚡ 重新同步
          </NButton>
        </NSpace>
      </template>
    </NPageHeader>

    <NDivider />

    <!-- 配置面板 -->
    <NCard title="📋 图表配置" size="small" :bordered="false" class="config-panel">
      <NSpace vertical size="medium">
        <!-- 基础配置行1 -->
        <NSpace align="center" size="large" wrap>
          <div class="config-item">
            <label>💰 交易对：</label>
            <NSelect
              v-model:value="chartConfig.symbol"
              :options="tradingPairs"
              style="width: 140px"
              size="small"
              @update:value="handlePairChange"
            />
          </div>

          <div class="config-item">
            <label>📏 图表高度：</label>
            <NSelect v-model:value="selectedHeight" :options="chartHeights" style="width: 100px" size="small" />
          </div>

          <div class="config-item">
            <label>⏱️ 周期：</label>
            <NSelect
              v-model:value="chartConfig.period"
              :options="periodOptions"
              style="width: 100px"
              size="small"
              @update:value="handlePeriodChange"
            />
          </div>
        </NSpace>

        <!-- 基础配置行2 -->
        <NSpace align="center" size="large" wrap>
          <div class="config-item">
            <label>📈 图表类型：</label>
            <NSelect
              v-model:value="chartConfig.chartType"
              :options="chartTypes"
              style="width: 140px"
              size="small"
              @update:value="handleChartTypeChange"
            />
          </div>
        </NSpace>

        <!-- 状态信息 -->
        <div v-if="componentState.lastUpdateTime" class="status-info">
          <NAlert type="info" size="small">
            <template #header>
              <NSpace align="center" size="small">
                <span>📊 运行状态</span>
                <span class="status-text">数据已加载</span>
              </NSpace>
            </template>

            <NSpace align="center" size="medium">
              <span>⏰ 最后更新: {{ componentState.lastUpdateTime?.toLocaleTimeString() }}</span>
              <span>📊 数据量: {{ componentState.dataStats.totalBars }} 条</span>
              <span v-if="componentState.isLoading" class="loading-text">⏳ 加载中...</span>
            </NSpace>
          </NAlert>
        </div>

        <!-- 功能说明 -->
        <NAlert type="info" size="small">
          <template #header>💡 功能说明</template>

          这是一个基于 klinecharts 官方 API 严格构建的 K 线图表组件演示。
          组件不包含数据获取逻辑，所有数据由父组件提供。支持多种图表样式、主题切换等功能。
        </NAlert>
      </NSpace>
    </NCard>

    <!-- K线图表 -->
    <NCard title="K线图表" size="small" :bordered="false" class="chart-container">
      <KLineChart
        ref="klineChartRef"
        chart-id="demo-kline-chart"
        :symbol="chartConfig.symbol"
        :period="chartConfig.period"
        :height="selectedHeight"
        :theme="chartConfig.theme"
        :data-list="klineData"
        :data-loader="dataLoader"
      />
    </NCard>

    <!-- 示例标签页 -->
    <NTabs type="card" class="demo-tabs">
      <NTabPane name="features" tab="功能特性">
        <NSpace vertical size="medium">
          <div class="feature-list">
            <h4>📊 核心功能</h4>
            <ul>
              <li>✅ 多周期支持：分钟、小时、天等多种周期选择</li>
              <li>✅ 数据驱动：完全由父组件提供数据，组件只负责渲染</li>
              <li>✅ 实时更新：支持通过 updateData 方法更新单条数据</li>
              <li>✅ 图表类型：支持蜡烛图、OHLC、面积图等多种显示样式</li>
              <li>✅ 主题适配：支持明暗主题切换</li>
              <li>✅ 响应式设计：适配移动端和桌面端</li>
              <li>✅ 错误处理：完整的加载状态和错误处理</li>
            </ul>
          </div>

          <div class="feature-list">
            <h4>⚡ 性能优化</h4>
            <ul>
              <li>✅ 性能优化：基于官方 API，无额外封装开销</li>
              <li>✅ 数据分离：组件与数据获取逻辑完全分离</li>
              <li>✅ 内存管理：组件卸载时自动清理图表资源</li>
            </ul>
          </div>
        </NSpace>
      </NTabPane>

      <NTabPane name="api" tab="API说明">
        <div class="api-docs">
          <h4>Props 参数</h4>
          <table class="api-table">
            <thead>
              <tr>
                <th>参数</th>
                <th>类型</th>
                <th>默认值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>symbol</td>
                <td>string</td>
                <td>''</td>
                <td>交易对符号，如 'BTC-USDT'</td>
              </tr>
              <tr>
                <td>period</td>
                <td>object</td>
                <td>{ span: 1, type: 'hour' }</td>
                <td>周期配置：{ span: number, type: 'minute'|'hour'|'day' }</td>
              </tr>
              <tr>
                <td>dataList</td>
                <td>KLineData[]</td>
                <td>[]</td>
                <td>K线数据数组（必需）</td>
              </tr>
              <tr>
                <td>dataLoader</td>
                <td>object</td>
                <td>undefined</td>
                <td>数据加载器，包含 getBars 方法</td>
              </tr>
              <tr>
                <td>height</td>
                <td>string</td>
                <td>'500px'</td>
                <td>图表高度</td>
              </tr>
              <tr>
                <td>theme</td>
                <td>'light' | 'dark'</td>
                <td>'light'</td>
                <td>主题模式</td>
              </tr>
              <tr>
                <td>chartId</td>
                <td>string</td>
                <td>''</td>
                <td>图表容器ID</td>
              </tr>
              <tr>
                <td>styles</td>
                <td>object</td>
                <td>undefined</td>
                <td>自定义样式配置</td>
              </tr>
            </tbody>
          </table>
        </div>
      </NTabPane>
    </NTabs>
  </div>
</template>

<style scoped>
.kline-demo-container {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
}

.config-panel {
  margin-bottom: 20px;
  box-shadow:
    0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border-radius: 12px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.9);
}

.config-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
  backdrop-filter: blur(5px);
}

.config-item:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.config-item label {
  font-size: 14px;
  color: #374151;
  white-space: nowrap;
  min-width: 80px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.chart-container {
  margin-bottom: 24px;
  box-shadow:
    0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
  border-radius: 12px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
}

.demo-tabs {
  margin-top: 20px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  overflow: hidden;
}

.feature-list {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  border-radius: 12px;
  border: none;
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
  transition: transform 0.3s ease;
}

.feature-list:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(102, 126, 234, 0.4);
}

.feature-list h4 {
  margin: 0 0 16px 0;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.feature-list ul {
  margin: 0;
  padding-left: 20px;
  color: rgba(255, 255, 255, 0.9);
}

.feature-list li {
  margin-bottom: 10px;
  line-height: 1.6;
  transition: color 0.2s ease;
}

.feature-list li:hover {
  color: #fff;
}

.api-docs {
  padding: 20px;
  background: rgba(249, 250, 251, 0.8);
  border-radius: 12px;
}

.api-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 16px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.api-table th,
.api-table td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid rgba(229, 231, 235, 0.5);
}

.api-table th {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
  font-weight: 600;
  font-size: 14px;
}

.api-table td {
  color: #6b7280;
  font-size: 14px;
}

.api-table tr:hover td {
  background: rgba(79, 70, 229, 0.05);
  color: #374151;
}

.api-table code {
  background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%);
  padding: 4px 8px;
  border-radius: 6px;
  font-family: 'Fira Code', monospace;
  font-size: 13px;
  color: #7c3aed;
  font-weight: 500;
}

/* 状态信息样式 */
.status-info {
  margin: 16px 0;
}

.status-text {
  font-size: 12px;
  color: #374151;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.loading-text {
  color: #f59e0b;
  font-weight: 600;
  animation: loading-pulse 1.5s infinite;
}

@keyframes loading-pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }
}

/* 按钮样式增强 */
:deep(.n-button) {
  border-radius: 8px !important;
  transition: all 0.3s ease !important;
  font-weight: 500 !important;
}

:deep(.n-button:hover) {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1) !important;
}

/* 卡片样式增强 */
:deep(.n-card) {
  border-radius: 12px !important;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1) !important;
}

:deep(.n-card-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%) !important;
  border-bottom: 1px solid rgba(226, 232, 240, 0.5) !important;
  font-weight: 600 !important;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .kline-demo-container {
    background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
  }

  .config-panel {
    background: rgba(31, 41, 55, 0.9);
  }

  .config-item {
    background: rgba(55, 65, 81, 0.7);
    border-color: rgba(75, 85, 99, 0.3);
  }

  .config-item:hover {
    background: rgba(55, 65, 81, 0.9);
  }

  .config-item label {
    color: #d1d5db;
  }

  .chart-container {
    background: rgba(31, 41, 55, 0.95);
  }

  .demo-tabs {
    background: rgba(31, 41, 55, 0.9);
  }

  .feature-list {
    background: linear-gradient(135deg, #4338ca 0%, #5b21b6 100%);
  }

  .api-table {
    background: rgba(31, 41, 55, 0.9);
  }

  .api-table th {
    background: linear-gradient(135deg, #3730a3 0%, #6b21a8 100%);
  }

  .api-table td {
    color: #9ca3af;
    border-bottom-color: rgba(75, 85, 99, 0.3);
  }

  .api-table tr:hover td {
    background: rgba(67, 56, 202, 0.1);
    color: #d1d5db;
  }

  .status-text {
    color: #d1d5db;
  }

  :deep(.n-card-header) {
    background: linear-gradient(135deg, #374151 0%, #1f2937 100%) !important;
    border-bottom-color: rgba(75, 85, 99, 0.3) !important;
    color: #f3f4f6 !important;
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .kline-demo-container {
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .kline-demo-container {
    padding: 12px;
  }

  .config-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .config-item label {
    font-size: 13px;
    min-width: auto;
  }

  .feature-list {
    padding: 16px;
  }

  .feature-list h4 {
    font-size: 16px;
  }

  .api-table {
    font-size: 12px;
  }

  .api-table th,
  .api-table td {
    padding: 12px 8px;
  }
}

@media (max-width: 480px) {
  .kline-demo-container {
    padding: 8px;
  }

  .config-panel,
  .chart-container,
  .demo-tabs {
    border-radius: 8px;
  }

  .feature-list {
    padding: 12px;
  }

  .api-table th,
  .api-table td {
    padding: 8px 4px;
  }
}

/* 动画效果 */
.kline-demo-container > * {
  animation: slideInUp 0.6s ease-out;
}

.kline-demo-container > *:nth-child(1) {
  animation-delay: 0.1s;
}

.kline-demo-container > *:nth-child(2) {
  animation-delay: 0.2s;
}

.kline-demo-container > *:nth-child(3) {
  animation-delay: 0.3s;
}

.kline-demo-container > *:nth-child(4) {
  animation-delay: 0.4s;
}

.kline-demo-container > *:nth-child(5) {
  animation-delay: 0.5s;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(243, 244, 246, 0.5);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #9ca3af 0%, #6b7280 100%);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
}

@media (prefers-color-scheme: dark) {
  ::-webkit-scrollbar-track {
    background: rgba(55, 65, 81, 0.5);
  }

  ::-webkit-scrollbar-thumb {
    background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
  }

  ::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(135deg, #9ca3af 0%, #6b7280 100%);
  }
}
</style>
