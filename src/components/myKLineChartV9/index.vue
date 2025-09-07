<!--
  MyKLineChartV9 容器组件
  集成 KLineChartV9、PeriodSelector、IndicatorPanel 三个子组件
  实现逻辑分离和统一的对外接口
  
  关于组件显示控制的重要说明：
  - 容器层使用 v-if 控制组件的挂载/卸载 (showPeriodSelector, showIndicatorPanel)
  - 子组件内部使用 v-if 控制显示/隐藏 (isShow)
  - 这样设计的好处：
    1. showPeriodSelector=false 时，PeriodSelector 完全不会挂载，节省性能
    2. showPeriodSelector=true 但 isShow=false 时，组件不会渲染，持久化逻辑不执行
    3. 只有当 isShow=true 时才挂载子组件，加载持久化配置
    4. 隐藏时使用默认配置，避免不必要的存储操作和性能开销
-->
<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, readonly, ref, watch } from 'vue';
import KLineChartV9 from './KLineChartV9.vue';
import PeriodSelector from './PeriodSelector.vue';
import IndicatorPanel from './IndicatorPanel.vue';

// 重新导出类型
import type {
  ChartEvents,
  IndicatorConfig,
  KLineDataItem,
  LoadDataParams,
  MyKLineChartInstance,
  MyKLineChartOptions,
  OverlayConfig
} from './types';
import { DEFAULT_OPTIONS } from './types';

defineOptions({
  name: 'MyKLineChartV9'
});

// Props 定义 - 与原组件保持兼容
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
  /** 是否显示指标面板 */
  showIndicatorPanel?: boolean;
  /** 是否显示时间周期选择器 */
  showPeriodSelector?: boolean;
  /** 是否启用持久化 */
  enablePersistence?: boolean;
  /** 初始时间周期 */
  initialPeriod?: string;
  /** 可用时间周期选项 */
  periodOptions?: Array<{
    label: string;
    value: string;
    type: string;
    span: number;
  }>;
  /** 组件可见性（用于模态框等场景的生命周期管理） */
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
  events: () => ({}),
  autoResize: true,
  showIndicatorPanel: true,
  showPeriodSelector: true,
  enablePersistence: true,
  initialPeriod: '1d',
  visible: true, // 默认可见
  periodOptions: () => [
    { label: '1分钟', value: '1m', type: 'minute', span: 1 },
    { label: '5分钟', value: '5m', type: 'minute', span: 5 },
    { label: '15分钟', value: '15m', type: 'minute', span: 15 },
    { label: '30分钟', value: '30m', type: 'minute', span: 30 },
    { label: '1小时', value: '1h', type: 'hour', span: 1 },
    { label: '4小时', value: '4h', type: 'hour', span: 4 },
    { label: '1天', value: '1d', type: 'day', span: 1 },
    { label: '1周', value: '1w', type: 'week', span: 1 },
    { label: '1月', value: '1M', type: 'month', span: 1 }
  ]
});

// Emits 定义 - 与原组件保持兼容
const emit = defineEmits<{
  // 原有图表事件
  chartReady: [chart: any];
  dataLoaded: [data: KLineDataItem[]];
  loadMoreData: [params: LoadDataParams];
  indicatorCreated: [info: { name: string; paneId: string }];
  overlayCreated: [info: { name: string; id: string }];
  zoom: [data: any];
  scroll: [data: any];
  crosshairChange: [data: any];
  candleClick: [data: any];

  // 新增容器级别事件
  periodChange: [period: string];
  periodLoaded: [period: string];  // 新增：周期加载完成事件
  themeChange: [theme: string];
  chartTypeChange: [type: string];
  styleChange: [style: string, enabled: boolean];
  chartAction: [action: string];
  indicatorToggle: [name: string, enabled: boolean];
  indicatorTabSwitch: [tab: 'main' | 'sub'];
  configChange: [config: any];
  
  // 可见性相关事件
  visibilityChange: [visible: boolean, period: string]; // 可见性变化时通知业务页面需要加载数据
  chartDispose: []; // 图表销毁事件
}>();

