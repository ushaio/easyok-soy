<script setup lang="ts">
import { computed, ref } from 'vue';
import {
  NButton,
  NModal,
  NDivider,
  NTag,
  NSpace,
  NTabs,
  NTabPane,
  NEllipsis,
  NSpin
} from 'naive-ui';

// 定义类型
interface TradeDetail {
  id: string;
  time: string;
  type: 'buy' | 'sell';
  price: number;
  amount: number;
  value: number;
  pnl: number;
  pnlPercentage: number;
  fee: number;
  feeSymbol: string;
  orderType: 'market' | 'limit';
  tradeType: 'spot' | 'margin' | 'futures';
}

interface Position {
  id: number;
  symbol: string;
  fullName: string;
  amount: number;
  availableAmount: number;
  averagePrice: number;
  currentPrice: number;
  value: number;
  pnl: number;
  pnlPercentage: number;
  leverage: number;
  tradeDetails: TradeDetail[];
}

// 定义组件接收的props
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  position: {
    type: Object as () => Position | null,
    default: null
  },
  loading: {
    type: Boolean,
    default: false
  },
  currency: {
    type: String,
    default: 'USDT'
  }
});

// 定义组件向外发送的事件
const emit = defineEmits(['update:show', 'refresh']);

// 控制显示状态
const showModal = computed({
  get: () => props.show,
  set: (value) => emit('update:show', value)
});

// 当前活动的tab
const activeTab = ref('trades');

// 关闭弹窗
const handleClose = () => {
  showModal.value = false;
};

// 刷新交易明细
const handleRefresh = () => {
  emit('refresh');
};

// 获取交易类型显示文本
const getTradeTypeText = (tradeType: string) => {
  switch (tradeType) {
    case 'spot': return '现货';
    case 'margin': return '杠杆';
    case 'futures': return '期货';
    default: return tradeType;
  }
};

// 获取订单类型显示文本
const getOrderTypeText = (orderType: string) => {
  switch (orderType) {
    case 'market': return '市价';
    case 'limit': return '限价';
    default: return orderType;
  }
};

// 计算总交易次数
const totalTradeCount = computed(() => {
  if (!props.position || !props.position.tradeDetails) return 0;
  return props.position.tradeDetails.length;
});

// 计算总手续费
const totalFee = computed(() => {
  if (!props.position || !props.position.tradeDetails) return 0;
  return props.position.tradeDetails.reduce((sum: number, trade: TradeDetail) => sum + trade.fee, 0);
});

