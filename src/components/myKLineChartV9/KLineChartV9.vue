<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { buildKLineParams } from '@/service/api/exchange/kline';
import { dispose, init, version } from '@/components/klinecharts-v9';
import type { Chart } from '@/components/klinecharts-v9';
// 导入类型定义
import type {
  ChartEvents,
  IndicatorConfig,
  KLineDataItem,
  LoadDataParams,
  MyKLineChartOptions,
  OverlayConfig
} from './types';
import { DEFAULT_OPTIONS } from './types';
import { calculateKLineStats, transformKLineData, validateKLineData } from './utils';

defineOptions({
  name: 'MyKLineChartV9'
});

interface Props {
  /** K线数据 */
  data?: KLineDataItem[];
  /** 图表配置 */
  options?: MyKLineChartOptions;
  /** 指标列表 */
  indicators?: IndicatorConfig[];
  /** 覆盖物列表 */
  overlays?: OverlayConfig[];
  /** 图表高度 */
  height?: string | number;
  /** 图表宽度 */
  width?: string | number;
  /** 是否支持加载更多数据 */
  loadMore?: boolean;
  /** 事件处理 */
  events?: ChartEvents;
  /** 是否自动调整大小 */
  autoResize?: boolean;
  /** API请求函数 */
  reqApi?: (...args: any[]) => Promise<any>;
  /** API请求参数 */
  reqParam?: any;
}

const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  options: () => ({}),
  indicators: () => [],
  overlays: () => [],
  height: '400px',
  width: '100%',
  loadMore: false,
  events: () => ({}),
  autoResize: true,
  reqApi: undefined,
  reqParam: undefined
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
}>();

const chartContainer = ref<HTMLElement>();
const chartInstance = ref<Chart>();

// 状态管理
const state = reactive({
  isInitialized: false,
  isDataLoaded: false,
  isLoadingData: false,
  visibleRange: { from: 0, to: 0, realFrom: 0, realTo: 0 },
  currentIndicators: new Map<string, string>(),
  currentOverlays: new Set<string>(),
  // 预加载相关状态
  preloadCache: {
    forward: null as KLineDataItem[] | null, // 前向预加载缓存
    backward: null as KLineDataItem[] | null // 后向预加载缓存
  },
  preloadStatus: {
    forward: false, // 是否正在预加载前向数据
    backward: false // 是否正在预加载后向数据
  }
});

// 计算样式
const chartStyle = computed(() => ({
  width: typeof props.width === 'number' ? `${props.width}px` : props.width,
  height: typeof props.height === 'number' ? `${props.height}px` : props.height
}));

// API数据请求方法
async function fetchApiData(caller = 'unknown') {
  if (!props.reqApi || !props.reqParam) {
    console.warn('❌ 未提供API请求函数或参数');
    return null;
  }

  // 防止重复请求
  if (state.isLoadingData) {
    console.warn(`⚠️ 数据正在加载中，跳过重复请求 (caller: ${caller})`);
    return null;
  }

  state.isLoadingData = true;
  try {
    console.log('🔄 开始请求K线数据', {
      caller,
      reqParam: props.reqParam,
      timestamp: Date.now()
    });

    // 调用父组件传递的API方法
    let response;
    if (props.reqParam && typeof props.reqParam === 'object' && props.reqParam.exchangeCode) {
      // 支持新的参数格式: { exchangeCode, symbol, timeframe, limit }
      const { exchangeCode, symbol, timeframe, limit } = props.reqParam;

      // 使用buildKLineParams构建正确的API参数
      const klineParams = buildKLineParams(exchangeCode, {
        symbol,
        timeframe,
        limit
      });

      console.log('🔧 构建的K线参数:', klineParams);
      response = await props.reqApi(exchangeCode, klineParams);
    } else {
      // 支持其他格式：直接传递参数
      response = await props.reqApi(props.reqParam);
    }

    console.log('📡 API响应数据:', response);

    // 处理API响应数据
    const klineData = processApiResponse(response);

    console.log('✅ K线数据处理完成:', {
      count: klineData.length,
      firstItem: klineData[0],
      lastItem: klineData[klineData.length - 1]
    });

    return klineData;
  } catch (error: any) {
    console.error('❌ API请求失败:', error);
    throw new Error(`API请求失败: ${error.message}`);
  } finally {
    state.isLoadingData = false;
  }
}

