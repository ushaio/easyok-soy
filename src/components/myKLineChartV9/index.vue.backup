<!--
  MyKLineChartV9 组件
  集成了KLineChartV9、PeriodSelector、IndicatorPanel 三个子组件
  支持配置显示/隐藏子组件

  - 通过 props 控制子组件显示/隐藏 (showPeriodSelector, showIndicatorPanel)
  - 通过 v-if 控制整体显示 (isShow)
  - 显示逻辑说明：
    1. showPeriodSelector=false 时隐藏PeriodSelector 但保持占位显示间隙
    2. showPeriodSelector=true 且 isShow=false 时隐藏整个面板但保持组件结构
    3. 当 isShow=true 时显示完整的图表面板和所有子组件
    4. 支持响应式布局和自适应调整
-->
<script setup lang="ts">
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import { computed, nextTick, onMounted, reactive, readonly, ref, watch } from 'vue';
import KLineChartV9 from './KLineChartV9.vue';
import PeriodSelector from './PeriodSelector.vue';
import IndicatorPanel from './IndicatorPanel.vue';

// 类型定义导入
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

// Props 定义 - 组件配置参数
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
  /** 事件处理器 */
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
  /** 组件是否可见，控制整个组件的显示隐藏状态 */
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
  enablePreload: false, // 默认关闭预加载
  events: () => ({}),
  autoResize: true,
  reqApi: undefined,
  reqParam: undefined,
  showIndicatorPanel: true,
  showPeriodSelector: true,
  enablePersistence: true,
  initialPeriod: '1d',
  visible: true, // 默认可见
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

// Emits 定义
const emit = defineEmits<{
  // 图表事件
  chartReady: [chart: any];
  dataLoaded: [data: KLineDataItem[]];
  loadMoreData: [params: LoadDataParams];
  indicatorCreated: [info: { name: string; paneId: string }];
  overlayCreated: [info: { name: string; id: string }];
  zoom: [data: any];
  scroll: [data: any];
  crosshairChange: [data: any];
  candleClick: [data: any];

  // 周期相关事件
  periodChange: [period: string];
  periodLoaded: [period: string];
  themeChange: [theme: string];
  chartTypeChange: [type: string];
  styleChange: [style: string, enabled: boolean];
  chartAction: [action: string];
  indicatorToggle: [name: string, enabled: boolean];
  indicatorTabSwitch: [tab: 'main' | 'sub'];
  configChange: [config: any];

  // 组件生命周期事件
  visibilityChange: [visible: boolean, period: string];
  chartDispose: [];
}>();

// 图表引用
const chartRef = ref<MyKLineChartInstance>();