// 按时间倒序排列的交易记录
const sortedTrades = computed(() => {
  if (!props.position || !props.position.tradeDetails) return [];
  return [...props.position.tradeDetails].sort(
    (a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()
  );
});
</script>

<script lang="ts">
// 添加命名组件导出
export default {
  name: 'PositionDetailDialog'
};
</script>

<template>
  <NModal
    v-model:show="showModal"
    style="width: 800px; max-width: 95vw"
    preset="card"
    :title="props.position ? `${props.position.symbol} (${props.position.fullName}) 持仓详情` : '持仓详情'"
    :bordered="false"
    size="huge"
    :segmented="{
      content: true,
      footer: 'soft'
    }"
  >
    <template #header-extra v-if="props.position">
      <NSpace>
        <NTag :type="props.position.pnl >= 0 ? 'success' : 'error'">
          {{ props.position.pnl >= 0 ? '盈利' : '亏损' }} {{ Math.abs(props.position.pnlPercentage).toFixed(2) }}%
        </NTag>
        <NButton text size="small" @click="handleRefresh">
          <template #icon>
            <div class="i-carbon:refresh" />
          </template>
          刷新
        </NButton>
      </NSpace>
    </template>
    
    <NSpin :show="props.loading">
      <div v-if="props.position" class="trade-modal-content">
        <!-- 持仓摘要信息 -->
        <div class="position-summary">
          <div class="position-summary-item">
            <div class="summary-label">平均成本</div>
            <div class="summary-value">{{ props.position.averagePrice.toFixed(props.position.averagePrice < 1 ? 6 : 2) }}</div>
          </div>
          <div class="position-summary-item">
            <div class="summary-label">当前价格</div>
            <div class="summary-value">{{ props.position.currentPrice.toFixed(props.position.currentPrice < 1 ? 6 : 2) }}</div>
          </div>
          <div class="position-summary-item">
            <div class="summary-label">持有数量</div>
            <div class="summary-value">{{ props.position.amount.toString() }}</div>
          </div>
          <div class="position-summary-item">
            <div class="summary-label">可用数量</div>
            <div class="summary-value">{{ props.position.availableAmount.toString() }}</div>
          </div>
          <div class="position-summary-item">
            <div class="summary-label">未实现盈亏</div>
            <div class="summary-value" :class="props.position.pnl >= 0 ? 'profit' : 'loss'">
              {{ (props.position.pnl >= 0 ? '+' : '') + props.position.pnl.toFixed(2) }} 
              {{ props.currency }}
            </div>
          </div>
          <div class="position-summary-item">
            <div class="summary-label">杠杆倍数</div>
            <div class="summary-value">{{ props.position.leverage }}x</div>
          </div>
        </div>
        
        <!-- 选项卡：交易记录、成本分析、绩效统计 -->
        <NTabs v-model:value="activeTab" type="line" animated>
          <NTabPane name="trades" tab="交易记录">
            <div class="trades-header">
              <div class="trades-summary">
                <div class="trades-count">
                  共 <span class="trades-count-number">{{ totalTradeCount }}</span> 笔交易
                </div>
                <div class="trades-fee">
                  <span class="fee-label">总手续费:</span>
                  <span class="fee-value">{{ totalFee.toFixed(totalFee < 0.1 ? 4 : 2) }} {{ props.currency }}</span>
                </div>
              </div>
            </div>
            
            <!-- 交易明细列表 -->
            <div class="trade-list">
              <div 
                v-for="detail in sortedTrades"
                :key="detail.id"
                class="trade-item"
              >
                <div class="trade-item-header">
                  <div class="trade-item-meta">
                    <span class="trade-item-time">{{ detail.time }}</span>
                    <span class="trade-item-id">单号: <NEllipsis :tooltip="{ placement: 'top' }" style="max-width: 180px">{{ detail.id }}</NEllipsis></span>
                  </div>
                  <div class="trade-item-tags">
                    <div 
                      :class="[
                        'trade-type-tag', 
                        detail.type === 'buy' ? 'buy-tag' : 'sell-tag'
                      ]"
                    >
                      {{ detail.type === 'buy' ? '买入' : '卖出' }}
                    </div>
                    <div class="trade-tag">{{ getTradeTypeText(detail.tradeType) }}</div>
                    <div class="trade-tag">{{ getOrderTypeText(detail.orderType) }}</div>
                  </div>
                </div>
                
                <div class="trade-item-body">
                  <div class="trade-details-left">
                    <div class="trade-amount-line">
                      <span class="trade-amount">{{ detail.amount }}</span>
                      <span class="trade-at">@</span>
                      <span class="trade-price">{{ detail.price.toFixed(detail.price < 1 ? 6 : 2) }}</span>
                    </div>
                    <div class="trade-value-line">
                      <span class="trade-value-label">价值:</span>
                      <span class="trade-value">{{ detail.value.toFixed(2) }} {{ props.currency }}</span>
                      <span class="trade-fee">手续费: {{ detail.fee.toFixed(detail.fee < 0.1 ? 4 : 2) }} {{ detail.feeSymbol }}</span>
                    </div>
                  </div>
                  
                  <div class="trade-pnl-container">
                    <div 
                      :class="[
                        'trade-pnl',
                        detail.pnl >= 0 ? 'profit' : 'loss'
                      ]"
                    >
                      {{ (detail.pnl >= 0 ? '+' : '') + detail.pnl.toFixed(2) }}
                      <span class="trade-pnl-percentage">
                        ({{ (detail.pnl >= 0 ? '+' : '') + detail.pnlPercentage.toFixed(2) }}%)
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- 无数据提示 -->
              <div v-if="sortedTrades.length === 0" class="no-data">
                暂无交易记录
              </div>
            </div>
          </NTabPane>
          
          <NTabPane name="analysis" tab="成本分析">
            <div class="analysis-content">
              <p class="coming-soon">成本分析功能开发中，敬请期待...</p>
            </div>
          </NTabPane>
          
          <NTabPane name="performance" tab="绩效统计">
            <div class="performance-content">
              <p class="coming-soon">绩效统计功能开发中，敬请期待...</p>
            </div>
          </NTabPane>
        </NTabs>
      </div>
      
      <!-- 无数据提示 -->
      <div v-else class="no-position-data">
        暂无持仓数据
      </div>
    </NSpin>
    
    <template #footer>
      <div style="text-align: right">
        <NButton @click="handleClose">关闭</NButton>
      </div>
    </template>
  </NModal>
