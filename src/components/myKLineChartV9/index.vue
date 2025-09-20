<!--
  MyKLineChartV9 组件
  集成了KLineCharts、PeriodSelector、IndicatorPanel 为一体的综合K线图组件
  移除了二次传递的复杂性，直接在此组件中实现所有功能

  - 周期选择器：顶部时间周期选择
  - K线图表：核心图表显示和数据处理
  - 指标面板：底部指标管理面板
  - 支持配置显示/隐藏子组件 (showPeriodSelector, showIndicatorPanel)
-->
<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, onActivated, onDeactivated, reactive, readonly, ref, watch } from 'vue';
import { buildKLineParams } from '@/service/api/exchange/kline';
import KLineCharts from '@/components/klinecharts-v9';
import PeriodSelector from './PeriodSelector.vue';
import IndicatorPanel from './IndicatorPanel.vue';
// 类型定义导入
import type {
  ChartEvents,
  IndicatorConfig,
  KLineDataItem,
  LoadDataParams,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  MyKLineChartInstance,
  MyKLineChartOptions,
  OverlayConfig
} from './types';
import { DEFAULT_OPTIONS } from './types';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { calculateKLineStats, transformKLineData, validateKLineData } from './utils';

// Chart 类型声明
interface Chart {
  id: string;
  setStyles: (styles: any) => void;
  setPriceVolumePrecision: (pricePrecision: number, volumePrecision: number) => void;
  setZoomEnabled: (enabled: boolean) => void;
  setScrollEnabled: (enabled: boolean) => void;
  setOffsetRightDistance: (distance: number) => void;
  getOffsetRightDistance?: () => number;
  setMaxOffsetLeftDistance?: (distance: number) => void;
  setMaxOffsetRightDistance?: (distance: number) => void;
  setBarSpace: (space: number) => void;
  getBarSpace: () => number;
  setLeftMinVisibleBarCount: (leftMinVisibleBarCount: number) => void;
  setRightMinVisibleBarCount: (rightMinVisibleBarCount: number) => void;
  setTimezone?: (timezone: string) => void;
  applyNewData: (dataList: any[], more?: boolean, callback?: () => void) => void;
  getDataList: () => KLineDataItem[];
  getVisibleRange: () => { from: number; to: number; realFrom: number; realTo: number };
  scrollToDataIndex: (dataIndex: number, animationDuration?: number) => void;
  scrollToTimestamp: (timestamp: number, animationDuration?: number) => void;
  createIndicator: (name: string, isStack: boolean, paneOptions?: any) => string | null;
  createOverlay: (overlay: any) => string | null;
  subscribeAction: (type: string, callback: (data: any) => void) => void;
  unsubscribeAction: (type: string, callback?: (data: any) => void) => void;
  setLoadDataCallback: (callback: (params: any) => void) => void;
  getVisibleRange: () => any;
  resize: () => void;
}

defineOptions({
  name: 'MyKLineChartV9'
});

// Props 定义 - 合并所有功能的配置参数
interface Props {
  /** K线数据 */
  data?: KLineDataItem[];
  /** 配置选项 */
  options?: MyKLineChartOptions;
  /** 技术指标配置 */
  indicators?: IndicatorConfig[];
  /** 叠加层配置 */
  overlays?: OverlayConfig[];
  /** 组件高度 */
  height?: string | number;
  /** 组件宽度 */
  width?: string | number;
  /** 是否支持加载更多数据 */
  loadMore?: boolean;
  /** 是否启用预加载功能 */
  enablePreload?: boolean;
  /** 事件处理 */
  events?: ChartEvents;
  /** 是否自动调整大小 */
  autoResize?: boolean;
  /** API请求函数 */
  reqApi?: (...args: any[]) => Promise<any>;
  /** API请求参数 */
  reqParam?: any;
  /** 是否显示技术指标面板 */
  showIndicatorPanel?: boolean;
  /** 是否显示周期选择器 */
  showPeriodSelector?: boolean;
  /** 是否启用持久化 */
  enablePersistence?: boolean;
  /** 初始化周期 */
  initialPeriod?: string;
  /** 周期选项配置 */
  periodOptions?: Array<{
    label: string;
    value: string;
    type: string;
    span: number;
  }>;
  /** 是否显示组件 */
  visible?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  options: () => ({}),
  indicators: () => [],
  overlays: () => [],
  height: '400px',
  width: '100%',
  loadMore: false,
  enablePreload: false,
  events: () => ({}),
  autoResize: true,
  reqApi: undefined,
  reqParam: undefined,
  showIndicatorPanel: true,
  showPeriodSelector: true,
  enablePersistence: true,
  initialPeriod: '1d',
  visible: true,
  periodOptions: () => [
    { label: '1m', value: '1m', type: 'minute', span: 1 },
    { label: '5m', value: '5m', type: 'minute', span: 5 },
    { label: '15m', value: '15m', type: 'minute', span: 15 },
    { label: '30m', value: '30m', type: 'minute', span: 30 },
    { label: '1h', value: '1h', type: 'hour', span: 1 },
    { label: '4h', value: '4h', type: 'hour', span: 4 },
    { label: '1d', value: '1d', type: 'day', span: 1 },
    { label: '1w', value: '1w', type: 'week', span: 1 },
    { label: '1M', value: '1M', type: 'month', span: 1 }
  ]
});

