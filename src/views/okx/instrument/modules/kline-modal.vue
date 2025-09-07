<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useMessage } from 'naive-ui';
import { buildKLineParams, fetchKLineData } from '@/service/api/exchange/kline';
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
  name: 'KLineModal'
});

interface Props {
  /** 是否显示模态 */
  show: boolean;
  /** 交易对 */
  instId: string;
  /** 交易所代码 */
  exchangeCode?: string;
  /** 模态标题 */
  title?: string;
}

const props = withDefaults(defineProps<Props>(), {
  exchangeCode: 'okx',
  title: 'K线图'
});

const emit = defineEmits<{
  'update:show': [show: boolean];
}>();

const message = useMessage();

// 图表实例引用
const chartRef = ref<MyKLineChartInstance>();

// 内部显示状态
const internalShow = computed({
  get: () => props.show,
  set: value => emit('update:show', value)
});

// 图表数据状态
const chartState = reactive({
  klineData: [] as KLineDataItem[],
  hasMore: true,
  earliestTimestamp: 0,
  isLoadingData: false,
  isLoadingHistory: false
});

// 检测系统主题
const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
const systemTheme = prefersDark ? 'dark' : 'light';

// 主题响应式管理
const currentTheme = ref(systemTheme);

// 监听系统主题变化
const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
const handleThemeChange = (e: MediaQueryListEvent) => {
  const newTheme = e.matches ? 'dark' : 'light';
  currentTheme.value = newTheme;

  // 主动更新图表主题
  updateChartTheme(newTheme);
};

// 更新图表主题的函数
const updateChartTheme = (theme: string) => {
  console.log(`🎨 弹窗更新图表主题到: ${theme}`);

  // 如果图表实例存在，直接调用setStyles更新主题
  if (chartRef.value?.chartInstance) {
    const chartInstance = chartRef.value.chartInstance;
    console.log('📊 调用图表实例setStyles方法');

    // 根据主题设置样式
    if (theme === 'dark') {
      chartInstance.setStyles('dark');
    } else {
      chartInstance.setStyles('light');
    }
  }

  // 更新图表容器背景色
  nextTick(() => {
    const chartContainer = document.querySelector('.kline-modal .chart-wrapper');
    if (chartContainer) {
      if (theme === 'dark') {
        (chartContainer as HTMLElement).style.backgroundColor = '#1b1b1f';
      } else {
        (chartContainer as HTMLElement).style.backgroundColor = '#ffffff';
      }
      console.log(`🎨 更新容器背景色为: ${theme === 'dark' ? '#1b1b1f' : '#ffffff'}`);
    }
  });
};

// 图表配置 - 使用响应式主题
const chartOptions = computed((): MyKLineChartOptions => {
  const options = {
    ...DEFAULT_OPTIONS,
    theme: currentTheme.value,
    pricePrecision: 4,
    volumePrecision: 2,
    // 移除固定高度，让组件自适应容器
    // height: 700,
    zoomEnabled: true,
    scrollEnabled: true,
    crosshairEnabled: true,
    offsetRightDistance: 80,
    // 调整柱子间距，让图表在更大高度下更舒适
    barSpace: 6, // 稍微增加柱子间距
    leftMinVisibleBarCount: 10, // 确保左侧有足够的可见柱子
    rightMinVisibleBarCount: 10 // 确保右侧有足够的可见柱子
  };
  console.log(`📋 弹窗图表配置更新, 主题: ${currentTheme.value}`, options);
  return options;
});

// 预设指标 - 改为空数组，让用户通过指标面板控制
const indicators: IndicatorConfig[] = [];

// 主图和副图指标分类
const mainChartIndicators = ['MA', 'EMA', 'BOLL', 'SAR', 'VWAP'];
const subChartIndicators = ['VOL', 'MACD', 'RSI', 'KDJ', 'CCI', 'WR', 'ATR'];

// 如果需要默认指标，可以通过这个计算属性来管理
const defaultIndicators = computed(() => {
  // 可以根据需要动态添加指标
  const result: IndicatorConfig[] = [];
  
  // 如果有指标面板，则由面板控制
  // 如果没有指标面板，可以在这里根据某些条件添加默认指标
  
  return result;
});

// 计算属性 - 模态标题
const modalTitle = computed(() => {
  return `${props.title} - ${props.instId}`;
});

