<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { NEmpty, NSpin, NTag, useMessage } from 'naive-ui';
import { POSITION_SIDE_MAP, formatNumber, getPnlColor } from '@/utils/exchangeUtils';

interface TradeRecord {
  id: number;
  time: string;
  side: 'buy' | 'sell';
  price: number;
  amount: number;
  fee: number;
  pnl: number;
}

interface Props {
  selectedPosition?: any;
}

const props = defineProps<Props>();
const message = useMessage();

const tradeHistoryLoading = ref(false);
const tradeHistoryData = ref<TradeRecord[]>([]);

// 加载历史交易明细
async function loadTradeHistory(position: any) {
  tradeHistoryLoading.value = true;
  try {
    // TODO: 调用API获取历史交易明细
    // const { data } = await fetchTradeHistory(position.instId, position.exchangeCode);

    // 模拟数据
    await new Promise(resolve => setTimeout(resolve, 1000));
    tradeHistoryData.value = [
      {
        id: 1,
        time: '2024-01-10 14:30:25',
        side: 'buy',
        price: 42500.5,
        amount: 0.1,
        fee: 2.125,
        pnl: 0
      },
      {
        id: 2,
        time: '2024-01-10 15:45:12',
        side: 'sell',
        price: 42800.0,
        amount: 0.05,
        fee: 1.07,
        pnl: 15.0
      },
      {
        id: 3,
        time: '2024-01-10 16:20:33',
        side: 'buy',
        price: 42650.25,
        amount: 0.08,
        fee: 1.706,
        pnl: 0
      }
    ];
  } catch (error) {
    message.error('加载交易明细失败');
    tradeHistoryData.value = [];
  } finally {
    tradeHistoryLoading.value = false;
  }
}

// 监听选中持仓变化
watch(
  () => props.selectedPosition,
  newPosition => {
    if (newPosition) {
      loadTradeHistory(newPosition);
    } else {
      tradeHistoryData.value = [];
    }
  },
  { immediate: true }
);

defineExpose({
  loadTradeHistory
});
</script>

<template>
  <div class="trade-history-panel">
    <div class="history-header">
      <h3 class="history-title">历史交易明细</h3>
      <div v-if="selectedPosition" class="selected-position-info">
        <span class="position-symbol">{{ selectedPosition.instId }}</span>
        <NTag :type="selectedPosition.positionSide === 'long' ? 'success' : 'error'" size="small">
          {{ POSITION_SIDE_MAP[selectedPosition.positionSide]?.label || selectedPosition.positionSide }}
        </NTag>
      </div>
    </div>

    <div class="history-content">
      <div v-if="!selectedPosition" class="empty-state">
        <NEmpty description="请点击左侧持仓卡片查看交易明细" />
      </div>
      <div v-else-if="tradeHistoryLoading" class="loading-state">
        <NSpin size="large" />
      </div>
      <div v-else class="history-list">
        <div v-for="trade in tradeHistoryData" :key="trade.id" class="trade-item">
          <div class="trade-header">
            <div class="trade-side" :class="trade.side">
              <span class="side-text">{{ trade.side === 'buy' ? '买入' : '卖出' }}</span>
              <span class="trade-time">{{ trade.time }}</span>
            </div>
            <div v-if="trade.pnl !== 0" class="trade-pnl" :style="{ color: getPnlColor(trade.pnl) }">
              {{ trade.pnl >= 0 ? '+' : '' }}{{ formatNumber(trade.pnl, 2) }}
            </div>
          </div>
          <div class="trade-details">
            <div class="detail-item">
              <span class="detail-label">价格</span>
              <span class="detail-value">{{ formatNumber(trade.price, 4) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">数量</span>
              <span class="detail-value">{{ formatNumber(trade.amount, 6) }}</span>
            </div>
            <div class="detail-item">
              <span class="detail-label">手续费</span>
              <span class="detail-value">{{ formatNumber(trade.fee, 4) }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.trade-history-panel {
  @apply bg-white rounded-lg border border-gray-200 h-full flex flex-col;
}

.history-header {
  @apply p-4 border-b border-gray-200 flex items-center justify-between;
}

.history-title {
  @apply text-lg font-semibold text-gray-900 m-0;
}

.selected-position-info {
  @apply flex items-center gap-2;
}

.position-symbol {
  @apply font-mono font-bold text-blue-600;
}

.history-content {
  @apply flex-1 overflow-hidden;
}

.empty-state,
.loading-state {
  @apply flex items-center justify-center h-full;
}

.history-list {
  @apply p-4 space-y-3 overflow-y-auto h-full;
}

.trade-item {
  @apply bg-gray-50 rounded-lg p-3 border border-gray-100;
}

.trade-header {
  @apply flex items-center justify-between mb-2;
}

.trade-side {
  @apply flex flex-col gap-1;
}

.trade-side.buy .side-text {
  @apply text-green-600 font-semibold;
}

.trade-side.sell .side-text {
  @apply text-red-600 font-semibold;
}

.side-text {
  @apply text-sm font-medium;
}

.trade-time {
  @apply text-xs text-gray-500;
}

.trade-pnl {
  @apply text-sm font-bold;
}

.trade-details {
  @apply grid grid-cols-3 gap-2;
}

.detail-item {
  @apply flex flex-col gap-1;
}

.detail-label {
  @apply text-xs text-gray-500;
}

.detail-value {
  @apply text-sm font-mono font-medium text-gray-900;
}
</style>