const emit = defineEmits<{
  chartReady: [chart: Chart];
  dataLoaded: [data: KLineDataItem[]];
  loadMoreData: [params: LoadDataParams];
  indicatorCreated: [info: { name: string; paneId: string }];
  overlayCreated: [info: { name: string; id: string }];
  zoom: [data: any];
  scroll: [data: any];
  crosshairChange: [data: any];
  candleClick: [data: any];
  periodChange: [period: string];
  indicatorToggle: [name: string, enabled: boolean];
  indicatorTabSwitch: [tab: 'main' | 'sub'];
  chartDispose: [];
  visibilityChange: [visible: boolean, currentPeriod: string];
}>();

// 图表相关 refs
const chartContainer = ref<HTMLElement>();
const chartInstance = ref<Chart>();

// 组件容器状态
const containerState = reactive({
  isInitialized: false,
  hasUserInteraction: false
});

// 当前周期
const currentPeriod = ref(props.initialPeriod);

// 指标面板状态
const indicatorTab = ref<'main' | 'sub'>('main');
const enabledIndicators = ref<Record<string, boolean>>({});

// 主图指标列表
const mainChartIndicators = ['MA', 'EMA', 'BOLL', 'SAR', 'VWAP'];
const subChartIndicators = ['VOL', 'MACD', 'RSI', 'KDJ', 'CCI', 'WR', 'ATR'];

// 状态管理 - K线图核心状态
const state = reactive({
  isInitialized: false,
  isDataLoaded: false,
  isLoadingData: false,
  isInitialLoadComplete: false,
  currentDataCache: [] as KLineDataItem[], // 缓存当前K线数据
  visibleRange: { from: 0, to: 0, realFrom: 0, realTo: 0 },
  currentIndicators: new Map<string, string>(),
  currentOverlays: new Set<string>(),
  // 保存图表查看位置的缓存
  viewPosition: {
    visibleRange: null as { from: number; to: number; realFrom: number; realTo: number } | null,
    barSpace: null as number | null,
    rightTimestamp: null as number | null, // 可见区域右边界的时间戳
    dataLength: null as number | null, // 保存时的数据长度，用于计算偏移
    timestamp: null as number | null
  },
  // 预加载相关状态
  preloadCache: {
    forward: null as KLineDataItem[] | null,
    backward: null as KLineDataItem[] | null
  },
  preloadStatus: {
    forward: false,
    backward: false
  }
});

// 合并配置选项
const mergedOptions = computed(() => ({ ...DEFAULT_OPTIONS, ...props.options }));

// 组件显示控制
const isShow = computed(() => props.visible);

// 容器高度计算
const containerHeight = computed(() => {
  const chartHeight = typeof props.height === 'number' ? props.height : Number.parseInt(props.height, 10);

  // 计算额外组件高度
  let extraHeight = 0;
  // 周期选择器高度
  if (props.showPeriodSelector) {
    extraHeight += 32 + 8; // 周期选择器高度 + margin-bottom
  }
  // 指标面板高度
  if (props.showIndicatorPanel) {
    extraHeight += 60 + 8; // 指标面板高度 + margin-top
  }

  const totalHeight = chartHeight + extraHeight;
  return `${totalHeight}px`;
});

// 图表样式
const chartStyle = computed(() => ({
  width: typeof props.width === 'number' ? `${props.width}px` : props.width,
  height: typeof props.height === 'number' ? `${props.height}px` : props.height
}));

// 合并后的选项
const hasActiveIndicators = computed(() => {
  return Object.values(enabledIndicators.value).some(enabled => enabled);
});

// API数据请求方法
async function fetchApiData(caller = 'unknown', customParams?: any) {
  const targetParam = customParams || props.reqParam;

  if (!props.reqApi || !targetParam) {
    console.warn('❌ 未提供API请求函数或参数');
    return null;
  }

  if (state.isLoadingData) {
    console.log(`🔒 防重复请求: ${caller} - 当前正在加载中，跳过`);
    return null;
  }

  if (state.isInitialLoadComplete && caller === 'init-chart') {
    console.log(`🔒 防重复请求: ${caller} - 初始数据已加载，跳过`);
    return null;
  }

  state.isLoadingData = true;

  console.log(`🔄 开始API请求 [${caller}]`, {
    reqParam: targetParam,
    timestamp: new Date().toLocaleTimeString()
  });

  try {
    let response;
    if (targetParam && typeof targetParam === 'object' && targetParam.exchangeCode) {
      const { exchangeCode, symbol, timeframe, limit, after, before } = targetParam;
      const klineParams = buildKLineParams(exchangeCode, {
        symbol,
        timeframe,
        limit,
        after,
        before
      });
      response = await props.reqApi(exchangeCode, klineParams);
    } else {
      response = await props.reqApi(targetParam);
    }

    const klineData = processApiResponse(response);
    console.log(`✅ API请求成功 [${caller}]: ${klineData?.length || 0}条数据`);
    return klineData;
  } catch (error: any) {
    console.error(`❌ API请求失败 [${caller}]:`, error);
    throw new Error(`API请求失败: ${error.message}`);
  } finally {
    state.isLoadingData = false;
  }
}