// 预加载数据函数
async function preloadData(type: 'forward' | 'backward', boundaryData: any) {
  // 检查是否已经在预加载或已有缓存
  if (state.preloadStatus[type] || state.preloadCache[type]) {
    return;
  }

  // 检查是否有API支持
  if (!props.reqApi || !props.reqParam) {
    return;
  }

  state.preloadStatus[type] = true;

  try {
    const boundaryTimestamp = boundaryData.timestamp;

    // 构建API参数
    let apiParams;
    if (type === 'forward') {
      // 往前加载（历史数据）
      apiParams = {
        ...props.reqParam,
        after: boundaryTimestamp.toString()
      };
    } else {
      // 往后加载（更新数据）
      apiParams = {
        ...props.reqParam,
        before: boundaryTimestamp.toString()
      };
    }

    // 调用API获取数据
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

      console.log(`🔧 预加载最终API参数:`, klineParams);
      apiResponse = await props.reqApi(exchangeCode, klineParams);
    } else {
      console.log(`🔧 预加载直接API参数:`, apiParams);
      apiResponse = await props.reqApi(apiParams);
    }

    // 处理API响应
    const responseData = processApiResponse(apiResponse);

    if (responseData && responseData.length > 0) {
      // 过滤有效数据
      let validData;
      if (type === 'forward') {
        validData = responseData.filter(item => item.timestamp < boundaryTimestamp);
      } else {
        validData = responseData.filter(item => item.timestamp > boundaryTimestamp);
      }

      if (validData.length > 0) {
        state.preloadCache[type] = validData;
        console.log(`✨ 预加载${type === 'forward' ? '历史' : '更新'}数据完成: ${validData.length} 条`);
      }
    }
  } catch (error) {
    console.error(`❌ 预加载${type === 'forward' ? '历史' : '更新'}数据失败:`, error);
  } finally {
    state.preloadStatus[type] = false;
  }
}

// 检查是否需要预加载 - 优化触发条件
function checkPreloadTrigger(visibleRange: any) {
  // 只在启用loadMore且数据已加载时进行预加载检查
  if (!props.loadMore || !state.isDataLoaded || !chartInstance.value) {
    return;
  }

  const totalDataCount = chartInstance.value.getDataList()?.length || 0;
  if (totalDataCount === 0) {
    return;
  }

  const { from, to } = visibleRange;
  const visibleCount = to - from;
  const preloadThreshold = Math.max(Math.min(visibleCount * 0.2, 30), 10); // 预加载阈值：在10-30之间

  console.log('🔍 预加载检查:', {
    from,
    to,
    totalDataCount,
    visibleCount,
    preloadThreshold,
    forwardStatus: state.preloadStatus.forward,
    backwardStatus: state.preloadStatus.backward,
    hasForwardCache: Boolean(state.preloadCache.forward),
    hasBackwardCache: Boolean(state.preloadCache.backward)
  });

  // 检查是否接近左边界（需要预加载历史数据）
  if (from <= preloadThreshold && !state.preloadStatus.forward && !state.preloadCache.forward) {
    const dataList = chartInstance.value.getDataList();
    if (dataList && dataList.length > 0) {
      const boundaryData = dataList[0]; // 最早的数据
      console.log('🚀 触发历史数据预加载, boundary:', new Date(boundaryData.timestamp).toLocaleString());
      preloadData('forward', boundaryData);
    }
  }

  // 检查是否接近右边界（需要预加载更新数据）
  if (to >= totalDataCount - preloadThreshold && !state.preloadStatus.backward && !state.preloadCache.backward) {
    const dataList = chartInstance.value.getDataList();
    if (dataList && dataList.length > 0) {
      const boundaryData = dataList[dataList.length - 1]; // 最新的数据
      console.log('🚀 触发更新数据预加载, boundary:', new Date(boundaryData.timestamp).toLocaleString());
      preloadData('backward', boundaryData);
    }
  }
}

