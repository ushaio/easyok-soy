<script lang="ts" setup>
import { nextTick, onUnmounted, reactive, ref } from 'vue';
import MyKLineChartProV0 from '@/components/myKLineChartProV0/index.vue';
import type {
  MyKLineChartProInstance,
  MyKLineChartProOptions,
  SymbolInfo,
  Period,
  MockDataConfig
} from '@/components/myKLineChartProV0/types';
import { 
  DEFAULT_SYMBOLS, 
  DEFAULT_PERIODS, 
  DEFAULT_MAIN_INDICATORS,
  DEFAULT_SUB_INDICATORS
} from '@/components/myKLineChartProV0/types';

// 页面标题
defineOptions({
  name: 'KLineChartProV0Test'
});

// 图表实例引用
const chartRef = ref<MyKLineChartProInstance>();

// 页面状态
const pageState = reactive({
  isChartReady: false,
  currentSymbol: DEFAULT_SYMBOLS[0],
  currentPeriod: DEFAULT_PERIODS[6], // 1D
  theme: 'light' as 'light' | 'dark',
  drawingBarVisible: true,
  useMockData: true,
  mockDataStartPrice: 50000,
  mockDataVolatility: 0.02,
  mockDataTrend: 'up' as 'up' | 'down' | 'sideways',
  
  // 控制面板状态
  showControls: true,
  
  // 指标状态
  mainIndicators: ['MA'],
  subIndicators: ['VOL'],
  
  // 统计信息
  stats: {
    symbolChanges: 0,
    periodChanges: 0,
    themeChanges: 0
  }
});

// 图表配置
const chartOptions = reactive<MyKLineChartProOptions>({
  theme: pageState.theme,
  locale: 'zh-CN',
  drawingBarVisible: pageState.drawingBarVisible,
  symbol: pageState.currentSymbol,
  period: pageState.currentPeriod,
  periods: DEFAULT_PERIODS,
  mainIndicators: pageState.mainIndicators,
  subIndicators: pageState.subIndicators,
  height: '600px',
  width: '100%',
  autoResize: true,
  onReady: () => {
    console.log('📊 KLineChartPro is ready!');
    pageState.isChartReady = true;
  },
  onSymbolChange: (symbol) => {
    console.log('📈 Symbol changed:', symbol);
    pageState.currentSymbol = symbol;
    pageState.stats.symbolChanges++;
  },
  onPeriodChange: (period) => {
    console.log('⏰ Period changed:', period);
    pageState.currentPeriod = period;
    pageState.stats.periodChanges++;
  },
  onError: (error) => {
    console.error('❌ Chart error:', error);
    window.$message?.error(`图表错误: ${error.message}`);
  }
});

// 模拟数据配置
const mockConfig = reactive<MockDataConfig>({
  symbol: pageState.currentSymbol.ticker,
  startPrice: pageState.mockDataStartPrice,
  days: 365,
  volatility: pageState.mockDataVolatility,
  trend: pageState.mockDataTrend,
  volume: {
    min: 100,
    max: 1000
  }
});

// 切换交易对
function changeSymbol(symbol: SymbolInfo) {
  if (chartRef.value?.isReady()) {
    chartRef.value.setSymbol(symbol);
    mockConfig.symbol = symbol.ticker;
  }
}

// 切换周期
function changePeriod(period: Period) {
  if (chartRef.value?.isReady()) {
    chartRef.value.setPeriod(period);
  }
}

// 切换主题
function toggleTheme() {
  pageState.theme = pageState.theme === 'light' ? 'dark' : 'light';
  chartOptions.theme = pageState.theme;
  pageState.stats.themeChanges++;
  
  if (chartRef.value?.isReady()) {
    chartRef.value.setTheme(pageState.theme);
  }
}

// 切换绘图工具栏
function toggleDrawingBar() {
  pageState.drawingBarVisible = !pageState.drawingBarVisible;
  chartOptions.drawingBarVisible = pageState.drawingBarVisible;
}

// 切换模拟数据
function toggleMockData() {
  pageState.useMockData = !pageState.useMockData;
  window.$message?.info(`${pageState.useMockData ? '已启用' : '已禁用'}模拟数据`);
}