// 保存当前图表查看位置
function saveViewPosition() {
  if (!chartInstance.value) return;

  try {
    const visibleRange = chartInstance.value.getVisibleRange();
    const barSpace = chartInstance.value.getBarSpace();

    // 获取当前数据并计算右边界时间戳
    const currentData = chartInstance.value.getDataList();
    let rightTimestamp = null;
    let dataLength = 0;

    if (currentData && currentData.length > 0 && visibleRange) {
      dataLength = currentData.length;
      // 使用可见区域的右边界索引 (to)
      const rightIndex = Math.min(visibleRange.to, currentData.length - 1);
      rightTimestamp = currentData[rightIndex]?.timestamp || null;
    }

    state.viewPosition = {
      visibleRange,
      barSpace,
      rightTimestamp,
      dataLength,
      timestamp: Date.now()
    };

    console.log('💾 保存图表查看位置:', {
      visibleRange,
      barSpace,
      rightTimestamp: rightTimestamp ? new Date(rightTimestamp).toLocaleString() : null,
      dataLength,
      rightIndex: visibleRange?.to,
      timestamp: new Date().toLocaleString()
    });
  } catch (error) {
    console.error('❌ 保存图表位置失败:', error);
  }
}

// 恢复图表查看位置
function restoreViewPosition() {
  if (!chartInstance.value || !state.viewPosition.rightTimestamp) return;

  try {
    const { barSpace, rightTimestamp, visibleRange, dataLength } = state.viewPosition;

    console.log('🔄 恢复图表查看位置:', {
      rightTimestamp: rightTimestamp ? new Date(rightTimestamp).toLocaleString() : null,
      barSpace,
      originalVisibleRange: visibleRange,
      originalDataLength: dataLength,
      savedAt: new Date(state.viewPosition.timestamp!).toLocaleString()
    });

    // 延迟恢复位置，确保数据已经渲染完成
    setTimeout(() => {
      if (!chartInstance.value) return;

      try {
        // 先恢复缩放级别
        if (barSpace !== null) {
          chartInstance.value.setBarSpace(barSpace);
          console.log(`🔍 恢复缩放级别: ${barSpace}`);
        }

        // 获取当前数据进行位置计算
        const currentData = chartInstance.value.getDataList();
        if (currentData && currentData.length > 0 && rightTimestamp && visibleRange) {
          const currentDataLength = currentData.length;
          console.log(`📊 数据变化: ${dataLength} → ${currentDataLength} (新增 ${currentDataLength - (dataLength || 0)} 条)`);

          // 策略1: 基于时间戳精确匹配找到右边界在当前数据中的新索引
          let newRightIndex = currentData.findIndex((item: any) => item.timestamp >= rightTimestamp);

          if (newRightIndex === -1) {
            // 如果没找到，使用最后一个数据
            newRightIndex = currentData.length - 1;
            console.log('⚠️ 未找到匹配的时间戳，使用最后一个数据点');
          }

          // 计算原始可见范围的宽度
          const originalWidth = visibleRange.to - visibleRange.from;

          // 计算新的目标索引，让右边界显示在相同的相对位置
          const targetIndex = Math.max(0, newRightIndex - originalWidth);

          console.log(`📍 位置计算:`, {
            rightTimestamp: new Date(rightTimestamp).toLocaleString(),
            newRightIndex,
            originalWidth,
            targetIndex,
            targetTimestamp: currentData[targetIndex] ? new Date(currentData[targetIndex].timestamp).toLocaleString() : null
          });

          // 策略2: 使用scrollToDataIndex精确定位
          chartInstance.value.scrollToDataIndex(targetIndex, 0);
          console.log(`📍 滚动到数据索引: ${targetIndex}`);

          // 验证结果
          setTimeout(() => {
            if (chartInstance.value) {
              const newVisibleRange = chartInstance.value.getVisibleRange();
              console.log(`✅ 恢复后可见范围: from=${newVisibleRange.from}, to=${newVisibleRange.to}`);
              console.log(`✅ 期望右边界索引: ${newRightIndex}, 实际右边界索引: ${newVisibleRange.to}`);
            }
          }, 50);
        }

        console.log('✅ 图表位置恢复完成');
      } catch (error) {
        console.error('❌ 恢复图表位置失败:', error);
      }
    }, 200);
  } catch (error) {
    console.error('❌ 恢复图表位置失败:', error);
  }
}

// 合并K线数据，确保时间连续性
function mergeKLineData(existingData: KLineDataItem[], newData: KLineDataItem[]): KLineDataItem[] {
  if (!existingData.length) return newData;
  if (!newData.length) return existingData;

  // 获取现有数据的最新时间戳
  const latestTimestamp = Math.max(...existingData.map(item => item.timestamp));

  // 过滤新数据，只保留时间戳大于现有最新时间戳的数据
  const filteredNewData = newData.filter(item => item.timestamp > latestTimestamp);

  // 合并数据并按时间戳排序
  const mergedData = [...existingData, ...filteredNewData].sort((a, b) => a.timestamp - b.timestamp);

  console.log(`📊 数据合并: 原有${existingData.length}条 + 新增${filteredNewData.length}条 = 共${mergedData.length}条`);

  return mergedData;
}

// 从响应中提取数据数组
function extractDataFromResponse(response: any): any[] {
  if (Array.isArray(response)) {
    return response;
  }

  if (!response || typeof response !== 'object') {
    throw new Error('无效的响应数据格式');
  }

  // 检查嵌套的数据结构
  if (response.data && typeof response.data === 'object') {
    return extractNestedData(response.data);
  }

  // 检查其他可能的数据字段
  return extractDirectData(response);
}