// 处理API响应数据
function processApiResponse(response: any): KLineDataItem[] {
  try {
    let data: any[] = [];

    // 处理不同的响应格式
    if (Array.isArray(response)) {
      // 直接返回数组
      data = response;
    } else if (response && typeof response === 'object') {
      // 处理嵌套的响应格式（如OKX等交易所格式）
      if (response.data && typeof response.data === 'object') {
        // 检查 response.data.list（常见格式）
        if (Array.isArray(response.data.list)) {
          data = response.data.list;
        }
        // 检查 response.data.data（双重嵌套）
        else if (Array.isArray(response.data.data)) {
          data = response.data.data;
        }
        // 检查 response.data 本身是否是数组
        else if (Array.isArray(response.data)) {
          data = response.data;
        }
      }
      // 检查其他常见的数据字段
      else if (Array.isArray(response.result)) {
        data = response.result;
      } else if (Array.isArray(response.items)) {
        data = response.items;
      } else if (Array.isArray(response.list)) {
        data = response.list;
      } else {
        throw new TypeError('无法解析响应数据格式');
      }
    } else {
      throw new Error('无效的响应数据格式');
    }

    if (!Array.isArray(data) || data.length === 0) {
      console.warn('⚠️ API返回空数据');
      return [];
    }

    // 转换为标准K线数据格式
    // eslint-disable-next-line complexity
    const klineData = data.map((item, index) => {
      // 支持多种数据格式
      if (Array.isArray(item)) {
        // 数组格式: [timestamp, open, high, low, close, volume]
        return {
          timestamp: Number(item[0]),
          open: Number(item[1]),
          high: Number(item[2]),
          low: Number(item[3]),
          close: Number(item[4]),
          volume: item[5] ? Number(item[5]) : 0
        };
      } else if (item && typeof item === 'object') {
        // 对象格式: 支持多种字段命名方式
        const timestamp = Number(
          item.timestamp || item.time || item.ts || item.t || item.openTime || item.open_time || item.kline_start_time
        );

        const open = Number(item.open || item.o || item.openPrice || item.open_price);

        const high = Number(item.high || item.h || item.highPrice || item.high_price);

        const low = Number(item.low || item.l || item.lowPrice || item.low_price);

        const close = Number(item.close || item.c || item.closePrice || item.close_price);

        const volume = Number(
          item.volume ||
            item.vol ||
            item.v ||
            item.baseVolume ||
            item.base_volume ||
            item.volumeCcy ||
            item.volume_ccy ||
            0
        );

        return {
          timestamp,
          open,
          high,
          low,
          close,
          volume
        };
      }
      throw new Error(`第${index}条数据格式无效`);
    });

    // 数据验证
    const validData = klineData.filter(item => {
      const isValid =
        !Number.isNaN(item.timestamp) &&
        !Number.isNaN(item.open) &&
        !Number.isNaN(item.high) &&
        !Number.isNaN(item.low) &&
        !Number.isNaN(item.close);
      if (!isValid) {
        console.warn('⚠️ 过滤无效数据:', item);
      }
      return isValid;
    });

    // 按时间戳排序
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
  // 等待DOM更新完成
  await nextTick();

  if (!chartContainer.value) {
    console.error('❌ Chart container not found');
    return;
  }

  try {
    console.log('🚀 Initializing MyKLineChartV9, version:', version());

    // 合并默认配置和用户配置
    const mergedOptions = { ...DEFAULT_OPTIONS, ...props.options };

    // 初始化配置
    const initOptions: any = {
      locale: mergedOptions.locale,
      timezone: mergedOptions.timezone,
      thousandsSeparator: mergedOptions.thousandsSeparator,
      decimalFoldThreshold: mergedOptions.decimalFoldThreshold
    };

    // 设置样式主题
    if (mergedOptions.theme) {
      initOptions.styles = mergedOptions.theme;
    }

    // 创建图表实例 - 使用DOM元素
    const chart = init(chartContainer.value, initOptions);

    if (!chart) {
      throw new Error('Failed to initialize chart: init returned null');
    }

    chartInstance.value = chart;

    // 设置图表样式配置，减少X轴下方留白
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
        size: 25, // 进一步减小X轴区域高度（从35减少到25）
        axisLine: {
          show: true,
          color: '#E6E8EB',
          size: 1
        },
        tickText: {
          show: true,
          color: '#76808F',
          size: 10,
          family: 'Helvetica Neue',
          weight: 'normal',
          marginStart: 1, // 减小左边距
          marginEnd: 1 // 减小右边距
        },
        tickLine: {
          show: true,
          size: 1,
          length: 2, // 减小刻度线长度
          color: '#E6E8EB'
        }
      },
      yAxis: {
        show: true,
        size: 60,
        position: 'right',
        type: 'normal',
        inside: false,
        reverse: false,
        axisLine: {
          show: true,
          color: '#E6E8EB',
          size: 1
        },
        tickText: {
          show: true,
          color: '#76808F',
          size: 10,
          family: 'Helvetica Neue',
          weight: 'normal',
          marginStart: 6,
          marginEnd: 6
        },
        tickLine: {
          show: true,
          size: 1,
          length: 3,
          color: '#E6E8EB'
        }
      }
    });

    state.isInitialized = true;

    console.log('✅ Chart initialized successfully');
    emit('chartReady', chart);

    // 应用配置
    await applyChartOptions();

    // 订阅事件
    subscribeEvents();

    // 加载数据 - 优先使用API数据，然后是直接传入的数据
    if (props.reqApi && props.reqParam) {
      // 从API加载数据
      try {
        const apiData = await fetchApiData('initChart');
        if (apiData && apiData.length > 0) {
          await loadData(apiData);
        }
      } catch (error) {
        console.error('❌ API数据加载失败:', error);
        // API失败时，如果有直接传入的数据则使用直接数据
        if (props.data && props.data.length > 0) {
          await loadData(props.data);
        }
      }
    } else if (props.data && props.data.length > 0) {
      // 使用直接传入的数据
      await loadData(props.data);
    }

    // 创建指标
    if (props.indicators && props.indicators.length > 0) {
      await createIndicators();
    }

    // 创建覆盖物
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
  const options = { ...DEFAULT_OPTIONS, ...props.options };

  // 设置精度 - 使用合并后的默认值
  chart.setPriceVolumePrecision(options.pricePrecision, options.volumePrecision);

  // 设置交互 - 始终应用配置
  chart.setZoomEnabled(options.zoomEnabled);
  chart.setScrollEnabled(options.scrollEnabled);

  // 设置布局 - 应用所有配置
  chart.setOffsetRightDistance(options.offsetRightDistance);

  if (options.maxOffsetLeftDistance !== undefined) {
    chart.setMaxOffsetLeftDistance(options.maxOffsetLeftDistance);
  }

  if (options.maxOffsetRightDistance !== undefined) {
    chart.setMaxOffsetRightDistance(options.maxOffsetRightDistance);
  }

  chart.setBarSpace(options.barSpace);
  chart.setLeftMinVisibleBarCount(options.leftMinVisibleBarCount);
  chart.setRightMinVisibleBarCount(options.rightMinVisibleBarCount);

  // 设置时区
  if (options.timezone) {
    chart.setTimezone(options.timezone);
  }
}

