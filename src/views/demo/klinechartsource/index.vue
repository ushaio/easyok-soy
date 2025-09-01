script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, h, computed } from 'vue';
import { NCard, NButton, NSpace, NAlert, NSwitch, NRadioGroup, NRadio, NSelect, NInputNumber, NDropdown } from 'naive-ui';
import { init, dispose, version, getSupportedIndicators, registerIndicator } from '@/components/klinechart-source';
import vwap from '@/components/klinechart-source/extension/indicator/vwap';
import { useThemeStore } from '@/store/modules/theme';
import {
  formatPrice,
  formatPercent,
  formatPriceChange,
  formatVolume,
  saveToStorage,
  loadFromStorage,
  debounce,
  getIndicatorChineseName
} from '@/utils/myKLineChartsUtil';

// 页面标题
defineOptions({
  name: 'KLineChartSourceDemo'
});

// 响应式数据
const chartInstance = ref<any>(null);
const loading = ref(false);
const error = ref('');
const success = ref('');

// 主题store
const themeStore = useThemeStore();
const { darkMode } = themeStore;

// 控制面板数据
const autoUpdate = ref(false);
const updateInterval = ref(3000);
const chartType = ref('candle');
const selectedPeriod = ref('1d');
const showGrid = ref(true);
const showCrosshair = ref(true);

// 交易对信息
const currentSymbol = ref('BTC-USDT'); // 当前交易对

// 交易数据信息
const currentPrice = ref(43250.50);      // 当前价格
const priceChange = ref(1325.40);        // 24h价格变化
const priceChangePercent = ref(3.17);    // 24h涨跌幅百分比
const high24h = ref(44180.00);           // 24h最高价
const low24h = ref(41900.25);            // 24h最低价
const volume24h = ref(125480000);        // 24h成交量

// 价格变化样式计算
const priceChangeClass = computed(() => {
  return priceChange.value >= 0 ? 'price-up' : 'price-down';
});

// 格式化函数
// 使用 utils/myKLineChartsUtil.ts 中的 formatPrice

// 使用 utils/myKLineChartsUtil.ts 中的 formatPercent

// 使用 utils/myKLineChartsUtil.ts 中的 formatPriceChange

// 使用 utils/myKLineChartsUtil.ts 中的 formatVolume

// 指标显示开关
const indicators = ref({
  // 主图指标
  MA: false,        // 移动平均线
  EMA: false,       // 指数移动平均线
  SMA: false,       // 平滑移动平均
  BOLL: false,      // 布林带
  SAR: false,       // 抛物线指标
  AVP: false,       // 平均价格线
  BBI: false,       // 多空指标
  VWAP: false,      // 成交量加权平均价

  // 副图指标
  VOL: false,       // 成交量
  MACD: false,      // MACD
  RSI: false,       // RSI
  KDJ: false,       // KDJ
  WR: false,        // 威廉指标
  CCI: false,       // 顺势指标
  DMI: false,       // 动向指标
  BIAS: false,      // 乖离率
  BRAR: false,      // 人气指标
  PSY: false,       // 心理线
  MTM: false,       // 动量指标
  ROC: false,       // 变动率指标
  CR: false,        // 带状能量线
  DMA: false,       // 平行线差指标
  TRIX: false,      // 三重指数平滑平均
  OBV: false,       // 累积能量线
  VR: false,        // 成交量变异率
  EMV: false,       // 简易波动指标
  PVT: false,       // 价量趋势
  AO: false         // 振荡器
});

// 指标配置
const indicatorConfigs = ref({
  // 主图指标配置
  MA: { periods: [5, 10, 20, 30] },
  EMA: { periods: [12, 26] },
  SMA: { period: 12, multiplier: 2 },
  BOLL: { period: 20, standardDeviation: 2 },
  SAR: { startAf: 2, step: 2, maxAf: 20 },
  AVP: {},
  BBI: { periods: [3, 6, 12, 24] },
  VWAP: {},

  // 副图指标配置
  VOL: { periods: [5, 10, 20] },
  MACD: { fast: 12, slow: 26, signal: 9 },
  RSI: { period: 14 },
  KDJ: { kPeriod: 9, dPeriod: 3, jPeriod: 3 },
  WR: { period: 14 },
  CCI: { period: 20 },
  DMI: { period: 14 },
  BIAS: { periods: [6, 12, 24] },
  BRAR: { period: 26 },
  PSY: { period: 12, maperiod: 6 },
  MTM: { period: 12, maperiod: 6 },
  ROC: { period: 12, maperiod: 6 },
  CR: { period: 26, periods: [10, 20, 40, 60] },
  DMA: { fastPeriod: 10, slowPeriod: 50, maPeriod: 10 },
  TRIX: { period: 12, maPeriod: 9 },
  OBV: { period: 30 },
  VR: { period: 26, maPeriod: 6 },
  EMV: { period: 14, maPeriod: 9 },
  PVT: {},
  AO: { fastPeriod: 5, slowPeriod: 34 }
});

// 副图指标限制管理
const maxSubIndicators = 3;  // 最大副图指标数量
const activeSubIndicators = ref<string[]>([]);  // 当前激活的副图指标顺序

// 数据加载状态
const dataLoadingInfo = ref({
  totalData: 0,
  currentlyLoaded: 0,
  lastLoadType: '',
  lastLoadTime: ''
});

// ===== 持久化工具函数 =====
const STORAGE_KEYS = {
  SELECTED_PERIOD: 'kline_selectedPeriod',
  CHART_TYPE: 'kline_chartType',
  INDICATORS: 'kline_indicators',
  CURRENT_TAB: 'kline_currentTab',
  SHOW_GRID: 'kline_showGrid',
  SHOW_CROSSHAIR: 'kline_showCrosshair',
  ACTIVE_SUB_INDICATORS: 'kline_activeSubIndicators'
};

// 保存数据到localStorage
/* moved to utils
const saveToStorage = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`保存${key}到localStorage失败:`, error);
  }
};

// 从localStorage读取数据
const loadFromStorage = <T>(key: string, defaultValue: T): T => {
  try {
    const stored = localStorage.getItem(key);
    if (stored !== null) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.warn(`从localStorage读取${key}失败:`, error);
  }
  return defaultValue;
};
*/

// 初始化持久化状态
const initializePersistentState = () => {
  // 恢复时间周期
  selectedPeriod.value = loadFromStorage(STORAGE_KEYS.SELECTED_PERIOD, '1d');

  // 恢复图表类型
  chartType.value = loadFromStorage(STORAGE_KEYS.CHART_TYPE, 'candle');

  // 恢复指标状态
  const savedIndicators = loadFromStorage(STORAGE_KEYS.INDICATORS, {});
  Object.keys(indicators.value).forEach(key => {
    if (savedIndicators.hasOwnProperty(key)) {
      indicators.value[key] = savedIndicators[key];
    }
  });

  // 恢复当前标签页
  currentTab.value = loadFromStorage(STORAGE_KEYS.CURRENT_TAB, 'main');

  // 恢复网格和十字线设置
  showGrid.value = loadFromStorage(STORAGE_KEYS.SHOW_GRID, true);
  showCrosshair.value = loadFromStorage(STORAGE_KEYS.SHOW_CROSSHAIR, true);

  // 恢复活跃的副图指标列表
  activeSubIndicators.value = loadFromStorage(STORAGE_KEYS.ACTIVE_SUB_INDICATORS, []);

  console.log('✅ K线图设置已从本地存储恢复');
};

// 恢复图表样式设置(在图表初始化后调用)
const restoreChartSettings = () => {
  if (!chartInstance.value) return;

  try {
    // 恢复图表类型
    const savedChartType = chartType.value;
    if (savedChartType && savedChartType !== 'candle') {
      changeChartType(savedChartType);
      console.log(`🎨 恢复图表类型: ${savedChartType}`);
    }

    // 恢复网格和十字线设置
    if (!showGrid.value) {
      toggleGrid(false);
      console.log('📊 恢复网格隐藏状态');
    }

    if (!showCrosshair.value) {
      toggleCrosshair(false);
      console.log('✚ 恢复十字线隐藏状态');
    }

    console.log('✅ 图表样式设置已恢复');
  } catch (error) {
    console.warn('恢复图表样式设置失败:', error);
  }
};

// 恢复指标状态(在图表初始化后调用)
const restoreIndicators = () => {
  if (!chartInstance.value) return;

  try {
    const activeIndicators = Object.keys(indicators.value).filter(key => indicators.value[key]);

    if (activeIndicators.length > 0) {
      console.log(`🔧 开始恢复 ${activeIndicators.length} 个指标...`);

      // 延迟恢复指标，确保图表完全初始化
      setTimeout(() => {
        activeIndicators.forEach(indicatorName => {
          try {
            createIndicator(indicatorName);

            // 如果是副图指标，确保activeSubIndicators正确更新
            const isSubIndicator = subChartIndicators.includes(indicatorName);
            if (isSubIndicator && !activeSubIndicators.value.includes(indicatorName)) {
              activeSubIndicators.value.push(indicatorName);
            }

            console.log(`✅ 已恢复指标: ${indicatorName}`);
          } catch (error) {
            console.warn(`恢复指标 ${indicatorName} 失败:`, error);
            // 如果恢复失败，重置该指标状态
            indicators.value[indicatorName] = false;
          }
        });

        // 保存更新后的状态
        saveToStorage(STORAGE_KEYS.ACTIVE_SUB_INDICATORS, activeSubIndicators.value);
        console.log('✅ 指标状态恢复完成');
      }, 500);
    }
  } catch (error) {
    console.warn('恢复指标状态失败:', error);
  }
};

// 自动更新定时器
let updateTimer: NodeJS.Timeout | null = null;

// 响应式处理
let resizeObserver: ResizeObserver | null = null;
let windowResizeHandler: (() => void) | null = null;

