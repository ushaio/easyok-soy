<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useMessage } from 'naive-ui';
import { CheckCircleOutlined, DownloadOutlined, ReloadOutlined } from '@vicons/antd';
import {
  fetchHistoryCandles,
  buildKLineParams, // ← 使用新的统一参数构建函数
  type KLineData,
  type KLineParams,
  type KLineApiResponse,
  TIME_GRANULARITY_MAPPING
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

defineOptions({
  name: 'KLineChartV9Test'
});

const message = useMessage();

// 图表实例引用
const chartRef = ref<MyKLineChartInstance>();

// 移除自定义类型，使用现有接口类型

// 交易所配置
const EXCHANGE_OPTIONS = [
  { label: 'OKX', value: 'okx' },
  { label: 'Binance', value: 'binance' },
  { label: 'Huobi', value: 'huobi' },
  { label: 'Bybit', value: 'bybit' }
];

// 时间粒度配置 - 使用标准格式
const TIMEFRAME_OPTIONS = [
  { label: '1分钟', value: '1m' },
  { label: '3分钟', value: '3m' },
  { label: '5分钟', value: '5m' },
  { label: '15分钟', value: '15m' },
  { label: '30分钟', value: '30m' },
  { label: '1小时', value: '1h' },
  { label: '4小时', value: '4h' },
  { label: '1天', value: '1d' },
  { label: '1周', value: '1w' },
  { label: '1月', value: '1M' }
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
  ]
} as const;

// 筛选条件状态
const filterState = reactive({
  exchangeCode: 'okx' as keyof typeof POPULAR_SYMBOLS,
  symbol: 'BTC-USDT',
  timeframe: '1h',
  customSymbol: '',
  isLoadingData: false,
  isLoadingHistory: false
});

// 图表数据状态
const chartState = reactive({
  klineData: [] as KLineDataItem[],
  hasMore: true,
  earliestTimestamp: 0
});