// 更新模拟数据配置
function updateMockConfig() {
  mockConfig.startPrice = pageState.mockDataStartPrice;
  mockConfig.volatility = pageState.mockDataVolatility;
  mockConfig.trend = pageState.mockDataTrend;
  window.$message?.success('模拟数据配置已更新');
}

// 添加主图指标
function addMainIndicator(indicator: string) {
  if (!pageState.mainIndicators.includes(indicator)) {
    pageState.mainIndicators.push(indicator);
    chartOptions.mainIndicators = [...pageState.mainIndicators];
    window.$message?.success(`已添加主图指标: ${indicator}`);
  }
}

// 移除主图指标
function removeMainIndicator(indicator: string) {
  const index = pageState.mainIndicators.indexOf(indicator);
  if (index > -1) {
    pageState.mainIndicators.splice(index, 1);
    chartOptions.mainIndicators = [...pageState.mainIndicators];
    window.$message?.success(`已移除主图指标: ${indicator}`);
  }
}

// 添加副图指标
function addSubIndicator(indicator: string) {
  if (!pageState.subIndicators.includes(indicator)) {
    pageState.subIndicators.push(indicator);
    chartOptions.subIndicators = [...pageState.subIndicators];
    window.$message?.success(`已添加副图指标: ${indicator}`);
  }
}

// 移除副图指标
function removeSubIndicator(indicator: string) {
  const index = pageState.subIndicators.indexOf(indicator);
  if (index > -1) {
    pageState.subIndicators.splice(index, 1);
    chartOptions.subIndicators = [...pageState.subIndicators];
    window.$message?.success(`已移除副图指标: ${indicator}`);
  }
}

// 重置图表
async function resetChart() {
  if (chartRef.value) {
    chartRef.value.dispose();
    await nextTick();
    // 图表会自动重新初始化
    pageState.isChartReady = false;
    window.$message?.success('图表已重置');
  }
}

// 获取图表信息
function getChartInfo() {
  if (chartRef.value?.isReady()) {
    const info = {
      当前主题: chartRef.value.getTheme(),
      当前语言: chartRef.value.getLocale(),
      当前时区: chartRef.value.getTimezone(),
      当前交易对: chartRef.value.getSymbol(),
      当前周期: chartRef.value.getPeriod(),
      容器: chartRef.value.getContainer()?.tagName
    };
    
    console.log('📊 Chart Info:', info);
    window.$message?.success('图表信息已输出到控制台');
    return info;
  }
  return null;
}

// 调整图表大小
function resizeChart() {
  if (chartRef.value?.isReady()) {
    chartRef.value.resize();
    window.$message?.success('图表大小已调整');
  }
}

// 组件卸载时清理
onUnmounted(() => {
  if (chartRef.value) {
    chartRef.value.dispose();
  }
});
</script>