// 加载数据
async function loadData(data: KLineDataItem[] | any[]) {
  if (!chartInstance.value || !data || data.length === 0) return;

  try {
    console.log('📊 Loading data, count:', data.length);

    // 检查数据是否已经是转换后的格式
    const isTransformed = data.length > 0 && typeof data[0] === 'object' && 'timestamp' in data[0];

    let processedData: KLineDataItem[];

    if (isTransformed) {
      // 数据已经转换过，直接使用
      processedData = data as KLineDataItem[];
      console.log('📊 Using pre-transformed data');
    } else {
      // 原始数据，需要验证和转换
      console.log('📊 Processing raw data...');

      // 数据验证
      const validation = validateKLineData(data);
      if (!validation.isValid) {
        console.error('❌ K-line data validation failed:', validation.errors);
        throw new Error('K线数据格式验证失败');
      }

      // 数据转换
      processedData = transformKLineData(data);

      // 打印统计信息
      const stats = calculateKLineStats(processedData);
      console.log('📊 K-line data stats:', stats);
    }

    // 应用数据到图表
    // 初始加载时，如果启用了loadMore功能，则表示可能有更多数据可以加载
    // 但这会在setLoadDataCallback中处理，这里设置为true启用加载机制
    chartInstance.value.applyNewData(processedData, props.loadMore);
    state.isDataLoaded = true;
    emit('dataLoaded', processedData);
    console.log('✅ Data loaded successfully');
  } catch (error) {
    console.error('❌ Failed to load data:', error);
    throw error;
  }
}

// 更新数据
function updateData(data: KLineDataItem) {
  if (!chartInstance.value) return;

  try {
    chartInstance.value.updateData(data);
  } catch (error) {
    console.error('❌ Failed to update data:', error);
  }
}