// 加载K线数据
const loadKLineData = async (timeframe: string = '1h') => {
  if (!props.instId) return;

  chartState.isLoadingData = true;

  try {
    console.log(`🔄 Loading K-line data for modal:`, {
      exchangeCode: props.exchangeCode,
      instId: props.instId,
      timeframe
    });

    const requestParams = buildKLineParams(props.exchangeCode, props.instId, timeframe, 500);

    const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

    if (apiData.length === 0) {
      message.warning('未获取到K线数据');
      chartState.hasMore = false;
      return;
    }

    // 数据验证
    const validation = validateKLineData(apiData);
    if (!validation.isValid) {
      console.error('❌ K-line data validation failed:', validation.errors);
      message.error('K线数据格式验证失败');
      return;
    }

    // 数据转换
    const transformedData = transformKLineData(apiData);

    // 打印统计信息
    const stats = calculateKLineStats(transformedData);
    console.log('📊 K-line data stats for modal:', stats);

    // 设置数据
    chartState.klineData = transformedData;
    chartState.hasMore = true;

    // 更新最早时间戳
    if (transformedData.length > 0) {
      chartState.earliestTimestamp = Math.min(...transformedData.map(item => item.timestamp));
    }

    console.log(`✅ Loaded ${transformedData.length} K-line records for modal with timeframe ${timeframe}`);
  } catch (error) {
    console.error('❌ Error loading K-line data for modal:', error);
    message.error('加载K线数据失败');
  } finally {
    chartState.isLoadingData = false;
  }
};

// 处理历史数据加载请求
const handleLoadMoreData = async (params: LoadDataParams) => {
  if (chartState.isLoadingHistory || !chartState.hasMore) {
    params.callback([], chartState.hasMore);
    return;
  }

  try {
    if (params.type === 'forward') {
      chartState.isLoadingHistory = true;

      const afterTimestamp = chartState.earliestTimestamp;
      if (!afterTimestamp) {
        params.callback([], false);
        return;
      }

      const requestParams = buildKLineParams(props.exchangeCode, props.instId, '1h', 500, afterTimestamp.toString());

      const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

      if (apiData.length === 0) {
        chartState.hasMore = false;
        params.callback([], false);
        return;
      }

      // 数据验证和转换
      const validation = validateKLineData(apiData);
      if (!validation.isValid) {
        console.error('❌ Historical K-line data validation failed:', validation.errors);
        return;
      }

      const transformedData = transformKLineData(apiData);
      const newEarliestTimestamp = Math.min(...transformedData.map(item => item.timestamp));
      chartState.earliestTimestamp = newEarliestTimestamp;

      params.callback(transformedData, chartState.hasMore);
      console.log('✅ 模态框历史数据已加载');
    } else {
      params.callback([], false);
    }
  } catch (error) {
    console.error('❌ Error loading more data in modal:', error);
    params.callback([], chartState.hasMore);
  } finally {
    chartState.isLoadingHistory = false;
  }
};

// 图表事件处理
const handleChartReady = (chart: any) => {
  console.log('🚀 Modal chart ready:', chart);

  // 图表就绪后，立即应用当前主题
  updateChartTheme(currentTheme.value);
};

const handleDataLoaded = (data: KLineDataItem[]) => {
  console.log('📊 Modal chart data loaded, count:', data.length);
};

// 处理周期变化事件
const handlePeriodChange = async (period: string) => {
  console.log('⏰ 弹窗接收到周期变化:', period);

  // 清空当前数据并重新加载
  chartState.klineData = [];
  chartState.hasMore = true;
  chartState.earliestTimestamp = 0;

  // 重新加载对应周期的数据
  await loadKLineData(period);
};

// 监听模态显示状态变化
watch(
  () => props.show,
  async newShow => {
    if (newShow && props.instId) {
      // 等待Modal完全显示后再加载数据
      await loadKLineData();
    }
  }
);

// 监听交易对变化
watch(
  () => props.instId,
  async newInstId => {
    if (newInstId && props.show) {
      chartState.klineData = [];
      chartState.hasMore = true;
      chartState.earliestTimestamp = 0;
      await loadKLineData();
    }
  }
);

// 监听主题变化并主动更新图表样式
watch(currentTheme, newTheme => {
  console.log(`👁️ 监听到主题变化: ${newTheme}`);
  updateChartTheme(newTheme);
});

// 组件挂载时添加主题监听
onMounted(() => {
  mediaQuery.addListener(handleThemeChange);

  // 初始化时应用当前主题
  console.log('🔧 组件挂载，应用初始主题:', currentTheme.value);
  nextTick(() => {
    updateChartTheme(currentTheme.value);
  });
});

// 组件卸载时清理主题监听
onUnmounted(() => {
  mediaQuery.removeListener(handleThemeChange);
});
</script>

