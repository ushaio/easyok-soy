<script lang="ts" setup>
import { computed, onMounted, reactive, ref } from 'vue';
import { useMessage } from 'naive-ui';
import { CheckCircleOutlined } from '@vicons/antd';
import {
  fetchHistoryCandles // 直接使用历史K线接口
} from '@/service/api/exchange/kline';
import MyKLineChartV9 from '@/components/myKLineChartV9/index.vue';
import type { KLineDataItem, MyKLineChartInstance } from '@/components/myKLineChartV9/types';

defineOptions({
  name: 'KLineChartV9Test'
});

const message = useMessage();

// 图表实例引用
const chartRef = ref<MyKLineChartInstance>();

// 交易所配置
const EXCHANGE_OPTIONS = [
  { label: 'OKX', value: 'okx' },
  { label: 'Binance', value: 'binance' },
  { label: 'Huobi', value: 'huobi' },
  { label: 'Bybit', value: 'bybit' }
];

// 常用交易对 - 根据不同交易所格式化
const POPULAR_SYMBOLS = {
  okx: [
    'BTC-USDT',
    'ETH-USDT',
    'BNB-USDT',
    'SOL-USDT',
    'XRP-USDT',
    'ADA-USDT',
    'DOGE-USDT',
    'AVAX-USDT',
    'DOT-USDT',
    'LINK-USDT'
  ],
  binance: [
    'BTCUSDT',
    'ETHUSDT',
    'BNBUSDT',
    'SOLUSDT',
    'XRPUSDT',
    'ADAUSDT',
    'DOGEUSDT',
    'AVAXUSDT',
    'DOTUSDT',
    'LINKUSDT'
  ],
  huobi: [
    'btcusdt',
    'ethusdt',
    'bnbusdt',
    'solusdt',
    'xrpusdt',
    'adausdt',
    'dogeusdt',
    'avaxusdt',
    'dotusdt',
    'linkusdt'
  ],
  bybit: [
    'BTCUSDT',
    'ETHUSDT',
    'BNBUSDT',
    'SOLUSDT',
    'XRPUSDT',
    'ADAUSDT',
    'DOGEUSDT',
    'AVAXUSDT',
    'DOTUSDT',
    'LINKUSDT'
  ]
} as const;

// 筛选条件状态 - 简化状态管理
const filterState = reactive({
  exchangeCode: 'okx' as keyof typeof POPULAR_SYMBOLS,
  symbol: 'BTC-USDT',
  customSymbol: '',
  timeframe: '1h', // 添加时间粒度选择
  limit: 500,
  isLoadingData: false
});

// 组件功能开关状态
const featureState = reactive({
  enablePreload: false, // 预加载开关，默认关闭
  loadMore: true // 加载更多开关
});

// 时间粒度选项
const TIMEFRAME_OPTIONS = [
  { label: '1分钟', value: '1m' },
  { label: '5分钟', value: '5m' },
  { label: '15分钟', value: '15m' },
  { label: '30分钟', value: '30m' },
  { label: '1小时', value: '1h' },
  { label: '4小时', value: '4h' },
  { label: '1天', value: '1d' },
  { label: '1周', value: '1w' }
];

// 计算属性 - 当前交易所的交易对列表
const currentSymbols = computed(() => {
  return POPULAR_SYMBOLS[filterState.exchangeCode] || POPULAR_SYMBOLS.okx;
});

// 计算属性 - 当前选择的交易对
const currentSymbol = computed(() => {
  return filterState.customSymbol.trim() || filterState.symbol;
});

// 计算属性 - API请求参数（提供给组件的基础参数）
const apiParams = computed(() => {
  return {
    exchangeCode: filterState.exchangeCode,
    symbol: currentSymbol.value,
    timeframe: filterState.timeframe,
    limit: filterState.limit
  };
});

// 简化后的操作方法 - 不再需要复杂的数据管理
const selectSymbol = (symbol: string) => {
  filterState.customSymbol = '';
  filterState.symbol = symbol;
  // API参数变化会自动触发组件重新加载数据
};

