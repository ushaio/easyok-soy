<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { NAlert, NButton, NCard, NDivider, NPageHeader, NSelect, NSpace, NTabPane, NTabs, useMessage } from 'naive-ui';
import { dispose, init } from 'klinecharts';
import {
  type KLineApiResponse,
  type KLineData,
  buildKLineParams,
  fetchHistoryIndexCandles,
  fetchHistoryMarkPriceCandles,
  fetchKLineData
} from '@/service/api/exchange';

const message = useMessage();

// 交易所配置
const exchangeOptions = [
  { label: '🟠 OKX', value: 'okx' },
  { label: '🟡 币安 (Binance)', value: 'binance' },
  { label: '🔵 火币 (Huobi)', value: 'huobi' },
  { label: '⚪ 其他', value: 'other' }
];

// K线类型配置
const klineTypeOptions = [
  { label: '📈 现货K线', value: 'spot' },
  { label: '📊 指数K线', value: 'index' },
  { label: '🏷️ 标记价格K线', value: 'mark' }
];

// 交易对配置（按交易所分类）
const tradingPairsByExchange = {
  okx: [
    { label: 'BTC/USDT', value: 'BTC-USDT', instType: 'SPOT' },
    { label: 'ETH/USDT', value: 'ETH-USDT', instType: 'SPOT' },
    { label: 'BNB/USDT', value: 'BNB-USDT', instType: 'SPOT' },
    { label: 'ADA/USDT', value: 'ADA-USDT', instType: 'SPOT' },
    { label: 'SOL/USDT', value: 'SOL-USDT', instType: 'SPOT' },
    { label: 'DOT/USDT', value: 'DOT-USDT', instType: 'SPOT' },
    { label: 'LINK/USDT', value: 'LINK-USDT', instType: 'SPOT' },
    { label: 'MATIC/USDT', value: 'MATIC-USDT', instType: 'SPOT' }
  ],
  binance: [
    { label: 'BTCUSDT', value: 'BTCUSDT', instType: 'SPOT' },
    { label: 'ETHUSDT', value: 'ETHUSDT', instType: 'SPOT' },
    { label: 'BNBUSDT', value: 'BNBUSDT', instType: 'SPOT' },
    { label: 'ADAUSDT', value: 'ADAUSDT', instType: 'SPOT' },
    { label: 'SOLUSDT', value: 'SOLUSDT', instType: 'SPOT' },
    { label: 'DOTUSDT', value: 'DOTUSDT', instType: 'SPOT' },
    { label: 'LINKUSDT', value: 'LINKUSDT', instType: 'SPOT' },
    { label: 'MATICUSDT', value: 'MATICUSDT', instType: 'SPOT' }
  ],
  huobi: [
    { label: 'btcusdt', value: 'btcusdt', instType: 'spot' },
    { label: 'ethusdt', value: 'ethusdt', instType: 'spot' },
    { label: 'bnbusdt', value: 'bnbusdt', instType: 'spot' },
    { label: 'adausdt', value: 'adausdt', instType: 'spot' },
    { label: 'solusdt', value: 'solusdt', instType: 'spot' },
    { label: 'dotusdt', value: 'dotusdt', instType: 'spot' },
    { label: 'linkusdt', value: 'linkusdt', instType: 'spot' },
    { label: 'maticusdt', value: 'maticusdt', instType: 'spot' }
  ],
  other: [
    { label: 'BTC/USDT', value: 'BTC-USDT', instType: 'SPOT' },
    { label: 'ETH/USDT', value: 'ETH-USDT', instType: 'SPOT' }
  ]
};

// 获取当前交易所的交易对列表
const getCurrentTradingPairs = () => {
  return tradingPairsByExchange[chartConfig.exchange] || tradingPairsByExchange.okx;
};

// 图表配置
const chartConfig = reactive({
  exchange: 'okx' as string, // 新增：当前选择的交易所
  symbol: 'BTC-USDT',
  period: { span: 1, type: 'hour' as const },
  chartType: 'candle_solid' as string,
  klineType: 'spot' as string, // 新增：K线类型（现货/指数/标记价格）
  theme: 'light' as 'light' | 'dark'
});

// 图表相关变量
const chartContainer = ref<HTMLElement>();
const chartContainerId = 'demo-kline-chart-container';
const chartInstance = ref<any>(null); // 改为响应式变量

// K线数据
const klineData = ref<KLineData[]>([]);
const loading = ref(false);
const error = ref('');

// 防重复提交标志
const isUpdating = ref(false);

// 标记图表是否已完成初始数据设置
const isChartInitialized = ref(false);

// 自动更新相关变量
const autoUpdateEnabled = ref(false);
const updateInterval = ref(3000); // 更新间隔(毫秒)
let autoUpdateTimer: NodeJS.Timeout | null = null;
const lastPrice = ref(0); // 记录最后一个价格，用于平滑更新
let realtimeDataCallback: ((data: KLineData) => void) | null = null; // 实时数据回调函数

// 周期选项
const periodOptions = [
  { label: '1分钟', value: { span: 1, type: 'minute' as const } },
  { label: '3分钟', value: { span: 3, type: 'minute' as const } },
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

// 组件状态管理
const componentState = reactive({
  isLoading: false,
  lastUpdateTime: null as Date | null,
  errorMessage: '',
  getBarsCallCount: 0,
  dataStats: {
    totalBars: 0,
    loadedBars: 0
  }
});

// 格式化价格显示
function formatPrice(price: number): string {
  if (price >= 10000) {
    return price.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  } else if (price >= 1) {
    return price.toLocaleString('zh-CN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 4
    });
  }
  return price.toLocaleString('zh-CN', {
    minimumFractionDigits: 4,
    maximumFractionDigits: 8
  });
}

// 格式化成交量显示
function formatVolume(volume: number): string {
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(2)}M`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(2)}K`;
  }
  return volume.toFixed(2);
}

// 计算最新价格信息
const latestPriceInfo = computed(() => {
  if (!klineData.value || klineData.value.length === 0) {
    return null;
  }

  const latest = klineData.value[klineData.value.length - 1];
  const previous = klineData.value.length > 1 ? klineData.value[klineData.value.length - 2] : null;

  const change = previous ? latest.close - previous.close : 0;
  const changePercent = previous && previous.close !== 0 ? (change / previous.close) * 100 : 0;

  return {
    symbol: chartConfig.symbol,
    price: latest.close,
    open: latest.open,
    high: latest.high,
    low: latest.low,
    volume: latest.volume || 0,
    change,
    changePercent,
    timestamp: latest.timestamp,
    isUp: change > 0,
    isDown: change < 0
  };
});