// 提取嵌套数据
function extractNestedData(data: any): any[] {
  if (Array.isArray(data.list)) {
    return data.list;
  }
  if (Array.isArray(data.data)) {
    return data.data;
  }
  if (Array.isArray(data)) {
    return data;
  }
  throw new TypeError('无法解析嵌套数据格式');
}

// 提取直接数据
function extractDirectData(response: any): any[] {
  if (Array.isArray(response.result)) {
    return response.result;
  }
  if (Array.isArray(response.items)) {
    return response.items;
  }
  if (Array.isArray(response.list)) {
    return response.list;
  }
  throw new TypeError('无法解析响应数据格式');
}

// 转换单个数据项为K线格式
function transformDataItem(item: any, index: number): KLineDataItem {
  if (Array.isArray(item)) {
    return transformArrayItem(item);
  }

  if (item && typeof item === 'object') {
    return transformObjectItem(item);
  }

  throw new Error(`第${index}条数据格式无效`);
}

// 转换数组格式的数据项
function transformArrayItem(item: any[]): KLineDataItem {
  return {
    timestamp: Number(item[0]),
    open: Number(item[1]),
    high: Number(item[2]),
    low: Number(item[3]),
    close: Number(item[4]),
    volume: item[5] ? Number(item[5]) : 0
  };
}

// 转换对象格式的数据项
function transformObjectItem(item: any): KLineDataItem {
  const timestamp = extractTimestamp(item);
  const open = extractPrice(item, ['open', 'o', 'openPrice', 'open_price']);
  const high = extractPrice(item, ['high', 'h', 'highPrice', 'high_price']);
  const low = extractPrice(item, ['low', 'l', 'lowPrice', 'low_price']);
  const close = extractPrice(item, ['close', 'c', 'closePrice', 'close_price']);
  const volume = extractVolume(item);

  return { timestamp, open, high, low, close, volume };
}

// 提取时间戳
function extractTimestamp(item: any): number {
  return Number(
    item.timestamp || item.time || item.ts || item.t || item.openTime || item.open_time || item.kline_start_time
  );
}

// 提取价格字段
function extractPrice(item: any, fields: string[]): number {
  for (const field of fields) {
    if (item[field] !== undefined) {
      return Number(item[field]);
    }
  }
  return 0;
}

// 提取成交量
function extractVolume(item: any): number {
  return Number(
    item.volume || item.vol || item.v || item.baseVolume || item.base_volume || item.volumeCcy || item.volume_ccy || 0
  );
}

// 验证K线数据项
function validateKLineItem(item: KLineDataItem): boolean {
  return (
    !Number.isNaN(item.timestamp) &&
    !Number.isNaN(item.open) &&
    !Number.isNaN(item.high) &&
    !Number.isNaN(item.low) &&
    !Number.isNaN(item.close)
  );
}

// 处理API响应数据 - 与原KLineChartV9保持一致
function processApiResponse(response: any): KLineDataItem[] {
  try {
    const data = extractDataFromResponse(response);

    if (!Array.isArray(data) || data.length === 0) {
      console.warn('⚠️ API返回空数据');
      return [];
    }

    // 转换为标准K线数据格式
    const klineData = data.map((item, index) => transformDataItem(item, index));

    // 数据验证和排序
    const validData = klineData.filter(item => {
      const isValid = validateKLineItem(item);
      if (!isValid) {
        console.warn('⚠️ 过滤无效数据:', item);
      }
      return isValid;
    });

    validData.sort((a, b) => a.timestamp - b.timestamp);

    console.log('📊 数据转换统计:', {
      原始数据条数: data.length,
      有效数据条数: validData.length,
      时间范围:
        validData.length > 0
          ? {
              从: new Date(validData[0].timestamp).toLocaleString(),
              到: new Date(validData[validData.length - 1].timestamp).toLocaleString()
            }
          : null
    });

    return validData;
  } catch (error: any) {
    console.error('❌ 数据处理失败:', error);
    throw new Error(`数据处理失败: ${error.message}`);
  }
}