// 容器状态
const containerState = reactive({
  currentTheme: 'dark',
  currentChartType: 'candle_solid',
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

// 合并配置选项
const mergedOptions = computed(() => {
  const baseOptions = { ...DEFAULT_OPTIONS, ...props.options };
  return baseOptions;
});

// 计算容器自适应高度
const containerHeight = computed(() => {
  if (!props.height) return 'auto';

  // 解析K线组件高度
  const chartHeight =
    typeof props.height === 'number' ? props.height : Number.parseInt(props.height.replace('px', ''), 10);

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

// 计算当前是否应该显示组件
const isShow = computed(() => props.visible);

// 计算是否有激活的指标
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const hasActiveIndicators = computed(() => {
  return Object.values(enabledIndicators.value).some(enabled => enabled);
});

// 数据加载函数
const loadData = async (newData: KLineDataItem[]): Promise<void> => {
  if (!chartRef.value || !newData.length) {
    console.warn('图表未初始化或数据为空');
    return;
  }

  try {
    console.log('开始加载数据到图表...');
    await chartRef.value.loadData(newData);
    emit('dataLoaded', newData);
    console.log('数据加载完成');
  } catch (error) {
    console.error('加载数据失败:', error);
    throw error;
  }
};

// 周期加载函数
const loadPeriod = async (period: string): Promise<void> => {
  if (!period) {
    console.warn('周期参数无效');
    return;
  }

  try {
    // 优先使用API参数方式（推荐）
    if (props.reqApi && props.reqParam) {
      console.log('🔄 切换周期，通过更新API参数重新加载数据...', {
        old_timeframe: props.reqParam.timeframe,
        new_timeframe: period
      });

      // 通过emit事件通知父组件更新timeframe参数
      // 这会触发父组件更新reqParam，进而触发数据重新加载
      emit('periodChange', period);

      // 如果核心组件有数据获取方法，直接调用
      if (chartRef.value && chartRef.value.chartInstance) {
        console.log('📡 尝试通过API直接获取新周期数据...');
        // 这里只是发出事件，具体的数据加载由API参数变化的watch处理
      }
    }
    // 兼容dataLoader方式（备用）
    else if (mergedOptions.value.dataLoader && typeof mergedOptions.value.dataLoader.loadData === 'function') {
      console.log('🔄 通过dataLoader加载周期数据...');
      const newData = await mergedOptions.value.dataLoader.loadData(period);
      if (newData && newData.length > 0) {
        console.log(`✅ 成功加载K线数据，共 ${newData.length} 条`);
        await loadData(newData);
      }
    } else {
      console.warn('⚠️ 无API或dataLoader可用，无法加载周期数据');
    }
  } catch (error) {
    console.error('❌ 加载周期数据失败:', error);
  }

  emit('periodLoaded', period); // 发送周期加载完成事件
};

// === 事件处理函数 ===

// 图表准备就绪事件处理 - 避免重复加载
const handleChartReady = (chart: any): void => {
  console.log('图表已准备就绪');
  containerState.isInitialized = true;
  emit('chartReady', chart);

  // 只在没有数据时才尝试加载，避免与initChart的重复
  // initChart 中已经处理了数据加载，这里不再重复加载
  console.log('ℹ️ 图表就绪，但数据加载已由initChart处理，跳过重复加载');
};

// 周期变化事件处理
const handlePeriodChange = async (period: string): Promise<void> => {
  if (period === currentPeriod.value) return;

  console.log(`🔄 时间周期切换: ${currentPeriod.value} -> ${period}`);
  currentPeriod.value = period;

  containerState.hasUserInteraction = true;

  // 发出周期变化事件，让父组件更新参数
  emit('periodChange', period);

  // 等待父组件参数更新，由KLineChartV9的watch监听器自动处理数据重新加载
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

// 加载更多数据事件处理
const handleLoadMoreData = async (params: LoadDataParams): Promise<void> => {
  console.log('包装组件收到加载更多数据请求:', params);

  // 如果核心组件提供了reqApi，历史数据加载由核心组件内部处理
  // 这里只需要转发事件给父组件（用于监听和调试）
  emit('loadMoreData', params);
};

// 事件转发函数
const forwardChartEvent =
  (eventName: string) =>
  (data: any): void => {
    emit(eventName as any, data);
  };

// 获取图表实例
const getChartInstance = (): MyKLineChartInstance | undefined => {
  return chartRef.value;
};

// 组件销毁 - 增强状态清理
const dispose = (): void => {
  console.log('🧹 销毁图表实例并清理状态');

  // 清理容器状态
  containerState.isInitialized = false;
  containerState.hasUserInteraction = false;

  // 清理指标状态
  enabledIndicators.value = {};

  // 重置周期到初始值
  currentPeriod.value = props.initialPeriod;

  // 发出销毁事件
  emit('chartDispose');

  console.log('✅ 组件状态清理完成');
};

// 监听initialPeriod变化，确保currentPeriod保持同步
watch(
  () => props.initialPeriod,
  (newPeriod) => {
    if (newPeriod && newPeriod !== currentPeriod.value) {
      console.log(`🔄 initialPeriod变化: ${currentPeriod.value} -> ${newPeriod}`);
      currentPeriod.value = newPeriod;
    }
  },
  { immediate: true }
);

// 监听visible变化
// 监听组件可见性变化 - 添加状态清理逻辑
watch(
  () => props.visible,
  (newVisible, oldVisible) => {
    if (newVisible !== oldVisible) {
      console.log(`组件可见性变化: ${oldVisible} -> ${newVisible}`);

      if (!newVisible) {
        // 组件隐藏时，清理用户交互状态
        containerState.hasUserInteraction = false;
        console.log('🧹 组件隐藏，清理用户交互状态');
      }

      emit('visibilityChange', newVisible, currentPeriod.value);
    }
  }
);

// 监听数据变化
watch(
  () => props.data,
  newData => {
    if (newData && newData.length > 0 && containerState.isInitialized) {
      console.log('Props数据更新，重新加载');
      loadData(newData);
    }
  },
  { deep: true }
);

// 监听API参数变化 - 优化避免重复请求
watch(
  () => [props.reqApi, props.reqParam],
  ([newReqApi, newReqParam], [oldReqApi, oldReqParam]) => {
    // 检查是否有有效的API参数
    const hasValidApiParams = newReqApi && newReqParam;

    if (!hasValidApiParams) {
      console.log('📝 API参数无效，跳过处理');
      return;
    }

    // 只有在真正参数变化时才处理（避免初始化时的重复调用）
    const isRealChange = oldReqApi !== newReqApi || JSON.stringify(oldReqParam) !== JSON.stringify(newReqParam);

    // 确保图表已初始化且参数确实发生变化（排除初始化时的触发）
    if (containerState.isInitialized && isRealChange && oldReqParam !== undefined) {
      console.log('🔄 API参数变化，更新图表数据...', {
        old: oldReqParam,
        new: newReqParam,
        hasUserInteraction: containerState.hasUserInteraction
      });

      // 直接让核心组件处理API参数变化
      // 核心组件的watch会自动处理数据重新加载
    } else {
      console.log('📋 API参数初始化或无变化，跳过处理', {
        isInitialized: containerState.isInitialized,
        isRealChange,
        oldParamExists: oldReqParam !== undefined
      });
    }
  },
  {
    deep: true,
    immediate: false // 关键：不在初始化时立即触发
  }
);

// 暴露公共方法
defineExpose({
  getChartInstance,
  loadData,
  loadPeriod,
  dispose,
  currentPeriod: readonly(currentPeriod),
  containerState: readonly(containerState)
});

// 组件挂载 - 增强初始化日志
onMounted(() => {
  console.log('🚀 MyKLineChartV9 包装组件已挂载，初始化状态:', {
    isShow: isShow.value,
    visible: props.visible,
    hasReqApi: Boolean(props.reqApi),
    hasReqParam: Boolean(props.reqParam),
    initialPeriod: props.initialPeriod,
    reqParam: props.reqParam
  });

  // 确保初始状态清洁
  containerState.isInitialized = false;
  containerState.hasUserInteraction = false;

  console.log('✅ 包装组件初始化完成');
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
      <KLineChartV9
        ref="chartRef"
        :data="data"
        :req-api="reqApi"
        :req-param="reqParam"
        :options="mergedOptions"
        :indicators="indicators"
        :overlays="overlays"
        :height="height"
        :width="width"
        :load-more="loadMore"
        :enable-preload="enablePreload"
        :auto-resize="autoResize"
        @chart-ready="handleChartReady"
        @data-loaded="forwardChartEvent('dataLoaded')"
        @load-more-data="handleLoadMoreData"
        @indicator-created="forwardChartEvent('indicatorCreated')"
        @overlay-created="forwardChartEvent('overlayCreated')"
        @zoom="forwardChartEvent('zoom')"
        @scroll="forwardChartEvent('scroll')"
        @crosshair-change="forwardChartEvent('crosshairChange')"
        @candle-click="forwardChartEvent('candleClick')"
      />
    </div>

    <!-- 技术指标面板 -->
    <div v-if="showIndicatorPanel" class="indicator-panel-wrapper">
      <IndicatorPanel
        :main-indicators="mainChartIndicators"
        :sub-indicators="subChartIndicators"
        :enabled-indicators="enabledIndicators"
        :current-tab="indicatorTab"
        @indicator-toggle="handleIndicatorToggle"
        @tab-switch="handleIndicatorTabSwitch"
      />
    </div>
  </div>
</template>

<style scoped>
.my-kline-chart-container {
  display: flex;
  flex-direction: column;
  width: 100%;
  /* 高度由containerHeight计算属性动态设置 */
}

.period-selector-wrapper {
  flex-shrink: 0;
  margin-bottom: 8px;
}

.chart-main-wrapper {
  flex: 1;
  min-height: 0;
}

.indicator-panel-wrapper {
  flex-shrink: 0;
  margin-top: 8px;
}

/* 响应式布局 */
@media (max-width: 768px) {
  .my-kline-chart-container {
    gap: 4px;
  }

  .period-selector-wrapper {
    margin-bottom: 4px;
  }

  .indicator-panel-wrapper {
    margin-top: 4px;
  }
}
</style>