<template>
  <NModal
    v-model:show="internalShow"
    :title="modalTitle"
    class="kline-modal"
    style="width: 90vw; max-width: 1200px"
    preset="card"
    :bordered="false"
    :closable="true"
    :mask-closable="true"
    :auto-focus="false"
    transform-origin="center"
  >
    <div class="modal-content">
      <!-- 图表容器 - 始终渲染，避免重复创建销毁 -->
      <div class="chart-wrapper">
        <!-- 加载状态叠加层 -->
        <div v-if="chartState.isLoadingData" class="loading-overlay">
          <NSpin size="large">
            <template #description>正在加载K线数据...</template>
          </NSpin>
        </div>

        <!-- 无数据提示叠加层 -->
        <div v-else-if="chartState.klineData.length === 0" class="no-data-overlay">
          <NEmpty description="暂无K线数据" />
        </div>

        <!-- K线图组件 - 始终存在但可能透明 -->
        <div class="chart-component" :class="{ 'chart-hidden': chartState.klineData.length === 0 }">
          <MyKLineChartV9
            ref="chartRef"
            :data="chartState.klineData"
            :options="chartOptions"
            :indicators="indicators"
            :load-more="true"
            :auto-resize="true"
            :show-indicator-panel="true"
            :show-period-selector="true"
            :main-chart-indicators="mainChartIndicators"
            :sub-chart-indicators="subChartIndicators"
            height="100%"
            width="100%"
            @chart-ready="handleChartReady"
            @data-loaded="handleDataLoaded"
            @load-more-data="handleLoadMoreData"
            @period-change="handlePeriodChange"
          />
        </div>
      </div>
    </div>
  </NModal>
</template>

<style scoped>
.kline-modal {
  /* 亮色主题变量 */
  --modal-bg-color: #ffffff;
  --chart-bg-color: #ffffff;
  --chart-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  --n-color: #ffffff;
  --n-text-color: #333333;
}

.modal-content {
  display: flex;
  flex-direction: column;
  height: 700px;
  background: var(--modal-bg-color);
}

.chart-wrapper {
  flex: 1;
  min-height: 0;
  background: var(--chart-bg-color);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: var(--chart-shadow);
  position: relative; /* 为叠加层提供定位基础 */
  /* 占满容器的100%高度和宽度 */
  height: 100%;
  width: 100%;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background: rgba(255, 255, 255, 0.8);
  z-index: 10;
}

:global(.dark) .loading-overlay {
  background: rgba(26, 26, 26, 0.8);
}

.no-data-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--chart-bg-color);
  z-index: 5;
}

.chart-component {
  width: 100%;
  height: 100%;
  transition: opacity 0.3s ease;
}

.chart-component.chart-hidden {
  opacity: 0;
  pointer-events: none;
}

.no-data-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

/* 暗色主题适配 - 支持系统主题和手动切换 */
:global(.dark) .kline-modal,
@media (prefers-color-scheme: dark) {
  .kline-modal {
    /* 暗色主题变量 */
    --modal-bg-color: #1a1a1a;
    --chart-bg-color: #1a1a1a;
    --chart-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    --n-color: #1a1a1a;
    --n-text-color: #e2e8f0;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .modal-content {
    height: 600px;
  }

  .chart-wrapper {
    min-height: 500px;
  }
}

/* 确保图表组件在模态框中正确渲染并占满100% */
.kline-modal :deep(.my-kline-chart-v9-container) {
  background: var(--chart-bg-color);
  border-radius: 8px;
  overflow: hidden;
  /* 确保组件适应容器大小，占满100% */
  height: 100% !important;
  width: 100% !important;
  /* 确保flex布局正常工作 */
  display: flex !important;
  flex-direction: column !important;
}

/* 时间周期选择器在Modal中的样式 */
.kline-modal :deep(.period-selector-wrapper) {
  flex-shrink: 0;
  height: 40px;
  border-bottom: 1px solid var(--border-color, #e5e5e5);
}

/* 确保K线图表核心容器占满剩余空间 */
.kline-modal :deep(.kline-chart-wrapper) {
  flex: 1;
  min-height: 0;
  height: auto !important;
  width: 100% !important;
}

/* 指标面板在Modal中的样式 */
.kline-modal :deep(.indicator-panel-wrapper) {
  flex-shrink: 0;
  height: 60px;
  border-top: 1px solid var(--border-color, #e5e5e5);
}

/* 确保图表子组件的主题样式正确应用并占满100% */
.kline-modal :deep(.chart-container) {
  background: transparent;
  /* 确保图表容器占满父容器100% */
  height: 100% !important;
  width: 100% !important;
  overflow: hidden;
}

/* 确保核心图表组件占满100% */
.kline-modal :deep(.my-kline-chart-v9) {
  height: 100% !important;
  width: 100% !important;
}

/* 确保周期选择器和指标面板在模态框中的样式 */
.kline-modal :deep(.period-selector-wrapper),
.kline-modal :deep(.indicator-panel-wrapper) {
  border-radius: 6px;
  background: var(--chart-bg-color);
  /* 确保不会遮挡时间轴 */
  z-index: 10;
  position: relative;
}

/* 指标面板特殊处理，避免遮挡时间轴 */
.kline-modal :deep(.indicator-panel-wrapper) {
  /* 给指标面板留出足够的底部边距 */
  margin-bottom: 8px;
}

/* 确保时间轴区域有足够的显示空间 */
.kline-modal :deep(.kline-chart-x-axis) {
  z-index: 20;
  position: relative;
}
</style>