// 生成K线数据 - 使用真实API接口
async function generateKLineData(symbol: string, period: any, historyParams?: any): Promise<KLineData[]> {
  // 防重复提交检查
  if (isUpdating.value) {
    console.log('数据正在更新中，跳过重复请求');
    throw new Error('数据正在处理，请勿重复提交');
  }

  try {
    isUpdating.value = true;
    loading.value = true;
    error.value = '';

    console.log(
      `调用真实API获取K线数据: 交易所=${chartConfig.exchange}, 交易对=${symbol}, 周期=`,
      period,
      'K线类型=',
      chartConfig.klineType
    );
    console.log('历史数据参数:', historyParams);

    // 使用传入的历史数据参数或构建默认参数
    const params =
      historyParams ||
      buildKLineParams(chartConfig.exchange, {
        symbol,
        timeframe: period,
        limit: 300
      });

    // 调用真实API接口（如果是历史数据请求且有after/before参数，使用历史数据接口）
    const isHistoricalRequest = historyParams && (historyParams.after || historyParams.before);
    let response;

    if (isHistoricalRequest) {
      console.log('使用历史数据接口');
      if (chartConfig.klineType === 'index') {
        response = await fetchHistoryIndexCandles(chartConfig.exchange, params);
      } else if (chartConfig.klineType === 'mark') {
        response = await fetchHistoryMarkPriceCandles(chartConfig.exchange, params);
      } else {
        // 现货使用指数历史数据接口
        response = await fetchHistoryIndexCandles(chartConfig.exchange, params);
      }
    } else {
      console.log('使用实时数据接口');
      response = await fetchKLineData(chartConfig.exchange, chartConfig.klineType, params);
    }

    if (response.data && response.data.code === '0' && response.data.data) {
      const klineData = response.data.data;
      console.log(`成功获取K线数据: ${klineData.length} 条`);

      // 转换数据格式（确保字段类型正确）并验证数据完整性
      const formattedData = klineData
        .map((item: KLineData) => {
          // 数据完整性检查
          if (!item.timestamp || !item.open || !item.close || !item.high || !item.low) {
            console.warn('K线数据不完整，跳过:', item);
            return null;
          }

          // 数据有效性检查
          const timestamp = Number(item.timestamp);
          const open = Number(item.open);
          const close = Number(item.close);
          const high = Number(item.high);
          const low = Number(item.low);

          if (isNaN(timestamp) || isNaN(open) || isNaN(close) || isNaN(high) || isNaN(low)) {
            console.warn('K线数据包含无效数值，跳过:', item);
            return null;
          }

          // 逻辑性检查：最高价 >= max(开盘价, 收盘价), 最低价 <= min(开盘价, 收盘价)
          if (high < Math.max(open, close) || low > Math.min(open, close)) {
            console.warn('K线数据逻辑错误（高低价不合理），自动修正:', item);
            // 自动修正异常数据
            const maxPrice = Math.max(open, close, high);
            const minPrice = Math.min(open, close, low);
            return {
              timestamp,
              open,
              close,
              high: maxPrice,
              low: minPrice,
              volume: item.volume ? Number(item.volume) : 0,
              turnover: item.turnover ? Number(item.turnover) : 0
            };
          }

          return {
            timestamp,
            open,
            close,
            high,
            low,
            volume: item.volume ? Number(item.volume) : 0,
            turnover: item.turnover ? Number(item.turnover) : 0
          };
        })
        .filter(item => item !== null) // 过滤掉无效数据
        .sort((a, b) => a!.timestamp - b!.timestamp); // 按时间排序

      console.log(`数据处理完成，有效数据: ${formattedData.length} 条`);

      // 如果没有有效数据
      if (formattedData.length === 0) {
        const errorMsg = 'API返回的数据格式无效或为空';
        console.error(errorMsg);
        error.value = errorMsg;
        message.error(errorMsg);
        return [];
      }

      return formattedData as KLineData[];
    }
    const errorMsg = response.data?.msg || '获取K线数据失败';
    console.error('API返回错误:', errorMsg);
    error.value = errorMsg;
    message.error(errorMsg);
    return [];
  } catch (err: any) {
    console.error('获取K线数据异常:', err);
    const errorMsg = err.message || '网络请求失败';
    error.value = errorMsg;
    message.error(errorMsg);
    return [];
  } finally {
    loading.value = false;
    // 延迟重置防重复标志，避免过于频繁的请求
    setTimeout(() => {
      isUpdating.value = false;
    }, 1000);
  }
}

/*
// 以下函数为模拟数据生成，现在使用真实API接口，暂时注释
// 根据周期生成K线数据
function generateKLineDataWithPeriod(
  baseTimestamp: number,
  basePrice: number,
  dataSize: number,
  timeInterval: number
): KLineData[] {
  // ... 模拟数据生成逻辑已注释
  return [];
}

// 生成或更新K线数据（根据周期模拟真实行为）
function generateOrUpdateKLineData(basePrice: number): { data: KLineData; isNewCandle: boolean } {
  // ... 模拟数据生成逻辑已注释
  return { data: {} as KLineData, isNewCandle: false };
}

// 创建新的K线数据
function createKLineData(
  timestamp: number,
  basePrice: number,
  timeInterval: number,
  previousClose?: number
): KLineData {
  // ... 模拟数据生成逻辑已注释
  return {} as KLineData;
}

// 更新现有K线数据（在同一周期内）
function updateExistingKLineData(existingCandle: KLineData, basePrice: number): KLineData {
  // ... 模拟数据生成逻辑已注释
  return {} as KLineData;
}
*/

// 启动自动更新（真实接口暂时不支持实时更新）
function startAutoUpdate() {
  message.warning('实时更新功能暂时不可用，真实接口需要根据交易所WebSocket实现');
  // 真实接口的实时更新需要通过WebSocket实现
  // 这里暂时禁用模拟的自动更新功能
}

