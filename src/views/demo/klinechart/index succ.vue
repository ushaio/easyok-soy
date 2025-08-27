<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, reactive, ref } from 'vue';
import { NAlert, NButton, NCard, NDivider, NPageHeader, NSelect, NSpace, NTabPane, NTabs } from 'naive-ui';
import { dispose, init } from 'klinecharts';
import generatedDataList from './generatedDataList.js';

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

// 图表相关变量
const chartContainer = ref<HTMLElement>();
const chartContainerId = 'demo-kline-chart-container';
const chartInstance = ref<any>(null); // 改为响应式变量

// K线数据
const klineData = ref<KLineData[]>([]);
const loading = ref(false);
const error = ref('');

// 自动更新相关变量
const autoUpdateEnabled = ref(false);
const updateInterval = ref(3000); // 更新间隔(毫秒)
let autoUpdateTimer: NodeJS.Timeout | null = null;
const lastPrice = ref(0); // 记录最后一个价格，用于平滑更新
let realtimeDataCallback: ((data: KLineData) => void) | null = null; // 实时数据回调函数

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

    // 根据周期调整数据量和时间间隔
    const dataSize = period.type === 'minute' ? 500 : period.type === 'hour' ? 300 : 150;

    // 计算时间间隔（毫秒）
    let timeInterval = 60 * 1000; // 默认1分钟
    if (period.type === 'minute') {
      timeInterval = period.span * 60 * 1000; // 分钟转毫秒
    } else if (period.type === 'hour') {
      timeInterval = period.span * 60 * 60 * 1000; // 小时转毫秒
    } else if (period.type === 'day') {
      timeInterval = period.span * 24 * 60 * 60 * 1000; // 天转毫秒
    } else if (period.type === 'week') {
      timeInterval = period.span * 7 * 24 * 60 * 60 * 1000; // 周转毫秒
    } else if (period.type === 'month') {
      timeInterval = period.span * 30 * 24 * 60 * 60 * 1000; // 月转毫秒（按30天计算）
    }

    // 生成符合周期的K线数据
    const mockData = generateKLineDataWithPeriod(Date.now(), basePrice, dataSize, timeInterval);
    console.log(
      `生成虚拟K线数据: ${mockData.length} 条，基础价格: ${basePrice}，周期:`,
      period,
      '时间间隔:',
      timeInterval / 1000,
      '秒'
    );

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

// 根据周期生成K线数据
function generateKLineDataWithPeriod(
  baseTimestamp: number,
  basePrice: number,
  dataSize: number,
  timeInterval: number
): KLineData[] {
  const dataList = [];
  let timestamp = Math.floor(baseTimestamp / timeInterval) * timeInterval; // 对齐到周期边界
  let baseValue = basePrice;

  for (let i = 0; i < dataSize; i++) {
    // 价格随机变动
    baseValue += (Math.random() - 0.5) * (basePrice * 0.02); // 控制在±1%的波动范围内

    // 生成4个价格点用于OHLC
    const prices = [];
    const volatility = baseValue * 0.01; // 单根K线内的波动率
    for (let j = 0; j < 4; j++) {
      prices[j] = baseValue + (Math.random() - 0.5) * 2 * volatility;
    }
    prices.sort();

    // 随机选择开盘和收盘价位置
    const openIdx = Math.floor(Math.random() * 4);
    let closeIdx = Math.floor(Math.random() * 4);
    if (closeIdx === openIdx) {
      closeIdx = (closeIdx + 1) % 4;
    }

    // 生成成交量（根据周期调整）
    const baseVolume = timeInterval < 3600000 ? 50 : timeInterval < 86400000 ? 500 : 5000; // 分钟级/小时级/日级
    const volume = Math.random() * baseVolume + baseVolume * 0.2;

    const kLineData = {
      open: prices[openIdx],
      low: prices[0],
      high: prices[3],
      close: prices[closeIdx],
      volume,
      timestamp
    };

    // 向前推进时间
    timestamp -= timeInterval;

    // 计算成交额
    kLineData.turnover = ((kLineData.open + kLineData.close + kLineData.high + kLineData.low) / 4) * volume;

    dataList.unshift(kLineData);
  }

  return dataList;
}

