<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useMessage } from 'naive-ui';
import { buildKLineParams, fetchKLineData } from '@/service/api/exchange/kline';
import MyKLineChartV9 from '@/components/myKLineChartV9/index.vue';
import type {
  KLineDataItem,
  LoadDataParams,
  MyKLineChartInstance,
  MyKLineChartOptions
} from '@/components/myKLineChartV9/types';
import { DEFAULT_OPTIONS } from '@/components/myKLineChartV9/types';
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
  isLoadingHistory: false,
  currentTimeframe: '1d' // 新增：保存当前周期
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

// 更新图表主题的函数 - 简化版本，让组件自己处理主题
const updateChartTheme = (theme: string) => {
  console.log(`🎨 弹窗更新主题到: ${theme}`);
  // 组件应该通过props自动处理主题，不需要业务页面直接操作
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

// 计算属性 - 模态标题
const modalTitle = computed(() => {
  return `${props.title} - ${props.instId}`;
});

// 加载K线数据
const loadKLineData = async (timeframe: string = '1d') => {
  if (!props.instId) return;

  chartState.isLoadingData = true;
  chartState.currentTimeframe = timeframe; // 保存当前周期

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

// 静默加载K线数据（无感切换专用）- 不显示加载状态
const loadKLineDataSilently = async (timeframe: string) => {
  if (!props.instId) return;

  try {
    console.log(`🔄 Silently loading K-line data:`, {
      exchangeCode: props.exchangeCode,
      instId: props.instId,
      timeframe
    });

    // 获取最新数据，限制500条
    const requestParams = buildKLineParams(props.exchangeCode, props.instId, timeframe, 500);

    // 请求数据
    const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

    if (!apiData || apiData.length === 0) {
      console.warn('⚠️ No K-line data returned for silent loading');
      return;
    }

    // 数据验证
    const validation = validateKLineData(apiData);
    if (!validation.isValid) {
      console.error('❌ K-line data validation failed for silent loading:', validation.errors);
      return;
    }

    // 数据转换
    const transformedData = transformKLineData(apiData);
    
    // 重置状态
    chartState.hasMore = true;
    chartState.earliestTimestamp = transformedData.length > 0 
      ? Math.min(...transformedData.map(item => item.timestamp)) 
      : 0;
    
    // 最后更新数据，实现瞬间切换效果
    chartState.klineData = transformedData;

    console.log(`✅ Silently loaded ${transformedData.length} K-line records with timeframe ${timeframe}`);
  } catch (error) {
    console.error('❌ Error silently loading K-line data:', error);
    // 静默失败时回退到显示加载状态的方式
    console.log('🔄 Falling back to normal loading with loading state...');
    chartState.klineData = [];
    await loadKLineData(timeframe);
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

      const requestParams = buildKLineParams(props.exchangeCode, props.instId, chartState.currentTimeframe, 500, afterTimestamp.toString());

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

// 处理周期加载完成事件（组件初始化时）
const handlePeriodLoaded = async (period: string) => {
  console.log('📅 弹窗接收到周期加载完成:', period);
  chartState.currentTimeframe = period; // 保存周期状态
  
  // 只有在弹窗显示状态下才加载数据
  if (props.show && props.instId) {
    // 清空当前数据并加载初始数据
    chartState.klineData = [];
    chartState.hasMore = true;
    chartState.earliestTimestamp = 0;
    
    await loadKLineData(period);
  }
};

// 处理周期变化事件（用户主动切换） - 无感切换
const handlePeriodChange = async (period: string) => {
  console.log('⏰ 弹窗接收到周期变化:', period);

  // 保存新周期但不清空当前数据，保持图表显示
  chartState.currentTimeframe = period;
  
  // 后台加载新周期数据，不显示加载状态
  await loadKLineDataSilently(period);
};

// 监听模态显示状态变化
watch(
  () => props.show,
  async newShow => {
    if (newShow && props.instId) {
      console.log('🚀 弹窗打开，准备加载数据...');
      // 重新打开时，先清空数据状态
      chartState.klineData = [];
      chartState.hasMore = true;
      chartState.earliestTimestamp = 0;
      
      // 等待一个tick，让组件完全渲染，然后触发数据加载
      await nextTick();
      
      // 手动获取当前周期并加载数据
      const currentPeriod = chartRef.value?.getCurrentPeriod?.() || chartState.currentTimeframe;
      console.log('📅 当前周期:', currentPeriod);
      chartState.currentTimeframe = currentPeriod; // 确保状态同步
      await loadKLineData(currentPeriod);
    } else if (!newShow) {
      console.log('❌ 弹窗关闭，清理图表状态');
      // 关闭弹窗时销毁图表实例
      if (chartRef.value?.dispose) {
        chartRef.value.dispose();
      }
      // 清空数据状态
      chartState.klineData = [];
      chartState.hasMore = true;
      chartState.earliestTimestamp = 0;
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
            :load-more="true"
            :auto-resize="true"
            :show-indicator-panel="true"
            :show-period-selector="true"
            height="100%"
            width="100%"
            @chart-ready="handleChartReady"
            @data-loaded="handleDataLoaded"
            @load-more-data="handleLoadMoreData"
            @period-change="handlePeriodChange"
            @period-loaded="handlePeriodLoaded"
          />
        </div>
      </div>
    </div>
  </NModal>
</template>

<style scoped>
.kline-modal {
  /* 模态框基础变量 */
  --modal-bg-color: #ffffff;
  --overlay-bg-color: rgba(255, 255, 255, 0.8);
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
  position: relative;
  /* 为K线组件提供干净的容器 */
  height: 100%;
  width: 100%;
}

/* 业务层面的叠加层样式 */
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  justify-content: center;
  align-items: center;
  background: var(--overlay-bg-color);
  z-index: 10;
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
  background: var(--modal-bg-color);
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

/* 暗色主题适配 */
:global(.dark) .kline-modal,
@media (prefers-color-scheme: dark) {
  .kline-modal {
    --modal-bg-color: #1a1a1a;
    --overlay-bg-color: rgba(26, 26, 26, 0.8);
    --n-color: #1a1a1a;
    --n-text-color: #e2e8f0;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .modal-content {
    height: 600px;
  }
}
</style>
