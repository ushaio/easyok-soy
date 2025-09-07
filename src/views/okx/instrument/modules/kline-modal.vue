<script lang="ts" setup>
import { computed, nextTick, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useMessage } from 'naive-ui';
import { buildKLineParams, fetchKLineData } from '@/service/api/exchange/kline';
import MyKLineChartV9 from '@/components/myKLineChartV9/index.vue';
import type {
  KLineDataItem,
  LoadDataParams,
  MyKLineChartInstance,
  MyKLineChartOptions,
  DataLoader
} from '@/components/myKLineChartV9/types';
import { DEFAULT_OPTIONS } from '@/components/myKLineChartV9/types';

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

// 主题管理完全由组件内部处理，业务页面不再参与

// 加载历史数据
const loadHistoryData = async (timeframe: string, afterTimestamp: number): Promise<KLineDataItem[]> => {
  if (!props.instId) return [];

  try {
    console.log(`🔄 Loading history data for modal:`, {
      exchangeCode: props.exchangeCode,
      instId: props.instId,
      timeframe,
      afterTimestamp
    });

    const requestParams = buildKLineParams(
      props.exchangeCode,
      props.instId,
      timeframe,
      500,
      afterTimestamp.toString()
    );

    const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

    if (!apiData || apiData.length === 0) {
      console.warn('⚠️ No history data returned for modal');
      chartState.hasMore = false;
      return [];
    }

    // 更新最早时间戳
    const newEarliestTimestamp = Math.min(...apiData.map(item => item[0] || item.timestamp));
    chartState.earliestTimestamp = newEarliestTimestamp;

    console.log(`✅ Loaded ${apiData.length} history records for modal`);
    return apiData;
  } catch (error) {
    console.error('❌ Error loading history data for modal:', error);
    return [];
  }
};

// 图表配置 - 包含数据加载器
const chartOptions = computed((): MyKLineChartOptions => {
  const options = {
    ...DEFAULT_OPTIONS,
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
    rightMinVisibleBarCount: 10, // 确保右侧有足够的可见柱子
    // 添加数据加载器配置
    dataLoader: {
      // 同步加载函数（显示加载状态）
      loadData: async (period: string) => {
        console.log(`🔄 组件内部同步加载数据: ${period}`);
        return await loadKLineData(period);
      },
      // 静默加载函数（无加载状态）
      loadDataSilently: async (period: string) => {
        console.log(`🔄 组件内部静默加载数据: ${period}`);
        return await loadKLineDataSilently(period);
      },
      // 历史数据加载函数
      loadMoreData: async (period: string, timestamp: number) => {
        console.log(`🔄 组件内部加载历史数据: ${period}, ${timestamp}`);
        return await loadHistoryData(period, timestamp);
      }
    }
  };
  console.log(`📋 弹窗图表配置更新`, options);
  return options;
});

// 计算属性 - 模态标题
const modalTitle = computed(() => {
  return `${props.title} - ${props.instId}`;
});

// 加载K线数据 - 返回数据供组件使用
const loadKLineData = async (timeframe: string = '1d'): Promise<KLineDataItem[]> => {
  if (!props.instId) return [];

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

    if (!apiData || apiData.length === 0) {
      console.warn('⚠️ No K-line data returned for modal');
      chartState.hasMore = false;
      chartState.klineData = [];
      return [];
    }

    // 直接使用原始数据，让组件内部处理验证和转换
    chartState.klineData = apiData;
    chartState.hasMore = true;

    // 设置时间戳用于历史数据加载
    if (apiData.length > 0) {
      // 假设数据结构包含timestamp字段，如果不是请调整
      chartState.earliestTimestamp = Math.min(...apiData.map(item => item[0] || item.timestamp));
    }

    console.log(`✅ Loaded ${apiData.length} K-line records for modal with timeframe ${timeframe}`);
    return apiData;
  } catch (error) {
    console.error('❌ Error loading K-line data for modal:', error);
    message.error('加载K线数据失败');
    return [];
  } finally {
    chartState.isLoadingData = false;
  }
};