// 生成或更新K线数据（根据周期模拟真实行为）
function generateOrUpdateKLineData(basePrice: number): { data: KLineData; isNewCandle: boolean } {
  // 计算当前周期的时间间隔
  let timeInterval = 60 * 1000; // 默认1分钟
  const period = chartConfig.period;
  if (period.type === 'minute') {
    timeInterval = period.span * 60 * 1000;
  } else if (period.type === 'hour') {
    timeInterval = period.span * 60 * 60 * 1000;
  } else if (period.type === 'day') {
    timeInterval = period.span * 24 * 60 * 60 * 1000;
  } else if (period.type === 'week') {
    timeInterval = period.span * 7 * 24 * 60 * 60 * 1000;
  } else if (period.type === 'month') {
    timeInterval = period.span * 30 * 24 * 60 * 60 * 1000;
  }

  const now = Date.now();

  // 检查是否有现有数据
  if (klineData.value.length === 0) {
    // 如果没有数据，创建第一个K线
    const alignedTimestamp = Math.floor(now / timeInterval) * timeInterval;
    return {
      data: createKLineData(alignedTimestamp, basePrice, timeInterval),
      isNewCandle: true
    };
  }

  const lastCandle = klineData.value[klineData.value.length - 1];
  const lastCandleEndTime = lastCandle.timestamp + timeInterval;

  // 判断当前时间是否还在最后一根K线的周期内
  if (now < lastCandleEndTime) {
    // 在当前周期内，更新最后一根K线
    return {
      data: updateExistingKLineData(lastCandle, basePrice),
      isNewCandle: false
    };
  }
  // 跨越到新周期，创建新K线
  const newCandleTimestamp = Math.floor(now / timeInterval) * timeInterval;
  return {
    data: createKLineData(newCandleTimestamp, basePrice, timeInterval, lastCandle.close),
    isNewCandle: true
  };
}

// 创建新的K线数据
function createKLineData(
  timestamp: number,
  basePrice: number,
  timeInterval: number,
  previousClose?: number
): KLineData {
  // 价格变动幅度控制
  const maxChange = basePrice * 0.02;
  const priceChange = (Math.random() - 0.5) * 2 * maxChange;

  // 使用移动平均来平滑价格变动
  const openPrice = previousClose || basePrice;
  const targetPrice = lastPrice.value === 0 ? basePrice : lastPrice.value * 0.7 + (basePrice + priceChange) * 0.3;

  // 生成OHLC数据
  const volatility = targetPrice * 0.005;
  const prices = [];
  for (let i = 0; i < 4; i++) {
    prices.push(targetPrice + (Math.random() - 0.5) * 2 * volatility);
  }
  prices.sort((a, b) => a - b);

  const open = openPrice;
  const close = targetPrice;
  const high = Math.max(open, close, prices[3]);
  const low = Math.min(open, close, prices[0]);

  // 根据周期调整成交量
  const baseVolume = timeInterval < 3600000 ? 50 : timeInterval < 86400000 ? 500 : 5000;
  const volumeMultiplier = (Math.abs(priceChange) / maxChange) * 2 + 0.5;
  const volume = (baseVolume + Math.random() * baseVolume) * volumeMultiplier;

  // 更新最后价格
  lastPrice.value = close;

  return {
    timestamp,
    open: Number.parseFloat(open.toFixed(8)),
    close: Number.parseFloat(close.toFixed(8)),
    high: Number.parseFloat(high.toFixed(8)),
    low: Number.parseFloat(low.toFixed(8)),
    volume: Number.parseFloat(volume.toFixed(2)),
    turnover: Number.parseFloat((((open + close + high + low) / 4) * volume).toFixed(2))
  };
}

// 更新现有K线数据（在同一周期内）
function updateExistingKLineData(existingCandle: KLineData, basePrice: number): KLineData {
  // 价格在现有范围内小幅波动
  const priceRange = existingCandle.high - existingCandle.low;
  const maxChange = Math.max(priceRange * 0.1, basePrice * 0.001); // 小幅波动
  const priceChange = (Math.random() - 0.5) * 2 * maxChange;

  // 计算新的收盘价（基于当前价格小幅调整）
  const newClose =
    lastPrice.value === 0 ? existingCandle.close : lastPrice.value * 0.9 + (existingCandle.close + priceChange) * 0.1;

  // 更新高低价
  const newHigh = Math.max(existingCandle.high, newClose);
  const newLow = Math.min(existingCandle.low, newClose);

  // 增加成交量（模拟持续交易）
  const additionalVolume = Math.random() * 20 + 5;
  const newVolume = existingCandle.volume + additionalVolume;

  // 更新最后价格
  lastPrice.value = newClose;

  return {
    timestamp: existingCandle.timestamp,
    open: existingCandle.open, // 开盘价不变
    close: Number.parseFloat(newClose.toFixed(8)),
    high: Number.parseFloat(newHigh.toFixed(8)),
    low: Number.parseFloat(newLow.toFixed(8)),
    volume: Number.parseFloat(newVolume.toFixed(2)),
    turnover: Number.parseFloat((((existingCandle.open + newClose + newHigh + newLow) / 4) * newVolume).toFixed(2))
  };
}