// 组件引用
const chartRef = ref<MyKLineChartInstance>();

// 容器状态管理
const containerState = reactive({
  currentTheme: 'dark',
  currentChartType: 'candle_solid',
  isInitialized: false
});

// 时间周期状态
const currentPeriod = ref(props.initialPeriod);

// 指标状态
const indicatorTab = ref<'main' | 'sub'>('main');
const enabledIndicators = ref<Record<string, boolean>>({});

// 主图和副图指标列表
const mainChartIndicators = ['MA', 'EMA', 'BOLL', 'SAR', 'VWAP'];
const subChartIndicators = ['VOL', 'MACD', 'RSI', 'KDJ', 'CCI', 'WR', 'ATR'];

// 合并图表配置
const mergedOptions = computed(() => {
  const baseOptions = { ...DEFAULT_OPTIONS, ...props.options };

  // 应用主题配置
  if (containerState.currentTheme === 'dark') {
    baseOptions.theme = 'dark';
  } else {
    baseOptions.theme = 'light';
  }

  return baseOptions;
});

// === 时间周期相关事件处理 ===
const handlePeriodChange = async (period: string) => {
  console.log('📅 周期切换:', period);
  currentPeriod.value = period;
  
  // 如果配置了DataLoader，则调用静默加载
  if (mergedOptions.value.dataLoader?.loadDataSilently) {
    try {
      console.log('🔄 调用DataLoader静默加载新周期数据...');
      const newData = await mergedOptions.value.dataLoader.loadDataSilently(period);
      if (newData && newData.length > 0) {
        console.log(`✅ 静默加载完成，更新图表数据: ${newData.length}条`);
        // 直接更新图表数据，无需loading状态
        await loadData(newData);
      }
    } catch (error) {
      console.error('❌ 静默加载数据失败:', error);
    }
  }
  
  emit('periodChange', period);
};

const handlePeriodLoaded = async (period: string) => {
  // 周期加载完成，同步状态并发出loaded事件（区别于change事件）
  console.log('📅 周期加载完成，同步状态:', period);
  currentPeriod.value = period;
  
  // 如果配置了DataLoader，则调用同步加载（显示loading状态）
  if (mergedOptions.value.dataLoader?.loadData) {
    try {
      console.log('🔄 调用DataLoader同步加载周期数据...');
      const newData = await mergedOptions.value.dataLoader.loadData(period);
      if (newData && newData.length > 0) {
        console.log(`✅ 同步加载完成，更新图表数据: ${newData.length}条`);
        await loadData(newData);
      }
    } catch (error) {
      console.error('❌ 同步加载数据失败:', error);
    }
  }
  
  emit('periodLoaded', period); // 使用不同的事件名
};

// === 主题和样式相关事件处理 ===
const handleThemeChange = (theme: string) => {
  containerState.currentTheme = theme;
  emit('themeChange', theme);

  // 应用主题到图表
  if (chartRef.value?.chartInstance) {
    // 这里可以添加主题切换的具体逻辑
    console.log(`🎨 切换图表主题到: ${theme}`);
  }
};

const handleChartTypeChange = (type: string) => {
  containerState.currentChartType = type;
  emit('chartTypeChange', type);

  // 应用图表类型到图表
  if (chartRef.value?.chartInstance) {
    // 这里可以添加图表类型切换的具体逻辑
    console.log(`📊 切换图表类型到: ${type}`);
  }
};

const handleStyleChange = (style: string, enabled: boolean) => {
  emit('styleChange', style, enabled);

  // 应用样式变更到图表
  if (chartRef.value?.chartInstance) {
    console.log(`🎨 样式变更: ${style} = ${enabled}`);
  }
};