// 停止自动更新（真实接口暂时不支持实时更新）
function stopAutoUpdate() {
  if (autoUpdateTimer) {
    clearInterval(autoUpdateTimer);
    autoUpdateTimer = null;
    autoUpdateEnabled.value = false;
    console.log('K线数据自动更新已停止');
  }
}

// 切换自动更新状态（暂时禁用，真实接口不支持实时更新）
function toggleAutoUpdate() {
  message.warning('实时更新功能暂时不可用，请使用手动刷新');
  // if (autoUpdateEnabled.value) {
  //   stopAutoUpdate();
  // } else {
  //   startAutoUpdate();
  // }
}

// 初始化图表
async function initChart() {
  try {
    error.value = '';

    // 销毁现有图表实例
    if (chartInstance.value) {
      dispose(chartContainerId);
      chartInstance.value = null;
    }

    // 等待DOM准备完成
    await nextTick();

    const container = document.getElementById(chartContainerId);
    if (!container) {
      error.value = '图表容器不存在';
      console.error('K线图表容器不存在');
      return;
    }

    // 初始化图表
    chartInstance.value = init(chartContainerId, {
      locale: 'zh-CN',
      timezone: 'Asia/Shanghai',
      styles: {
        candle: {
          bar: {
            upColor: '#26a69a',
            upBorderColor: '#26a69a',
            upWickColor: '#26a69a',
            downColor: '#ef5350',
            downBorderColor: '#ef5350',
            downWickColor: '#ef5350'
          }
        },
        grid: {
          horizontal: {
            color: chartConfig.theme === 'dark' ? '#2a2a2a' : '#f0f0f0'
          },
          vertical: {
            color: chartConfig.theme === 'dark' ? '#2a2a2a' : '#f0f0f0'
          }
        },
        yAxis: {
          inside: false,
          position: 'right',
          type: 'normal'
        },
        xAxis: {
          inside: false
        }
      }
    });

    // 设置数据加载器 - 按照官方 API 规范
    chartInstance.value.setDataLoader({
      getBars: ({ callback }: { callback: (dataList: KLineData[]) => void }) => {
        console.log('数据加载器getBars被触发');
        console.log('当前状态:', {
          hasPreloadedData: klineData.value.length > 0,
          isChartInitialized: isChartInitialized.value,
          currentSymbol: chartConfig.symbol,
          currentPeriod: chartConfig.period
        });

        // 检查是否可以使用预加载数据（首次初始化时）
        if (!isChartInitialized.value && klineData.value.length > 0) {
          console.log('使用预加载数据，数据条数:', klineData.value.length);
          console.log(
            '预加载数据时间范围:',
            klineData.value.length > 0 ? new Date(klineData.value[0].timestamp).toISOString() : 'N/A',
            'to',
            klineData.value.length > 0
              ? new Date(klineData.value[klineData.value.length - 1].timestamp).toISOString()
              : 'N/A'
          );

          // 验证预加载数据格式
          const validData = klineData.value.filter(
            item =>
              item &&
              typeof item.timestamp === 'number' &&
              typeof item.open === 'number' &&
              typeof item.close === 'number' &&
              typeof item.high === 'number' &&
              typeof item.low === 'number'
          );

          if (validData.length > 0) {
            console.log('预加载数据有效，使用预加载数据');
            isChartInitialized.value = true;
            callback(validData);

            // 更新组件状态
            componentState.dataStats.totalBars = validData.length;
            componentState.dataStats.loadedBars = validData.length;
            componentState.lastUpdateTime = new Date();
            return;
          }
        }

        // 当拖动到边界时或需要获取数据时，klinechart会再次调用getBars
        console.log('获取数据 - 调用次数:', ++componentState.getBarsCallCount);

        generateKLineData(chartConfig.symbol, chartConfig.period)
          .then(newData => {
            console.log(`数据获取完成: ${newData.length} 条`);

            // 更新数据和状态
            klineData.value = newData;
            isChartInitialized.value = true;

            componentState.dataStats.totalBars = newData.length;
            componentState.dataStats.loadedBars = newData.length;
            componentState.lastUpdateTime = new Date();

            callback(newData);
          })
          .catch(error => {
            console.error('数据获取失败:', error);
            callback([]);
          });
      },
      subscribe: (params: any) => {
        console.log('订阅实时数据 (暂未实现):', params);
        // 保存回调函数，用于实时数据推送
        // realtimeDataCallback = params.callback;
      },
      unsubscribe: (params: any) => {
        console.log('取消订阅实时数据:', params);
        // 清除回调函数
        // realtimeDataCallback = null;
      }
    });

    // 设置交易对 - 这会触发数据加载器的getBars
    chartInstance.value.setSymbol({ ticker: chartConfig.symbol });

    // 设置周期 - 这也会触发数据加载器的getBars
    chartInstance.value.setPeriod(chartConfig.period);

    // 立即调用resize确保图表尺寸正确
    setTimeout(() => {
      if (chartInstance.value && chartInstance.value.resize) {
        console.log('初始化后调用resize确保图表尺寸正确');
        chartInstance.value.resize();
      }
    }, 100);

    console.log('K线图表初始化成功:', {
      symbol: chartConfig.symbol,
      period: chartConfig.period,
      dataCount: klineData.value.length
    });
  } catch (err: any) {
    console.error('K线图表初始化失败:', err);
    error.value = err.message || '图表初始化失败';
  }
}

// 更新图表数据（现在由数据加载器自动处理，这个函数保留用于手动刷新）
function updateChartData() {
  if (chartInstance.value) {
    console.log('通过setSymbol触发图表数据更新');
    // 通过setSymbol来触发数据加载器重新获取数据
    chartInstance.value.setSymbol({
      ticker: chartConfig.symbol,
      klineType: chartConfig.klineType
    });
  }
}

// 页面功能
const handleExchangeChange = async (value: string) => {
  if (isUpdating.value) {
    message.warning('数据正在更新中，请稍候');
    return;
  }

  const oldExchange = chartConfig.exchange;
  chartConfig.exchange = value;

  // 切换交易所时，重置交易对为该交易所的第一个
  const newTradingPairs = getCurrentTradingPairs();
  if (newTradingPairs.length > 0) {
    chartConfig.symbol = newTradingPairs[0].value;
  }

  componentState.lastUpdateTime = new Date();
  console.log('切换交易所:', value, '-> 交易对:', chartConfig.symbol);

  // 重新初始化图表和数据
  if (chartInstance.value) {
    chartInstance.value.setSymbol({ ticker: chartConfig.symbol });
  } else {
    await loadData();
  }
};