</template>

<style scoped>
/* 交易明细弹窗样式 */
.trade-modal-content {
  padding: 0 4px;
}

.position-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
  background-color: var(--card-color);
  padding: 16px;
  border-radius: 8px;
}

.position-summary-item {
  flex: 1;
  min-width: 120px;
}

.summary-label {
  font-size: 13px;
  color: var(--text-color-3);
  margin-bottom: 4px;
}

.summary-value {
  font-size: 16px;
  font-weight: 500;
  font-family: "Roboto Mono", monospace;
}

.trades-header {
  margin: 12px 0;
}

.trades-summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 10px;
  background-color: rgba(0, 0, 0, 0.02);
  border-radius: 6px;
}

.trades-count {
  font-size: 14px;
  color: var(--text-color-2);
}

.trades-count-number {
  font-weight: 600;
  color: var(--primary-color);
}

.trades-fee {
  font-size: 13px;
  color: var(--text-color-2);
}

.fee-label {
  margin-right: 4px;
}

.fee-value {
  font-weight: 500;
  font-family: "Roboto Mono", monospace;
}

.trade-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  padding: 4px;
  margin-top: 10px;
}

.trade-item {
  background-color: var(--card-color);
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.trade-item:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.trade-item-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.trade-item-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.trade-item-time {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
}

.trade-item-id {
  font-size: 12px;
  color: var(--text-color-3);
  display: flex;
  align-items: center;
}

.trade-item-tags {
  display: flex;
  gap: 6px;
  align-items: center;
}

.trade-type-tag, .trade-tag {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.trade-type-tag.buy-tag {
  background-color: rgba(24, 160, 88, 0.1);
  color: var(--success-color);
}

.trade-type-tag.sell-tag {
  background-color: rgba(208, 48, 80, 0.1);
  color: var(--error-color);
}

.trade-tag {
  background-color: rgba(51, 136, 255, 0.08);
  color: var(--text-color-2);
}

.trade-item-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.trade-details-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.trade-amount-line {
  display: flex;
  align-items: center;
  gap: 4px;
}

.trade-amount {
  font-weight: 600;
  font-size: 15px;
  font-family: "Roboto Mono", monospace;
}

.trade-at {
  font-size: 14px;
  color: var(--text-color-3);
  margin: 0 4px;
}

.trade-price {
  font-weight: 600;
  font-size: 15px;
  font-family: "Roboto Mono", monospace;
}

.trade-value-line {
  font-size: 13px;
  color: var(--text-color-2);
}

.trade-value-label {
  margin-right: 4px;
}

.trade-value {
  font-weight: 500;
}

.trade-fee {
  margin-left: 8px;
  font-size: 12px;
  color: var(--text-color-3);
}

.trade-pnl-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.trade-pnl {
  font-size: 16px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: "Roboto Mono", monospace;
}

.trade-pnl-percentage {
  font-size: 13px;
  font-weight: 500;
  margin-left: 2px;
}

.profit {
  color: var(--success-color, #18a058);
}

.loss {
  color: var(--error-color, #d03050);
}

.no-data, .no-position-data, .coming-soon {
  text-align: center;
  padding: 40px 0;
  color: var(--text-color-3);
  font-size: 14px;
  font-style: italic;
}

@media (max-width: 600px) {
  .trade-item-header {
    flex-direction: column;
    gap: 8px;
  }
  
  .trade-item-tags {
    justify-content: flex-start;
  }
  
  .trade-item-body {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
  
  .trade-pnl-container {
    align-items: flex-start;
    width: 100%;
    margin-top: 4px;
  }
}
</style>
