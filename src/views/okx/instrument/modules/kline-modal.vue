<script lang="ts" setup>
import { computed, reactive, watch } from 'vue';
import { buildKLineParams, fetchKLineData } from '@/service/api/exchange/kline';
import MyKLineChartV9 from '@/components/myKLineChartV9/index.vue';
import type {
  KLineDataItem,
  MyKLineChartOptions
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

// 内部显示状态
const internalShow = computed({
  get: () => props.show,
  set: value => emit('update:show', value)
});

// 计算属性 - 模态标题
const modalTitle = computed(() => {
  return `${props.title} - ${props.instId}`;
});

// 简化的状态管理 - 只管理必要的数据
const chartState = reactive({
  klineData: [] as KLineDataItem[]
});

// 数据加载函数 - 提供给组件的DataLoader
const loadKLineData = async (timeframe: string): Promise<KLineDataItem[]> => {
  if (!props.instId) return [];

  try {
    console.log(`🔄 Loading K-line data for modal:`, {
      exchangeCode: props.exchangeCode,
      instId: props.instId,
      timeframe
    });

    const requestParams = buildKLineParams(props.exchangeCode, {
      symbol: props.instId,
      timeframe,
      limit: 500
    });
    const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

    if (!apiData || apiData.length === 0) {
      console.warn('⚠️ No K-line data returned for modal');
      return [];
    }

    // 更新本地数据状态，供组件使用
    chartState.klineData = apiData;
    console.log(`✅ Loaded ${apiData.length} K-line records for modal with timeframe ${timeframe}`);
    return apiData;
  } catch (error) {
    console.error('❌ Error loading K-line data for modal:', error);
    return [];
  }
};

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

    const requestParams = buildKLineParams(props.exchangeCode, {
      symbol: props.instId,
      timeframe,
      limit: 500,
      after: afterTimestamp.toString()
    });
    const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

    if (!apiData || apiData.length === 0) {
      console.warn('⚠️ No history data returned for modal');
      return [];
    }

    console.log(`✅ Loaded ${apiData.length} history records for modal`);
    return apiData;
  } catch (error) {
    console.error('❌ Error loading history data for modal:', error);
    return [];
  }
};

// 图表配置 - 包含数据加载器
const chartOptions = computed((): MyKLineChartOptions => {
  return {
    ...DEFAULT_OPTIONS,
    pricePrecision: 4,
    volumePrecision: 2,
    zoomEnabled: true,
    scrollEnabled: true,
    crosshairEnabled: true,
    offsetRightDistance: 80,
    barSpace: 6,
    leftMinVisibleBarCount: 10,
    rightMinVisibleBarCount: 10,
    // 数据加载器配置 - 组件会自动调用这些函数
    dataLoader: {
      loadData: loadKLineData,
      loadDataSilently: loadKLineData, // 使用相同的加载函数
      loadMoreData: loadHistoryData
    }
  };
});

// 监听交易对变化 - 重新加载数据
watch(
  () => props.instId,
  async newInstId => {
    if (newInstId && props.show) {
      console.log(`🔄 交易对变化，重新加载数据: ${newInstId}`);
      chartState.klineData = [];
      // 触发组件重新加载数据 - 通过修改key强制重新渲染
      await loadKLineData('1d');
    }
  }
);

// 监听模态显示状态 - 显示时加载初始数据
watch(
  () => props.show,
  async (newShow) => {
    if (newShow && props.instId) {
      console.log('🚀 模态显示，加载初始数据');
      chartState.klineData = [];
      await loadKLineData('1d');
    }
  }
);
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
      <!-- K线图组件 - 传递数据并配置DataLoader -->
      <MyKLineChartV9
        :data="chartState.klineData"
        :options="chartOptions"
        :visible="props.show"
        :load-more="true"
        :auto-resize="true"
        :show-indicator-panel="true"
        :show-period-selector="true"
        height="100%"
        width="100%"
      />
    </div>
  </NModal>
</template>

<style scoped>
.modal-content {
  display: flex;
  flex-direction: column;
  height: 700px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .modal-content {
    height: 600px;
  }
}
</style>