const handlePairChange = async (value: string) => {
  if (isUpdating.value) {
    message.warning('数据正在更新中，请稍候');
    return;
  }

  console.log('切换交易对:', chartConfig.symbol, '->', value);

  // 先保存旧值
  const oldSymbol = chartConfig.symbol;

  // 更新配置
  chartConfig.symbol = value;
  componentState.lastUpdateTime = new Date();

  // 通过setSymbol触发数据重新加载，传入新的symbol
  if (chartInstance.value) {
    console.log('通过setSymbol触发数据重新加载...');
    chartInstance.value.setSymbol({ ticker: value });
  } else {
    // 如果图表实例不存在，则手动加载数据
    console.log('图表实例不存在，手动加载数据...');
    await loadData();
  }
};

// K线类型切换处理
const handleKlineTypeChange = async (value: string) => {
  if (isUpdating.value) {
    message.warning('数据正在更新中，请稍候');
    return;
  }

  console.log('切换K线类型:', chartConfig.klineType, '->', value);

  // 先保存旧值
  const oldKlineType = chartConfig.klineType;

  // 更新配置
  chartConfig.klineType = value;
  componentState.lastUpdateTime = new Date();

  // K线类型改变时需要重新获取数据
  if (chartInstance.value) {
    // 设置不同的数据源标识，通过symbol变化来触发数据重新加载
    console.log('通过setSymbol触发K线类型数据重新加载...');
    chartInstance.value.setSymbol({
      ticker: chartConfig.symbol,
      klineType: value // 传递K线类型给数据源
    });
  } else {
    await loadData();
  }
};

const handlePeriodChange = async (value: any) => {
  if (isUpdating.value) {
    message.warning('数据正在更新中，请稍候');
    return;
  }

  console.log('切换周期:', chartConfig.period, '->', value);

  // 先保存旧值
  const oldPeriod = chartConfig.period;

  // 更新配置
  chartConfig.period = value;
  componentState.lastUpdateTime = new Date();

  // 通过setPeriod触发数据重新加载
  if (chartInstance.value) {
    console.log('通过setPeriod触发数据重新加载...');
    chartInstance.value.setPeriod(value);
  } else {
    // 如果图表实例不存在，则手动加载数据
    await loadData();
  }
};

// 加载数据（主要用于初始化和手动刷新）
async function loadData() {
  if (isUpdating.value) {
    console.log('数据正在加载中，跳过重复请求');
    return;
  }

  try {
    componentState.isLoading = true;

    const newData = await generateKLineData(chartConfig.symbol, chartConfig.period);
    klineData.value = newData;
    componentState.dataStats.totalBars = newData.length;
    componentState.dataStats.loadedBars = newData.length;

    // 如果图表已经初始化，触发图表更新
    if (chartInstance.value) {
      console.log('图表已初始化，触发数据更新...');
      // 标记为需要重新获取数据
      isChartInitialized.value = true;
      // 通过设置Symbol来触发数据加载器重新获取数据
      chartInstance.value.setSymbol({ ticker: chartConfig.symbol });

      // 延迟调用resize确保图表正确显示
      setTimeout(() => {
        if (chartInstance.value && chartInstance.value.resize) {
          console.log('初始数据加载后调整图表尺寸');
          chartInstance.value.resize();
        }
      }, 200);
    }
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

  // 调用图表实例的样式设置方法
  if (chartInstance.value && chartInstance.value.setStyles) {
    chartInstance.value.setStyles({
      candle: {
        type: value
      }
    });
  }
};

const handleRefresh = async () => {
  console.log('手动刷新数据');
  if (chartInstance.value) {
    // 通过重新设置数据加载器来触发数据刷新
    updateChartData();
  } else {
    await loadData();
  }
};

// 手动调整图表尺寸
const resizeChart = () => {
  if (chartInstance.value && chartInstance.value.resize) {
    console.log('手动调整图表尺寸');
    try {
      chartInstance.value.resize();
      message.success('图表尺寸已调整');
    } catch (err) {
      console.error('调整图表尺寸失败:', err);
      message.error('调整图表尺寸失败');
    }
  } else {
    message.warning('图表实例不存在');
  }
};

const handleResync = async () => {
  console.log('重新同步数据');
  if (chartInstance.value) {
    // 重新同步：先设置交易对和周期，然后刷新数据
    chartInstance.value.setSymbol({ ticker: chartConfig.symbol });
    chartInstance.value.setPeriod(chartConfig.period);
  } else {
    await loadData();
  }
};

// 获取图表状态信息
const getChartInfo = () => {
  if (chartInstance.value) {
    console.log('图表状态信息:', {
      symbol: chartInstance.value.getSymbol?.() || chartConfig.symbol,
      period: chartInstance.value.getPeriod?.() || chartConfig.period,
      dataCount: klineData.value.length
    });
    componentState.dataStats = {
      totalBars: klineData.value.length,
      loadedBars: klineData.value.length
    };
  }
};

// 重置配置到默认值
const resetConfig = async () => {
  Object.assign(chartConfig, {
    exchange: 'okx',
    symbol: 'BTC-USDT',
    period: { span: 1, type: 'hour' as const },
    chartType: 'candle_solid',
    klineType: 'spot',
    theme: 'light' as 'light' | 'dark'
  });
  selectedHeight.value = '600px';
  autoUpdateEnabled.value = false; // 禁用实时更新
  componentState.lastUpdateTime = new Date();
  console.log('配置已重置为默认值');

  // 更新图表配置，这会自动触发数据重新加载
  if (chartInstance.value) {
    chartInstance.value.setSymbol({ ticker: chartConfig.symbol });
    chartInstance.value.setPeriod(chartConfig.period);
  } else {
    await loadData();
  }
};

// 获取当前主题
const currentTheme = ref<'light' | 'dark'>('light');

// 组件生命周期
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

  // 监听窗口大小变化
  const handleResize = () => {
    if (chartInstance.value && chartInstance.value.resize) {
      // 延迟调用resize，确保DOM已更新
      setTimeout(() => {
        if (chartInstance.value && chartInstance.value.resize) {
          console.log('窗口大小变化，调整图表尺寸');
          chartInstance.value.resize();
        }
      }, 100);
    }
  };

  // 监听窗口大小变化
  window.addEventListener('resize', handleResize);

  // 监听开发者工具打开/关闭（通过窗口内外尺寸变化检测）
  let lastInnerWidth = window.innerWidth;
  let lastInnerHeight = window.innerHeight;

  const handleDevToolsResize = () => {
    const currentInnerWidth = window.innerWidth;
    const currentInnerHeight = window.innerHeight;

    if (currentInnerWidth !== lastInnerWidth || currentInnerHeight !== lastInnerHeight) {
      lastInnerWidth = currentInnerWidth;
      lastInnerHeight = currentInnerHeight;
      handleResize();
    }
  };

  // 使用MutationObserver监听DOM变化
  const observer = new ResizeObserver(entries => {
    for (const entry of entries) {
      if (entry.target.id === chartContainerId) {
        console.log('图表容器尺寸变化，调整图表');
        if (chartInstance.value && chartInstance.value.resize) {
          chartInstance.value.resize();
        }
      }
    }
  });

  // 保存observer引用以便后续清理
  (window as any).__chartResizeObserver = observer;
  (window as any).__handleResize = handleResize;
  (window as any).__handleDevToolsResize = handleDevToolsResize;

  // 启动监听
  setInterval(handleDevToolsResize, 500); // 每500ms检查一次

  // 1. 预加载初始数据
  console.log('预加载初始数据...');
  try {
    componentState.isLoading = true;
    const initialData = await generateKLineData(chartConfig.symbol, chartConfig.period);
    klineData.value = initialData;
    componentState.dataStats.totalBars = initialData.length;
    componentState.dataStats.loadedBars = initialData.length;
    console.log(`预加载完成，获得 ${initialData.length} 条数据`);
  } catch (err: any) {
    console.error('预加载数据失败:', err);
    componentState.errorMessage = err.message || '预加载数据失败';
  } finally {
    componentState.isLoading = false;
  }

  // 2. 初始化图表
  await initChart();

  // 3. 启动容器尺寸监听
  const container = document.getElementById(chartContainerId);
  if (container) {
    observer.observe(container);
  }

  // 4. 确保图表正确显示
  setTimeout(() => {
    console.log('最终检查图表状态:', {
      hasChartInstance: Boolean(chartInstance.value),
      hasPreloadedData: klineData.value.length > 0,
      isChartInitialized: isChartInitialized.value,
      currentSymbol: chartConfig.symbol,
      currentPeriod: chartConfig.period
    });

    if (chartInstance.value) {
      if (chartInstance.value.resize) {
        chartInstance.value.resize();
      }

      // 如果图表还没有初始化完成，强制触发一次数据加载
      if (!isChartInitialized.value) {
        console.log('图表未初始化完成，强制触发数据加载');
        // 再次设置symbol来强制触发数据加载器
        chartInstance.value.setSymbol({ ticker: chartConfig.symbol });
      }
    }
  }, 300);
});