// 时间周期选项
const periodOptions = [
  { label: '1分钟', value: '1m', type: 'minute', span: 1 },
  { label: '5分钟', value: '5m', type: 'minute', span: 5 },
  { label: '15分钟', value: '15m', type: 'minute', span: 15 },
  { label: '30分钟', value: '30m', type: 'minute', span: 30 },
  { label: '1小时', value: '1h', type: 'hour', span: 1 },
  { label: '4小时', value: '4h', type: 'hour', span: 4 },
  { label: '1天', value: '1d', type: 'day', span: 1 },
  { label: '1周', value: '1w', type: 'week', span: 1 },
  { label: '1月', value: '1M', type: 'month', span: 1 }
];

// 交易对选项
const symbolOptions = [
  { label: 'BTC-USDT', value: 'BTC-USDT' },
  { label: 'ETH-USDT', value: 'ETH-USDT' },
  { label: 'BNB-USDT', value: 'BNB-USDT' },
  { label: 'ADA-USDT', value: 'ADA-USDT' },
  { label: 'SOL-USDT', value: 'SOL-USDT' },
  { label: 'XRP-USDT', value: 'XRP-USDT' },
  { label: 'DOGE-USDT', value: 'DOGE-USDT' },
  { label: 'AVAX-USDT', value: 'AVAX-USDT' },
  { label: 'MATIC-USDT', value: 'MATIC-USDT' },
  { label: 'DOT-USDT', value: 'DOT-USDT' }
];

// 图表操作下拉菜单选项
const chartActionOptions = computed(() => [
  {
    label: '图表类型',
    key: 'chartType-parent',
    icon: () => h('i', { class: 'icon-tabler-chart-bar text-5' }),
    children: [
      {
        label: `蜡烛图${chartType.value === 'candle' ? ' ✓' : ''}`,
        key: 'chartType-candle',
        icon: () => h('i', { class: 'icon-tabler-chart-candle text-5' })
      },
      {
        label: `面积图${chartType.value === 'area' ? ' ✓' : ''}`,
        key: 'chartType-area',
        icon: () => h('i', { class: 'icon-tabler-chart-area text-5' })
      },
      {
        label: `线形图${chartType.value === 'line' ? ' ✓' : ''}`,
        key: 'chartType-line',
        icon: () => h('i', { class: 'icon-tabler-chart-line text-5' })
      },
      {
        label: `OHLC图${chartType.value === 'ohlc' ? ' ✓' : ''}`,
        key: 'chartType-ohlc',
        icon: () => h('i', { class: 'icon-tabler-chart-dots text-5' })
      }
    ]
  },
  {
    label: '样式设置',
    key: 'style-parent',
    icon: () => h('i', { class: 'icon-tabler-settings text-5' }),
    children: [
      {
        label: `显示网格${showGrid.value ? ' ✓' : ''}`,
        key: 'style-grid',
        icon: () => h('i', { class: 'icon-tabler-grid text-5' })
      },
      {
        label: `显示十字线${showCrosshair.value ? ' ✓' : ''}`,
        key: 'style-crosshair',
        icon: () => h('i', { class: 'icon-tabler-crosshair text-5' })
      }
    ]
  },
  {
    label: '数据更新',
    key: 'update-parent',
    icon: () => h('i', { class: 'icon-tabler-refresh text-5' }),
    children: [
      {
        label: `自动更新${autoUpdate.value ? ' ✓' : ''}`,
        key: 'update-auto',
        icon: () => h('i', { class: autoUpdate.value ? 'icon-tabler-player-play text-5' : 'icon-tabler-player-pause text-5' })
      },
      {
        label: '手动更新',
        key: 'update-manual',
        icon: () => h('i', { class: 'icon-tabler-refresh-dot text-5' })
      }
    ]
  },
  {
    type: 'divider'
  },
  {
    label: '初始化图表',
    key: 'initChart',
    icon: () => h('i', { class: 'icon-tabler-reload text-5' })
  },
  {
    type: 'divider'
  },
  {
    label: '调试信息',
    key: 'debug',
    icon: () => h('i', { class: 'icon-tabler-bug text-5' })
  },
  {
    label: '重置缩放',
    key: 'resetZoom',
    icon: () => h('i', { class: 'icon-tabler-zoom-reset text-5' })
  },
  {
    label: '滚动到最新',
    key: 'scrollToLatest',
    icon: () => h('i', { class: 'icon-tabler-player-skip-forward text-5' })
  },
  {
    type: 'divider'
  },
  {
    label: '导出图片',
    key: 'exportChart',
    icon: () => h('i', { class: 'icon-tabler-download text-5' })
  }
]);

// 处理图表操作
const handleChartAction = (key: string) => {
  // 忽略父级菜单项点击
  if (key === 'chartType-parent' || key === 'style-parent' || key === 'update-parent') {
    return;
  }

  // 处理图表类型切换
  if (key.startsWith('chartType-')) {
    const chartType = key.replace('chartType-', '');
    changeChartType(chartType);
    return;
  }

  // 处理样式设置切换
  if (key.startsWith('style-')) {
    const styleType = key.replace('style-', '');
    switch (styleType) {
      case 'grid':
        toggleGrid(!showGrid.value);
        break;
      case 'crosshair':
        toggleCrosshair(!showCrosshair.value);
        break;
    }
    return;
  }

  // 处理数据更新操作
  if (key.startsWith('update-')) {
    const updateType = key.replace('update-', '');
    switch (updateType) {
      case 'auto':
        toggleAutoUpdate(!autoUpdate.value);
        break;
      case 'manual':
        manualUpdate();
        break;
    }
    return;
  }

  switch (key) {
    case 'initChart':
      initChart();
      break;
    case 'debug':
      debugChart();
      break;
    case 'resetZoom':
      resetZoom();
      break;
    case 'scrollToLatest':
      scrollToLatest();
      break;
    case 'exportChart':
      exportChart();
      break;
    default:
      console.warn('未知的图表操作:', key);
  }
};

// 指标分组
const mainChartIndicators = ['MA', 'EMA', 'SMA', 'BOLL', 'SAR', 'AVP', 'BBI', 'VWAP'];  // 主图指标

// 分页切换状态
const currentTab = ref('main');  // 当前选中的指标分页

// 副图指标（合并所有副图指标为一个数组）
const subChartIndicators = ['VOL', 'MACD', 'RSI', 'KDJ', 'WR', 'CCI', 'DMI', 'BIAS', 'BRAR', 'PSY', 'MTM', 'ROC', 'CR', 'DMA', 'TRIX', 'OBV', 'VR', 'EMV', 'PVT', 'AO'];  // 副图指标

// 指标中文名称映射表
const indicatorNames = {
  // 主图指标
  'MA': '移动平均线',
  'EMA': '指数移动平均线',
  'SMA': '简单移动平均线',
  'BOLL': '布林带',
  'SAR': '抛物线转向',
  'AVP': '平均价格线',
  'BBI': '多空指标',
  'VWAP': '成交量加权平均价',

  // 副图指标
  'VOL': '成交量',
  'MACD': '平滑异同移动平均',
  'RSI': '相对强弱指标',
  'KDJ': '随机指标',
  'WR': '威廉指标',
  'CCI': '顺势指标',
  'DMI': '动向指标',
  'BIAS': '乖离率',
  'BRAR': '人气指标',
  'PSY': '心理线',
  'MTM': '动量指标',
  'ROC': '变动率指标',
  'CR': '带状能量线',
  'DMA': '平行线差指标',
  'TRIX': '三重指数平滑平均',
  'OBV': '累积能量线',
  'VR': '成交量变异率',
  'EMV': '简易波动指标',
  'PVT': '价量趋势',
  'AO': '振荡器'
} as const;

// 获取指标中文名称的辅助函数
/* moved to utils
const getIndicatorChineseName = (indicatorCode: string): string => {
  return indicatorNames[indicatorCode as keyof typeof indicatorNames] || indicatorCode;
};
*/

// 更新交易对
const updateSymbol = (newSymbol: string) => {
  currentSymbol.value = newSymbol;

  // 如果图表已初始化，同步更新图表中的Symbol
  if (chartInstance.value) {
    chartInstance.value.setSymbol({
      ticker: newSymbol,
      pricePrecision: 2,
      volumePrecision: 0
    });
    console.log(`✅ 交易对已更新为: ${newSymbol}`);
  }
};

// 初始化图表
const initChart = async () => {
  loading.value = true;
  error.value = '';
  success.value = '';

  try {
    // 先注册自定义指标（全局注册，在创建图表前）
    registerIndicator(vwap);
    console.log('✅ 已注册自定义指标 VWAP');

    const container = document.getElementById('k-line-chart-container');
    if (!container) {
      throw new Error('找不到图表容器');
    }

    // 设置容器尺寸 - 让容器自适应父级高度
    container.style.width = '100%';
    container.style.height = '100%';

    // 清理旧图表
    if (chartInstance.value) {
      dispose(container);
    }

    // 初始化新图表
    const chart = init(container, {
      locale: 'zh-CN',
      timezone: 'Asia/Shanghai',
      styles: {
        grid: {
          show: true,
          horizontal: {
            show: true,
            size: 1,
            color: '#e5e5e5',
            style: 'dashed'
          },
          vertical: {
            show: true,
            size: 1,
            color: '#e5e5e5',
            style: 'dashed'
          }
        }
      }
    });

    if (!chart) {
      throw new Error('图表初始化失败');
    }

    // 设置Symbol信息（必需）
    chart.setSymbol({
      ticker: currentSymbol.value,
      pricePrecision: 2,
      volumePrecision: 0
    });

    // 设置Period信息（使用保存的周期值）
    const savedPeriodConfig = periodOptions.find(p => p.value === selectedPeriod.value);
    if (savedPeriodConfig) {
      chart.setPeriod({
        type: savedPeriodConfig.type,
        span: savedPeriodConfig.span
      });
      console.log(`🔄 使用保存的时间周期: ${savedPeriodConfig.label}`);
    } else {
      // 默认值
      chart.setPeriod({
        type: 'day',
        span: 1
      });
    }

    chartInstance.value = chart;
    success.value = '图表初始化成功！';

    // 图表初始化完成后恢复用户设置
    // 延迟执行确保图表完全初始化
    setTimeout(() => {
      restoreChartSettings();
      restoreIndicators();
    }, 100);

    // 自动加载测试数据
    setTimeout(() => loadData(), 100);

  } catch (err) {
    error.value = `初始化失败: ${err}`;
    console.error('图表初始化失败:', err);
  } finally {
    loading.value = false;
  }
};