const handleChartAction = (action: string) => {
  emit('chartAction', action);

  // 处理图表操作
  if (chartRef.value?.chartInstance) {
    const chart = chartRef.value.chartInstance;

    switch (action) {
      case 'resetZoom':
        // 重置缩放逻辑
        console.log('🔄 重置缩放');
        break;
      case 'scrollToLatest':
        chartRef.value.scrollToRealTime?.();
        console.log('➡️ 滚动到最新');
        break;
      case 'reload':
        // 重新加载逻辑
        console.log('🔄 重新加载图表');
        break;
      case 'exportChart':
        const imageUrl = chartRef.value.getConvertPictureUrl?.(true, 'png');
        if (imageUrl) {
          // 下载图片
          const link = document.createElement('a');
          link.download = `kline-chart-${Date.now()}.png`;
          link.href = imageUrl;
          link.click();
          console.log('📷 导出图表完成');
        }
        break;
      default:
        console.log(`🎬 执行图表操作: ${action}`);
    }
  }
};

const handleConfigLoaded = (config: any) => {
  // 应用加载的配置
  if (config.theme) {
    containerState.currentTheme = config.theme;
  }
  if (config.chartType) {
    containerState.currentChartType = config.chartType;
  }

  emit('configChange', config);
};

// === 指标相关事件处理 ===
const handleIndicatorTabSwitch = (tab: 'main' | 'sub') => {
  indicatorTab.value = tab;
  emit('indicatorTabSwitch', tab);
};

const handleIndicatorCreate = (config: IndicatorConfig) => {
  console.log(`🎯 容器组件接收到指标创建请求: ${config.name}`, {
    config,
    hasPaneOptions: !!config.paneOptions
  });
  
  // 通过图表组件创建指标
  const paneId = chartRef.value?.createIndicator?.(config);
  if (paneId) {
    console.log(`✅ 容器组件指标创建成功: ${config.name} -> ${paneId}`);
  } else {
    console.error(`❌ 容器组件指标创建失败: ${config.name}`);
  }
};

const handleIndicatorRemove = (name: string) => {
  // 通过图表组件删除指标
  chartRef.value?.removeIndicator?.(name);
  console.log(`🗑️ 指标删除: ${name}`);
};

const handleIndicatorToggle = (name: string, enabled: boolean) => {
  enabledIndicators.value[name] = enabled;
  emit('indicatorToggle', name, enabled);
};

const handleIndicatorsChanged = (indicators: Record<string, boolean>) => {
  enabledIndicators.value = { ...indicators };
};

const handleIndicatorsLoaded = (indicators: Record<string, boolean>) => {
  enabledIndicators.value = { ...indicators };
};

// === 图表核心事件转发 ===
const handleChartReady = (chart: any) => {
  containerState.isInitialized = true;
  emit('chartReady', chart);
};

const handleDataLoaded = (data: KLineDataItem[]) => {
  emit('dataLoaded', data);
};

const handleLoadMoreData = async (params: LoadDataParams) => {
  // 如果配置了DataLoader，优先使用DataLoader处理
  if (mergedOptions.value.dataLoader?.loadMoreData) {
    try {
      console.log('🔄 使用DataLoader加载更多历史数据...');
      // 从params中获取必要信息
      const timestamp = params.data ? (params.data[0] || params.data.timestamp) : 0;
      const period = currentPeriod.value || '1d';
      
      const moreData = await mergedOptions.value.dataLoader.loadMoreData(period, timestamp);
      
      // 调用callback返回数据
      const hasMore = moreData && moreData.length > 0;
      params.callback(moreData || [], hasMore);
      
      if (hasMore) {
        console.log(`✅ DataLoader加载了${moreData.length}条历史数据`);
      } else {
        console.log('⚠️ 没有更多历史数据');
      }
      
      return;
    } catch (error) {
      console.error('❌ DataLoader加载历史数据失败:', error);
      params.callback([], false);
      return;
    }
  }
  
  // 如果没有配置DataLoader，则转发事件给业务层处理
  emit('loadMoreData', params);
};

const handleIndicatorCreated = (info: { name: string; paneId: string }) => {
  emit('indicatorCreated', info);
};

const handleOverlayCreated = (info: { name: string; id: string }) => {
  emit('overlayCreated', info);
};

const handleZoom = (data: any) => {
  emit('zoom', data);
};

const handleScroll = (data: any) => {
  emit('scroll', data);
};