// 组件卸载时清理资源
onUnmounted(() => {
  // 停止自动更新
  stopAutoUpdate();

  // 清理实时数据回调
  realtimeDataCallback = null;

  // 清理窗口大小变化监听器
  const handleResize = (window as any).__handleResize;
  if (handleResize) {
    window.removeEventListener('resize', handleResize);
  }

  // 清理ResizeObserver
  const observer = (window as any).__chartResizeObserver;
  if (observer) {
    observer.disconnect();
  }

  // 清理引用
  delete (window as any).__chartResizeObserver;
  delete (window as any).__handleResize;
  delete (window as any).__handleDevToolsResize;

  if (chartInstance.value) {
    dispose(chartContainerId);
    chartInstance.value = null;
  }
});
</script>

<template>
  <div class="kline-demo-container">
    <!-- 配置面板 -->
    <NCard title="📋 图表配置" size="small" :bordered="false" class="config-panel">
      <NSpace vertical size="medium">
        <!-- 基础配置行1 -->
        <NSpace align="center" size="large" wrap>
          <div class="config-item">
            <label>🏢 交易所：</label>
            <NSelect
              v-model:value="chartConfig.exchange"
              :options="exchangeOptions"
              style="width: 150px"
              size="small"
              @update:value="handleExchangeChange"
            />
          </div>

          <div class="config-item">
            <label>💰 交易对：</label>
            <NSelect
              v-model:value="chartConfig.symbol"
              :options="getCurrentTradingPairs()"
              style="width: 140px"
              size="small"
              @update:value="handlePairChange"
            />
          </div>

          <div class="config-item">
            <label>📊 K线类型：</label>
            <NSelect
              v-model:value="chartConfig.klineType"
              :options="klineTypeOptions"
              style="width: 140px"
              size="small"
              @update:value="handleKlineTypeChange"
            />
          </div>

          <div class="config-item">
            <label>📏 图表高度：</label>
            <NSelect v-model:value="selectedHeight" :options="chartHeights" style="width: 100px" size="small" />
          </div>

          <div class="config-item">
            <label>🔄 更新间隔：</label>
            <NSelect
              v-model:value="updateInterval"
              :options="[
                { label: '1秒', value: 1000 },
                { label: '2秒', value: 2000 },
                { label: '3秒', value: 3000 },
                { label: '5秒', value: 5000 },
                { label: '10秒', value: 10000 }
              ]"
              style="width: 80px"
              size="small"
              disabled
              title="实时更新功能暂时不可用"
            />
          </div>
        </NSpace>

        <!-- 实时更新控制行 -->
        <NSpace align="center" size="large" wrap>
          <div class="config-item">
            <label>📡 实时更新：</label>
            <NSpace size="small">
              <span class="status-inactive">○ 暂不可用</span>
              <!-- 实时更新控制按钮 -->
              <NButton type="default" size="small" disabled title="实时更新功能需要WebSocket支持，暂时不可用">
                ⏸️ 暂不可用
              </NButton>
              <span style="color: #6b7280; font-size: 12px">（需要WebSocket支持）</span>
            </NSpace>
          </div>
        </NSpace>

        <!-- 操作按钮行 -->
        <div class="operation-buttons">
          <div class="button-group">
            <span class="group-label">🔧 图表操作</span>
            <NSpace size="small">
              <NButton
                size="small"
                quaternary
                title="获取当前图表状态信息"
                :loading="componentState.isLoading"
                @click="getChartInfo"
              >
                📊 获取状态
              </NButton>
              <NButton size="small" secondary title="重置所有配置为默认值" :disabled="isUpdating" @click="resetConfig">
                🔄 重置配置
              </NButton>
              <NButton size="small" primary title="手动刷新K线数据" :loading="isUpdating || loading" @click="loadData">
                {{ isUpdating || loading ? '刷新中...' : '🔄 刷新数据' }}
              </NButton>
              <NButton
                size="small"
                secondary
                title="调整图表尺寸适应窗口"
                :disabled="!chartInstance"
                @click="resizeChart"
              >
                📐 调整尺寸
              </NButton>
            </NSpace>
          </div>

          <div class="button-group">
            <span class="group-label">🔄 数据操作</span>
            <NSpace size="small">
              <NButton
                size="small"
                secondary
                :loading="componentState.isLoading"
                title="手动刷新图表数据"
                @click="handleRefresh"
              >
                🔁 刷新数据
              </NButton>
              <NButton
                size="small"
                type="warning"
                :loading="componentState.isLoading"
                title="重新同步数据"
                @click="handleResync"
              >
                ⚡ 重新同步
              </NButton>
            </NSpace>
          </div>
        </div>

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
              <span>🏢 交易所: {{ chartConfig.exchange.toUpperCase() }}</span>
              <span>
                📈 K线类型:
                {{
                  chartConfig.klineType === 'spot'
                    ? '现货'
                    : chartConfig.klineType === 'index'
                      ? '指数'
                      : chartConfig.klineType === 'mark'
                        ? '标记价格'
                        : chartConfig.klineType
                }}
              </span>
              <span v-if="componentState.isLoading" class="loading-text">⏳ 加载中...</span>
            </NSpace>
          </NAlert>
        </div>

        <!-- 功能说明 -->
        <NAlert type="info" size="small">
          <template #header>💡 功能说明</template>

          这是一个集成真实后端API的K线图表演示页面。 支持多交易所（OKX、币安、火币）的指数K线和标记价格K线数据获取，
          完全按照klinecharts官方API实现。
        </NAlert>
      </NSpace>
    </NCard>

    <!-- K线图表 -->
    <NCard title="K线图表 (直接使用 klinechart 官方API)" size="small" :bordered="false" class="chart-container">
      <!-- 图表工具栏 -->
      <div class="chart-toolbar">
        <!-- 周期选择器（交易所风格） -->
        <div class="period-selector">
          <span class="toolbar-label">时间周期</span>
          <div class="period-buttons">
            <button
              v-for="period in periodOptions"
              :key="`${period.value.type}-${period.value.span}`"
              class="period-btn"
              :class="[
                {
                  active: chartConfig.period.type === period.value.type && chartConfig.period.span === period.value.span
                }
              ]"
              @click="handlePeriodChange(period.value)"
            >
              {{
                period.label
                  .replace('分钟', 'm')
                  .replace('小时', 'h')
                  .replace('1天', '1D')
                  .replace('1周', '1W')
                  .replace('1月', '1M')
              }}
            </button>
          </div>
        </div>

        <!-- 图表类型选择器 -->
        <div class="chart-type-selector">
          <span class="toolbar-label">图表类型</span>
          <NSelect
            v-model:value="chartConfig.chartType"
            :options="chartTypes"
            style="width: 120px"
            size="small"
            @update:value="handleChartTypeChange"
          />
        </div>
      </div>

      <!-- 最新价格信息显示区域 -->
      <div v-if="latestPriceInfo && !error" class="price-ticker-bar">
        <div class="price-main-info">
          <div class="symbol-display">
            <span class="symbol-name">{{ latestPriceInfo.symbol }}</span>
          </div>
          <div class="price-display">
            <span
              class="current-price"
              :class="{
                'price-up': latestPriceInfo.isUp,
                'price-down': latestPriceInfo.isDown,
                'price-neutral': !latestPriceInfo.isUp && !latestPriceInfo.isDown
              }"
            >
              {{ formatPrice(latestPriceInfo.price) }}
            </span>
            <span
              class="price-change"
              :class="{
                'change-up': latestPriceInfo.isUp,
                'change-down': latestPriceInfo.isDown,
                'change-neutral': !latestPriceInfo.isUp && !latestPriceInfo.isDown
              }"
            >
              {{ latestPriceInfo.change >= 0 ? '+' : '' }}{{ formatPrice(latestPriceInfo.change) }} ({{
                latestPriceInfo.changePercent >= 0 ? '+' : ''
              }}{{ latestPriceInfo.changePercent.toFixed(2) }}%)
            </span>
          </div>
        </div>

        <div class="price-details-info">
          <!-- 数据更新状态指示 -->
          <div v-if="isUpdating || loading" class="update-status">
            <span class="loading-indicator">🔄</span>
            <span class="loading-text">数据更新中...</span>
          </div>
          <div class="ohlc-info">
            <span class="ohlc-item">
              <label>开:</label>
              <span>{{ formatPrice(latestPriceInfo.open) }}</span>
            </span>
            <span class="ohlc-item">
              <label>高:</label>
              <span class="price-high">{{ formatPrice(latestPriceInfo.high) }}</span>
            </span>
            <span class="ohlc-item">
              <label>低:</label>
              <span class="price-low">{{ formatPrice(latestPriceInfo.low) }}</span>
            </span>
            <span class="ohlc-item">
              <label>量:</label>
              <span>{{ formatVolume(latestPriceInfo.volume) }}</span>
            </span>
          </div>
          <div class="time-info">
            <span class="update-time">{{ new Date(latestPriceInfo.timestamp).toLocaleTimeString() }}</span>
            <span v-if="autoUpdateEnabled" class="live-indicator">● LIVE</span>
          </div>
        </div>
      </div>

      <div v-if="error" class="error-message">
        <NAlert type="error" :title="error">
          <NButton size="small" @click="initChart">重新初始化</NButton>
        </NAlert>
      </div>
      <div v-else :id="chartContainerId" class="kline-chart-native" :style="{ height: selectedHeight, width: '100%' }">
        <div v-if="loading" class="loading-overlay">
          <NButton loading quaternary>正在加载图表数据...</NButton>
        </div>
      </div>
    </NCard>

    <!-- 示例标签页 -->
    <NTabs type="card" class="demo-tabs">
      <NTabPane name="features" tab="功能特性">
        <NSpace vertical size="medium">
          <div class="feature-list">
            <h4>📊 核心功能</h4>
            <ul>
              <li>✅ 直接调用 klinecharts 官方API (init, setDataLoader, setSymbol, setPeriod)</li>
              <li>✅ 多交易所支持：OKX、币安、火币等主流交易所</li>
              <li>✅ K线类型选择：现货、指数、标记价格K线</li>
              <li>✅ 多周期支持：分钟、小时、天等多种周期选择</li>
              <li>✅ 真实API集成：使用后端接口获取真实交易数据</li>
              <li>✅ 动态配置切换：交易所、交易对、周期、K线类型实时切换</li>
              <li>✅ 图表类型：支持蜡烛图、OHLC、面积图等多种显示样式</li>
              <li>✅ 主题适配：支持明暗主题切换</li>
              <li>✅ 响应式设计：适配移动端和桌面端</li>
              <li>✅ 错误处理：完整的加载状态和错误处理</li>
              <li>🚧 实时数据更新：规划中，将通过WebSocket推送实现</li>
              <li>🚧 历史数据回放：规划中，支持历史数据查看</li>
            </ul>
          </div>

          <div class="feature-list">
            <h4>⚡ 技术特点</h4>
            <ul>
              <li>✅ 原生API调用：无封装组件开销</li>
              <li>✅ 标准实现：严格按照klinechart官方文档</li>
              <li>✅ 真实数据源：集成多交易所真实K线数据</li>
              <li>✅ 资源管理：组件卸载时自动清理图表资源</li>
              <li>✅ 类型安全：完整的TypeScript类型定义</li>
              <li>✅ API抽象：统一的多交易所API接口</li>
            </ul>
          </div>
        </NSpace>
      </NTabPane>

      <NTabPane name="api" tab="API说明">
        <div class="api-docs">
          <h4>官方 API 使用方式</h4>
          <table class="api-table">
            <thead>
              <tr>
                <th>API方法</th>
                <th>说明</th>
                <th>使用示例</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>init(container, options)</td>
                <td>初始化图表实例</td>
                <td><code>init('chart-id', { locale: 'zh-CN' })</code></td>
              </tr>
              <tr>
                <td>setDataLoader(loader)</td>
                <td>设置数据加载器</td>
                <td><code>chart.setDataLoader({ getBars: callback })</code></td>
              </tr>
              <tr>
                <td>setSymbol(symbol)</td>
                <td>设置交易对</td>
                <td><code>chart.setSymbol({ ticker: 'BTC-USDT' })</code></td>
              </tr>
              <tr>
                <td>setPeriod(period)</td>
                <td>设置周期</td>
                <td><code>chart.setPeriod({ span: 1, type: 'hour' })</code></td>
              </tr>
              <tr>
                <td>setStyles(styles)</td>
                <td>设置图表样式</td>
                <td><code>chart.setStyles({ candle: { ... } })</code></td>
              </tr>
              <tr>
                <td>dispose(container)</td>
                <td>销毁图表实例</td>
                <td><code>dispose('chart-id')</code></td>
              </tr>
            </tbody>
          </table>

          <h4 style="margin-top: 2rem">数据格式</h4>
          <table class="api-table">
            <thead>
              <tr>
                <th>字段</th>
                <th>类型</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>timestamp</td>
                <td>number</td>
                <td>时间戳(毫秒)</td>
              </tr>
              <tr>
                <td>open</td>
                <td>number</td>
                <td>开盘价</td>
              </tr>
              <tr>
                <td>close</td>
                <td>number</td>
                <td>收盘价</td>
              </tr>
              <tr>
                <td>high</td>
                <td>number</td>
                <td>最高价</td>
              </tr>
              <tr>
                <td>low</td>
                <td>number</td>
                <td>最低价</td>
              </tr>
              <tr>
                <td>volume</td>
                <td>number</td>
                <td>成交量</td>
              </tr>
            </tbody>
          </table>
        </div>
      </NTabPane>
    </NTabs>
  </div>