// 图表配置
const chartOptions: MyKLineChartOptions = {
  ...DEFAULT_OPTIONS,
  theme: 'light',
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

// 移除复杂的参数构建逻辑，使用统一接口

// API请求函数 - 获取K线数据
const fetchKLineData = async (params: {
  exchangeCode: string;
  symbol: string;
  timeframe: string;
  limit?: number;
  after?: string;
}): Promise<KLineData[]> => {
  try {
    const requestParams = buildKLineParams(
      params.exchangeCode,
      params.symbol,
      params.timeframe,
      params.limit || 500,
      params.after
    );

    console.log('🔄 Requesting K-line data:', {
      exchangeCode: params.exchangeCode,
      originalParams: params,
      requestParams
    });

    const response: KLineApiResponse = await fetchHistoryCandles(params.exchangeCode, requestParams);

    // 详细的响应日志 - 分析响应结构
    console.log('📡 API Response Analysis:', {
      status: 'received',
      responseType: typeof response,
      isArray: Array.isArray(response),
      hasCode: 'code' in response,
      codeValue: response.code,
      codeType: typeof response.code,
      hasMsg: 'msg' in response,
      msgValue: response.msg,
      hasSuccess: 'success' in response,
      successValue: response.success,
      hasData: 'data' in response,
      dataType: response.data ? typeof response.data : 'undefined',
      dataIsArray: Array.isArray(response.data),
      dataLength: response.data?.length || 0,
      allKeys: Object.keys(response),
      fullResponse: response
    });

    // 更灵活的成功状态检查，支持多种响应格式
    let data: KLineData[] = [];
    let isSuccess = false;
    let successPath = '';

    // 检查不同的成功标识
    if (response.success === true) {
      // 格式1: { success: true, data: [...] }
      console.log('🎯 Success Check: Path 1 - response.success === true');
      isSuccess = true;
      successPath = 'success===true';
      data = response.data || response.result || [];
    } else if (response.code !== undefined) {
      // 格式2: { code: '0'/'200'/200, data: [...] }
      const code = String(response.code);
      console.log('🎯 Success Check: Path 2 - checking code:', { originalCode: response.code, stringCode: code });
      if (code === '0' || code === '200' || code === 'success') {
        isSuccess = true;
        successPath = `code=${code}`;
        data = response.data || response.result || [];
      } else {
        console.log('❌ Code check failed:', { code, acceptedValues: ['0', '200', 'success'] });
      }
    } else if (Array.isArray(response)) {
      // 格式3: 直接返回数组 [...]
      console.log('🎯 Success Check: Path 3 - response is array');
      isSuccess = true;
      successPath = 'directArray';
      data = response as unknown as KLineData[];
    } else if (response.data && Array.isArray(response.data)) {
      // 格式4: 有数据数组就认为成功
      console.log('🎯 Success Check: Path 4 - has data array');
      isSuccess = true;
      successPath = 'hasDataArray';
      data = response.data;
    } else {
      console.log('❌ All success checks failed');
    }

    console.log('📊 Success Check Result:', {
      isSuccess,
      successPath,
      dataCount: data.length,
      firstDataItem: data[0] || null
    });

    if (!isSuccess) {
      const errorMsg = response.msg || response.message || '接口返回错误';
      console.error('💥 Throwing error:', { code: response.code, msg: errorMsg, fullResponse: response });
      throw new Error(`API Error: code=${response.code}, msg=${errorMsg}`);
    }
    console.log('✅ K-line data fetched successfully:', {
      count: data.length,
      firstItem: data[0],
      lastItem: data[data.length - 1]
    });

    return data;
  } catch (error: any) {
    console.error('❌ Failed to fetch K-line data:', {
      error,
      message: error.message,
      stack: error.stack,
      params
    });
    message.error(`获取K线数据失败: ${error.message || '未知错误'}`);
    return [];
  }
};

// 数据转换函数 - 将API数据转换为图表数据 (已适配新的后端数据结构)
const transformKLineData = (apiData: KLineData[]): KLineDataItem[] => {
  console.log('🔄 Transforming K-line data:', {
    inputCount: apiData.length,
    sampleData: apiData[0]
  });

  const transformed = apiData
    .map(item => {
      // 后端数据结构已经匹配组件需求，直接使用
      const result: KLineDataItem = {
        timestamp: item.timestamp,
        open: typeof item.open === 'string' ? Number.parseFloat(item.open) : item.open,
        close: typeof item.close === 'string' ? Number.parseFloat(item.close) : item.close,
        high: typeof item.high === 'string' ? Number.parseFloat(item.high) : item.high,
        low: typeof item.low === 'string' ? Number.parseFloat(item.low) : item.low,
        volume: item.volume ? (typeof item.volume === 'string' ? Number.parseFloat(item.volume) : item.volume) : 0,
        turnover: item.turnover
          ? typeof item.turnover === 'string'
            ? Number.parseFloat(item.turnover)
            : item.turnover
          : undefined
      };

      return result;
    })
    .sort((a, b) => a.timestamp - b.timestamp);

  console.log('✅ K-line data transformed:', {
    outputCount: transformed.length,
    sampleTransformed: transformed[0]
  });

  return transformed;
};

// 加载K线数据（初始加载）
const loadKLineData = async () => {
  filterState.isLoadingData = true;

  try {
    console.log(`🔄 Loading initial K-line data:`, {
      exchangeCode: filterState.exchangeCode,
      symbol: currentSymbol.value,
      timeframe: filterState.timeframe
    });

    const apiData = await fetchKLineData({
      exchangeCode: filterState.exchangeCode,
      symbol: currentSymbol.value,
      timeframe: filterState.timeframe,
      limit: 500
      // 初始加载不传 after 参数
    });

    if (apiData.length === 0) {
      message.warning('未获取到K线数据');
      chartState.hasMore = false; // 只有在没有数据时才设为false
      return;
    }

    const transformedData = transformKLineData(apiData);

    // 设置初始数据
    chartState.klineData = transformedData;
    // 初始加载后总是设置为true，让后续的历史数据请求来决定是否还有更多数据
    chartState.hasMore = true;

    // 更新最早时间戳
    if (transformedData.length > 0) {
      chartState.earliestTimestamp = Math.min(...transformedData.map(item => item.timestamp));
    }

    console.log(`✅ Loaded ${transformedData.length} initial K-line records`, {
      earliestTimestamp: chartState.earliestTimestamp,
      hasMore: chartState.hasMore,
      note: 'hasMore=true, 等待历史数据请求来确定是否真的还有更多数据'
    });
  } catch (error) {
    console.error('❌ Error loading initial K-line data:', error);
    message.error('加载K线数据失败');
  } finally {
    filterState.isLoadingData = false;
  }
};

// 处理历史数据加载请求
const handleLoadMoreData = async (params: LoadDataParams) => {
  console.log('📈 Load more data request:', {
    type: params.type,
    hasMore: chartState.hasMore,
    isLoading: filterState.isLoadingHistory,
    currentDataCount: chartState.klineData.length,
    earliestTimestamp: chartState.earliestTimestamp
  });

  // 只在正在加载时跳过，不再基于hasMore预判
  if (filterState.isLoadingHistory) {
    console.log('⏸️ Skipping load: already loading');
    params.callback([], chartState.hasMore);
    return;
  }

  // 如果已经明确没有更多数据了（由之前的API响应确定），才跳过
  if (!chartState.hasMore) {
    console.log('⏸️ Skipping load: no more data confirmed by previous API response');
    params.callback([], false);
    return;
  }

  // 在最外层声明loadingMessage，确保所有catch块都能访问
  let loadingMessage: (() => void) | null = null;

  try {
    if (params.type === 'forward') {
      // 设置加载状态
      filterState.isLoadingHistory = true;

      // 加载更早的历史数据（向前加载）
      console.log('⬅️ Loading historical data (forward direction)');

      // 获取当前最早的时间戳作为after参数
      const afterTimestamp = chartState.earliestTimestamp;
      if (!afterTimestamp) {
        console.log('❌ No earliest timestamp available');
        params.callback([], false);
        return;
      }

      // 显示加载提示
      loadingMessage = message.loading('正在加载历史K线数据...', 0);

      try {
        // 调用API获取历史数据
        const apiData = await fetchKLineData({
          exchangeCode: filterState.exchangeCode,
          symbol: currentSymbol.value,
          timeframe: filterState.timeframe,
          limit: 500,
          after: afterTimestamp.toString() // 请求此时间戳之前的数据
        });

        // 重要：只有当API返回空数据时，才确定没有更多数据
        if (apiData.length === 0) {
          console.log('📭 No more historical data: API returned empty result');
          chartState.hasMore = false; // 基于API响应设置，不是预判
          params.callback([], false);
          // 关闭loading提示
          if (loadingMessage && typeof loadingMessage === 'function') {
            loadingMessage();
          }
          message.info('已加载全部历史数据');
          return;
        }

        // 转换数据
        const transformedData = transformKLineData(apiData);

        // 不再基于数据长度预判，保持hasMore为true，让下次请求来决定
        const newEarliestTimestamp = Math.min(...transformedData.map(item => item.timestamp));
        chartState.earliestTimestamp = newEarliestTimestamp;

        console.log('✅ Historical data loaded:', {
          newDataCount: transformedData.length,
          newEarliestTimestamp,
          hasMore: chartState.hasMore,
          note: 'KLineChart v9使用setLoadDataCallback机制，自动处理历史数据追加'
        });

        // 关闭加载提示，显示成功信息
        if (loadingMessage && typeof loadingMessage === 'function') {
          loadingMessage();
        }
        message.success(`已加载 ${transformedData.length} 条历史数据`);

        // 重要：使用setLoadDataCallback机制
        // KLineChart会自动追加数据到图表中，并保持当前视图位置
        // 不会跳回到最新数据，用户可以继续查看历史数据
        params.callback(transformedData, chartState.hasMore);

        // 注意：这里不更新 chartState.klineData，避免触发 Vue watch 导致位置重置
        // KLineChart 内部会管理实际的数据状态
        console.log('✅ 历史数据已通过 callback 传递给 KLineChart，不更新 Vue 状态避免位置重置');
      } catch (apiError) {
        // 安全地关闭loading消息
        if (loadingMessage && typeof loadingMessage === 'function') {
          loadingMessage();
        }
        console.error('❌ API call failed in history loading:', apiError);
        message.error('加载历史数据失败');
        params.callback([], chartState.hasMore);
      }
    } else {
      // 暂不支持向后加载（backward）
      console.log('⏸️ Backward loading not supported');
      params.callback([], false);
    }
  } catch (error) {
    // 安全地关闭loading消息（如果存在）
    if (loadingMessage && typeof loadingMessage === 'function') {
      loadingMessage();
    }
    console.error('❌ Error loading more data:', error);
    message.error('加载历史数据失败');
    params.callback([], chartState.hasMore); // 出错时保持原有hasMore状态
  } finally {
    filterState.isLoadingHistory = false;
  }
};

// 重置并加载数据
const refreshData = async () => {
  chartState.klineData = [];
  chartState.hasMore = true;
  chartState.earliestTimestamp = 0;
  await loadKLineData();
};

// 交易对搜索建议
const symbolSuggestions = computed(() => {
  const custom = filterState.customSymbol.trim().toUpperCase();
  if (!custom) return currentSymbols.value;

  return currentSymbols.value.filter(symbol => symbol.toUpperCase().includes(custom));
});

// 应用筛选条件
const applyFilters = async () => {
  if (!currentSymbol.value) {
    message.warning('请输入交易对');
    return;
  }

  await refreshData();
};

// 重置筛选条件
const resetFilters = () => {
  const defaultSymbol = POPULAR_SYMBOLS[filterState.exchangeCode][0];
  filterState.symbol = defaultSymbol;
  filterState.timeframe = '1h';
  filterState.customSymbol = '';
  refreshData();
};

// 快速选择交易对
const selectSymbol = (symbol: string) => {
  filterState.customSymbol = '';
  filterState.symbol = symbol;
  refreshData();
};

// 切换交易所时更新默认交易对
const handleExchangeChange = () => {
  const defaultSymbol = POPULAR_SYMBOLS[filterState.exchangeCode][0];
  filterState.symbol = defaultSymbol;
  filterState.customSymbol = '';
  refreshData();
};

// 图表事件处理
const handleChartReady = (chart: any) => {
  console.log('🚀 Chart ready');
};

const handleDataLoaded = (data: KLineDataItem[]) => {
  console.log('📊 Chart data loaded, count:', data.length);
};

// 监听筛选条件变化 - 自动请求数据
watch(() => filterState.exchangeCode, handleExchangeChange);

watch(
  () => filterState.timeframe,
  async () => {
    await refreshData();
  }
);

// 组件挂载时加载初始数据
onMounted(async () => {
  await nextTick();
  await loadKLineData();
});

// 清理
onUnmounted(() => {
  // 清理逻辑
});
</script>

<template>
  <div class="klinechart-v9-test">
    <!-- 页面头部 -->
    <div class="page-header">
      <div class="title-section">
        <h1>📈 实时K线图表</h1>
        <p>基于 KLineChart v9.8.10 的专业K线图表系统</p>
      </div>

      <div class="action-section">
        <NButton
          type="primary"
          :loading="filterState.isLoadingData"
          :disabled="filterState.isLoadingData"
          @click="refreshData"
        >
          <template #icon>
            <IconMaterialSymbolsRefreshRounded />
          </template>
          刷新数据
        </NButton>
      </div>
    </div>

    <!-- 筛选条件面板 -->
    <div class="filter-panel">
      <NCard title="📋 筛选条件" size="small">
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
                :loading="filterState.isLoadingData"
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
                :loading="filterState.isLoadingData"
              />
            </div>

            <!-- 交易对输入 -->
            <div class="filter-item">
              <label class="filter-label">交易对:</label>
              <NInput
                v-model:value="filterState.customSymbol"
                placeholder="输入交易对 (如: BTCUSDT)"
                style="width: 200px"
                :disabled="filterState.isLoadingData"
                @keyup.enter="applyFilters"
              />
            </div>

            <!-- 操作按钮 -->
            <div class="filter-actions">
              <NButton
                type="primary"
                :loading="filterState.isLoadingData"
                :disabled="!currentSymbol"
                @click="applyFilters"
              >
                查询
              </NButton>
              <NButton :disabled="filterState.isLoadingData" @click="resetFilters">重置</NButton>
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
              <NTag v-if="filterState.isLoadingData" type="warning" bordered size="small">
                <template #icon>
                  <NIcon>
                    <ReloadOutlined />
                  </NIcon>
                </template>
                正在加载数据...
              </NTag>
              <NTag v-else-if="chartState.klineData.length > 0" type="success" bordered size="small">
                <template #icon>
                  <NIcon>
                    <CheckCircleOutlined />
                  </NIcon>
                </template>
                已加载 {{ chartState.klineData.length }} 条数据
              </NTag>
              <NTag v-else type="default" bordered size="small">暂无数据</NTag>

              <NTag v-if="filterState.isLoadingHistory" type="info" bordered size="small">
                <template #icon>
                  <NIcon>
                    <DownloadOutlined />
                  </NIcon>
                </template>
                正在加载历史数据...
              </NTag>

              <NTag v-else-if="chartState.hasMore && chartState.klineData.length > 0" type="info" bordered size="small">
                可继续加载历史数据
              </NTag>

              <NTag
                v-else-if="!chartState.hasMore && chartState.klineData.length > 0"
                type="default"
                bordered
                size="small"
              >
                已加载全部数据
              </NTag>
            </div>

            <div
              v-if="chartState.klineData.length > 0 && chartState.hasMore"
              class="status-tip"
              style="margin-top: 6px"
            >
              <span style="font-size: 12px; color: #666">💡 拖动图表到左侧边缘可自动加载更多历史数据</span>
            </div>
          </div>
        </div>
      </NCard>
    </div>

    <!-- 数据状态信息 -->
    <div class="status-bar">
      <div class="status-info">
        <NBadge :value="chartState.klineData.length" type="info">
          <span class="status-label">数据条数</span>
        </NBadge>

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
          <NTag type="warning" size="small">{{ filterState.timeframe }}</NTag>
        </div>

        <div class="status-item">
          <span class="label">历史数据:</span>
          <NTag :type="chartState.hasMore ? 'info' : 'default'" size="small">
            {{ chartState.hasMore ? '支持加载' : '已全部加载' }}
          </NTag>
        </div>
      </div>

      <!-- 加载指示器 -->
      <div class="loading-indicators">
        <div v-if="filterState.isLoadingData" class="loading-item">
          <NSpin size="small" />
          <span>加载中...</span>
        </div>
        <div v-if="filterState.isLoadingHistory" class="loading-item">
          <NSpin size="small" />
          <span>加载历史数据...</span>
        </div>
      </div>
    </div>

    <!-- 图表容器 -->
    <div class="chart-container">
      <MyKLineChartV9
        ref="chartRef"
        :data="chartState.klineData"
        :options="chartOptions"
        :indicators="indicators"
        :load-more="true"
        :auto-resize="true"
        height="600px"
        width="100%"
        @chart-ready="handleChartReady"
        @data-loaded="handleDataLoaded"
        @load-more-data="handleLoadMoreData"
      />
    </div>

    <!-- 数据详情（可折叠） -->
    <div class="data-details">
      <NCollapse>
        <NCollapseItem title="📊 数据详情" name="data-details">
          <div class="details-grid">
            <div class="detail-item">
              <span class="label">最新价格:</span>
              <span class="value price">
                {{ chartState.klineData[chartState.klineData.length - 1]?.close?.toFixed(4) || '--' }}
              </span>
            </div>
            <div class="detail-item">
              <span class="label">24H最高:</span>
              <span class="value high">
                {{ Math.max(...chartState.klineData.slice(-24).map(d => d.high)).toFixed(4) || '--' }}
              </span>
            </div>
            <div class="detail-item">
              <span class="label">24H最低:</span>
              <span class="value low">
                {{ Math.min(...chartState.klineData.slice(-24).map(d => d.low)).toFixed(4) || '--' }}
              </span>
            </div>
            <div class="detail-item">
              <span class="label">24H成交量:</span>
              <span class="value volume">
                {{
                  chartState.klineData
                    .slice(-24)
                    .reduce((sum, d) => sum + (d.volume || 0), 0)
                    .toFixed(2) || '--'
                }}
              </span>
            </div>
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

/* 页面头部 */
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  padding: 20px 24px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.title-section h1 {
  margin: 0 0 8px 0;
  color: #2c3e50;
  font-size: 28px;
  font-weight: 700;
}

.title-section p {
  margin: 0;
  color: #7f8c8d;
  font-size: 14px;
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
:global(.dark) .page-header,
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

/* 响应式设计 */
@media (max-width: 768px) {
  .klinechart-v9-test {
    padding: 12px;
  }

  .page-header {
    flex-direction: column;
    gap: 16px;
    text-align: center;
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