const handleCrosshairChange = (data: any) => {
  emit('crosshairChange', data);
};

const handleCandleClick = (data: any) => {
  emit('candleClick', data);
};

// === 对外暴露的方法 ===
const getChartInstance = () => {
  return chartRef.value?.chartInstance;
};

const getChartRef = () => {
  return chartRef.value;
};

const getCurrentPeriod = () => {
  return currentPeriod.value;
};

const getCurrentTheme = () => {
  return containerState.currentTheme;
};

const getEnabledIndicators = () => {
  return { ...enabledIndicators.value };
};

// 代理图表组件的方法
const resize = () => {
  chartRef.value?.resize?.();
};

const loadData = (data: KLineDataItem[]) => {
  return chartRef.value?.loadData?.(data);
};

const updateData = (data: KLineDataItem) => {
  return chartRef.value?.updateData?.(data);
};

const createIndicator = (config: IndicatorConfig) => {
  return chartRef.value?.createIndicator?.(config);
};

const removeIndicator = (name: string) => {
  return chartRef.value?.removeIndicator?.(name);
};

const createOverlay = (config: OverlayConfig) => {
  return chartRef.value?.createOverlay?.(config);
};

const removeOverlay = (id: string) => {
  return chartRef.value?.removeOverlay?.(id);
};

const scrollByDistance = (distance: number, animationDuration?: number) => {
  return chartRef.value?.scrollByDistance?.(distance, animationDuration);
};

const scrollToRealTime = (animationDuration?: number) => {
  return chartRef.value?.scrollToRealTime?.(animationDuration);
};

const scrollToDataIndex = (dataIndex: number, animationDuration?: number) => {
  return chartRef.value?.scrollToDataIndex?.(dataIndex, animationDuration);
};

const scrollToTimestamp = (timestamp: number, animationDuration?: number) => {
  return chartRef.value?.scrollToTimestamp?.(timestamp, animationDuration);
};

const zoomAtCoordinate = (scale: number, coordinate?: { x: number; y: number }, animationDuration?: number) => {
  return chartRef.value?.zoomAtCoordinate?.(scale, coordinate, animationDuration);
};

const zoomAtDataIndex = (scale: number, dataIndex: number, animationDuration?: number) => {
  return chartRef.value?.zoomAtDataIndex?.(scale, dataIndex, animationDuration);
};

const getDataList = () => {
  return chartRef.value?.getDataList?.() || [];
};

const getVisibleRange = () => {
  return chartRef.value?.getVisibleRange?.();
};

const getConvertPictureUrl = (includeOverlay?: boolean, type?: string, backgroundColor?: string) => {
  return chartRef.value?.getConvertPictureUrl?.(includeOverlay, type, backgroundColor) || '';
};

// === 可见性生命周期管理 ===
// 监听可见性变化，处理组件生命周期
watch(
  () => props.visible,
  async (newVisible, oldVisible) => {
    if (newVisible !== oldVisible) {
      console.log(`🔄 组件可见性变化: ${oldVisible} -> ${newVisible}`);
      
      if (newVisible) {
        // 组件变为可见时，通知业务页面需要加载数据
        await nextTick(); // 确保组件完全渲染
        const currentPeriod = getCurrentPeriod();
        console.log(`🚀 组件显示，请求加载数据，当前周期: ${currentPeriod}`);
        emit('visibilityChange', true, currentPeriod);
      } else {
        // 组件隐藏时，销毁图表实例释放资源
        console.log('❌ 组件隐藏，销毁图表实例');
        chartRef.value?.dispose?.();
        emit('chartDispose');
        emit('visibilityChange', false, getCurrentPeriod());
      }
    }
  },
  { immediate: false } // 不立即执行，只在变化时执行
);