</template>

<style scoped>
/* 图表工具栏样式 */
.chart-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
  border-bottom: 1px solid #e2e8f0;
  border-radius: 8px 8px 0 0;
  margin: -16px -16px 16px -16px;
  flex-wrap: wrap;
  gap: 16px;
}

.toolbar-label {
  font-size: 12px;
  font-weight: 600;
  color: #64748b;
  margin-right: 8px;
}

/* 周期选择器 - 交易所风格 */
.period-selector {
  display: flex;
  align-items: center;
  gap: 8px;
}

.period-buttons {
  display: flex;
  align-items: center;
  gap: 4px;
  background: #ffffff;
  border: 1px solid #e2e8f0;
  border-radius: 6px;
  padding: 2px;
  box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
}

.period-btn {
  padding: 6px 12px;
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 12px;
  font-weight: 500;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.15s ease;
  min-width: 32px;
  text-align: center;
}

.period-btn:hover {
  background: #f1f5f9;
  color: #334155;
  transform: translateY(-1px);
}

.period-btn.active {
  background: #3b82f6;
  color: #ffffff;
  font-weight: 600;
  box-shadow: 0 2px 4px 0 rgb(59 130 246 / 0.3);
}

.period-btn.active:hover {
  background: #2563eb;
  transform: translateY(0);
}