const resetFilters = () => {
  const defaultSymbol = POPULAR_SYMBOLS[filterState.exchangeCode][0];
  filterState.symbol = defaultSymbol;
  filterState.customSymbol = '';
  filterState.timeframe = '1h';
  filterState.limit = 500;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const handleExchangeChange = () => {
  const defaultSymbol = POPULAR_SYMBOLS[filterState.exchangeCode][0];
  filterState.symbol = defaultSymbol;
  filterState.customSymbol = '';
  // API参数变化会自动触发组件重新加载数据
};

// 图表事件处理
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const handleChartReady = (_chart: any) => {
  message.success('图表初始化完成');
};

const handleDataLoaded = (data: KLineDataItem[]) => {
  message.info(`已加载 ${data.length} 条K线数据`);
};

// 处理时间周期切换事件
const handlePeriodChange = (period: string) => {
  filterState.timeframe = period;
  message.info(`时间周期已切换到 ${period}`);
};

// 组件挂载时不需要手动加载数据，组件会自动处理
onMounted(() => {
  // 组件会自动处理数据加载
});
</script>

<template>
  <div class="klinechart-v9-test">
    <!-- 顶部数据状态信息 -->
    <div class="top-status-bar">
      <div class="status-info">
        <div class="status-item">
          <span class="label">交易所:</span>
          <NTag type="primary" size="small">{{ filterState.exchangeCode.toUpperCase() }}</NTag>
        </div>

        <div class="status-item">
          <span class="label">交易对:</span>
          <NTag type="success" size="small">{{ currentSymbol }}</NTag>
        </div>

        <div class="status-item">
          <span class="label">时间粒度:</span>
          <NTag type="info" size="small">{{ filterState.timeframe }}</NTag>
        </div>

        <div class="status-item">
          <span class="label">数据条数:</span>
          <NTag type="warning" size="small">{{ filterState.limit }}</NTag>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 - 左右分栏布局 -->
    <div class="main-content">
      <!-- 左侧K线图区域 (70%) -->
      <div class="chart-section">
        <!-- 图表容器 -->
        <div class="chart-container">
          <MyKLineChartV9
            ref="chartRef"
            :key="`chart-${filterState.exchangeCode}-${currentSymbol}`"
            :req-api="fetchHistoryCandles"
            :req-param="apiParams"
            :load-more="featureState.loadMore"
            :enable-preload="featureState.enablePreload"
            :initial-period="filterState.timeframe"
            :auto-resize="true"
            height="600px"
            width="100%"
            @chart-ready="handleChartReady"
            @data-loaded="handleDataLoaded"
            @period-change="handlePeriodChange"
          />
        </div>

        <!-- 数据详情（可折叠） -->
        <div class="data-details">
          <NCollapse>
            <NCollapseItem title="📊 组件使用说明" name="usage-details">
              <div class="usage-content">
                <h4>🎯 新特性展示</h4>
                <ul>
                  <li>
                    <strong>API自动接入</strong>
                    : 组件通过
                    <code>req-api</code>
                    和
                    <code>req-param</code>
                    自动处理数据请求
                  </li>
                  <li>
                    <strong>参数响应式更新</strong>
                    : 修改任意参数都会自动触发数据重新加载
                  </li>
                  <li>
                    <strong>多格式数据支持</strong>
                    : 自动处理各种API响应格式
                  </li>
                  <li>
                    <strong>历史数据加载</strong>
                    : 支持forward/backward双向数据加载
                  </li>
                  <li>
                    <strong>智能预加载</strong>
                    : 可选的预加载功能，提升滑动体验（默认关闭）
                  </li>
                  <li>
                    <strong>内置配置管理</strong>
                    : 图表配置和指标由组件内部管理
                  </li>
                </ul>

                <h4>⚙️ 当前API参数</h4>
                <pre>{{ JSON.stringify(apiParams, null, 2) }}</pre>

                <h4>📝 组件配置</h4>
                <pre>{{
                  JSON.stringify(
                    {
                      reqApi: 'fetchHistoryCandles (历史K线接口)',
                      reqParam: '{ exchangeCode, symbol, timeframe, limit }',
                      loadMore: featureState.loadMore,
                      enablePreload: featureState.enablePreload,
                      autoResize: true,
                      height: '600px',
                      width: '100%'
                    },
                    null,
                    2
                  )
                }}</pre>

                <h4>🚀 参数组装逻辑</h4>
                <p style="font-size: 12px; color: #666; margin: 8px 0">
                  组件内部会使用buildKLineParams自动转换参数格式，无需手动处理
                </p>
              </div>
            </NCollapseItem>
          </NCollapse>
        </div>
      </div>

      <!-- 右侧参数配置区域 (30%) -->
      <div class="config-section">
        <div class="filter-panel">
          <NCard title="📋 API参数配置" size="small">
            <div class="filter-content">
              <div class="filter-column">
                <!-- 交易所选择 -->
                <div class="filter-item">
                  <label class="filter-label">交易所:</label>
                  <NSelect
                    v-model:value="filterState.exchangeCode"
                    :options="EXCHANGE_OPTIONS"
                    placeholder="选择交易所"
                    style="width: 100%"
                  />
                </div>

                <!-- 交易对输入 -->
                <div class="filter-item">
                  <label class="filter-label">交易对:</label>
                  <NInput
                    v-model:value="filterState.customSymbol"
                    placeholder="输入交易对 (如: BTCUSDT)"
                    style="width: 100%"
                    clearable
                  />
                </div>

                <!-- 时间粒度选择 -->
                <div class="filter-item">
                  <label class="filter-label">时间粒度:</label>
                  <NSelect
                    v-model:value="filterState.timeframe"
                    :options="TIMEFRAME_OPTIONS"
                    placeholder="选择时间粒度"
                    style="width: 100%"
                  />
                </div>

                <!-- 数据条数 -->
                <div class="filter-item">
                  <label class="filter-label">数据条数:</label>
                  <NInputNumber
                    v-model:value="filterState.limit"
                    :min="100"
                    :max="1000"
                    :step="100"
                    style="width: 100%"
                  />
                </div>

                <!-- 功能开关 -->
                <div class="filter-item">
                  <label class="filter-label">功能开关:</label>
                  <div class="switch-group">
                    <div class="switch-item">
                      <NSwitch v-model:value="featureState.loadMore" size="small" />
                      <span class="switch-label">加载更多</span>
                    </div>
                    <div class="switch-item">
                      <NSwitch v-model:value="featureState.enablePreload" size="small" />
                      <span class="switch-label">预加载</span>
                    </div>
                  </div>
                </div>

                <!-- 操作按钮 -->
                <div class="filter-actions">
                  <NButton type="primary" style="width: 100%" @click="resetFilters">重置参数</NButton>
                </div>
              </div>

              <!-- 快速选择交易对 -->
              <div class="quick-select-section">
                <span class="quick-label">常用交易对:</span>
                <div class="symbol-tags">
                  <NTag
                    v-for="symbol in currentSymbols"
                    :key="symbol"
                    :type="filterState.symbol === symbol ? 'primary' : 'default'"
                    :bordered="false"
                    checkable
                    :checked="filterState.symbol === symbol"
                    class="symbol-tag"
                    @click="selectSymbol(symbol)"
                  >
                    {{ symbol }}
                  </NTag>
                </div>
              </div>

              <!-- 数据状态指示器 -->
              <div class="data-status-bar">
                <div class="status-info-compact">
                  <NTag type="info" bordered size="small">
                    <template #icon>
                      <NIcon>
                        <CheckCircleOutlined />
                      </NIcon>
                    </template>
                    自动请求数据
                  </NTag>
                </div>

                <div class="status-tip">
                  <span>💡 修改参数自动重新加载</span>
                </div>

                <div class="api-params-display">
                  <div class="api-label">API参数:</div>
                  <div class="api-value">{{ JSON.stringify(apiParams) }}</div>
                </div>
              </div>
            </div>
          </NCard>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.klinechart-v9-test {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

/* 顶部数据状态信息 */
.top-status-bar {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 20px;
  padding: 16px 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 主要内容区域 - 左右分栏布局 */
.main-content {
  display: flex;
  gap: 20px;
  /* 移除固定的min-height，让内容自适应 */
}

/* 左侧K线图区域 (70%) */
.chart-section {
  flex: 7;
  display: flex;
  flex-direction: column;
  gap: 20px;
  min-height: 0; /* 允许内容自适应高度 */
}

/* 右侧参数配置区域 (30%) */
.config-section {
  flex: 3;
  min-width: 320px;
}

/* 筛选条件面板 */
.filter-panel {
  height: fit-content;
  position: sticky;
  top: 20px;
}

.filter-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-column {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
  font-weight: 500;
}

.filter-actions {
  margin-top: 8px;
}

/* 功能开关样式 */
.switch-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.switch-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.switch-label {
  font-size: 13px;
  color: #606266;
  user-select: none;
}

.quick-select-section {
  padding-top: 12px;
  border-top: 1px solid #e4e7ed;
}

.quick-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
  display: block;
  margin-bottom: 8px;
}

.symbol-tags {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}

.symbol-tag {
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 12px;
}

.symbol-tag:hover {
  transform: translateY(-1px);
}

/* 数据状态指示器 */
.data-status-bar {
  margin-top: 12px;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.status-info-compact {
  display: flex;
  justify-content: center;
  margin-bottom: 8px;
}

.status-tip {
  text-align: center;
  margin-bottom: 8px;
}

.status-tip span {
  font-size: 12px;
  color: #666;
}

.api-params-display {
  border-top: 1px solid #e4e7ed;
  padding-top: 8px;
}

.api-label {
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}

.api-value {
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 11px;
  background: #f1f2f6;
  padding: 6px;
  border-radius: 3px;
  word-break: break-all;
  max-height: 60px;
  overflow-y: auto;
}

/* 状态栏 */
.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.status-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.status-label {
  font-size: 14px;
  color: #606266;
}

.status-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-item .label {
  font-size: 13px;
  color: #909399;
}

.loading-indicators {
  display: flex;
  gap: 12px;
}

.loading-item {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: #409eff;
}

/* 图表容器 */
.chart-container {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  /* 移除 flex: 1，让容器根据内容自适应高度 */
}

/* 确保图表组件填满容器 */
.chart-container :deep(.my-kline-chart-v9) {
  width: 100%;
  height: 100%;
}

/* 确保图表内部元素没有多余间距 */
.chart-container :deep(.klinecharts-container) {
  margin: 0;
  padding: 0;
}

/* 数据详情 */
.data-details {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.details-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
  padding: 16px;
}

.detail-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.detail-item .label {
  font-size: 13px;
  color: #606266;
  font-weight: 500;
}

.detail-item .value {
  font-family: 'Courier New', monospace;
  font-weight: 600;
  font-size: 14px;
}

.value.price {
  color: #409eff;
}

.value.high {
  color: #67c23a;
}

.value.low {
  color: #f56c6c;
}

.value.volume {
  color: #e6a23c;
}

/* 暗色主题适配 */
:global(.dark) .top-status-bar,
:global(.dark) .status-bar,
:global(.dark) .chart-container,
:global(.dark) .data-details,
:global(.dark) .filter-panel :deep(.n-card) {
  background: #2d3748;
  color: #e2e8f0;
}

:global(.dark) .filter-label,
:global(.dark) .status-label,
:global(.dark) .quick-label {
  color: #a0aec0;
}

:global(.dark) .detail-item,
:global(.dark) .data-status-bar {
  background: #4a5568;
}

:global(.dark) .api-value {
  background: #4a5568;
  color: #e2e8f0;
}

/* 使用说明样式 */
.usage-content {
  padding: 16px;
}

.usage-content h4 {
  color: #409eff;
  margin: 16px 0 8px 0;
  font-weight: 600;
}

.usage-content ul {
  margin: 8px 0;
  padding-left: 20px;
}

.usage-content li {
  margin: 4px 0;
  line-height: 1.5;
}

.usage-content code {
  background: #f1f2f6;
  padding: 2px 4px;
  border-radius: 3px;
  font-family: 'Monaco', 'Consolas', monospace;
  font-size: 12px;
}

.usage-content pre {
  background: #f8f9fa;
  padding: 12px;
  border-radius: 6px;
  overflow-x: auto;
  font-size: 12px;
  line-height: 1.4;
  border: 1px solid #e9ecef;
}

/* 暗色主题适配 */
:global(.dark) .usage-content pre {
  background: #2d3748;
  border-color: #4a5568;
  color: #e2e8f0;
}

:global(.dark) .usage-content code {
  background: #4a5568;
  color: #e2e8f0;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .main-content {
    flex-direction: column;
  }

  .chart-section {
    order: 2;
  }

  .config-section {
    order: 1;
    min-width: unset;
  }

  .filter-panel {
    position: static;
  }
}

@media (max-width: 768px) {
  .klinechart-v9-test {
    padding: 12px;
  }

  .main-content {
    gap: 12px;
  }

  .status-bar {
    flex-direction: column;
    gap: 12px;
  }

  .status-info {
    justify-content: center;
  }

  .symbol-tags {
    gap: 4px;
  }

  .symbol-tag {
    font-size: 11px;
  }

  .details-grid {
    grid-template-columns: 1fr;
  }
}
</style>