// 初始化图表
async function initChart() {
  // 防止重复初始化
  if (state.isInitialized) {
    console.log('⚠️ 图表已初始化，跳过重复初始化');
    return;
  }

  await nextTick();

  if (!chartContainer.value) {
    console.error('❌ Chart container not found');
    return;
  }

  try {
    const initOptions: any = {
      locale: mergedOptions.value.locale,
      timezone: mergedOptions.value.timezone,
      thousandsSeparator: mergedOptions.value.thousandsSeparator,
      decimalFoldThreshold: mergedOptions.value.decimalFoldThreshold
    };

    if (mergedOptions.value.theme) {
      initOptions.styles = mergedOptions.value.theme;
    }

    const chart = KLineCharts.init(chartContainer.value, initOptions);
    if (!chart) {
      throw new Error('Failed to initialize chart');
    }

    chartInstance.value = chart;

    // 设置图表样式
    chart.setStyles({
      layout: {
        backgroundColor: 'transparent',
        textColor: '#76808F'
      },
      grid: {
        show: true,
        horizontal: {
          show: true,
          size: 1,
          color: '#F4F5F6',
          style: 'solid',
          dashValue: [2, 2]
        },
        vertical: {
          show: true,
          size: 1,
          color: '#F4F5F6',
          style: 'solid',
          dashValue: [2, 2]
        }
      },
      xAxis: {
        show: true,
        size: 25,
        axisLine: { show: true, color: '#E6E8EB', size: 1 },
        tickText: {
          show: true,
          color: '#76808F',
          size: 10,
          family: 'Helvetica Neue',
          weight: 'normal',
          marginStart: 1,
          marginEnd: 1
        },
        tickLine: { show: true, size: 1, length: 2, color: '#E6E8EB' }
      },
      yAxis: {
        show: true,
        size: 60,
        position: 'right',
        type: 'normal',
        inside: false,
        reverse: false,
        axisLine: { show: true, color: '#E6E8EB', size: 1 },
        tickText: {
          show: true,
          color: '#76808F',
          size: 10,
          family: 'Helvetica Neue',
          weight: 'normal',
          marginStart: 6,
          marginEnd: 6
        },
        tickLine: { show: true, size: 1, length: 3, color: '#E6E8EB' }
      }
    });

    state.isInitialized = true;
    containerState.isInitialized = true;

    console.log('✅ Chart initialized successfully');
    emit('chartReady', chart);

    // 应用配置
    await applyChartOptions();

    // 订阅事件
    subscribeEvents();

    // 数据加载
    if (props.data && props.data.length > 0) {
      await loadData(props.data);
    } else if (props.reqApi && props.reqParam) {
      console.log('🔄 组件初始化完成，开始加载API数据...');
      try {
        const apiData = await fetchApiData('init-chart');
        if (apiData && apiData.length > 0) {
          await loadData(apiData);
          console.log('✅ 初始化API数据加载完成');
        } else {
          console.warn('⚠️ 初始化时API返回空数据');
        }
      } catch (error) {
        console.error('❌ 初始化时API数据加载失败:', error);
      }
    }

    // 创建指标和覆盖物
    if (props.indicators && props.indicators.length > 0) {
      await createIndicators();
    }
    if (props.overlays && props.overlays.length > 0) {
      await createOverlays();
    }
  } catch (error) {
    console.error('❌ Chart initialization failed:', error);
    throw error;
  }
}

// 应用图表配置
async function applyChartOptions() {
  if (!chartInstance.value) return;

  const chart = chartInstance.value;
  const options = mergedOptions.value;

  chart.setPriceVolumePrecision(options.pricePrecision, options.volumePrecision);
  chart.setZoomEnabled(options.zoomEnabled);
  chart.setScrollEnabled(options.scrollEnabled);
  chart.setOffsetRightDistance(options.offsetRightDistance);

  if (options.maxOffsetLeftDistance !== undefined && chart.setMaxOffsetLeftDistance) {
    chart.setMaxOffsetLeftDistance(options.maxOffsetLeftDistance);
  }
  if (options.maxOffsetRightDistance !== undefined && chart.setMaxOffsetRightDistance) {
    chart.setMaxOffsetRightDistance(options.maxOffsetRightDistance);
  }

  chart.setBarSpace(options.barSpace);
  chart.setLeftMinVisibleBarCount(options.leftMinVisibleBarCount);
  chart.setRightMinVisibleBarCount(options.rightMinVisibleBarCount);

  if (options.timezone && chart.setTimezone) {
    chart.setTimezone(options.timezone);
  }
}

// 加载数据
async function loadData(data: KLineDataItem[] | any[]) {
  if (!chartInstance.value || !data || data.length === 0) return;

  try {
    const isTransformed = data.length > 0 && typeof data[0] === 'object' && 'timestamp' in data[0];
    let processedData: any[];

    if (isTransformed) {
      processedData = (data as KLineDataItem[]).map(item => ({
        timestamp: item.timestamp,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
        volume: item.volume ?? 0
      }));
    } else {
      const validation = validateKLineData(data);
      if (!validation.isValid) {
        console.error('❌ K-line data validation failed:', validation.errors);
        throw new Error('K线数据格式验证失败');
      }
      const transformed = transformKLineData(data);
      processedData = transformed.map(item => ({
        timestamp: item.timestamp,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
        volume: item.volume ?? 0
      }));
    }

    // 使用官方文档推荐的方法：对于周期切换，暂时设置more=false
    const isFromPeriodChange = state.isLoadingData && state.isInitialLoadComplete;
    const enableMore = isFromPeriodChange ? false : props.loadMore;

    console.log(`📊 加载数据到图表，enableMore=${enableMore}, isFromPeriodChange=${isFromPeriodChange}`);
    chartInstance.value.applyNewData(processedData, enableMore);

    state.isDataLoaded = true;
    state.currentDataCache = processedData; // 缓存当前数据
    emit('dataLoaded', processedData);

    if (!state.isInitialLoadComplete) {
      state.isInitialLoadComplete = true;
      console.log('🎯 初始数据加载完成，设置防重复请求标记');
    }

    // 如果是周期切换且需要重新启用loadMore，延迟设置
    if (isFromPeriodChange && props.loadMore) {
      setTimeout(() => {
        if (chartInstance.value) {
          console.log('🔄 周期切换完成，重新启用loadMore功能');
          chartInstance.value.setLoadDataCallback((params: any) => {
            handleLoadMoreData(params);
          });
        }
      }, 200);
    }

    console.log('✅ Data loaded successfully');
  } catch (error) {
    console.error('❌ Failed to load data:', error);
    throw error;
  }
}

