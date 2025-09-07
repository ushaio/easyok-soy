<script lang="ts" setup>
import { ref } from 'vue';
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
  /** 是否启用实时数据 */
  enableRealtime?: boolean;
  /** 实时数据类型 */
  realtimeDataType?: string;
  /** 默认周期 */
  defaultPeriod?: string;
}

const props = withDefaults(defineProps<Props>(), {
  exchangeCode: 'okx',
  height: '500px',
  theme: 'light',
  enableRealtime: true,
  realtimeDataType: 'index',
  defaultPeriod: '1m'
});

// K线图组件引用
const klineChartRef = ref<any>(null);

// 暴露组件引用给父组件
defineExpose({
  klineChartRef
});
</script>

<template>
  <div class="trade-kline-container">
    <NCard title="K线图表" class="chart-card">
      <KLineChart
        ref="klineChartRef"
        :instrument-id="props.instId"
        :instrument-type="props.instType"
        :height="props.height"
        :theme="props.theme"
        :exchange-code="props.exchangeCode"
        :enable-realtime="props.enableRealtime"
        :realtime-data-type="props.realtimeDataType"
        :default-period="props.defaultPeriod"
      />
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
}
</style>