// 静默加载K线数据（无感切换专用）- 返回数据供组件使用
const loadKLineDataSilently = async (timeframe: string): Promise<KLineDataItem[]> => {
  if (!props.instId) return [];

  try {
    console.log(`🔄 Silently loading K-line data for modal:`, {
      exchangeCode: props.exchangeCode,
      instId: props.instId,
      timeframe
    });

    // 获取最新数据，限制500条
    const requestParams = buildKLineParams(props.exchangeCode, props.instId, timeframe, 500);
    const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

    if (!apiData || apiData.length === 0) {
      console.warn('⚠️ No K-line data returned for silent loading in modal');
      return [];
    }

    // 直接使用原始数据，让组件内部处理验证和转换
    chartState.hasMore = true;
    chartState.earliestTimestamp = apiData.length > 0 ? Math.min(...apiData.map(item => item[0] || item.timestamp)) : 0;

    // 更新本地状态
    chartState.klineData = apiData;
    chartState.currentTimeframe = timeframe;

    console.log(`✅ Silently loaded ${apiData.length} K-line records for modal with timeframe ${timeframe}`);
    return apiData;
  } catch (error) {
    console.error('❌ Error silently loading K-line data for modal:', error);
    return [];
  }
};

// handleLoadMoreData已迁移到DataLoader.loadMoreData，由组件内部处理

// 图表事件处理
const handleChartReady = (chart: any) => {
  console.log('🚀 Modal chart ready:', chart);
  // 图表主题由组件内部自主管理，业务页面不再干预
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

// 处理组件可见性变化事件
const handleVisibilityChange = async (visible: boolean, period: string) => {
  console.log(`👁️ 接收到组件可见性变化: ${visible}, 周期: ${period}`);

  if (visible && props.instId) {
    // 组件显示时，清空数据状态并加载数据
    console.log('🚀 组件显示，准备加载数据...');
    chartState.klineData = [];
    chartState.hasMore = true;
    chartState.earliestTimestamp = 0;
    chartState.currentTimeframe = period;

    await loadKLineData(period);
  } else if (!visible) {
    // 组件隐藏时，清空数据状态（图表销毁由组件内部处理）
    console.log('❌ 组件隐藏，清理数据状态');
    chartState.klineData = [];
    chartState.hasMore = true;
    chartState.earliestTimestamp = 0;
  }
};

// 处理图表销毁事件
const handleChartDispose = () => {
  console.log('🗑️ 接收到图表销毁事件');
};

// 监听模态显示状态变化 - 已迁移到组件内部
// 组件通过 visible 属性和 visibilityChange 事件来管理生命周期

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

// 组件挂载和卸载 - 主题管理已移至组件内部
onMounted(() => {
  console.log('🔧 弹窗组件挂载完成');
});

onUnmounted(() => {
  console.log('🗑️ 弹窗组件卸载');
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
            :visible="props.show"
            :load-more="true"
            :auto-resize="true"
            :show-indicator-panel="true"
            :show-period-selector="true"
            height="100%"
            width="100%"
            @chart-ready="handleChartReady"
            @data-loaded="handleDataLoaded"
            @period-change="handlePeriodChange"
            @period-loaded="handlePeriodLoaded"
            @visibility-change="handleVisibilityChange"
            @chart-dispose="handleChartDispose"
          />
        </div>
      </div>
    </div>
  </NModal>
</template>

<style scoped>
.kline-modal {
  /* 模态框基础样式，主题由组件内部管理 */
}

.modal-content {
  display: flex;
  flex-direction: column;
  height: 700px;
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
  background: rgba(255, 255, 255, 0.8);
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

/* 响应式设计 */
@media (max-width: 768px) {
  .modal-content {
    height: 600px;
  }
}
</style>