// 创建指标
async function createIndicators() {
  if (!chartInstance.value || !props.indicators) return;

  for (const indicator of props.indicators) {
    try {
      const paneId = chartInstance.value.createIndicator(indicator.name, false, indicator.paneOptions);
      if (paneId) {
        state.currentIndicators.set(indicator.name, paneId);
        emit('indicatorCreated', { name: indicator.name, paneId });
      }
    } catch (error) {
      console.error(`❌ Failed to create indicator ${indicator.name}:`, error);
    }
  }
}

// 创建覆盖物
async function createOverlays() {
  if (!chartInstance.value || !props.overlays) return;

  for (const overlay of props.overlays) {
    try {
      const overlayId = chartInstance.value.createOverlay(overlay);
      if (overlayId) {
        state.currentOverlays.add(overlayId);
        emit('overlayCreated', { name: overlay.name, id: overlayId });
      }
    } catch (error) {
      console.error(`❌ Failed to create overlay ${overlay.name}:`, error);
    }
  }
}

// 订阅事件
function subscribeEvents() {
  if (!chartInstance.value) return;

  const chart = chartInstance.value;
  const events = props.events || {};

  if (events.onZoom) {
    chart.subscribeAction('onZoom', (data: any) => {
      events.onZoom?.(data);
      emit('zoom', data);
    });
  }

  if (events.onScroll) {
    chart.subscribeAction('onScroll', (data: any) => {
      events.onScroll?.(data);
      emit('scroll', data);
    });
  }

  chart.subscribeAction('onVisibleRangeChange', (data: any) => {
    if (events.onVisibleRangeChange) {
      events.onVisibleRangeChange(data);
    }
    state.visibleRange = chart.getVisibleRange();
  });

  if (events.onCrosshairChange) {
    chart.subscribeAction('onCrosshairChange', (data: any) => {
      events.onCrosshairChange?.(data);
      emit('crosshairChange', data);
    });
  }

  if (events.onCandleBarClick) {
    chart.subscribeAction('onCandleBarClick', (data: any) => {
      events.onCandleBarClick?.(data);
      emit('candleClick', data);
    });
  }

  if (events.onTooltipIconClick) {
    chart.subscribeAction('onTooltipIconClick', events.onTooltipIconClick);
  }

  if (events.onPaneDrag) {
    chart.subscribeAction('onPaneDrag', events.onPaneDrag);
  }

  // 设置加载更多数据回调
  if (props.loadMore) {
    chart.setLoadDataCallback((params: any) => {
      handleLoadMoreData(params);
    });
  }
}

// 处理加载更多数据 - 简化版本，移除预加载功能以减少复杂性
async function handleLoadMoreData(params: any) {
  if (!props.reqApi || !props.reqParam) {
    emit('loadMoreData', params);
    return;
  }

  if (!params.callback || typeof params.callback !== 'function') {
    console.error('❌ loadMoreData回调函数无效');
    return;
  }

  if (!params.data || !params.data.timestamp) {
    console.error('❌ 缺少边界数据，无法构建API请求参数');
    params.callback([], false);
    return;
  }

  try {
    const boundaryTimestamp = params.data.timestamp;
    let apiParams;

    if (params.type === 'forward') {
      apiParams = { ...props.reqParam, after: boundaryTimestamp.toString() };
    } else if (params.type === 'backward') {
      apiParams = { ...props.reqParam, before: boundaryTimestamp.toString() };
    } else {
      throw new Error(`未知的加载类型: ${params.type}`);
    }

    let apiResponse;
    if (apiParams.exchangeCode) {
      const { exchangeCode, symbol, timeframe, limit, after, before } = apiParams;
      const klineParams = buildKLineParams(exchangeCode, {
        symbol,
        timeframe,
        limit,
        ...(after && { after }),
        ...(before && { before })
      });
      apiResponse = await props.reqApi(exchangeCode, klineParams);
    } else {
      apiResponse = await props.reqApi(apiParams);
    }

    const responseData = processApiResponse(apiResponse);
    if (!responseData || responseData.length === 0) {
      params.callback([], false);
      return;
    }

    // 数据过滤
    let validData;
    if (params.type === 'forward') {
      validData = responseData.filter(item => item.timestamp < boundaryTimestamp);
    } else {
      validData = responseData.filter(item => item.timestamp > boundaryTimestamp);
    }

    if (validData.length > 0) {
      params.callback(validData, true);
    } else {
      params.callback([], false);
    }
  } catch (error: any) {
    console.error('❌ 加载数据失败:', error);
    params.callback([], false);
  }
}

// 周期变化事件处理
const handlePeriodChange = async (period: string): Promise<void> => {
  if (period === currentPeriod.value) return;

  console.log(`🔄 时间周期切换: ${currentPeriod.value} -> ${period}`);
  currentPeriod.value = period;
  containerState.hasUserInteraction = true;

  // 发出周期变化事件，让父组件更新参数
  emit('periodChange', period);

  // 等待父组件参数更新，由watch监听器自动处理数据重新加载
  console.log('📡 已通知父组件更新周期参数，等待数据重新加载...');
};

// 指标切换事件处理
const handleIndicatorToggle = (indicatorName: string, enabled: boolean): void => {
  console.log(`指标切换: ${indicatorName} ${enabled ? '启用' : '禁用'}`);
  enabledIndicators.value[indicatorName] = enabled;
  emit('indicatorToggle', indicatorName, enabled);
};