// 启动自动更新
function startAutoUpdate() {
  if (autoUpdateTimer || !chartInstance.value || klineData.value.length === 0) {
    return;
  }

  console.log('启动K线数据自动更新，间隔:', updateInterval.value, 'ms');

  // 初始化最后价格
  if (klineData.value.length > 0) {
    lastPrice.value = klineData.value[klineData.value.length - 1].close;
  }

  autoUpdateTimer = setInterval(() => {
    try {
      if (!chartInstance.value || !autoUpdateEnabled.value) {
        stopAutoUpdate();
        return;
      }

      // 生成或更新K线数据点（根据周期判断）
      const currentPrice = lastPrice.value || 50000; // 默认价格
      const result = generateOrUpdateKLineData(currentPrice);

      if (result.isNewCandle) {
        // 创建新的K线数据点
        klineData.value.push(result.data);

        // 保持数据数量不超过1000条，避免内存占用过大
        if (klineData.value.length > 1000) {
          klineData.value.shift();
        }

        console.log('实时更新K线数据 - 创建新蜡烛:', {
          timestamp: result.data.timestamp,
          close: result.data.close,
          period: chartConfig.period,
          totalBars: klineData.value.length
        });
      } else {
        // 更新最后一根K线数据
        klineData.value[klineData.value.length - 1] = result.data;

        console.log('实时更新K线数据 - 更新当前蜡烛:', {
          timestamp: result.data.timestamp,
          close: result.data.close,
          period: chartConfig.period,
          action: '更新现有K线'
        });
      }

      // 使用subscribeBar回调推送数据更新
      if (realtimeDataCallback) {
        realtimeDataCallback(result.data);
      }

      // 更新状态
      componentState.dataStats.totalBars = klineData.value.length;
      componentState.dataStats.loadedBars = klineData.value.length;
      componentState.lastUpdateTime = new Date();
    } catch (error) {
      console.error('自动更新数据失败:', error);
    }
  }, updateInterval.value);

  autoUpdateEnabled.value = true;
}

// 停止自动更新
function stopAutoUpdate() {
  if (autoUpdateTimer) {
    clearInterval(autoUpdateTimer);
    autoUpdateTimer = null;
    autoUpdateEnabled.value = false;
    console.log('K线数据自动更新已停止');
  }
}

// 切换自动更新状态
function toggleAutoUpdate() {
  if (autoUpdateEnabled.value) {
    stopAutoUpdate();
  } else {
    startAutoUpdate();
  }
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
        }
      }
    });

    // 设置数据加载器
    chartInstance.value.setDataLoader({
      getBars: async ({
        symbol,
        period,
        callback
      }: {
        symbol: any;
        period: any;
        callback: (dataList: KLineData[]) => void;
      }) => {
        try {
          console.log('数据加载器被触发，接收参数:', { symbol: symbol?.ticker, period });

          // 使用传入的symbol和period参数，如果没有则使用配置中的默认值
          const currentSymbol = symbol?.ticker || chartConfig.symbol;
          const currentPeriod = period || chartConfig.period;

          // 根据实际的symbol和period参数重新生成数据
          const newData = await generateKLineData(currentSymbol, currentPeriod);
          klineData.value = newData;

          // 更新组件状态
          componentState.dataStats.totalBars = newData.length;
          componentState.dataStats.loadedBars = newData.length;
          componentState.lastUpdateTime = new Date();

          callback(newData);
        } catch (error) {
          console.error('数据加载器获取数据失败:', error);
          callback([]);
        }
      },
      subscribeBar: ({
        symbol,
        period,
        callback
      }: {
        symbol: any;
        period: any;
        callback: (data: KLineData) => void;
      }) => {
        console.log('订阅实时数据更新:', { symbol: symbol?.ticker, period });
        // 保存回调函数，用于实时数据推送
        realtimeDataCallback = callback;
      },
      unsubscribeBar: ({ symbol, period }: { symbol: any; period: any }) => {
        console.log('取消订阅实时数据更新:', { symbol: symbol?.ticker, period });
        // 清除回调函数
        realtimeDataCallback = null;
      }
    });

    // 设置交易对
    chartInstance.value.setSymbol({ ticker: chartConfig.symbol });

    // 设置周期
    chartInstance.value.setPeriod(chartConfig.period);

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
  if (chartInstance.value && klineData.value.length > 0) {
    // 重新设置数据加载器以触发数据更新
    // 由于数据加载器会自动获取最新数据，这里只需要触发重新加载
    chartInstance.value.setDataLoader({
      getBars: async ({ callback }: { callback: (dataList: KLineData[]) => void }) => {
        try {
          const newData = await generateKLineData(chartConfig.symbol, chartConfig.period);
          klineData.value = newData;
          componentState.dataStats.totalBars = newData.length;
          componentState.dataStats.loadedBars = newData.length;
          callback(newData);
        } catch (error) {
          console.error('更新数据失败:', error);
          callback([]);
        }
      }
    });
  }
}