<template>
  <div class="kline-chart-pro-test">
    <div class="page-header">
      <h1>KLineChartPro v0.1.1 测试页面</h1>
      <p class="description">
        基于 MyKLineChartProV0 封装组件的功能测试与演示
      </p>
    </div>

    <!-- 控制面板 -->
    <div class="control-panel" v-if="pageState.showControls">
      <NCard title="图表控制" size="small">
        <div class="controls-grid">
          <!-- 基础控制 -->
          <div class="control-section">
            <h4>基础控制</h4>
            <div class="control-buttons">
              <NButton 
                type="primary" 
                @click="toggleTheme"
                :disabled="!pageState.isChartReady"
              >
                切换主题 ({{ pageState.theme }})
              </NButton>
              <NButton 
                type="default" 
                @click="toggleDrawingBar"
                :disabled="!pageState.isChartReady"
              >
                {{ pageState.drawingBarVisible ? '隐藏' : '显示' }}绘图工具
              </NButton>
              <NButton 
                type="warning" 
                @click="resetChart"
                :disabled="!pageState.isChartReady"
              >
                重置图表
              </NButton>
            </div>
          </div>

          <!-- 交易对选择 -->
          <div class="control-section">
            <h4>交易对</h4>
            <div class="symbol-buttons">
              <NButton
                v-for="symbol in DEFAULT_SYMBOLS"
                :key="symbol.ticker"
                :type="pageState.currentSymbol.ticker === symbol.ticker ? 'primary' : 'default'"
                size="small"
                @click="changeSymbol(symbol)"
                :disabled="!pageState.isChartReady"
              >
                {{ symbol.ticker }}
              </NButton>
            </div>
          </div>

          <!-- 周期选择 -->
          <div class="control-section">
            <h4>时间周期</h4>
            <div class="period-buttons">
              <NButton
                v-for="period in DEFAULT_PERIODS.slice(0, 9)"
                :key="period.text"
                :type="pageState.currentPeriod.text === period.text ? 'primary' : 'default'"
                size="small"
                @click="changePeriod(period)"
                :disabled="!pageState.isChartReady"
              >
                {{ period.text }}
              </NButton>
            </div>
          </div>
        </div>
      </NCard>

      <!-- 模拟数据配置 -->
      <NCard title="模拟数据配置" size="small" class="mt-4">
        <div class="mock-controls">
          <div class="mock-toggle">
            <NSwitch 
              v-model:value="pageState.useMockData" 
              @update:value="toggleMockData"
            />
            <span class="ml-2">使用模拟数据</span>
          </div>

          <div class="mock-params" v-if="pageState.useMockData">
            <div class="param-group">
              <label>起始价格:</label>
              <NInputNumber 
                v-model:value="pageState.mockDataStartPrice"
                :min="1"
                :max="100000"
                :step="1000"
                @update:value="updateMockConfig"
              />
            </div>
            <div class="param-group">
              <label>波动率:</label>
              <NInputNumber 
                v-model:value="pageState.mockDataVolatility"
                :min="0.001"
                :max="0.1"
                :step="0.001"
                :precision="3"
                @update:value="updateMockConfig"
              />
            </div>
            <div class="param-group">
              <label>趋势:</label>
              <NSelect 
                v-model:value="pageState.mockDataTrend"
                :options="[
                  { label: '上涨', value: 'up' },
                  { label: '下跌', value: 'down' },
                  { label: '震荡', value: 'sideways' }
                ]"
                @update:value="updateMockConfig"
              />
            </div>
          </div>
        </div>
      </NCard>

      <!-- 指标配置 -->
      <NCard title="技术指标" size="small" class="mt-4">
        <div class="indicators-config">
          <div class="indicator-group">
            <h4>主图指标</h4>
            <div class="current-indicators">
              <NTag
                v-for="indicator in pageState.mainIndicators"
                :key="indicator"
                closable
                @close="removeMainIndicator(indicator)"
              >
                {{ indicator }}
              </NTag>
            </div>
            <div class="available-indicators">
              <NButton
                v-for="indicator in DEFAULT_MAIN_INDICATORS.filter(i => !pageState.mainIndicators.includes(i))"
                :key="indicator"
                size="small"
                @click="addMainIndicator(indicator)"
              >
                + {{ indicator }}
              </NButton>
            </div>
          </div>

          <div class="indicator-group">
            <h4>副图指标</h4>
            <div class="current-indicators">
              <NTag
                v-for="indicator in pageState.subIndicators"
                :key="indicator"
                closable
                @close="removeSubIndicator(indicator)"
              >
                {{ indicator }}
              </NTag>
            </div>
            <div class="available-indicators">
              <NButton
                v-for="indicator in DEFAULT_SUB_INDICATORS.filter(i => !pageState.subIndicators.includes(i))"
                :key="indicator"
                size="small"
                @click="addSubIndicator(indicator)"
              >
                + {{ indicator }}
              </NButton>
            </div>
          </div>
        </div>
      </NCard>
    </div>

    <!-- 状态信息 -->
    <div class="status-bar">
      <div class="status-info">
        <span :class="['status-indicator', pageState.isChartReady ? 'ready' : 'loading']">
          {{ pageState.isChartReady ? '🟢' : '🔄' }}
        </span>
        <span>状态: {{ pageState.isChartReady ? '就绪' : '加载中' }}</span>
        <span class="separator">|</span>
        <span>交易对: {{ pageState.currentSymbol.ticker }}</span>
        <span class="separator">|</span>
        <span>周期: {{ pageState.currentPeriod.text }}</span>
        <span class="separator">|</span>
        <span>主题: {{ pageState.theme }}</span>
      </div>

      <div class="status-actions">
        <NButton 
          text 
          size="small" 
          @click="getChartInfo"
          :disabled="!pageState.isChartReady"
        >
          获取信息
        </NButton>
        <NButton 
          text 
          size="small" 
          @click="resizeChart"
          :disabled="!pageState.isChartReady"
        >
          调整大小
        </NButton>
        <NButton 
          text 
          size="small" 
          @click="pageState.showControls = !pageState.showControls"
        >
          {{ pageState.showControls ? '隐藏' : '显示' }}控制面板
        </NButton>
      </div>
    </div>

    <!-- 图表容器 -->
    <div class="chart-wrapper">
      <MyKLineChartProV0
        ref="chartRef"
        :options="chartOptions"
        :mock-config="mockConfig"
        :use-mock-data="pageState.useMockData"
        height="600px"
        width="100%"
        :auto-resize="true"
        @chart-ready="(chart) => console.log('Chart ready:', chart)"
        @symbol-change="(symbol) => console.log('Symbol changed:', symbol)"
        @period-change="(period) => console.log('Period changed:', period)"
        @error="(error) => console.error('Chart error:', error)"
      />
    </div>

    <!-- 统计信息 -->
    <div class="stats-panel" v-if="pageState.isChartReady">
      <NCard title="使用统计" size="small">
        <div class="stats-grid">
          <div class="stat-item">
            <span class="stat-label">交易对切换:</span>
            <span class="stat-value">{{ pageState.stats.symbolChanges }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">周期切换:</span>
            <span class="stat-value">{{ pageState.stats.periodChanges }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">主题切换:</span>
            <span class="stat-value">{{ pageState.stats.themeChanges }}</span>
          </div>
        </div>
      </NCard>
    </div>
  </div>
</template>

<style scoped>
.kline-chart-pro-test {
  padding: 20px;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.page-header {
  text-align: center;
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0;
  color: #333;
  font-size: 28px;
}

.description {
  margin: 8px 0 0;
  color: #666;
  font-size: 14px;
}

.control-panel {
  margin-bottom: 20px;
}

.controls-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.control-section h4 {
  margin: 0 0 12px;
  color: #333;
  font-size: 14px;
  font-weight: 600;
}

.control-buttons {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.symbol-buttons,
.period-buttons {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.mock-controls {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.mock-toggle {
  display: flex;
  align-items: center;
}

.mock-params {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.param-group {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.param-group label {
  font-size: 12px;
  color: #666;
  font-weight: 500;
}

.indicators-config {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.indicator-group h4 {
  margin: 0 0 12px;
  color: #333;
  font-size: 14px;
  font-weight: 600;
}

.current-indicators {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 12px;
  min-height: 32px;
}

.available-indicators {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: white;
  border-radius: 6px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
}

.status-info {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
}

.status-indicator {
  font-size: 12px;
}

.separator {
  color: #ddd;
}

.status-actions {
  display: flex;
  gap: 8px;
}

.chart-wrapper {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  margin-bottom: 20px;
}

.stats-panel {
  margin-top: 20px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 16px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 4px;
}

.stat-label {
  font-size: 14px;
  color: #666;
}

.stat-value {
  font-size: 18px;
  font-weight: 600;
  color: #3498db;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .kline-chart-pro-test {
    padding: 10px;
  }

  .controls-grid {
    grid-template-columns: 1fr;
  }

  .indicators-config {
    grid-template-columns: 1fr;
  }

  .status-bar {
    flex-direction: column;
    gap: 12px;
  }
}

/* 暗色主题适配 */
:global(.dark) .kline-chart-pro-test {
  background-color: #1f2937;
}

:global(.dark) .page-header h1 {
  color: #f9fafb;
}

:global(.dark) .description {
  color: #9ca3af;
}
</style>