// 指标面板切换事件处理
const handleIndicatorTabSwitch = (tab: 'main' | 'sub'): void => {
  console.log(`指标面板切换到: ${tab}`);
  indicatorTab.value = tab;
  emit('indicatorTabSwitch', tab);
};

// 监听initialPeriod变化，确保currentPeriod保持同步
watch(
  () => props.initialPeriod,
  newPeriod => {
    if (newPeriod && newPeriod !== currentPeriod.value) {
      console.log(`🔄 initialPeriod变化: ${currentPeriod.value} -> ${newPeriod}`);
      currentPeriod.value = newPeriod;
    }
  },
  { immediate: true }
);

// 监听API参数变化
watch(
  () => [props.reqApi, props.reqParam],
  async ([newReqApi, newReqParam], [oldReqApi, oldReqParam]) => {
    const hasValidParams = newReqApi && newReqParam;
    if (!hasValidParams) return;

    const paramsChanged = oldReqApi !== newReqApi || JSON.stringify(oldReqParam) !== JSON.stringify(newReqParam);

    if (state.isInitialized && state.isDataLoaded && paramsChanged && oldReqParam !== undefined) {
      console.log('🔄 API参数变化，重新加载数据...');
      try {
        const apiData = await fetchApiData('watch-api-params');
        if (apiData && apiData.length > 0) {
          await loadData(apiData);
          console.log('✅ 参数变化后数据重新加载完成');
        }
      } catch (error) {
        console.error('❌ 参数变化后数据重新加载失败:', error);
      }
    }
  },
  { deep: true, immediate: false }
);

// 自动调整大小
let resizeObserver: ResizeObserver | null = null;

onMounted(async () => {
  console.log('🚀 MyKLineChartV9组件挂载...', {
    isInitialized: state.isInitialized,
    hasReqApi: Boolean(props.reqApi),
    hasReqParam: Boolean(props.reqParam),
    hasDirectData: Boolean(props.data && props.data.length > 0),
    timestamp: new Date().toLocaleTimeString()
  });

  // 只有在未初始化时才进行初始化
  if (!state.isInitialized) {
    // 清理状态
    state.isDataLoaded = false;
    state.isLoadingData = false;
    state.isInitialLoadComplete = false;
    state.currentDataCache = []; // 清理数据缓存
    state.currentIndicators.clear();
    state.currentOverlays.clear();
    state.preloadCache.forward = null;
    state.preloadCache.backward = null;
    state.preloadStatus.forward = false;
    state.preloadStatus.backward = false;

    console.log('🚀 开始初始化图表...');
    await nextTick();
    await initChart();
  } else {
    console.log('ℹ️ 图表已初始化，跳过初始化步骤');
  }

  // 设置自动调整大小
  if (props.autoResize && chartContainer.value) {
    resizeObserver = new ResizeObserver(() => {
      if (chartInstance.value && state.isInitialized) {
        chartInstance.value.resize();
      }
    });
    resizeObserver.observe(chartContainer.value);
  }

  console.log('✅ MyKLineChartV9 组件初始化完成');
});

// 组件从缓存中激活时的处理
onActivated(async () => {
  console.log('🔄 MyKLineChartV9组件从缓存中激活...', {
    isInitialized: state.isInitialized,
    hasValidParams: Boolean(props.reqApi && props.reqParam),
    hasChartInstance: Boolean(chartInstance.value),
    timestamp: new Date().toLocaleTimeString()
  });

  // 如果图表实例存在，先重新调整图表大小以修复Y轴自适应问题
  if (chartInstance.value) {
    await nextTick(); // 确保DOM更新完成
    try {
      console.log('📏 重新调整图表大小以修复Y轴自适应...');
      chartInstance.value.resize();
      console.log('✅ 图表大小调整完成');
    } catch (error) {
      console.error('❌ 图表大小调整失败:', error);
    }
  }

  // 如果组件已初始化且有图表实例，获取最新数据进行合并
  if (state.isInitialized && props.reqApi && props.reqParam && chartInstance.value) {
    try {
      // 使用官方API获取当前图表的实际数据源
      const currentData = chartInstance.value.getDataList();
      console.log(`📊 从图表获取当前数据: ${currentData?.length || 0}条`);

      if (currentData && currentData.length > 0) {
        // 获取图表中最新的时间戳
        const latestTimestamp = Math.max(...currentData.map((item: any) => item.timestamp));
        const latestTime = new Date(latestTimestamp).toLocaleString();
        console.log(`📈 图表中最新数据时间: ${latestTime}, 准备获取更新数据...`);

        // 构建请求参数，获取最新时间戳之后的数据
        const updateParams = {
          ...props.reqParam,
          after: Math.floor(latestTimestamp / 1000).toString(), // 转换为秒级时间戳
          limit: 1000 // 确保获取足够的数据
        };

        console.log('🔄 请求缺失数据，参数:', updateParams);

        // 获取最新数据
        const newData = await fetchApiData('cache-activated-update', updateParams);

        if (newData && newData.length > 0) {
          // 合并数据
          const mergedData = mergeKLineData(currentData, newData);
          // 重新加载合并后的数据
          await loadData(mergedData);
          console.log(`✅ 缓存激活后成功更新: 新增${newData.length}条数据`);
        } else {
          console.log('ℹ️ 缓存激活时无新数据需要更新');
        }
      } else {
        console.log('⚠️ 图表中无数据，重新加载完整数据...');
        const apiData = await fetchApiData('cache-activated-full-reload');
        if (apiData && apiData.length > 0) {
          await loadData(apiData);
          console.log('✅ 完整数据重新加载成功');
        }
      }

      // 数据更新后，再次调整图表大小确保Y轴正确显示
      if (chartInstance.value) {
        setTimeout(() => {
          if (chartInstance.value) {
            console.log('🔧 数据更新后重新调整图表大小...');
            chartInstance.value.resize();
            // 在图表大小调整后恢复位置
            restoreViewPosition();
          }
        }, 100);
      }
    } catch (error) {
      console.error('❌ 缓存激活时数据更新失败:', error);

      // 如果更新失败，重新加载完整数据
      try {
        console.log('🔄 更新失败，重新加载完整数据...');
        const apiData = await fetchApiData('cache-activated-fallback');
        if (apiData && apiData.length > 0) {
          await loadData(apiData);
          console.log('✅ 完整数据重新加载成功');

          // 完整数据重载后也需要调整图表大小
          if (chartInstance.value) {
            setTimeout(() => {
              if (chartInstance.value) {
                console.log('🔧 完整数据重载后重新调整图表大小...');
                chartInstance.value.resize();
                // 在图表大小调整后恢复位置
                restoreViewPosition();
              }
            }, 100);
          }
        }
      } catch (fallbackError) {
        console.error('❌ 完整数据重新加载也失败:', fallbackError);
      }
    }
  }

  // 如果组件未初始化，执行正常初始化
  if (!state.isInitialized && props.reqApi && props.reqParam) {
    console.log('🚀 组件首次激活，开始初始化...');
    await nextTick();
    await initChart();

    // 初始化完成后调整图表大小
    if (chartInstance.value) {
      setTimeout(() => {
        if (chartInstance.value) {
          console.log('🔧 初始化完成后调整图表大小...');
          chartInstance.value.resize();
        }
      }, 100);
    }
  }
});