// 获取本地K线数据
const fetchOfficialKlineData = async () => {
  try {
    console.log('📡 开始加载本地K线数据...');
    const response = await fetch('/src/views/demo/klinechartsource/klinedata.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    const data = await response.json();
    console.log('✅ 本地数据加载成功，数据量:', data.length);
    console.log('📊 本地数据示例:', data.slice(0, 3));

    // 数据格式验证并排序
    data.sort((a, b) => a.timestamp - b.timestamp);

    console.log('🔄 数据处理完成，时间范围:', {
      最早: new Date(data[0].timestamp).toLocaleString(),
      最晚: new Date(data[data.length - 1].timestamp).toLocaleString(),
      总条数: data.length
    });

    return data;
  } catch (error) {
    console.error('❌ 获取本地数据失败:', error);
    console.log('🔄 回退到模拟数据...');
    return generateTestData();
  }
};

// 智能分页加载器类（带预加载功能）
class SmartPaginationLoader {
  private allData: any[] = []            // 完整数据集
  private loadedData: any[] = []         // 已加载到图表的数据
  private currentStartIndex = 0          // 当前加载的起始索引
  private currentEndIndex = 0            // 当前加载的结束索引
  private loadingType: string | null = null  // 当前正在加载的类型
  private chartInstance: any = null      // 图表实例引用
  private lastRequestTime = 0            // 上次请求时间戳
  private pendingRequest: any = null     // 待处理的请求
  private preloadedForward: any[] = []   // 预加载的历史数据
  private preloadedBackward: any[] = []  // 预加载的最新数据
  private isPreloading = false           // 是否正在预加载

  // 动态加载配置
  private readonly INIT_LOAD_SIZE = 200       // 初始加载数量
  private readonly FORWARD_LOAD_SIZE = 100    // 向前（历史）加载数量
  private readonly BACKWARD_LOAD_SIZE = 50    // 向后（最新）加载数量
  private readonly PRELOAD_TRIGGER_DISTANCE = 50  // 距离边界多少条数据时触发预加载
  private readonly PRELOAD_SIZE = 100         // 预加载数量

  constructor(chartInstance: any) {
    this.chartInstance = chartInstance
  }

  // 重置加载器状态（在切换数据源时调用）
  resetLoaderState() {
    this.loadedData = []
    this.currentStartIndex = 0
    this.currentEndIndex = 0
    this.loadingType = null
    this.pendingRequest = null
    this.preloadedForward = []
    this.preloadedBackward = []
    this.isPreloading = false
    console.log('🔄 加载器状态已重置')
  }

  // 初始化数据 - 根据当前周期选择数据源
  async initialize(period: string = '1d') {
    try {
      console.log('📡 开始获取完整数据集...')

      // 重置加载器状态
      this.resetLoaderState()

      // 根据时间周期选择数据源
      let dataUrl = '/src/views/demo/klinechartsource/klinedata.json'; // 默认日线数据

      // 只为有对应数据的周期选择数据源
      if (period === '1m') {
        // 1分钟数据使用1分钟数据源
        dataUrl = '/src/views/demo/klinechartsource/klinedata-1min.json';
      } else if (period === '1d' || period === '1w' || period === '1M') {
        // 日线、周线、月线使用日线数据源
        dataUrl = '/src/views/demo/klinechartsource/klinedata.json';
      } else {
        // 其他周期（5m, 15m, 30m, 1h, 4h）暂无对应数据，使用日线数据并给出提示
        dataUrl = '/src/views/demo/klinechartsource/klinedata.json';
        console.warn(`⚠️ 周期 ${period} 暂无对应粒度数据，使用日线数据替代`);
      }

      console.log(`📊 根据周期 ${period} 选择数据源: ${dataUrl}`);

      const response = await fetch(dataUrl)
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`)
      }
      this.allData = await response.json()
      this.allData.sort((a, b) => a.timestamp - b.timestamp)

      console.log('✅ 数据集初始化完成:', {
        周期: period,
        数据源: dataUrl,
        总数据量: this.allData.length,
        时间范围: {
          开始: new Date(this.allData[0].timestamp).toLocaleString(),
          结束: new Date(this.allData[this.allData.length - 1].timestamp).toLocaleString()
        }
      })

      // 设置可视范围监听，用于预加载
      this.setupVisibleRangeListener()

      return true
    } catch (error) {
      console.error('❌ 数据初始化失败:', error)
      return false
    }
  }

  // 设置可视范围监听器（用于预加载）
  private setupVisibleRangeListener() {
    if (!this.chartInstance) return

    this.chartInstance.subscribeAction('onVisibleRangeChange', (range: any) => {
      if (!range || this.isPreloading || this.loadingType !== null) return

      const { from, to } = range
      const currentLoadedCount = this.currentEndIndex - this.currentStartIndex

      // 检查是否接近左边界（历史数据），触发预加载
      if (from < this.PRELOAD_TRIGGER_DISTANCE && this.currentStartIndex > 0) {
        this.preloadForward()
      }

      // 检查是否接近右边界（最新数据），触发预加载
      if (currentLoadedCount - to < this.PRELOAD_TRIGGER_DISTANCE && this.currentEndIndex < this.allData.length) {
        this.preloadBackward()
      }
    })
  }

  // 预加载历史数据
  private preloadForward() {
    if (this.preloadedForward.length > 0 || this.currentStartIndex <= 0) return

    this.isPreloading = true
    const preloadSize = Math.min(this.PRELOAD_SIZE, this.currentStartIndex)
    const preloadStartIndex = this.currentStartIndex - preloadSize

    // 异步预加载
    setTimeout(() => {
      this.preloadedForward = this.allData.slice(preloadStartIndex, this.currentStartIndex)
      console.log(`📦 预加载${this.preloadedForward.length}条历史数据`)
      this.isPreloading = false
    }, 100)
  }

  // 预加载最新数据
  private preloadBackward() {
    if (this.preloadedBackward.length > 0 || this.currentEndIndex >= this.allData.length) return

    this.isPreloading = true
    const remainingCount = this.allData.length - this.currentEndIndex
    const preloadSize = Math.min(this.PRELOAD_SIZE, remainingCount)
    const preloadEndIndex = this.currentEndIndex + preloadSize

    // 异步预加载
    setTimeout(() => {
      this.preloadedBackward = this.allData.slice(this.currentEndIndex, preloadEndIndex)
      console.log(`📦 预加载${this.preloadedBackward.length}条最新数据`)
      this.isPreloading = false
    }, 100)
  }

  // DataLoader接口实现
  getBars = (params: any) => {
    const { type, timestamp, callback } = params

    // 处理并发请求的策略
    if (this.loadingType !== null) {
      // 对于forward和backward请求，如果正在处理相同类型，则保存为待处理
      if (this.loadingType === type && (type === 'forward' || type === 'backward')) {
        this.pendingRequest = params // 保存最新的请求
        return
      }

      // 如果是init请求正在进行，但又来了forward/backward请求
      if (this.loadingType === 'init' && (type === 'forward' || type === 'backward')) {
        this.pendingRequest = params // 保存请求
        return
      }

      // 其他情况的重复init请求，忽略
      if (type === 'init') {
        return
      }
    }

    // 检查是否有预加载的数据可以立即使用
    const hasPreloadedData =
      (type === 'forward' && this.preloadedForward.length > 0) ||
      (type === 'backward' && this.preloadedBackward.length > 0)

    // 如果有预加载数据，减少延迟以提高响应速度
    const delay = hasPreloadedData ? 10 : 300

    // 标记当前加载类型
    this.loadingType = type
    this.lastRequestTime = Date.now()

    // 模拟异步加载延迟（预加载数据时延迟更短）
    setTimeout(() => {
      try {
        switch (type) {
          case 'init':
            this.handleInitLoad(callback)
            break

          case 'forward':
            this.handleForwardLoad(timestamp, callback)
            break

          case 'backward':
            this.handleBackwardLoad(timestamp, callback)
            break

          default:
            callback([], false)
        }
      } finally {
        this.loadingType = null

        // 处理待处理的请求
        if (this.pendingRequest) {
          const pending = this.pendingRequest
          this.pendingRequest = null
          // 延迟一点执行，避免太快
          setTimeout(() => {
            this.getBars(pending)
          }, 50)
        }
      }
    }, delay) // 根据是否有预加载数据调整延迟
  }

  // 处理初始加载
  private handleInitLoad(callback: Function) {
    // 如果已经有加载过的数据（比如缩放导致的重新init），返回现有数据
    if (this.loadedData.length > 0) {
      callback(this.loadedData, {
        forward: this.currentStartIndex > 0,
        backward: this.currentEndIndex < this.allData.length
      })
      return
    }

    const totalCount = this.allData.length
    const loadSize = Math.min(this.INIT_LOAD_SIZE, totalCount)

    // 从最新数据开始加载
    this.currentStartIndex = Math.max(0, totalCount - loadSize)
    this.currentEndIndex = totalCount

    this.loadedData = this.allData.slice(this.currentStartIndex, this.currentEndIndex)

    console.log(`✅ 初始加载完成: ${this.loadedData.length}条数据`)

    // 显示加载状态
    success.value = `初始加载完成：${this.loadedData.length}/${totalCount}条数据`

    // 更新数据加载信息
    dataLoadingInfo.value.currentlyLoaded = this.loadedData.length
    dataLoadingInfo.value.lastLoadType = 'init'
    dataLoadingInfo.value.lastLoadTime = new Date().toLocaleTimeString()

    callback(this.loadedData, {
      forward: this.currentStartIndex > 0,  // 还有更早的历史数据
      backward: false                        // 静态数据，没有更新的数据
    })
  }

  // 处理向前加载（加载历史数据）
  private handleForwardLoad(timestamp: number | null, callback: Function) {
    if (this.currentStartIndex <= 0) {
      callback([], { forward: false, backward: false })
      return
    }

    let historyData: any[] = []
    let newStartIndex = this.currentStartIndex

    // 优先使用预加载的数据
    if (this.preloadedForward.length > 0) {
      historyData = this.preloadedForward
      newStartIndex = this.currentStartIndex - historyData.length
      this.preloadedForward = [] // 清空预加载数据
      console.log(`⚡ 瞬间加载${historyData.length}条历史数据`)
    } else {
      // 没有预加载数据，正常加载
      const loadSize = Math.min(this.FORWARD_LOAD_SIZE, this.currentStartIndex)
      newStartIndex = this.currentStartIndex - loadSize
      historyData = this.allData.slice(newStartIndex, this.currentStartIndex)
      console.log(`📊 加载${historyData.length}条历史数据`)
    }

    // 更新索引
    this.currentStartIndex = newStartIndex
    this.loadedData = [...historyData, ...this.loadedData]

    // 显示加载状态
    success.value = `加载历史数据：${historyData.length}条，总计${this.currentEndIndex - this.currentStartIndex}/${this.allData.length}条`

    // 更新数据加载信息
    dataLoadingInfo.value.currentlyLoaded = this.currentEndIndex - this.currentStartIndex
    dataLoadingInfo.value.lastLoadType = 'forward'
    dataLoadingInfo.value.lastLoadTime = new Date().toLocaleTimeString()

    // 立即触发下一次预加载
    setTimeout(() => this.preloadForward(), 50)

    callback(historyData, {
      forward: newStartIndex > 0,  // 是否还有更早的数据
      backward: false
    })
  }

  // 处理向后加载（加载最新数据）
  private handleBackwardLoad(timestamp: number | null, callback: Function) {
    if (this.currentEndIndex >= this.allData.length) {
      callback([], { forward: false, backward: false })
      return
    }

    let newData: any[] = []
    let newEndIndex = this.currentEndIndex

    // 优先使用预加载的数据
    if (this.preloadedBackward.length > 0) {
      newData = this.preloadedBackward
      newEndIndex = this.currentEndIndex + newData.length
      this.preloadedBackward = [] // 清空预加载数据
      console.log(`⚡ 瞬间加载${newData.length}条最新数据`)
    } else {
      // 没有预加载数据，正常加载
      const remainingCount = this.allData.length - this.currentEndIndex
      const loadSize = Math.min(this.BACKWARD_LOAD_SIZE, remainingCount)
      newEndIndex = this.currentEndIndex + loadSize
      newData = this.allData.slice(this.currentEndIndex, newEndIndex)
      console.log(`📊 加载${newData.length}条最新数据`)
    }

    // 更新索引
    this.currentEndIndex = newEndIndex
    this.loadedData = [...this.loadedData, ...newData]

    // 显示加载状态
    success.value = `加载最新数据：${newData.length}条，总计${this.currentEndIndex - this.currentStartIndex}/${this.allData.length}条`

    // 更新数据加载信息
    dataLoadingInfo.value.currentlyLoaded = this.currentEndIndex - this.currentStartIndex
    dataLoadingInfo.value.lastLoadType = 'backward'
    dataLoadingInfo.value.lastLoadTime = new Date().toLocaleTimeString()

    // 立即触发下一次预加载
    setTimeout(() => this.preloadBackward(), 50)

    callback(newData, {
      forward: false,
      backward: newEndIndex < this.allData.length  // 是否还有更新的数据
    })
  }

  // 获取加载统计信息
  getLoadingStats() {
    return {
      总数据量: this.allData.length,
      已加载: this.currentEndIndex - this.currentStartIndex,
      加载范围: `[${this.currentStartIndex}, ${this.currentEndIndex})`,
      进度: `${((this.currentEndIndex - this.currentStartIndex) / this.allData.length * 100).toFixed(1)}%`
    }
  }
}

// 全局变量存储加载器实例
let dataLoaderInstance: SmartPaginationLoader | null = null

// 简化数据存储
let officialData = [];

// 生成测试数据（回退方案）
const generateTestData = () => {
  const data = [];
  const startTime = Date.now() - 100 * 24 * 60 * 60 * 1000; // 100天前开始
  let price = 50000;

  for (let i = 0; i < 100; i++) {
    const timestamp = startTime + i * 24 * 60 * 60 * 1000;

    const change = (Math.random() - 0.5) * 2000;
    price += change;

    const open = price;
    const variation = Math.random() * 1000;
    const high = open + variation;
    const low = open - variation;
    const close = low + Math.random() * (high - low);
    const volume = Math.random() * 10000000;

    data.push({
      timestamp: Math.floor(timestamp),
      open: Number(open.toFixed(2)),
      high: Number(Math.max(high, open, close).toFixed(2)),
      low: Number(Math.min(low, open, close).toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Math.floor(volume)
    });

    price = close;
  }

  return data.sort((a, b) => a.timestamp - b.timestamp);
};

// 使用智能分页加载器加载数据
const loadData = async () => {
  if (!chartInstance.value) {
    error.value = '请先初始化图表';
    return;
  }

  try {
    console.log('🚀 开始设置智能分页加载器...');

    // 创建智能分页加载器实例
    dataLoaderInstance = new SmartPaginationLoader(chartInstance.value);

    // 初始化数据 - 传递当前选中的周期
    const initSuccess = await dataLoaderInstance.initialize(selectedPeriod.value);
    if (!initSuccess) {
      throw new Error('智能分页加载器初始化失败');
    }

    // 设置数据加载器到图表
    chartInstance.value.setDataLoader(dataLoaderInstance);

    // 更新总数据信息
    dataLoadingInfo.value.totalData = dataLoaderInstance.getLoadingStats().总数据量;

    success.value = `✅ 智能分页加载器设置完成！`;
    console.log('🎉 智能分页加载器设置成功');

    // 立即启用响应式监听，不延迟
    setupResponsive();

  } catch (err) {
    error.value = `数据加载失败: ${err}`;
    console.error('数据加载失败:', err);
  }
};

// 清理
onUnmounted(() => {
  // 清理响应式监听
  cleanupResponsive();

  // 停止自动更新
  if (updateTimer) {
    clearInterval(updateTimer);
    updateTimer = null;
  }

  // 销毁图表
  if (chartInstance.value) {
    const container = document.getElementById('k-line-chart-container');
    if (container) {
      dispose(container);
    }
  }
});

// ===== 响应式处理函数 =====

// 设置响应式监听
const setupResponsive = () => {
  if (!chartInstance.value) return;

  const container = document.getElementById('k-line-chart-container');
  if (!container) return;

  // 记录上次容器尺寸，避免重复resize
  let lastWidth = container.clientWidth;
  let lastHeight = container.clientHeight;

  // 初始布局检查 - 确保图表有正确的初始尺寸
  if (lastWidth > 0 && lastHeight > 0) {
    console.log(`🔧 初始容器尺寸: ${lastWidth}x${lastHeight}`);
    // 立即进行一次resize确保布局正确
    setTimeout(() => {
      if (chartInstance.value) {
        chartInstance.value.resize();
        console.log('✅ 完成初始布局调整');
      }
    }, 50);
  }

  // 防抖的resize处理函数，减少防抖时间以提高响应性
  const handleResize = debounce(() => {
    if (!chartInstance.value || !container) return;

    const currentWidth = container.clientWidth;
    const currentHeight = container.clientHeight;

    // 只有在尺寸真正变化时才执行resize
    if (currentWidth !== lastWidth || currentHeight !== lastHeight) {
      console.log(`📏 容器尺寸变化: ${lastWidth}x${lastHeight} -> ${currentWidth}x${currentHeight}`);
      lastWidth = currentWidth;
      lastHeight = currentHeight;

      // 确保容器有有效尺寸再执行resize
      if (currentWidth > 0 && currentHeight > 0) {
        chartInstance.value.resize();
      }
    }
  }, 150); // 减少防抖时间，提高响应性

  // 1. 监听容器大小变化（ResizeObserver）
  if (window.ResizeObserver && !resizeObserver) {
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === container) {
          // 检查是否真的需要resize
          const { width, height } = entry.contentRect;
          if (width > 0 && height > 0) {
            handleResize();
          }
        }
      }
    });
    resizeObserver.observe(container);
    console.log('✅ 已启用ResizeObserver监听容器大小变化');
  }

  // 2. 监听窗口大小变化（window resize）
  if (!windowResizeHandler) {
    windowResizeHandler = handleResize;
    window.addEventListener('resize', windowResizeHandler);
    console.log('✅ 已启用window resize监听');
  }
};

// 清理响应式监听
const cleanupResponsive = () => {
  // 清理ResizeObserver
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
    console.log('🧹 已清理ResizeObserver');
  }

  // 清理window resize监听
  if (windowResizeHandler) {
    window.removeEventListener('resize', windowResizeHandler);
    windowResizeHandler = null;
    console.log('🧹 已清理window resize监听');
  }
};

// 防抖函数 - 优化版本，支持立即执行和取消
const debounceLocal = (func: Function, wait: number, immediate = false) => {
  let timeout: NodeJS.Timeout | null = null;
  let lastArgs: any[];

  const debounced = function executedFunction(...args: any[]) {
    lastArgs = args;

    const later = () => {
      timeout = null;
      if (!immediate) func.apply(null, lastArgs);
    };

    const callNow = immediate && !timeout;

    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(later, wait);

    if (callNow) {
      func.apply(null, args);
    }
  };

  // 添加取消方法
  debounced.cancel = () => {
    if (timeout) {
      clearTimeout(timeout);
      timeout = null;
    }
  };

  return debounced;
};

// 调试图表状态
const debugChart = () => {
  if (!chartInstance.value) {
    error.value = '图表未初始化';
    return;
  }

  try {
    console.log('=== 图表调试信息 ===');

    // 获取数据列表
    const dataList = chartInstance.value.getDataList();
    console.log('图表数据列表长度:', dataList?.length || 0);
    console.log('前3个数据点:', dataList?.slice(0, 3));

    // 获取可视范围
    const visibleRange = chartInstance.value.getVisibleRange();
    console.log('可视范围:', visibleRange);

    // 获取样式
    const styles = chartInstance.value.getStyles();
    console.log('当前样式配置:', {
      candle: styles?.candle,
      grid: styles?.grid
    });

    // 获取Symbol和Period
    const symbol = chartInstance.value.getSymbol();
    const period = chartInstance.value.getPeriod();
    console.log('Symbol:', symbol);
    console.log('Period:', period);

    // 获取图表尺寸
    const size = chartInstance.value.getSize();
    console.log('图表尺寸:', size);

    success.value = '调试信息已输出到控制台，请查看F12开发者工具';

  } catch (err) {
    error.value = `调试失败: ${err}`;
    console.error('调试失败:', err);
  }
};

// ===== 控制面板功能函数 =====

// 指标控制函数
const toggleIndicator = (indicatorName: string, enabled: boolean) => {
  if (!chartInstance.value) {
    error.value = '图表未初始化，无法设置指标';
    return;
  }

  try {
    if (enabled) {
      // 检查副图指标数量限制
      const isSubIndicator = subChartIndicators.includes(indicatorName);

      if (isSubIndicator && activeSubIndicators.value.length >= maxSubIndicators) {
        // 超出限制，关闭最早的副图指标
        const oldestIndicator = activeSubIndicators.value[0];
        console.log(`⚠️ 副图指标已达上限(${maxSubIndicators}个)，自动关闭最早的指标: ${oldestIndicator}`);

        // 关闭最早的指标
        removeIndicator(oldestIndicator);
        indicators.value[oldestIndicator] = false;
        activeSubIndicators.value.shift(); // 移除第一个

        // 保存指标状态更新
        saveToStorage(STORAGE_KEYS.INDICATORS, indicators.value);
        saveToStorage(STORAGE_KEYS.ACTIVE_SUB_INDICATORS, activeSubIndicators.value);

        success.value = `已关闭 ${oldestIndicator} 指标为 ${indicatorName} 让出空间`;
      }

      // 创建指标
      createIndicator(indicatorName);
      indicators.value[indicatorName] = true;

      // 如果是副图指标，添加到激活列表
      if (isSubIndicator) {
        activeSubIndicators.value.push(indicatorName);
      }

      console.log(`✅ 已创建${indicatorName}指标`);
      success.value = `${indicatorName}指标已开启`;
    } else {
      // 移除指标
      removeIndicator(indicatorName);
      indicators.value[indicatorName] = false;

      // 如果是副图指标，从激活列表中移除
      if (subChartIndicators.includes(indicatorName)) {
        const index = activeSubIndicators.value.indexOf(indicatorName);
        if (index > -1) {
          activeSubIndicators.value.splice(index, 1);
        }
      }

      console.log(`❌ 已移除${indicatorName}指标`);
      success.value = `${indicatorName}指标已关闭`;
    }

    // 保存指标状态到localStorage
    saveToStorage(STORAGE_KEYS.INDICATORS, indicators.value);
    saveToStorage(STORAGE_KEYS.ACTIVE_SUB_INDICATORS, activeSubIndicators.value);

  } catch (err) {
    error.value = `指标${indicatorName}操作失败: ${err}`;
    console.error(`指标操作失败:`, err);
  }
};

// 创建指标
const createIndicator = (indicatorName: string) => {
  const config = indicatorConfigs.value[indicatorName];

  switch (indicatorName) {
    case 'MA':
      // 主图指标：指定 id: 'candle_pane' 显示在主K线窗口，isStack: true 支持叠加
      chartInstance.value.createIndicator({
        name: 'MA',
        calcParams: config.periods,
        styles: {
          lines: [
            { color: '#FF6600' }, // MA5 橙色
            { color: '#9932CC' }, // MA10 紫色
            { color: '#32CD32' }, // MA20 绿色
            { color: '#1E90FF' }  // MA30 蓝色
          ]
        }
      }, true, { id: 'candle_pane' });
      break;

    case 'EMA':
      // 主图指标：指定 id: 'candle_pane' 显示在主K线窗口，isStack: true 支持叠加
      chartInstance.value.createIndicator({
        name: 'EMA',
        calcParams: config.periods,
        styles: {
          lines: [
            { color: '#FF4500' }, // EMA12 红橙色
            { color: '#4169E1' }  // EMA26 皇室蓝
          ]
        }
      }, true, { id: 'candle_pane' });
      break;

    case 'BOLL':
      // 主图指标：指定 id: 'candle_pane' 显示在主K线窗口，isStack: true 支持叠加
      chartInstance.value.createIndicator({
        name: 'BOLL',
        calcParams: [config.period, config.standardDeviation],
        styles: {
          lines: [
            { color: '#FF69B4' }, // 上轨 粉色
            { color: '#32CD32' }, // 中轨 绿色
            { color: '#FF69B4' }  // 下轨 粉色
          ]
        }
      }, true, { id: 'candle_pane' });
      break;

    case 'SAR':
      // 主图指标：指定 id: 'candle_pane' 显示在主K线窗口，isStack: true 支持叠加
      chartInstance.value.createIndicator({
        name: 'SAR',
        calcParams: [config.startAf, config.step, config.maxAf]
      }, true, { id: 'candle_pane' });
      break;

    case 'MACD':
      // 副图指标：让系统自动分配paneId避免冲突
      chartInstance.value.createIndicator({
        name: 'MACD',
        calcParams: [config.fast, config.slow, config.signal]
      }, false, {
        height: 120,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'RSI':
      // 副图指标：让系统自动分配paneId避免冲突
      chartInstance.value.createIndicator({
        name: 'RSI',
        calcParams: [config.period]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'KDJ':
      // 副图指标：让系统自动分配paneId避免冲突
      chartInstance.value.createIndicator({
        name: 'KDJ',
        calcParams: [config.kPeriod, config.dPeriod, config.jPeriod]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'WR':
      // 副图指标：让系统自动分配paneId避免冲突
      chartInstance.value.createIndicator({
        name: 'WR',
        calcParams: [config.period]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'CCI':
      // 副图指标：让系统自动分配paneId避免冲突
      chartInstance.value.createIndicator({
        name: 'CCI',
        calcParams: [config.period]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'DMI':
      // 副图指标：让系统自动分配paneId避免冲突
      chartInstance.value.createIndicator({
        name: 'DMI',
        calcParams: [config.period]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'VWAP':
      // 自定义主图指标：指定 id: 'candle_pane' 显示在主K线窗口，isStack: true 支持叠加
      chartInstance.value.createIndicator({
        name: 'VWAP'
        // VWAP 不需要 calcParams
      }, true, { id: 'candle_pane' });
      break;

    // === 新增主图指标 ===
    case 'SMA':
      chartInstance.value.createIndicator({
        name: 'SMA',
        calcParams: [config.period, config.multiplier]
      }, true, { id: 'candle_pane' });
      break;

    case 'AVP':
      chartInstance.value.createIndicator({
        name: 'AVP'
      }, true, { id: 'candle_pane' });
      break;

    case 'BBI':
      chartInstance.value.createIndicator({
        name: 'BBI',
        calcParams: config.periods
      }, true, { id: 'candle_pane' });
      break;

    // === 新增副图指标 ===
    case 'VOL':
      chartInstance.value.createIndicator({
        name: 'VOL',
        calcParams: config.periods
      }, false, {
        height: 120,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'BIAS':
      chartInstance.value.createIndicator({
        name: 'BIAS',
        calcParams: config.periods
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'BRAR':
      chartInstance.value.createIndicator({
        name: 'BRAR',
        calcParams: [config.period]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'PSY':
      chartInstance.value.createIndicator({
        name: 'PSY',
        calcParams: [config.period, config.maperiod]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'MTM':
      chartInstance.value.createIndicator({
        name: 'MTM',
        calcParams: [config.period, config.maperiod]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'ROC':
      chartInstance.value.createIndicator({
        name: 'ROC',
        calcParams: [config.period, config.maperiod]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'CR':
      chartInstance.value.createIndicator({
        name: 'CR',
        calcParams: [config.period, ...config.periods]
      }, false, {
        height: 120,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'DMA':
      chartInstance.value.createIndicator({
        name: 'DMA',
        calcParams: [config.fastPeriod, config.slowPeriod, config.maPeriod]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'TRIX':
      chartInstance.value.createIndicator({
        name: 'TRIX',
        calcParams: [config.period, config.maPeriod]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'OBV':
      chartInstance.value.createIndicator({
        name: 'OBV',
        calcParams: [config.period]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'VR':
      chartInstance.value.createIndicator({
        name: 'VR',
        calcParams: [config.period, config.maPeriod]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'EMV':
      chartInstance.value.createIndicator({
        name: 'EMV',
        calcParams: [config.period, config.maPeriod]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'PVT':
      chartInstance.value.createIndicator({
        name: 'PVT'
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    case 'AO':
      chartInstance.value.createIndicator({
        name: 'AO',
        calcParams: [config.fastPeriod, config.slowPeriod]
      }, false, {
        height: 100,
        minHeight: 50,
        dragEnabled: true
      });
      break;

    default:
      console.warn(`未知指标: ${indicatorName}`);
      error.value = `不支持的指标: ${indicatorName}`;
      return;
  }
};

// 移除指标
const removeIndicator = (indicatorName: string) => {
  // 获取所有指标
  const indicators = chartInstance.value.getIndicators();
  console.log('当前所有指标:', indicators);

  // 找到要移除的指标
  const targetIndicators = indicators.filter(ind => ind.name === indicatorName);
  console.log(`找到的${indicatorName}指标:`, targetIndicators);

  // 移除找到的所有同名指标
  targetIndicators.forEach(ind => {
    chartInstance.value.removeIndicator({ paneId: ind.paneId, name: ind.name });
    console.log(`移除指标: ${ind.name} from pane ${ind.paneId}`);
  });
};

// 切换自动更新
const toggleAutoUpdate = (value: boolean) => {
  if (value) {
    startAutoUpdate();
  } else {
    stopAutoUpdate();
  }
};

// 开始自动更新
const startAutoUpdate = () => {
  if (updateTimer) {
    clearInterval(updateTimer);
  }

  updateTimer = setInterval(() => {
    if (chartInstance.value) {
      manualUpdate();
    }
  }, updateInterval.value);

  success.value = `自动更新已开启，间隔: ${updateInterval.value}ms`;
};

// 停止自动更新
const stopAutoUpdate = () => {
  if (updateTimer) {
    clearInterval(updateTimer);
    updateTimer = null;
  }
  success.value = '自动更新已关闭';
};

// 手动更新数据
const manualUpdate = () => {
  if (!chartInstance.value) return;

  try {
    const existingData = chartInstance.value.getDataList();
    if (existingData && existingData.length > 0) {
      const lastData = existingData[existingData.length - 1];

      // 获取当前时间周期设置
      const currentPeriod = chartInstance.value.getPeriod();

      // 根据周期计算时间间隔（毫秒）
      let timeSpan = 24 * 60 * 60 * 1000; // 默认1天
      switch (currentPeriod?.type) {
        case 'minute':
          timeSpan = (currentPeriod.span || 1) * 60 * 1000;
          break;
        case 'hour':
          timeSpan = (currentPeriod.span || 1) * 60 * 60 * 1000;
          break;
        case 'day':
          timeSpan = (currentPeriod.span || 1) * 24 * 60 * 60 * 1000;
          break;
        case 'week':
          timeSpan = (currentPeriod.span || 1) * 7 * 24 * 60 * 60 * 1000;
          break;
        case 'month':
          timeSpan = (currentPeriod.span || 1) * 30 * 24 * 60 * 60 * 1000;
          break;
      }

      // 检查是否需要更新现有K线还是创建新K线
      const currentTime = Date.now();
      const lastDataTime = lastData.timestamp;
      const shouldCreateNew = (currentTime - lastDataTime) >= timeSpan;

      let updatedData = [...existingData];

      if (shouldCreateNew) {
        // 创建新的K线数据
        const newTimestamp = lastDataTime + timeSpan;
        let price = lastData.close;
        const change = (Math.random() - 0.5) * 1000;
        price += change;

        const open = price;
        const variation = Math.random() * 500;
        const high = open + variation;
        const low = open - variation;
        const close = low + Math.random() * (high - low);
        const volume = Math.random() * 5000000;

        const newData = {
          timestamp: Math.floor(newTimestamp),
          open: Number(open.toFixed(2)),
          high: Number(Math.max(high, open, close).toFixed(2)),
          low: Number(Math.min(low, open, close).toFixed(2)),
          close: Number(close.toFixed(2)),
          volume: Math.floor(volume)
        };

        updatedData.push(newData);
        success.value = `新增K线数据，总计${updatedData.length}个`;
      } else {
        // 更新当前K线的价格（模拟实时价格变动）
        const currentCandle = { ...lastData };
        const priceChange = (Math.random() - 0.5) * 200; // 较小的价格波动
        const newPrice = Math.max(0, currentCandle.close + priceChange);

        // 更新当前K线的high/low/close
        currentCandle.close = Number(newPrice.toFixed(2));
        currentCandle.high = Number(Math.max(currentCandle.high, newPrice).toFixed(2));
        currentCandle.low = Number(Math.min(currentCandle.low, newPrice).toFixed(2));
        currentCandle.volume += Math.floor(Math.random() * 100000); // 增加成交量

        updatedData[updatedData.length - 1] = currentCandle;
        success.value = `更新当前K线价格: ${newPrice.toFixed(2)}`;
      }

      // 重新设置数据加载器
      const dataLoader = {
        getBars: (params) => {
          params.callback(updatedData, false);
        }
      };

      chartInstance.value.setDataLoader(dataLoader);
    }
  } catch (err) {
    error.value = `更新数据失败: ${err}`;
  }
};

// 更改图表类型
const changeChartType = (type: string) => {
  if (!chartInstance.value) return;

  try {
    const styles = chartInstance.value.getStyles();
    const newStyles = { ...styles };

    // 根据源码中的CandleType定义设置正确的类型
    switch (type) {
      case 'candle':
        newStyles.candle = {
          ...newStyles.candle,
          type: 'candle_solid' // K线实心蜡烛图
        };
        break;
      case 'area':
        // 面积图：完整重置area样式配置
        newStyles.candle = {
          ...newStyles.candle,
          type: 'area',
          area: {
            lineSize: 2,
            lineColor: '#2196F3',
            value: 'close',
            smooth: false,
            backgroundColor: [
              { offset: 0, color: 'rgba(33, 150, 243, 0.08)' },
              { offset: 1, color: 'rgba(33, 150, 243, 0.01)' }
            ],
            point: {
              show: false,
              color: '#2196F3',
              borderColor: '#ffffff',
              borderSize: 1,
              radius: 4,
              activeShow: true,
              activeColor: '#2196F3',
              activeBorderColor: '#ffffff',
              activeBorderSize: 2,
              activeRadius: 6
            }
          }
        };
        break;
      case 'line':
        // 线性图：完整重置area样式，确保背景透明
        newStyles.candle = {
          ...newStyles.candle,
          type: 'area',
          area: {
            lineSize: 2,
            lineColor: '#2196F3',
            value: 'close',
            smooth: false,
            backgroundColor: 'transparent', // 确保背景完全透明
            point: {
              show: false,
              color: '#2196F3',
              borderColor: '#ffffff',
              borderSize: 1,
              radius: 4,
              activeShow: true,
              activeColor: '#2196F3',
              activeBorderColor: '#ffffff',
              activeBorderSize: 2,
              activeRadius: 6
            }
          }
        };
        break;
      case 'ohlc':
        newStyles.candle = {
          ...newStyles.candle,
          type: 'ohlc' // OHLC柱状图
        };
        break;
    }

    chartInstance.value.setStyles(newStyles);
    // 更新当前选中的图表类型状态
    chartType.value = type;

    // 保存图表类型到localStorage
    saveToStorage(STORAGE_KEYS.CHART_TYPE, type);

    success.value = `图表类型已切换为: ${type}`;

    // 强制刷新图表显示
    setTimeout(() => {
      if (chartInstance.value) {
        chartInstance.value.resize();
      }
    }, 100);

  } catch (err) {
    error.value = `切换图表类型失败: ${err}`;
    console.error('图表类型切换错误:', err);
  }
};

// 更改时间周期
const changePeriod = async (periodValue: string) => {
  if (!chartInstance.value) return;

  try {
    // 立即更新tab状态，提供即时的视觉反馈
    selectedPeriod.value = periodValue;

    // 保存到localStorage
    saveToStorage(STORAGE_KEYS.SELECTED_PERIOD, periodValue);

    const periodConfig = periodOptions.find(p => p.value === periodValue);
    if (periodConfig) {
      // 设置新的周期配置
      chartInstance.value.setPeriod({
        type: periodConfig.type,
        span: periodConfig.span
      });

      // 重新初始化数据加载器以使用适合的数据源
      if (dataLoaderInstance) {
        console.log(`🔄 时间周期切换到 ${periodConfig.label}，重新加载数据...`);

        // 重新初始化数据源
        const initSuccess = await dataLoaderInstance.initialize(periodValue);
        if (initSuccess) {
          // 重新设置数据加载器
          chartInstance.value.setDataLoader(dataLoaderInstance);
          success.value = `时间周期已切换为: ${periodConfig.label}，数据已重新加载`;
        } else {
          error.value = `切换到 ${periodConfig.label} 时数据加载失败`;
          return;
        }
      } else {
        success.value = `时间周期已切换为: ${periodConfig.label}`;
      }
    }
  } catch (err) {
    error.value = `切换时间周期失败: ${err}`;
    console.error('时间周期切换错误:', err);
  }
};

// 切换网格显示
const toggleGrid = (show: boolean) => {
  if (!chartInstance.value) return;

  try {
    const styles = chartInstance.value.getStyles();
    const newStyles = {
      ...styles,
      grid: {
        ...styles.grid,
        show,
        horizontal: { ...styles.grid.horizontal, show },
        vertical: { ...styles.grid.vertical, show }
      }
    };

    chartInstance.value.setStyles(newStyles);
    showGrid.value = show;
    saveToStorage(STORAGE_KEYS.SHOW_GRID, show);
    success.value = `网格已${show ? '显示' : '隐藏'}`;
  } catch (err) {
    error.value = `切换网格失败: ${err}`;
  }
};

// 切换十字线显示
const toggleCrosshair = (show: boolean) => {
  if (!chartInstance.value) return;

  try {
    const styles = chartInstance.value.getStyles();
    const newStyles = {
      ...styles,
      crosshair: {
        ...styles.crosshair,
        show
      }
    };

    chartInstance.value.setStyles(newStyles);
    showCrosshair.value = show;
    saveToStorage(STORAGE_KEYS.SHOW_CROSSHAIR, show);
    success.value = `十字线已${show ? '显示' : '隐藏'}`;
  } catch (err) {
    error.value = `切换十字线失败: ${err}`;
  }
};

// 切换指标标签页
const switchTab = (tab: 'main' | 'sub') => {
  currentTab.value = tab;
  saveToStorage(STORAGE_KEYS.CURRENT_TAB, tab);
};

// 重置缩放
const resetZoom = () => {
  if (!chartInstance.value) return;

  try {
    chartInstance.value.zoomAtCoordinate(1.0);
    success.value = '缩放已重置';
  } catch (err) {
    error.value = `重置缩放失败: ${err}`;
  }
};

// 滚动到最新数据
const scrollToLatest = () => {
  if (!chartInstance.value) return;

  try {
    chartInstance.value.scrollToRealTime();
    success.value = '已滚动到最新数据';
  } catch (err) {
    error.value = `滚动失败: ${err}`;
  }
};

// 导出图表
const exportChart = () => {
  if (!chartInstance.value) return;

  try {
    const url = chartInstance.value.getConvertPictureUrl(true, 'png', '#ffffff');

    // 创建下载链接
    const link = document.createElement('a');
    link.download = `kline-chart-${Date.now()}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    success.value = '图表已导出为PNG格式';
  } catch (err) {
    error.value = `导出图表失败: ${err}`;
  }
};

// 页面加载时自动初始化
onMounted(async () => {
  // 首先初始化持久化状态
  initializePersistentState();

  // 使用nextTick确保DOM完全渲染
  await nextTick();

  // 额外等待一下确保CSS布局完成
  setTimeout(async () => {
    await initChart();

    // 初始化完成后立即进行一次resize确保布局正确
    setTimeout(() => {
      if (chartInstance.value) {
        const container = document.getElementById('k-line-chart-container');
        if (container && container.clientWidth > 0 && container.clientHeight > 0) {
          console.log(`🔧 初始化后立即调整图表尺寸: ${container.clientWidth}x${container.clientHeight}`);
          chartInstance.value.resize();
        }
      }
    }, 100);
  }, 200);
});

</script>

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
          <!-- 时间周期tab切换和图表操作按钮 -->
          <div class="period-tabs">
            <div class="period-tabs-container">
              <div
                v-for="period in periodOptions"
                :key="period.value"
                class="period-tab"
                :class="{ 'period-tab--active': selectedPeriod === period.value }"
                @click="changePeriod(period.value)"
              >
                <span class="period-tab-text">{{ period.label }}</span>
              </div>
            </div>

            <!-- 图表操作按钮 - 放置在周期切换右侧 -->
            <div class="period-actions">
              <n-dropdown
                :options="chartActionOptions"
                @select="handleChartAction"
                trigger="hover"
                placement="bottom-end"
              >
                <div class="chart-menu-trigger" @click.stop>
                  <div class="icon-carbon-chevron-down chart-menu-arrow" style="font-size: 12px;"></div>
                </div>
              </n-dropdown>
            </div>
          </div>
          <!-- K线图表 -->
          <div class="chart-wrapper">
            <!-- 图表容器 -->
            <div id="k-line-chart-container" class="chart-content"></div>
          </div>

          <!-- 指标开关tab -->
          <div class="indicator-tabs">
            <!-- 分页切换 -->
            <div class="tab-switcher">
              <div
                class="tab-switch-item"
                :class="{ 'tab-switch-item--active': currentTab === 'main' }"
                @click="switchTab('main')"
              >
                主图指标
              </div>
              <div
                class="tab-switch-item"
                :class="{ 'tab-switch-item--active': currentTab === 'sub' }"
                @click="switchTab('sub')"
              >
                副图指标
              </div>
            </div>

            <!-- 指标内容区 -->
            <div class="indicator-tabs-container">
              <!-- 主图指标 -->
              <div v-show="currentTab === 'main'" class="indicator-group">
                <div
                  v-for="indicatorName in mainChartIndicators"
                  :key="indicatorName"
                  class="indicator-tab"
                  :class="{ 'indicator-tab--active': indicators[indicatorName] }"
                  :title="`${indicatorName} - ${getIndicatorChineseName(indicatorName)}`"
                  @click="toggleIndicator(indicatorName, !indicators[indicatorName])"
                >
                  <span class="indicator-tab-text">{{ indicatorName }}</span>
                </div>
              </div>

              <!-- 副图指标 -->
              <div v-show="currentTab === 'sub'" class="indicator-group">
                <div
                  v-for="indicatorName in subChartIndicators"
                  :key="indicatorName"
                  class="indicator-tab"
                  :class="{ 'indicator-tab--active': indicators[indicatorName] }"
                  :title="`${indicatorName} - ${getIndicatorChineseName(indicatorName)}`"
                  @click="toggleIndicator(indicatorName, !indicators[indicatorName])"
                >
                  <span class="indicator-tab-text">{{ indicatorName }}</span>
                </div>
              </div>
            </div>
          </div>
      </n-card>

      <!-- 图表控制卡片（右侧） -->
      <n-card title="数据设置" class="control-panel-card">
            <!-- 自动更新数据 -->
            <div class="control-section">
              <h4>数据更新</h4>
              <n-space vertical size="small">
                <n-switch v-model:value="autoUpdate" @update:value="toggleAutoUpdate">
                  <template #checked>自动更新开启</template>
                  <template #unchecked>自动更新关闭</template>
                </n-switch>
                <n-input-number v-model:value="updateInterval" :min="1000" :max="10000" :step="1000" size="small"
                  placeholder="更新间隔(ms)" />
                <n-button @click="manualUpdate" size="small" type="primary">
                  手动更新
                </n-button>
              </n-space>
            </div>

            <!-- 交易对选择 -->
            <div class="control-section">
              <h4>交易对</h4>
              <n-select
                v-model:value="currentSymbol"
                @update:value="updateSymbol"
                :options="symbolOptions"
                size="small"
                placeholder="选择交易对"
              />
            </div>
      </n-card>
    </div>

    <!-- 状态信息卡片（底部） -->
    <n-card title="状态信息" class="status-info-card">
          <n-space vertical>
            <n-alert v-if="error" type="error" :title="error" />
            <n-alert v-if="success" type="success" :title="success" />
            <div class="text-sm text-gray-500">
              图表状态: {{ chartInstance ? '已初始化' : '未初始化' }} |
              版本: {{ version }}
            </div>
            <!-- 数据加载状态信息 -->
            <div v-if="dataLoadingInfo.totalData > 0" class="text-sm text-blue-600 bg-blue-50 p-3 rounded">
              <div><strong>📊 智能分页加载状态:</strong></div>
              <div>总数据量: {{ dataLoadingInfo.totalData }} 条</div>
              <div>当前已加载: {{ dataLoadingInfo.currentlyLoaded }} 条</div>
              <div>加载进度: {{ ((dataLoadingInfo.currentlyLoaded / dataLoadingInfo.totalData) * 100).toFixed(1) }}%</div>
              <div>最后操作: {{ dataLoadingInfo.lastLoadType }}</div>
              <div>最后更新: {{ dataLoadingInfo.lastLoadTime }}</div>
              <div class="mt-2 p-2 bg-yellow-50 rounded text-xs text-gray-700">
                <div><strong>💡 使用说明:</strong></div>
                <div>• 初始加载200条最新数据</div>
                <div>• 向左滚动加载历史数据（每次100条）</div>
                <div>• 向右滚动加载最新数据（每次50条）</div>
                <div>• 数据会在滚动到边界时自动加载</div>
              </div>
              <div v-if="dataLoadingInfo.currentlyLoaded < dataLoadingInfo.totalData"
                   class="mt-2 text-orange-600 font-semibold">
                ⚠️ 还有 {{ dataLoadingInfo.totalData - dataLoadingInfo.currentlyLoaded }} 条数据未加载，请滚动查看
              </div>
              <div v-else class="mt-2 text-green-600 font-semibold">
                ✅ 所有数据已加载完成！
              </div>
            </div>
        </n-space>
    </n-card>
  </div>
</template>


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
  gap: 32px;
  padding: 16px 20px 12px 20px;
  border-bottom: 1px solid var(--border-color, #e5e7eb);
  background: var(--card-color, #ffffff);
}

/* 交易对信息 */
.symbol-info {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 120px;
}

.symbol-name {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-color-1, #1f2937);
  line-height: 1.2;
  padding-right: 36px; /* 为右上角tag预留空间 */
}

.symbol-tag {
  position: absolute;
  top: 0;
  right: 0;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 1px 3px rgba(59, 130, 246, 0.3);
  z-index: 1;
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
  gap: 8px;
}

.price-value {
  font-size: 28px;
  font-weight: 600;
  color: var(--text-color-1, #1f2937);
  font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
}

.price-currency {
  font-size: 16px;
  color: var(--text-color-2, #4b5563);
  font-weight: 500;
}

.price-change {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
  font-weight: 600;
}

.price-change.price-up {
  color: #059669;
}

.price-change.price-down {
  color: #dc2626;
}

.change-percent {
  font-size: 16px;
}

.change-value {
  font-size: 14px;
  opacity: 0.8;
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
  min-width: 80px;
}

.stat-label {
  font-size: 12px;
  color: var(--text-color-3, #6b7280);
  font-weight: 500;
}

.stat-value {
  font-size: 14px;
  color: var(--text-color-1, #1f2937);
  font-weight: 600;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
}

/* 响应式布局 */
@media (max-width: 1024px) {
  .trading-info-header {
    gap: 20px;
    padding: 12px 16px 8px 16px;
  }

  .symbol-name {
    font-size: 20px;
  }

  .price-value {
    font-size: 24px;
  }

  .stats-info {
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .trading-info-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 12px 8px 12px;
  }

  .symbol-name {
    font-size: 20px;
    padding-right: 32px;
  }

  .symbol-tag {
    font-size: 9px;
    padding: 2px 5px;
    top: -2px;
    right: -4px;
  }

  .price-info,
  .stats-info {
    width: 100%;
  }

  .stats-info {
    justify-content: space-between;
  }
}

/* K线图表卡片样式 */
.kline-chart-card {
  flex: 1;
  min-width: 0;
  height: 100vh; /* 使用视窗高度 */
  min-height: 600px; /* 设置最小高度确保可用性 */
  max-height: calc(100vh - 100px); /* 预留顶部和底部空间 */
}

.kline-chart-card :deep(.n-card__content) {
  height: calc(100% - 40px);
  display: flex;
  flex-direction: column;
  padding: 12px;
}

/* 图表控制卡片样式 */
.control-panel-card {
  width: 280px;
  flex-shrink: 0;
  height: 100vh; /* 与K线图卡片保持一致 */
  min-height: 600px;
  max-height: calc(100vh - 100px);
}

.control-panel-card :deep(.n-card__content) {
  height: calc(100% - 40px);
  overflow-y: auto;
}

/* 状态信息卡片样式 */
.status-info-card {
  width: 100%;
}

/* 图表包装器样式 - 带相对定位用于按钮定位 */
.chart-wrapper {
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 400px;
  background: #fafafa;
  border: 1px solid var(--border-color-2, #e0e0e0);
  border-radius: 6px;
  overflow: hidden;
}

/* 图表操作按钮区域 - 已移除，现在在period-actions中 */

/* 下拉菜单触发器 - 位于周期切换右侧 */
.chart-menu-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.chart-menu-trigger:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
}

/* 三角形箭头样式 */
.chart-menu-arrow {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.chart-menu-trigger:hover .chart-menu-arrow {
  color: rgba(255, 255, 255, 1);
  transform: scale(1.1);
}

/* 暗色主题适配 */
:global(.dark) .chart-menu-trigger {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.15);
}

:global(.dark) .chart-menu-trigger:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
}

:global(.dark) .chart-menu-arrow {
  color: rgba(255, 255, 255, 0.7);
}

:global(.dark) .chart-menu-trigger:hover .chart-menu-arrow {
  color: rgba(255, 255, 255, 1);
}

/* 亮色主题适配 */
:global(.light) .chart-menu-trigger {
  background: rgba(0, 0, 0, 0.1);
  border-color: rgba(0, 0, 0, 0.15);
}

:global(.light) .chart-menu-trigger:hover {
  background: rgba(0, 0, 0, 0.15);
  border-color: rgba(0, 0, 0, 0.25);
}

:global(.light) .chart-menu-arrow {
  color: rgba(0, 0, 0, 0.6);
}

:global(.light) .chart-menu-trigger:hover .chart-menu-arrow {
  color: rgba(0, 0, 0, 0.8);
}

/* 保留chart-container作为兼容 */
.chart-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
  /* 允许flex收缩 */
}

/* 时间周期tab样式 - 交易所风格 + 夜间模式适配 */
.period-tabs {
  background: var(--dark-bg-1, linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%));
  border-bottom: 1px solid var(--border-color-2, #3a3a3a);
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

:global(.dark) .period-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
  border-bottom: 1px solid #3a3a3a;
}

:global(.light) .period-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #dee2e6;
}

.period-tabs-container {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  overflow-x: auto;
  scrollbar-width: none; /* Firefox */
  -ms-overflow-style: none; /* IE/Edge */
  flex: 1; /* 让周期选择容器占据剩余空间 */
}

/* 周期操作按钮区域 */
.period-actions {
  display: flex;
  align-items: center;
  padding: 0 12px;
  flex-shrink: 0; /* 不允许收缩 */
}

.period-tabs-container::-webkit-scrollbar {
  display: none; /* Chrome/Safari */
}

.period-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  height: 28px;
  margin: 0 2px;
  padding: 0 12px;
  background: transparent;
  border: none; /* 移除边框，避免白色边框问题 */
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  white-space: nowrap;
}

.period-tab:hover {
  background: rgba(255, 255, 255, 0.1);
  /* 移除hover时的边框 */
}

.period-tab--active {
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  color: #ffffff;
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.3);
  /* 移除激活状态的边框 */
}

.period-tab--active:hover {
  background: linear-gradient(135deg, #40a9ff 0%, #1890ff 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(24, 144, 255, 0.4);
}

.period-tab-text {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-color-3, #d9d9d9);
  letter-spacing: 0.5px;
}

:global(.dark) .period-tab-text {
  color: #d9d9d9;
}

:global(.light) .period-tab-text {
  color: #6c757d;
}

.period-tab--active .period-tab-text {
  color: var(--text-color-1, #ffffff);
  font-weight: 600;
}

:global(.dark) .period-tab--active .period-tab-text {
  color: #ffffff;
}

:global(.light) .period-tab--active .period-tab-text {
  color: #495057;
}

/* 指标开关tab样式 - 类似时间周期tab + 夜间模式适配 */
.indicator-tabs {
  background: var(--dark-bg-1, linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%));
  border-top: 1px solid var(--border-color-2, #3a3a3a);
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
}

:global(.dark) .indicator-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
  border-top: 1px solid #3a3a3a;
}

:global(.light) .indicator-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
  border-top: 1px solid #dee2e6;
}

/* 分页切换器样式 */
.tab-switcher {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  border-bottom: 1px solid var(--border-color-2, #3a3a3a);
  background: rgba(0, 0, 0, 0.03);
}

:global(.dark) .tab-switcher {
  border-bottom: 1px solid #3a3a3a;
  background: rgba(0, 0, 0, 0.1);
}

:global(.light) .tab-switcher {
  border-bottom: 1px solid #dee2e6;
  background: rgba(0, 0, 0, 0.02);
}

.tab-switch-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  padding: 0 12px;
  margin: 0 2px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 500;
  color: var(--text-color-3, #999);
  transition: all 0.2s ease;
  user-select: none;
}

.tab-switch-item:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
}

.tab-switch-item--active {
  background: rgba(33, 150, 243, 0.2);
  border-color: rgba(33, 150, 243, 0.4);
  color: var(--text-color-1, #ffffff);
  font-weight: 600;
}

:global(.dark) .tab-switch-item {
  color: #999;
}

:global(.light) .tab-switch-item {
  color: #6c757d;
}

:global(.dark) .tab-switch-item--active {
  color: #ffffff;
}

:global(.light) .tab-switch-item--active {
  color: #1976d2;
}

.indicator-tabs-container {
  display: flex;
  align-items: flex-start; /* 修改为顶部对齐，适应多行 */
  min-height: 36px; /* 最小高度 */
  max-height: 72px; /* 最大高度，支持2行显示 */
  padding: 6px 12px; /* 调整padding */
  overflow-x: auto;
  overflow-y: hidden; /* 隐藏垂直滚动条 */
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.indicator-tabs-container::-webkit-scrollbar {
  display: none;
}

.indicator-group {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-wrap: wrap; /* 允许换行 */
  justify-content: flex-start; /* 左对齐 */
}

.indicator-separator {
  margin: 0 8px;
  color: var(--text-color-3, #666);
  font-size: 14px;
  font-weight: 300;
}

:global(.dark) .indicator-separator {
  color: #666;
}

:global(.light) .indicator-separator {
  color: #adb5bd;
}

.indicator-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  height: 24px;
  margin: 0 1px;
  padding: 0 8px;
  background: transparent;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  position: relative; /* 为tooltip定位做准备 */
}

.indicator-tab:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-1px); /* 轻微上移效果 */
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1); /* 添加阴影效果 */
}

.indicator-tab--active {
  background: rgba(33, 150, 243, 0.15);
  box-shadow: 0 0 0 1px rgba(33, 150, 243, 0.3);
}

.indicator-tab--active:hover {
  background: rgba(33, 150, 243, 0.2);
}

.indicator-tab-text {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-color-3, #999);
  letter-spacing: 0.3px;
  transition: color 0.2s ease;
}

:global(.dark) .indicator-tab-text {
  color: #999;
}

:global(.light) .indicator-tab-text {
  color: #6c757d;
}

.indicator-tab--active .indicator-tab-text {
  color: var(--text-color-1, #ffffff);
  font-weight: 600;
}

:global(.dark) .indicator-tab--active .indicator-tab-text {
  color: #ffffff;
}

:global(.light) .indicator-tab--active .indicator-tab-text {
  color: #495057;
}

/* K线图表内容区域 */
.chart-content {
  flex: 1;
  width: 100%;
  height: 100%;
  background: #fafafa;
  border-radius: 0;
}

.control-section {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.control-section:last-child {
  border-bottom: none;
}

.control-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .top-layout {
    flex-direction: column;
    align-items: stretch;
  }

  .control-panel-card {
    width: 100%;
    height: auto;
    order: -1; /* 控制面板在移动端显示在上方 */
  }

  .kline-chart-card {
    height: calc(100vh - 200px); /* 移动端适配，预留更多空间给控制面板 */
    min-height: 400px;
    max-height: calc(100vh - 150px);
  }

  /* 移动端图表操作按钮优化 */
  .period-actions {
    padding: 0 8px;
  }

  .chart-menu-trigger {
    width: 24px;
    height: 24px;
  }

  .chart-menu-arrow {
    font-size: 10px;
  }

  .chart-wrapper {
    min-height: 300px;
  }

  /* 移动端tab样式优化 */
  .period-tabs-container {
    padding: 0 8px;
  }

  .period-tab {
    min-width: 40px;
    padding: 0 8px;
    margin: 0 1px;
  }

  .period-tab-text {
    font-size: 11px;
  }

  /* 移动端指标tab样式优化 */
  .tab-switcher {
    padding: 0 8px;
    height: 28px;
  }

  .tab-switch-item {
    height: 18px;
    padding: 0 8px;
    font-size: 10px;
  }

  .indicator-tabs-container {
    padding: 0 8px;
    height: 32px;
  }

  .indicator-tab {
    min-width: 32px;
    padding: 0 6px;
    height: 20px;
  }

  .indicator-tab-text {
    font-size: 10px;
  }
}

/* 控制面板内部组件样式调整 */
.control-panel-card :deep(.n-card-header) {
  padding: 12px 16px;
}

.control-panel-card :deep(.n-card__content) {
  padding: 16px;
}

.control-panel-card :deep(.n-radio-group) {
  width: 100%;
}

.control-panel-card :deep(.n-radio) {
  margin-bottom: 8px;
}

.control-panel-card :deep(.n-button) {
  width: 100%;
}

.control-panel-card :deep(.n-input-number) {
  width: 100%;
}

.control-panel-card :deep(.n-select) {
  width: 100%;
}
</style>