/* 图表类型选择器 */
.chart-type-selector {
  display: flex;
  align-items: center;
  gap: 8px;
}

/* 数据更新状态指示 */
.update-status {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  background: rgba(59, 130, 246, 0.1);
  border: 1px solid rgba(59, 130, 246, 0.2);
  border-radius: 4px;
  font-size: 12px;
  color: #3b82f6;
  margin-right: 12px;
}

.loading-indicator {
  animation: spin 1s linear infinite;
  display: inline-block;
}

.loading-text {
  font-weight: 500;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}

/* K线图表容器响应式样式 */
.kline-chart-native {
  width: 100% !important;
  height: 600px;
  min-width: 400px;
  /* 设置最小宽度确保Y轴显示 */
  min-height: 400px;
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  background: #ffffff;
  box-sizing: border-box;
}

/* 确保图表适应容器变化 */
.kline-chart-native canvas {
  width: 100% !important;
  height: 100% !important;
  max-width: 100% !important;
  box-sizing: border-box;
}

/* 图表加载状态覆盖层 */
.loading-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .chart-toolbar {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .period-selector,
  .chart-type-selector {
    justify-content: center;
  }

  .period-buttons {
    justify-content: center;
    flex-wrap: wrap;
  }

  .period-btn {
    min-width: 36px;
    font-size: 11px;
    padding: 6px 8px;
  }

  /* 移动端图表容器优化 */
  .kline-chart-native {
    min-height: 300px;
    height: 400px;
  }
}

