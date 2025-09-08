<script lang="ts" setup>
import { computed, nextTick, onMounted, reactive, ref, watch } from 'vue';
import { useMessage } from 'naive-ui';
import { CheckCircleOutlined, DownloadOutlined, ReloadOutlined } from '@vicons/antd';
import {
  fetchKLineData, // 使用API模块中的通用K线获取函数
  buildKLineParams // ← 使用新的统一参数构建函数
} from '@/service/api/exchange/kline';
import MyKLineChartV9 from '@/components/myKLineChartV9/index.vue';
import type {
  IndicatorConfig,
  KLineDataItem,
  LoadDataParams,
  MyKLineChartInstance,
  MyKLineChartOptions
} from '@/components/myKLineChartV9/types';
import { COMMON_INDICATORS, DEFAULT_OPTIONS } from '@/components/myKLineChartV9/types';
import { calculateKLineStats, transformKLineData, validateKLineData } from '@/components/myKLineChartV9/utils';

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

// 删除复杂的图表数据状态管理，由组件内部处理
// const chartState = reactive({
//   klineData: [] as KLineDataItem[],
//   hasMore: true,
//   earliestTimestamp: 0
// });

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

// 图表配置 - 主题由组件内部管理
const chartOptions: MyKLineChartOptions = {
  ...DEFAULT_OPTIONS,
  pricePrecision: 4,
  volumePrecision: 2,
  height: 600,
  zoomEnabled: true,
  scrollEnabled: true,
  crosshairEnabled: true,
  offsetRightDistance: 80
};

// 预设指标
const indicators: IndicatorConfig[] = [
  { ...COMMON_INDICATORS.MA, calcParams: [5, 10, 20, 60] },
  {
    ...COMMON_INDICATORS.VOL,
    paneOptions: {
      height: 120,
      dragEnabled: true,
      gap: { top: 0.02, bottom: 0.02 }
    }
  }
];

// 计算属性 - 当前交易所的交易对列表
const currentSymbols = computed(() => {
  return POPULAR_SYMBOLS[filterState.exchangeCode] || POPULAR_SYMBOLS.okx;
});

// 计算属性 - 当前选择的交易对
const currentSymbol = computed(() => {
  return filterState.customSymbol.trim() || filterState.symbol;
});

// 计算属性 - API请求参数
const apiParams = computed(() => {
  return buildKLineParams(
    filterState.exchangeCode,
    currentSymbol.value,
    filterState.timeframe,
    filterState.limit
  );
});

// API请求函数
const klineApiFunction = async (params: any) => {
  console.log('🔄 组件内部API调用:', params);
  try {
    const result = await fetchKLineData(filterState.exchangeCode, 'spot', params);
    console.log('✅ API调用成功:', result?.length || 0, '条数据');
    return result;
  } catch (error) {
    console.error('❌ API调用失败:', error);
    throw error;
  }
};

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

const handleExchangeChange = () => {
  const defaultSymbol = POPULAR_SYMBOLS[filterState.exchangeCode][0];
  filterState.symbol = defaultSymbol;
  filterState.customSymbol = '';
  // API参数变化会自动触发组件重新加载数据
};

// 图表事件处理
const handleChartReady = (chart: any) => {
  console.log('🚀 Chart ready:', chart);
  message.success('图表初始化完成');
};

const handleDataLoaded = (data: KLineDataItem[]) => {
  console.log('📊 Chart data loaded, count:', data.length);
  message.info(`已加载 ${data.length} 条K线数据`);
};

// 监听交易所变化
watch(() => filterState.exchangeCode, handleExchangeChange);

// 组件挂载时不需要手动加载数据，组件会自动处理
onMounted(() => {
  console.log('🚀 页面挂载完成，等待组件自动加载数据...');
});
</script>