// 页面功能
const handlePairChange = async (value: string) => {
  chartConfig.symbol = value;
  componentState.lastUpdateTime = new Date();
  console.log('切换交易对:', value);

  // 先更新图表交易对，这会自动触发数据重新加载
  if (chartInstance.value) {
    chartInstance.value.setSymbol({ ticker: value });
  } else {
    // 如果图表实例不存在，则手动加载数据
    await loadData();
  }
};

const handlePeriodChange = async (value: any) => {
  chartConfig.period = value;
  componentState.lastUpdateTime = new Date();
  console.log('切换周期:', value);

  // 先更新图表周期，这会自动触发数据重新加载
  if (chartInstance.value) {
    chartInstance.value.setPeriod(value);
  } else {
    // 如果图表实例不存在，则手动加载数据
    await loadData();
  }
};

// 加载数据（主要用于初始化和手动刷新）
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
    symbol: 'BTC-USDT',
    period: { span: 1, type: 'hour' as const },
    chartType: 'candle_solid',
    theme: 'light' as 'light' | 'dark'
  });
  selectedHeight.value = '600px';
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

  // 初始加载数据
  await loadData();

  // 初始化图表
  await initChart();
});

// 组件卸载时清理资源
onUnmounted(() => {
  // 停止自动更新
  stopAutoUpdate();

  // 清理实时数据回调
  realtimeDataCallback = null;

  if (chartInstance.value) {
    dispose(chartContainerId);
    chartInstance.value = null;
  }
});
</script>

<template>
  <div class="kline-demo-container">
    <!-- 页面标题 -->
    <NPageHeader title="K线图表示例" subtitle="基于KLineChart组件的完整K线图表演示" />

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
              :disabled="autoUpdateEnabled"
            />
          </div>
        </NSpace>

        <!-- 实时更新控制行 -->
        <NSpace align="center" size="large" wrap>
          <div class="config-item">
            <label>📡 实时更新：</label>
            <NSpace size="small">
              <span :class="{ 'status-active': autoUpdateEnabled, 'status-inactive': !autoUpdateEnabled }">
                {{ autoUpdateEnabled ? '● 运行中' : '○ 已停止' }}
              </span>
              <!-- 实时更新控制按钮 -->
              <NButton
                v-if="!autoUpdateEnabled"
                type="primary"
                size="small"
                :disabled="!chartInstance"
                title="启动实时数据更新"
                @click="startAutoUpdate"
              >
                ▶️ 启动
              </NButton>
              <NButton v-else type="error" size="small" title="停止实时数据更新" @click="stopAutoUpdate">
                ⏸️ 停止
              </NButton>
            </NSpace>
          </div>
        </NSpace>

        <!-- 操作按钮行 -->
        <div class="operation-buttons">
          <div class="button-group">
            <span class="group-label">🔧 图表操作</span>
            <NSpace size="small">
              <NButton size="small" quaternary title="获取当前图表状态信息" @click="getChartInfo">📊 获取状态</NButton>
              <NButton size="small" secondary title="重置所有配置为默认值" @click="resetConfig">🔄 重置配置</NButton>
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
              <span v-if="componentState.isLoading" class="loading-text">⏳ 加载中...</span>
              <span v-if="autoUpdateEnabled" class="real-time-text">
                🔴 实时更新中 ({{ updateInterval / 1000 }}s间隔)
              </span>
            </NSpace>
          </NAlert>
        </div>

        <!-- 功能说明 -->
        <NAlert type="info" size="small">
          <template #header>💡 功能说明</template>

          这是一个直接使用 klinecharts 官方 API 的 K 线图表演示页面。
          完全按照官方文档实现，不使用任何自定义封装组件，展示原生 API 的使用方式。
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
              <li>✅ 多周期支持：分钟、小时、天等多种周期选择</li>
              <li>✅ 原生数据加载器：使用官方 setDataLoader 接口</li>
              <li>✅ 实时配置更新：交易对、周期、主题切换</li>
              <li>✅ 图表类型：支持蜡烛图、OHLC、面积图等多种显示样式</li>
              <li>✅ 主题适配：支持明暗主题切换</li>
              <li>✅ 响应式设计：适配移动端和桌面端</li>
              <li>✅ 错误处理：完整的加载状态和错误处理</li>
              <li>🆕 实时数据更新：支持模拟实时K线数据自动更新</li>
              <li>🆕 平滑数据算法：使用移动平均避免价格过度波动</li>
              <li>🆕 可配置更新间隔：1-10秒自由调节</li>
            </ul>
          </div>

          <div class="feature-list">
            <h4>⚡ 技术特点</h4>
            <ul>
              <li>✅ 原生API调用：无封装组件开销</li>
              <li>✅ 标准实现：严格按照klinechart官方文档</li>
              <li>✅ 资源管理：组件卸载时自动清理图表资源</li>
              <li>✅ 类型安全：完整的TypeScript类型定义</li>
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