/* 超小屏幕优化 */
@media (max-width: 480px) {
  .kline-chart-native {
    min-height: 250px;
    height: 350px;
  }

  .period-btn {
    padding: 4px 6px;
    font-size: 10px;
    min-width: 30px;
  }
}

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

/* 操作按钮区域样式 */
.operation-buttons {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  padding: 16px 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border-radius: 12px;
  border: 1px solid rgba(226, 232, 240, 0.5);
  flex-wrap: wrap;
}

.button-group {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.group-label {
  font-size: 13px;
  font-weight: 600;
  color: #475569;
  background: rgba(255, 255, 255, 0.8);
  padding: 4px 8px;
  border-radius: 6px;
  border: 1px solid rgba(148, 163, 184, 0.2);
  white-space: nowrap;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

/* 操作按钮样式增强 */
.operation-buttons .n-button {
  transition: all 0.2s ease !important;
  font-weight: 500 !important;
  border-radius: 8px !important;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1) !important;
}

.operation-buttons .n-button:hover {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15) !important;
}

.operation-buttons .n-button:active {
  transform: translateY(0) !important;
}

/* 响应式适配操作按钮 */
@media (max-width: 768px) {
  .operation-buttons {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .button-group {
    justify-content: center;
  }

  .group-label {
    font-size: 12px;
  }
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

/* 价格ticker栏样式 */
.price-ticker-bar {
  padding: 16px 20px;
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  animation: slideInDown 0.5s ease-out;
}

.price-main-info {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.symbol-display .symbol-name {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
  background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.price-display {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.current-price {
  font-size: 28px;
  font-weight: 800;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  transition: all 0.3s ease;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

.price-up {
  color: #059669 !important;
  animation: priceFlash 0.6s ease-out;
}

.price-down {
  color: #dc2626 !important;
  animation: priceFlash 0.6s ease-out;
}

.price-neutral {
  color: #374151 !important;
}

.price-change {
  font-size: 16px;
  font-weight: 600;
  padding: 6px 12px;
  border-radius: 8px;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  transition: all 0.3s ease;
  white-space: nowrap;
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

.change-neutral {
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
  color: #6b7280;
  border: 1px solid rgba(107, 114, 128, 0.2);
}

.price-details-info {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.ohlc-info {
  display: flex;
  align-items: center;
  gap: 16px;
  flex-wrap: wrap;
}

.ohlc-item {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 14px;
  padding: 6px 10px;
  background: rgba(255, 255, 255, 0.8);
  border-radius: 6px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
}

.ohlc-item:hover {
  background: rgba(255, 255, 255, 1);
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.ohlc-item label {
  color: #6b7280;
  font-weight: 500;
  min-width: 24px;
}

.ohlc-item span:not(label) {
  color: #374151;
  font-weight: 600;
}

.price-high {
  color: #059669 !important;
}

.price-low {
  color: #dc2626 !important;
}

.time-info {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.update-time {
  font-size: 13px;
  color: #6b7280;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  background: rgba(255, 255, 255, 0.8);
  padding: 4px 8px;
  border-radius: 4px;
  border: 1px solid rgba(0, 0, 0, 0.05);
}

.live-indicator {
  font-size: 12px;
  font-weight: 700;
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
  padding: 3px 8px;
  border-radius: 4px;
  border: 1px solid rgba(239, 68, 68, 0.2);
  animation: liveBlink 2s infinite;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

/* 价格变化动画 */
@keyframes priceFlash {
  0% {
    background-color: rgba(59, 130, 246, 0.1);
  }

  50% {
    background-color: rgba(59, 130, 246, 0.2);
  }

  100% {
    background-color: transparent;
  }
}

@keyframes liveBlink {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.6;
  }
}

@keyframes slideInDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }

  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.kline-chart-native {
  position: relative;
  background-color: #fff;
  border-radius: 6px;
}

.error-message {
  padding: 20px;
}

.loading-overlay {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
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

.real-time-text {
  color: #ef4444;
  font-weight: 600;
  animation: real-time-pulse 2s infinite;
}

.status-active {
  color: #10b981;
  font-weight: 600;
  font-size: 12px;
}

.status-inactive {
  color: #6b7280;
  font-weight: 400;
  font-size: 12px;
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

@keyframes real-time-pulse {
  0%,
  100% {
    opacity: 1;
  }

  50% {
    opacity: 0.6;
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

  /* 暗色模式下的图表工具栏 */
  .chart-toolbar {
    background: linear-gradient(135deg, #374151 0%, #2d3748 100%);
    border-bottom: 1px solid #4a5568;
  }

  .toolbar-label {
    color: #e2e8f0;
  }

  .period-buttons {
    background: #2d3748;
    border: 1px solid #4a5568;
  }

  .period-btn {
    color: #a0aec0;
  }

  .period-btn:hover {
    background: #4a5568;
    color: #e2e8f0;
  }

  .period-btn.active {
    background: #3182ce;
    color: #ffffff;
    box-shadow: 0 2px 4px 0 rgb(49 130 206 / 0.4);
  }

  .period-btn.active:hover {
    background: #2c5282;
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

  /* 操作按钮区域深色模式 */
  .operation-buttons {
    background: linear-gradient(135deg, #374151 0%, #2d3748 100%);
    border: 1px solid rgba(75, 85, 99, 0.5);
  }

  .group-label {
    color: #d1d5db;
    background: rgba(55, 65, 81, 0.8);
    border: 1px solid rgba(107, 114, 128, 0.3);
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
