<script lang="ts" setup>
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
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

defineOptions({
  name: 'TradeKLine'
});

interface Props {
  /** 交易对ID */
  instId: string;
  /** 交易对类型 */
  instType: string;
  /** 交易所代码 */
  exchangeCode?: string;
  /** 图表高度 */
  height?: string;
  /** 主题 */
  theme?: string;
  /** 默认周期 */
  defaultPeriod?: string;
}

const props = withDefaults(defineProps<Props>(), {
  exchangeCode: 'okx',
  height: '500px',
  theme: 'light',
  defaultPeriod: '1m'
});

const message = useMessage();

// K线图组件引用
const chartRef = ref<MyKLineChartInstance>();

// 图表数据状态
const chartState = reactive({
  klineData: [] as KLineDataItem[],
  hasMore: true,
  earliestTimestamp: 0,
  isLoadingData: false,
  isLoadingHistory: false,
  currentTimeframe: props.defaultPeriod
});

// 图表配置
const chartOptions = computed((): MyKLineChartOptions => {
  const options = {
    ...DEFAULT_OPTIONS,
    pricePrecision: 4,
    volumePrecision: 2,
    zoomEnabled: true,
    scrollEnabled: true,
    crosshairEnabled: true,
    offsetRightDistance: 80,
    barSpace: 6,
    leftMinVisibleBarCount: 10,
    rightMinVisibleBarCount: 10
  };
  console.log(`📋 交易页图表配置更新`, options);
  return options;
});

// 加载K线数据
const loadKLineData = async (timeframe: string = props.defaultPeriod) => {
  if (!props.instId) return;

  chartState.isLoadingData = true;
  chartState.currentTimeframe = timeframe;

  try {
    console.log(`🔄 Loading K-line data for trade:`, {
      exchangeCode: props.exchangeCode,
      instId: props.instId,
      timeframe
    });

    const requestParams = buildKLineParams(props.exchangeCode, props.instId, timeframe, 500);
    const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

    if (!apiData || apiData.length === 0) {
      console.warn('⚠️ No K-line data returned for trade');
      chartState.hasMore = false;
      chartState.klineData = [];
      return;
    }

    // 直接使用原始数据，让组件内部处理验证和转换
    chartState.klineData = apiData;
    chartState.hasMore = true;

    // 设置时间戳用于历史数据加载
    if (apiData.length > 0) {
      chartState.earliestTimestamp = Math.min(...apiData.map(item => item[0] || item.timestamp));
    }

    console.log(`✅ Loaded ${apiData.length} K-line records for trade with timeframe ${timeframe}`);
  } catch (error) {
    console.error('❌ Error loading K-line data for trade:', error);
    message.error('加载K线数据失败');
  } finally {
    chartState.isLoadingData = false;
  }
};

// 静默加载K线数据（无感切换专用）
const loadKLineDataSilently = async (timeframe: string) => {
  if (!props.instId) return;

  try {
    console.log(`🔄 Silently loading K-line data for trade:`, {
      exchangeCode: props.exchangeCode,
      instId: props.instId,
      timeframe
    });

    const requestParams = buildKLineParams(props.exchangeCode, props.instId, timeframe, 500);
    const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

    if (!apiData || apiData.length === 0) {
      console.warn('⚠️ No K-line data returned for silent loading in trade');
      return;
    }

    // 直接使用原始数据，让组件内部处理验证和转换
    chartState.hasMore = true;
    chartState.earliestTimestamp = apiData.length > 0 ? Math.min(...apiData.map(item => item[0] || item.timestamp)) : 0;

    // 最后更新数据，实现瞬间切换效果
    chartState.klineData = apiData;

    console.log(`✅ Silently loaded ${apiData.length} K-line records for trade with timeframe ${timeframe}`);
  } catch (error) {
    console.error('❌ Error silently loading K-line data for trade:', error);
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

      const requestParams = buildKLineParams(
        props.exchangeCode,
        props.instId,
        chartState.currentTimeframe,
        500,
        afterTimestamp.toString()
      );

      const apiData = await fetchKLineData(props.exchangeCode, 'spot', requestParams);

      if (!apiData || apiData.length === 0) {
        chartState.hasMore = false;
        params.callback([], false);
        return;
      }

      // 直接使用原始数据，让组件内部处理验证和转换
      const newEarliestTimestamp = Math.min(...apiData.map(item => item[0] || item.timestamp));
      chartState.earliestTimestamp = newEarliestTimestamp;

      params.callback(apiData, chartState.hasMore);
      console.log('✅ 交易页历史数据已加载');
    } else {
      params.callback([], false);
    }
  } catch (error) {
    console.error('❌ Error loading more data in trade:', error);
    params.callback([], chartState.hasMore);
  } finally {
    chartState.isLoadingHistory = false;
  }
};

// 图表事件处理
const handleChartReady = (chart: any) => {
  console.log('🚀 Trade chart ready:', chart);
};

const handleDataLoaded = (data: KLineDataItem[]) => {
  console.log('📊 Trade chart data loaded, count:', data.length);
};

// 处理周期加载完成事件（组件初始化时）
const handlePeriodLoaded = async (period: string) => {
  console.log('📅 交易页接收到周期加载完成:', period);
  chartState.currentTimeframe = period;

  // 清空当前数据并加载初始数据
  chartState.klineData = [];
  chartState.hasMore = true;
  chartState.earliestTimestamp = 0;

  await loadKLineData(period);
};

// 处理周期变化事件（用户主动切换） - 无感切换
const handlePeriodChange = async (period: string) => {
  console.log('⏰ 交易页接收到周期变化:', period);

  // 保存新周期但不清空当前数据，保持图表显示
  chartState.currentTimeframe = period;

  // 后台加载新周期数据，不显示加载状态
  await loadKLineDataSilently(period);
};

// 处理组件可见性变化事件（如果需要的话）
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

// 监听交易对变化
watch(
  () => props.instId,
  async newInstId => {
    if (newInstId) {
      console.log(`🔄 交易对变化: ${newInstId}`);
      chartState.klineData = [];
      chartState.hasMore = true;
      chartState.earliestTimestamp = 0;
      await loadKLineData();
    }
  }
);

// 组件挂载和卸载
onMounted(async () => {
  console.log('🔧 交易页K线组件挂载完成');
  await loadKLineData();
});

onUnmounted(() => {
  console.log('🗑️ 交易页K线组件卸载');
});

// 暴露组件引用给父组件
defineExpose({
  chartRef,
  loadKLineData,
  chartState
});
</script>

<template>
  <div class="trade-kline-container">
    <NCard title="K线图表" class="chart-card">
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

      <!-- K线图组件 - 使用MyKLineChartV9 -->
      <div class="chart-component" :class="{ 'chart-hidden': chartState.klineData.length === 0 }">
        <MyKLineChartV9
          ref="chartRef"
          :data="chartState.klineData"
          :options="chartOptions"
          :visible="true"
          :load-more="true"
          :auto-resize="true"
          :show-indicator-panel="true"
          :show-period-selector="true"
          :height="props.height"
          width="100%"
          @chart-ready="handleChartReady"
          @data-loaded="handleDataLoaded"
          @load-more-data="handleLoadMoreData"
          @period-change="handlePeriodChange"
          @period-loaded="handlePeriodLoaded"
          @visibility-change="handleVisibilityChange"
          @chart-dispose="handleChartDispose"
        />
      </div>
    </NCard>
  </div>
</template>

<style scoped>
.trade-kline-container {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.chart-card {
  flex: 1;
  position: relative;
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
</style>