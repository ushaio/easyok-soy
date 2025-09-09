<script lang="ts" setup>
import { computed, reactive, ref } from 'vue';
import { useMessage } from 'naive-ui';
import { buildKLineParams, fetchKLineData } from '@/service/api/exchange/kline';
import KLineChart from '@/components/myKLineChartProV0/index.vue';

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
const klineChartRef = ref<any>(null);

// 图表数据状态
const chartState = reactive({
  klineData: [] as any[],
  hasMore: true,
  earliestTimestamp: 0,
  isLoadingData: false,
  currentTimeframe: props.defaultPeriod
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

    const requestParams = buildKLineParams(props.exchangeCode, {
      symbol: props.instId,
      timeframe,
      limit: 500
    });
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

// 组件挂载后加载初始数据
import { onMounted } from 'vue';
onMounted(async () => {
  await loadKLineData();
});

// 暴露组件引用给父组件
defineExpose({
  klineChartRef,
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

      <!-- K线图组件 -->
      <div class="chart-component" :class="{ 'chart-hidden': chartState.klineData.length === 0 }">
        <KLineChart
          ref="klineChartRef"
          :data="chartState.klineData"
          :height="props.height"
          :default-period="props.defaultPeriod"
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