// 创建指标
async function createIndicators() {
  if (!chartInstance.value || !props.indicators) return;

  for (const indicator of props.indicators) {
    try {
      console.log(`📊 正在创建指标: ${indicator.name}`, {
        hasPaneOptions: Boolean(indicator.paneOptions),
        paneOptions: indicator.paneOptions,
        calcParams: indicator.calcParams,
        series: (indicator as any).series,
        expectedPane: indicator.paneOptions ? '副图(新面板)' : '主图(candle_pane)'
      });

      const paneId = chartInstance.value.createIndicator(indicator.name, false, indicator.paneOptions || null);

      if (paneId) {
        state.currentIndicators.set(indicator.name, paneId);
        emit('indicatorCreated', { name: indicator.name, paneId });
        console.log(`✅ 指标创建成功: ${indicator.name} -> ${paneId}`, {
          isMainPane: paneId === 'candle_pane',
          paneType: paneId === 'candle_pane' ? '主图面板' : '副图面板',
          paneId
        });
      } else {
        console.warn(`⚠️ 指标创建失败: ${indicator.name} - paneId 为空`);
      }

      // 覆盖指标配置
      if (
        indicator.shortName ||
        indicator.precision !== undefined ||
        indicator.calcParams ||
        indicator.visible !== undefined
      ) {
        const override: any = { name: indicator.name };
        if (indicator.shortName) override.shortName = indicator.shortName;
        if (indicator.precision !== undefined) override.precision = indicator.precision;
        if (indicator.calcParams) override.calcParams = indicator.calcParams;
        if (indicator.visible !== undefined) override.visible = indicator.visible;

        chartInstance.value.overrideIndicator(override, paneId);
        console.log(`🔧 指标配置覆盖: ${indicator.name}`, override);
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
        console.log('✅ Overlay created:', overlay.name, 'id:', overlayId);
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
  const events = props.events;

  // 数据就绪事件
  if (events.onDataReady) {
    chart.subscribeAction('onDataReady', events.onDataReady);
  }

  // 缩放事件
  if (events.onZoom) {
    chart.subscribeAction('onZoom', data => {
      events.onZoom?.(data);
      emit('zoom', data);
    });
  }

  // 滚动事件
  if (events.onScroll) {
    chart.subscribeAction('onScroll', data => {
      events.onScroll?.(data);
      emit('scroll', data);
    });
  }

  // 可见范围变化事件 - 预加载触发点
  chart.subscribeAction('onVisibleRangeChange', (data: any) => {
    // 用户提供的事件处理
    if (events.onVisibleRangeChange) {
      events.onVisibleRangeChange(data);
    }

    // 更新状态
    state.visibleRange = chart.getVisibleRange();

    // 🚀 检查是否需要预加载数据（仅在启用loadMore且数据已加载时）
    if (props.loadMore && state.isDataLoaded) {
      checkPreloadTrigger(state.visibleRange);
    }
  });

  // 十字光标变化事件
  if (events.onCrosshairChange) {
    chart.subscribeAction('onCrosshairChange', data => {
      events.onCrosshairChange?.(data);
      emit('crosshairChange', data);
    });
  }

  // 蜡烛点击事件
  if (events.onCandleBarClick) {
    chart.subscribeAction('onCandleBarClick', data => {
      events.onCandleBarClick?.(data);
      emit('candleClick', data);
    });
  }

  // 提示图标点击事件
  if (events.onTooltipIconClick) {
    chart.subscribeAction('onTooltipIconClick', events.onTooltipIconClick);
  }

  // 面板拖拽事件
  if (events.onPaneDrag) {
    chart.subscribeAction('onPaneDrag', events.onPaneDrag);
  }

  // 设置加载更多数据回调
  if (props.loadMore) {
    chart.setLoadDataCallback(params => {
      handleLoadMoreData(params);
    });
  }
}

// 处理加载更多数据的内部逻辑
async function handleLoadMoreData(params: any) {
  console.log('📈 组件内部处理加载更多数据:', {
    type: params.type,
    hasCallback: Boolean(params.callback),
    hasData: Boolean(params.data),
    boundaryData: params.data
  });

  // 如果没有提供API接口，则发射事件给父组件处理（向后兼容）
  if (!props.reqApi || !props.reqParam) {
    console.log('⚠️ 未提供API接口，发射loadMoreData事件给父组件');
    emit('loadMoreData', params);
    return;
  }

  // 确保callback存在
  if (!params.callback || typeof params.callback !== 'function') {
    console.error('❌ loadMoreData回调函数无效');
    return;
  }

  // 确保有边界数据
  if (!params.data || !params.data.timestamp) {
    console.error('❌ 缺少边界数据，无法构建API请求参数');
    params.callback([], false);
    return;
  }

  // 🚀 新逻辑：优先检查预加载缓存
  const cacheType = params.type as 'forward' | 'backward';
  if (state.preloadCache[cacheType]) {
    console.log(`⚡ 使用预加载缓存数据: ${state.preloadCache[cacheType]!.length} 条`);
    const cachedData = state.preloadCache[cacheType]!;

    // 清空缓存，因为已经使用了
    state.preloadCache[cacheType] = null;

    // 立即返回缓存数据，避免留白
    params.callback(cachedData, true);

    // 立即触发下一次预加载
    if (cachedData.length > 0) {
      const newBoundaryData = cacheType === 'forward' ? cachedData[0] : cachedData[cachedData.length - 1];
      setTimeout(() => preloadData(cacheType, newBoundaryData), 100);
    }

    return;
  }

  try {
    const boundaryTimestamp = params.data.timestamp;
    console.log('🔄 构建数据请求参数...', {
      type: params.type,
      boundaryTimestamp,
      boundaryTime: new Date(boundaryTimestamp).toLocaleString()
    });

    // 根据type参数选择正确的API参数
    let apiParams;
    if (params.type === 'forward') {
      // 往前加载（历史数据）- 使用after参数
      if (props.reqParam && typeof props.reqParam === 'object' && props.reqParam.exchangeCode) {
        // 新的参数格式: { exchangeCode, symbol, timeframe, limit }
        apiParams = {
          ...props.reqParam,
          after: boundaryTimestamp.toString()
        };
      } else {
        // 其他格式
        apiParams = {
          ...props.reqParam,
          after: boundaryTimestamp.toString()
        };
      }
      console.log('📈 加载历史数据 (forward):', apiParams);
    } else if (params.type === 'backward') {
      // 往后加载（更新数据）- 使用before参数
      if (props.reqParam && typeof props.reqParam === 'object' && props.reqParam.exchangeCode) {
        // 新的参数格式: { exchangeCode, symbol, timeframe, limit }
        apiParams = {
          ...props.reqParam,
          before: boundaryTimestamp.toString()
        };
      } else {
        // 其他格式
        apiParams = {
          ...props.reqParam,
          before: boundaryTimestamp.toString()
        };
      }
      console.log('📈 加载更新数据 (backward):', apiParams);
    } else {
      console.error('❌ 未知的加载类型:', params.type);
      params.callback([], false);
      return;
    }

    // 调用API获取数据
    let apiResponse;
    if (apiParams.exchangeCode) {
      // 支持新的参数格式: { exchangeCode, symbol, timeframe, limit, after?, before? }
      const { exchangeCode, symbol, timeframe, limit, after, before } = apiParams;

      // 使用buildKLineParams构建正确的API参数
      const klineParams = buildKLineParams(exchangeCode, {
        symbol,
        timeframe,
        limit,
        ...(after && { after }),
        ...(before && { before })
      });

      console.log('🔧 loadMoreData构建的K线参数:', klineParams);
      apiResponse = await props.reqApi(exchangeCode, klineParams);
    } else {
      // 其他格式调用
      apiResponse = await props.reqApi(apiParams);
    }

    // 处理API响应
    const responseData = processApiResponse(apiResponse);

    if (responseData && responseData.length > 0) {
      console.log(`✅ 获取到 ${responseData.length} 条${params.type === 'forward' ? '历史' : '更新'}数据`);

      // 根据加载类型进行数据过滤
      let validData;
      if (params.type === 'forward') {
        // 前向加载：过滤出比边界时间戳更早的数据
        validData = responseData.filter(item => item.timestamp < boundaryTimestamp);
        console.log(
          `🔍 历史数据过滤: ${responseData.length} → ${validData.length} (< ${new Date(boundaryTimestamp).toLocaleString()})`
        );
      } else {
        // 后向加载：过滤出比边界时间戳更新的数据
        validData = responseData.filter(item => item.timestamp > boundaryTimestamp);
        console.log(
          `🔍 更新数据过滤: ${responseData.length} → ${validData.length} (> ${new Date(boundaryTimestamp).toLocaleString()})`
        );
      }

      if (validData.length > 0) {
        console.log(`📊 有效${params.type === 'forward' ? '历史' : '更新'}数据 ${validData.length} 条`);
        params.callback(validData, true); // 有数据，可能还有更多
      } else {
        console.log(`📭 没有有效的${params.type === 'forward' ? '历史' : '更新'}数据`);
        params.callback([], false); // 没有有效数据，停止加载
      }
    } else {
      console.log('📭 API返回空数据，停止加载');
      params.callback([], false);
    }
  } catch (error: any) {
    console.error('❌ 加载数据失败:', error);
    params.callback([], false);
  }
}

// 调整图表大小
function resize() {
  if (chartInstance.value && state.isInitialized) {
    chartInstance.value.resize();
  }
}

// 创建指标方法 - 按照官方API规范优化
function createIndicator(config: IndicatorConfig) {
  console.log(`🎯 核心图表组件createIndicator被调用: ${config.name}`, {
    config,
    hasPaneOptions: Boolean(config.paneOptions),
    chartInstanceExists: Boolean(chartInstance.value)
  });

  if (!chartInstance.value) {
    console.error(`❌ 图表实例不存在，无法创建指标: ${config.name}`);
    return null;
  }

  try {
    let paneId: string | null = null;

    // 根据官方API：对于主图指标，明确指定在candle_pane创建并启用叠加模式
    if (!config.paneOptions) {
      // 主图指标：使用叠加模式(isStack=true)在 candle_pane 创建，支持多指标同时显示
      console.log(`🎯 主图指标${config.name}：在candle_pane创建（叠加模式）`);
      paneId = chartInstance.value.createIndicator(config.name, true, { id: 'candle_pane' });
    } else {
      // 副图指标：不使用叠加模式(isStack=false)，创建独立面板
      console.log(`🎯 副图指标${config.name}：创建新面板`);
      paneId = chartInstance.value.createIndicator(config.name, false, config.paneOptions);
    }

    console.log(`📊 createIndicator API调用结果: ${config.name}`, {
      targetPane: config.paneOptions ? '新面板' : '{ id: "candle_pane" }',
      stackMode: config.paneOptions ? 'false' : 'true (叠加模式)',
      returnedPaneId: paneId,
      isMainPane: paneId === 'candle_pane',
      paneType: paneId === 'candle_pane' ? '主图面板(叠加)' : '副图面板'
    });

    if (paneId) {
      // 保存指标到状态管理
      state.currentIndicators.set(config.name, paneId);

      // 使用overrideIndicator覆盖指标属性（官方推荐做法）
      if (config.calcParams || config.shortName || config.precision !== undefined || config.visible !== undefined) {
        const overrideConfig: any = { name: config.name };

        if (config.calcParams) overrideConfig.calcParams = config.calcParams;
        if (config.shortName) overrideConfig.shortName = config.shortName;
        if (config.precision !== undefined) overrideConfig.precision = config.precision;
        if (config.visible !== undefined) overrideConfig.visible = config.visible;

        console.log(`🔧 使用overrideIndicator覆盖属性: ${config.name}`, {
          paneId,
          overrideConfig
        });

        chartInstance.value.overrideIndicator(overrideConfig, paneId);
      }

      return paneId;
    }
    console.warn(`⚠️ createIndicator返回空paneId: ${config.name}`);
    return null;
  } catch (error) {
    console.error(`❌ 创建指标失败: ${config.name}`, error);
    return null;
  }
}

// 移除指标方法
function removeIndicator(name: string) {
  const paneId = state.currentIndicators.get(name);
  if (chartInstance.value && paneId) {
    chartInstance.value.removeIndicator(paneId, name);
    state.currentIndicators.delete(name);
  }
}

// 创建覆盖物方法
function createOverlay(config: OverlayConfig) {
  if (chartInstance.value) {
    const overlayId = chartInstance.value.createOverlay(config);
    if (overlayId) {
      state.currentOverlays.add(overlayId);
      return overlayId;
    }
  }
  return null;
}

// 移除覆盖物方法
function removeOverlay(id: string) {
  if (chartInstance.value && state.currentOverlays.has(id)) {
    chartInstance.value.removeOverlay(id);
    state.currentOverlays.delete(id);
  }
}

// 导航方法
function scrollByDistance(distance: number, animationDuration?: number) {
  chartInstance.value?.scrollByDistance(distance, animationDuration);
}

function scrollToRealTime(animationDuration?: number) {
  chartInstance.value?.scrollToRealTime(animationDuration);
}

function scrollToDataIndex(dataIndex: number, animationDuration?: number) {
  chartInstance.value?.scrollToDataIndex(dataIndex, animationDuration);
}

function scrollToTimestamp(timestamp: number, animationDuration?: number) {
  chartInstance.value?.scrollToTimestamp(timestamp, animationDuration);
}

// 缩放方法
function zoomAtCoordinate(scale: number, coordinate?: { x: number; y: number }, animationDuration?: number) {
  chartInstance.value?.zoomAtCoordinate(scale, coordinate, animationDuration);
}

function zoomAtDataIndex(scale: number, dataIndex: number, animationDuration?: number) {
  chartInstance.value?.zoomAtDataIndex(scale, dataIndex, animationDuration);
}

// 获取数据
function getDataList() {
  return chartInstance.value?.getDataList() || [];
}

function getVisibleRange() {
  return chartInstance.value?.getVisibleRange() || state.visibleRange;
}

// 图片导出
function getConvertPictureUrl(includeOverlay?: boolean, type?: string, backgroundColor?: string) {
  return chartInstance.value?.getConvertPictureUrl(includeOverlay, type, backgroundColor) || '';
}

// 监听数据变化
watch(
  () => props.data,
  newData => {
    if (newData && newData.length > 0 && state.isInitialized) {
      loadData(newData);
    }
  }
);

// 监听配置变化
watch(
  () => props.options,
  () => {
    if (state.isInitialized) {
      applyChartOptions();
    }
  }
);

// 监听API参数变化
watch(
  () => [props.reqApi, props.reqParam],
  async ([newReqApi, newReqParam]) => {
    // 检查是否是有效的API参数
    const hasValidParams = newReqApi && newReqParam;

    // 如果图表还未初始化，等待初始化完成
    // initChart会处理初始数据加载，这里不需要重复处理
    if (!state.isInitialized) {
      return;
    }

    // 图表已初始化，立即处理API参数变化
    if (!hasValidParams) return;

    try {
      const apiData = await fetchApiData('watch');
      if (apiData && apiData.length > 0) {
        await loadData(apiData);
      }
    } catch (error) {
      console.error('❌ API参数变化时数据加载失败:', error);
    }
  },
  { deep: true, immediate: false } // 改为false，避免初始化时重复加载
);

// 自动调整大小
let resizeObserver: ResizeObserver | null = null;

onMounted(async () => {
  // 重要：清理之前的状态，确保组件从干净状态开始
  state.isInitialized = false;
  state.isDataLoaded = false;
  state.isLoadingData = false;
  state.currentIndicators.clear();
  state.currentOverlays.clear();
  // 清理预加载缓存
  state.preloadCache.forward = null;
  state.preloadCache.backward = null;
  state.preloadStatus.forward = false;
  state.preloadStatus.backward = false;

  await nextTick();
  await initChart();

  // 设置自动调整大小
  if (props.autoResize && chartContainer.value) {
    resizeObserver = new ResizeObserver(() => {
      resize();
    });
    resizeObserver.observe(chartContainer.value);
  }

  console.log('✅ KLineChartV9 组件初始化完成');
});

onUnmounted(() => {
  if (chartInstance.value) {
    // 取消所有事件订阅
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

    // 销毁图表
    dispose(chartInstance.value);
    chartInstance.value = undefined;
  }

  // 清理ResizeObserver
  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }

  // 重置状态
  state.isInitialized = false;
  state.isDataLoaded = false;
  state.isLoadingData = false;
  state.currentIndicators.clear();
  state.currentOverlays.clear();
  state.visibleRange = { from: 0, to: 0, realFrom: 0, realTo: 0 };
  // 清理预加载缓存
  state.preloadCache.forward = null;
  state.preloadCache.backward = null;
  state.preloadStatus.forward = false;
  state.preloadStatus.backward = false;
});

// 暴露方法给父组件
defineExpose({
  // 图表实例和状态
  chartInstance,
  state,

  // 基础操作方法
  resize,
  loadData,
  updateData,
  fetchApiData,

  // 指标操作
  createIndicator,
  removeIndicator,

  // 覆盖物操作
  createOverlay,
  removeOverlay,

  // 导航方法
  scrollByDistance,
  scrollToRealTime,
  scrollToDataIndex,
  scrollToTimestamp,

  // 缩放方法
  zoomAtCoordinate,
  zoomAtDataIndex,

  // 获取信息
  getDataList,
  getVisibleRange,

  // 图片导出
  getConvertPictureUrl
});
</script>

<template>
  <div class="my-kline-chart-v9">
    <div ref="chartContainer" class="chart-container" :style="chartStyle" />
  </div>
</template>

<style scoped>
.my-kline-chart-v9 {
  width: 100%;
  height: 100%;
}

.chart-container {
  background-color: #ffffff;
  border-radius: 4px;
  overflow: hidden;
}

/* 暗色主题适配 */
:global(.dark) .chart-container {
  background-color: #2d2d2d;
}
</style>