// 暴露所有方法和属性
defineExpose({
  // 容器特有属性
  getCurrentPeriod,
  getCurrentTheme,
  getEnabledIndicators,

  // 图表组件引用
  getChartInstance,
  getChartRef,

  // 代理图表组件方法
  resize,
  loadData,
  updateData,
  createIndicator,
  removeIndicator,
  createOverlay,
  removeOverlay,
  scrollByDistance,
  scrollToRealTime,
  dispose: () => chartRef.value?.dispose?.(),
  scrollToDataIndex,
  scrollToTimestamp,
  zoomAtCoordinate,
  zoomAtDataIndex,
  getDataList,
  getVisibleRange,
  getConvertPictureUrl,

  // 容器状态（只读）
  containerState: readonly(containerState)
});
</script>

<template>
  <div class="my-kline-chart-v9-container">
    <!-- 时间周期选择器 -->
    <div v-if="showPeriodSelector" class="period-selector-wrapper">
      <PeriodSelector
        :is-show="showPeriodSelector"
        :selected-period="currentPeriod"
        :period-options="periodOptions"
        :enable-persistence="enablePersistence"
        @period-change="handlePeriodChange"
        @theme-change="handleThemeChange"
        @chart-type-change="handleChartTypeChange"
        @style-change="handleStyleChange"
        @chart-action="handleChartAction"
        @period-loaded="handlePeriodLoaded"
        @config-loaded="handleConfigLoaded"
      />
    </div>

    <!-- K线图表核心组件 -->
    <div class="kline-chart-wrapper">
      <KLineChartV9
        ref="chartRef"
        :data="data"
        :options="mergedOptions"
        :indicators="indicators"
        :overlays="overlays"
        :height="height"
        :width="width"
        :load-more="loadMore"
        :events="events"
        :auto-resize="autoResize"
        @chart-ready="handleChartReady"
        @data-loaded="handleDataLoaded"
        @load-more-data="handleLoadMoreData"
        @indicator-created="handleIndicatorCreated"
        @overlay-created="handleOverlayCreated"
        @zoom="handleZoom"
        @scroll="handleScroll"
        @crosshair-change="handleCrosshairChange"
        @candle-click="handleCandleClick"
      />
    </div>

    <!-- 指标面板 -->
    <div v-if="showIndicatorPanel" class="indicator-panel-wrapper">
      <IndicatorPanel
        :is-show="showIndicatorPanel"
        :current-tab="indicatorTab"
        :main-chart-indicators="mainChartIndicators"
        :sub-chart-indicators="subChartIndicators"
        :enable-persistence="enablePersistence"
        :enabled-indicators="enabledIndicators"
        @tab-switch="handleIndicatorTabSwitch"
        @indicator-create="handleIndicatorCreate"
        @indicator-remove="handleIndicatorRemove"
        @indicator-toggle="handleIndicatorToggle"
        @indicators-changed="handleIndicatorsChanged"
        @indicators-loaded="handleIndicatorsLoaded"
      />
    </div>
  </div>
</template>

<style scoped>
.my-kline-chart-v9-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  background: var(--bg-color, #ffffff);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

:global(.dark) .my-kline-chart-v9-container {
  background: #1a1a1a;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

/* 时间周期选择器包装 */
.period-selector-wrapper {
  flex-shrink: 0;
  height: 40px;
  border-bottom: 1px solid var(--border-color, #e5e5e5);
}

:global(.dark) .period-selector-wrapper {
  border-bottom-color: #333;
}

/* K线图表包装 */
.kline-chart-wrapper {
  flex: 1;
  min-height: 0;
  position: relative;
  overflow: hidden;
}

/* 指标面板包装 */
.indicator-panel-wrapper {
  flex-shrink: 0;
  height: 60px;
  border-top: 1px solid var(--border-color, #e5e5e5);
}

:global(.dark) .indicator-panel-wrapper {
  border-top-color: #333;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .my-kline-chart-v9-container {
    border-radius: 0;
  }

  .period-selector-wrapper {
    height: 36px;
  }

  .indicator-panel-wrapper {
    height: 50px;
  }
}

/* 加载状态 */
.my-kline-chart-v9-container:not(.initialized) {
  opacity: 0.8;
}

.my-kline-chart-v9-container.initialized {
  opacity: 1;
  transition: opacity 0.3s ease;
}
</style>