<template>
  <div class="klinechart-v9-test">
    <!-- 筛选条件面板 -->
    <div class="filter-panel">
      <NCard title="📋 API参数配置" size="small">
        <div class="filter-content">
          <div class="filter-row">
            <!-- 交易所选择 -->
            <div class="filter-item">
              <label class="filter-label">交易所:</label>
              <NSelect
                v-model:value="filterState.exchangeCode"
                :options="EXCHANGE_OPTIONS"
                placeholder="选择交易所"
                style="width: 120px"
              />
            </div>

            <!-- 交易对输入 -->
            <div class="filter-item">
              <label class="filter-label">交易对:</label>
              <NInput
                v-model:value="filterState.customSymbol"
                placeholder="输入交易对 (如: BTCUSDT)"
                style="width: 200px"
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
                style="width: 120px"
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
                style="width: 120px"
              />
            </div>

            <!-- 操作按钮 -->
            <div class="filter-actions">
              <NButton @click="resetFilters">重置参数</NButton>
            </div>
          </div>

          <!-- 快速选择交易对 -->
          <div class="quick-select-row">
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
          <div class="data-status-bar" style="margin-top: 12px; padding: 8px; background: #f8f9fa; border-radius: 6px">
            <div class="status-info" style="display: flex; align-items: center; flex-wrap: wrap; gap: 8px">
              <NTag type="info" bordered size="small">
                <template #icon>
                  <NIcon>
                    <CheckCircleOutlined />
                  </NIcon>
                </template>
                组件将自动请求API数据
              </NTag>
              
              <NTag type="success" bordered size="small">
                API参数: {{ JSON.stringify(apiParams) }}
              </NTag>
            </div>

            <div class="status-tip" style="margin-top: 6px">
              <span style="font-size: 12px; color: #666">💡 修改上述参数将自动触发数据重新加载</span>
            </div>
          </div>
        </div>
      </NCard>
    </div>

    <!-- 数据状态信息 -->
    <div class="status-bar">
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

    <!-- 图表容器 -->
    <div class="chart-container">
      <MyKLineChartV9
        ref="chartRef"
        :req-api="klineApiFunction"
        :req-param="apiParams"
        :options="chartOptions"
        :indicators="indicators"
        :load-more="true"
        :auto-resize="true"
        height="600px"
        width="100%"
        @chart-ready="handleChartReady"
        @data-loaded="handleDataLoaded"
      />
    </div>

    <!-- 数据详情（可折叠） -->
    <div class="data-details">
      <NCollapse>
        <NCollapseItem title="📊 组件使用说明" name="usage-details">
          <div class="usage-content">
            <h4>🎯 新特性展示</h4>
            <ul>
              <li><strong>API自动接入</strong>: 组件通过 <code>req-api</code> 和 <code>req-param</code> 自动处理数据请求</li>
              <li><strong>参数响应式更新</strong>: 修改任意参数都会自动触发数据重新加载</li>
              <li><strong>多格式数据支持</strong>: 自动处理各种API响应格式</li>
              <li><strong>错误容错处理</strong>: API失败时自动回退机制</li>
            </ul>
            
            <h4>⚙️ 当前API参数</h4>
            <pre>{{ JSON.stringify(apiParams, null, 2) }}</pre>
            
            <h4>📝 组件配置</h4>
            <pre>{{ JSON.stringify({
              reqApi: 'klineApiFunction',
              reqParam: 'apiParams (响应式)',
              options: 'chartOptions',
              indicators: 'indicators',
              loadMore: true,
              autoResize: true
            }, null, 2) }}</pre>
          </div>
        </NCollapseItem>
      </NCollapse>
    </div>
  </div>
</template>

<style scoped>
.klinechart-v9-test {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20px;
}

/* 筛选条件面板 */
.filter-panel {
  margin-bottom: 20px;
}

.filter-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.filter-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  color: #606266;
  white-space: nowrap;
  font-weight: 500;
}

.filter-actions {
  display: flex;
  gap: 8px;
  margin-left: auto;
}

.quick-select-row {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.quick-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
  white-space: nowrap;
}

.symbol-tags {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}

.symbol-tag {
  cursor: pointer;
  transition: all 0.2s ease;
}

.symbol-tag:hover {
  transform: translateY(-1px);
}

/* 状态栏 */
.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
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
  margin-bottom: 20px;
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
:global(.dark) .status-bar,
:global(.dark) .chart-container,
:global(.dark) .data-details {
  background: #2d3748;
  color: #e2e8f0;
}

:global(.dark) .filter-label,
:global(.dark) .status-label,
:global(.dark) .quick-label {
  color: #a0aec0;
}

:global(.dark) .detail-item {
  background: #4a5568;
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
@media (max-width: 768px) {
  .klinechart-v9-test {
    padding: 12px;
  }

  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-item {
    justify-content: space-between;
  }

  .filter-actions {
    margin-left: 0;
    justify-content: center;
  }

  .status-bar {
    flex-direction: column;
    gap: 12px;
  }

  .status-info {
    justify-content: center;
  }

  .details-grid {
    grid-template-columns: 1fr;
  }
}
</style>