// 组件失活时保存位置
onDeactivated(() => {
  console.log('⏸️ MyKLineChartV9组件失活，保存查看位置...');
  saveViewPosition();
});

onUnmounted(() => {
  if (chartInstance.value) {
    const eventTypes = [
      'onDataReady',
      'onZoom',
      'onScroll',
      'onVisibleRangeChange',
      'onCrosshairChange',
      'onCandleBarClick',
      'onTooltipIconClick',
      'onPaneDrag'
    ];
    eventTypes.forEach(type => {
      chartInstance.value?.unsubscribeAction(type as any);
    });

    KLineCharts.dispose(chartInstance.value);
    chartInstance.value = undefined;
  }

  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }

  // 重置状态
  state.isInitialized = false;
  state.isDataLoaded = false;
  state.isLoadingData = false;
  state.isInitialLoadComplete = false;
  state.currentDataCache = []; // 清理数据缓存
  state.currentIndicators.clear();
  state.currentOverlays.clear();
  state.visibleRange = { from: 0, to: 0, realFrom: 0, realTo: 0 };
  state.preloadCache.forward = null;
  state.preloadCache.backward = null;
  state.preloadStatus.forward = false;
  state.preloadStatus.backward = false;

  // 清理指标状态
  enabledIndicators.value = {};
  currentPeriod.value = props.initialPeriod;
  emit('chartDispose');
  console.log('✅ 组件状态清理完成');
});

// 暴露API
defineExpose({
  // 图表实例
  chartInstance,

  // 基础操作
  loadData,

  // 状态信息
  currentPeriod: readonly(currentPeriod),
  containerState: readonly(containerState)
});
</script>

<template>
  <div v-if="isShow" class="my-kline-chart-container" :style="{ height: containerHeight }">
    <!-- 周期选择器 -->
    <div v-if="showPeriodSelector" class="period-selector-wrapper">
      <PeriodSelector
        :period-options="periodOptions"
        :current-period="currentPeriod"
        @period-change="handlePeriodChange"
      />
    </div>

    <!-- K线图表主体 -->
    <div class="chart-main-wrapper">
      <div ref="chartContainer" class="chart-container" :style="chartStyle" />
    </div>

    <!-- 指标面板 -->
    <div v-if="showIndicatorPanel" class="indicator-panel-wrapper">
      <IndicatorPanel
        :enabled-indicators="enabledIndicators"
        :indicator-tab="indicatorTab"
        :main-chart-indicators="mainChartIndicators"
        :sub-chart-indicators="subChartIndicators"
        :has-active-indicators="hasActiveIndicators"
        @indicator-toggle="handleIndicatorToggle"
        @indicator-tab-switch="handleIndicatorTabSwitch"
      />
    </div>
  </div>
</template>

<style scoped>
.my-kline-chart-container {
  width: 100%;
  display: flex;
  flex-direction: column;
  background-color: #ffffff;
  border-radius: 4px;
  overflow: hidden;
}

.period-selector-wrapper {
  margin-bottom: 8px;
}

.chart-main-wrapper {
  flex: 1;
  min-height: 300px;
}

.chart-container {
  width: 100%;
  height: 100%;
  background-color: #ffffff;
  border-radius: 4px;
  overflow: hidden;
}

.indicator-panel-wrapper {
  margin-top: 8px;
}

/* 暗色主题适配 */
:global(.dark) .my-kline-chart-container {
  background-color: #2d2d2d;
}

:global(.dark) .chart-container {
  background-color: #2d2d2d;
}
</style>
