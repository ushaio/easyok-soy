<script setup lang="ts">
import { computed, ref, watch, h } from 'vue';
import {
  NModal,
  NCard,
  NDescriptions,
  NDescriptionsItem,
  NTag,
  NIcon,
  NButton,
  NSpace,
  NTabPane,
  NTabs,
  NDataTable,
  NEmpty,
  NSpin,
  NTooltip
} from 'naive-ui';
import {
  FallOutlined,
  RiseOutlined,
  WarningOutlined,
  TrendingUpOutlined,
  TrendingDownOutlined
} from '@vicons/antd';
import {
  INST_TYPE_MAP,
  MARGIN_MODE_MAP,
  POSITION_SIDE_MAP,
  calculatePnl,
  formatLeverage,
  formatNumber,
  formatPercent,
  getMarginInfo,
  getPnlColor,
  getRiskInfo
} from '@/utils/exchangeUtils';
import { useDict } from '@/hooks/business/dict';

interface Props {
  visible: boolean;
  positionData: any | null;
  tickerData?: any;
}

interface Emits {
  (e: 'update:visible', visible: boolean): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const { options: smExchangeCodeOptions } = useDict('sm_exchange_code');

// 模拟交易记录数据
const tradeRecords = ref([
  {
    id: '1',
    side: 'buy',
    price: 45000,
    quantity: 0.1,
    amount: 4500,
    fee: 2.25,
    time: '2024-01-15 10:30:25',
    type: '市价单'
  },
  {
    id: '2',
    side: 'sell',
    price: 45500,
    quantity: 0.05,
    amount: 2275,
    fee: 1.14,
    time: '2024-01-15 11:15:30',
    type: '限价单'
  }
]);

// 模拟资金记录数据
const fundingRecords = ref([
  {
    id: '1',
    type: 'funding',
    amount: -12.5,
    rate: -0.01,
    time: '2024-01-15 08:00:00',
    description: '资金费用'
  },
  {
    id: '2',
    type: 'fee',
    amount: -3.25,
    rate: 0,
    time: '2024-01-15 10:30:25',
    description: '交易手续费'
  }
]);

const loading = ref(false);
const activeTab = ref('basic');

// 计算持仓详细信息
const positionDetails = computed(() => {
  if (!props.positionData) return null;

  const position = props.positionData;
  const currentPrice = props.tickerData?.last ? Number(props.tickerData.last) : position.markPrice;
  const pnlData = calculatePnl(position, currentPrice);
  const marginInfo = getMarginInfo(position);
  const riskInfo = getRiskInfo(marginInfo.marginRatio, position.liquidationPrice, position.markPrice);

  return {
    ...position,
    currentPrice,
    pnlData,
    marginInfo,
    riskInfo
  };
});

// 交易记录表格配置
const tradeColumns = [
  {
    key: 'time',
    title: '时间',
    width: 150,
    render: (row: any) => row.time
  },
  {
    key: 'side',
    title: '方向',
    width: 80,
    render: (row: any) => {
      const isBuy = row.side === 'buy';
      return h(NTag, {
        type: isBuy ? 'success' : 'error',
        size: 'small'
      }, {
        default: () => isBuy ? '买入' : '卖出'
      });
    }
  },
  {
    key: 'type',
    title: '类型',
    width: 80
  },
  {
    key: 'price',
    title: '价格',
    width: 120,
    render: (row: any) => formatNumber(row.price, 2)
  },
  {
    key: 'quantity',
    title: '数量',
    width: 120,
    render: (row: any) => formatNumber(row.quantity, 4)
  },
  {
    key: 'amount',
    title: '金额(USDT)',
    width: 120,
    render: (row: any) => formatNumber(row.amount, 2)
  },
  {
    key: 'fee',
    title: '手续费(USDT)',
    width: 120,
    render: (row: any) => formatNumber(row.fee, 2)
  }
];

// 资金记录表格配置
const fundingColumns = [
  {
    key: 'time',
    title: '时间',
    width: 150
  },
  {
    key: 'description',
    title: '描述',
    width: 120
  },
  {
    key: 'rate',
    title: '费率',
    width: 100,
    render: (row: any) => row.rate ? formatPercent(row.rate) : '--'
  },
  {
    key: 'amount',
    title: '金额(USDT)',
    width: 120,
    render: (row: any) => {
      const color = row.amount >= 0 ? '#52c41a' : '#ff4d4f';
      return h('span', { style: { color } }, `${row.amount >= 0 ? '+' : ''}${formatNumber(row.amount, 2)}`);
    }
  }
];

// 获取交易所名称
const getExchangeName = (code: string) => {
  const option = smExchangeCodeOptions.value.find(item => item.value === code);
  return option?.label || code;
};

// 关闭弹窗
const handleClose = () => {
  emit('update:visible', false);
};

// 监听数据变化，加载相关记录
watch(() => props.positionData, (newData) => {
  if (newData) {
    // 这里可以根据持仓ID加载真实的交易记录和资金记录
    loading.value = true;
    setTimeout(() => {
      loading.value = false;
    }, 1000);
  }
});
</script>

<template>
  <NModal
    :show="visible"
    :mask-closable="false"
    preset="card"
    style="width: 80%; max-width: 1200px"
    title="持仓明细"
    @update:show="handleClose"
  >
    <template #header-extra>
      <NButton quaternary @click="handleClose">
        关闭
      </NButton>
    </template>

    <div v-if="positionDetails" class="position-detail-container">
      <NTabs v-model:value="activeTab" type="line" animated>
        <!-- 基本信息 -->
        <NTabPane name="basic" tab="基本信息">
          <div class="detail-content">
            <!-- 交易对信息 -->
            <NCard title="交易对信息" class="detail-card">
              <NDescriptions :column="2" label-placement="left" bordered>
                <NDescriptionsItem label="交易对">
                  <div class="trading-pair-info">
                    <span class="pair-symbol">{{ positionDetails.instId }}</span>
                    <NTag
                      v-if="INST_TYPE_MAP[positionDetails.instType]"
                      :color="{
                        color: INST_TYPE_MAP[positionDetails.instType].color,
                        borderColor: INST_TYPE_MAP[positionDetails.instType].color
                      }"
                      size="small"
                    >
                      {{ INST_TYPE_MAP[positionDetails.instType].label }}
                    </NTag>
                  </div>
                </NDescriptionsItem>
                <NDescriptionsItem label="交易所">
                  {{ getExchangeName(positionDetails.exchangeCode) }}
                </NDescriptionsItem>
                <NDescriptionsItem label="持仓方向">
                  <NTag
                    :type="positionDetails.positionSide === 'long' ? 'success' : 'error'"
                    size="medium"
                  >
                    <template #icon>
                      <NIcon :component="positionDetails.positionSide === 'long' ? RiseOutlined : FallOutlined" />
                    </template>
                    {{ POSITION_SIDE_MAP[positionDetails.positionSide]?.label || positionDetails.positionSide }}
                  </NTag>
                </NDescriptionsItem>
                <NDescriptionsItem label="保证金模式">
                  {{ MARGIN_MODE_MAP[positionDetails.marginMode]?.label || positionDetails.marginMode }}
                </NDescriptionsItem>
                <NDescriptionsItem label="杠杆倍数">
                  <span class="leverage-text">{{ formatLeverage(positionDetails.leverage) }}</span>
                </NDescriptionsItem>
                <NDescriptionsItem label="持仓数量">
                  <span class="amount-text">{{ formatNumber(Math.abs(positionDetails.positionAmount), 4) }}</span>
                </NDescriptionsItem>
              </NDescriptions>
            </NCard>

            <!-- 价格信息 -->
            <NCard title="价格信息" class="detail-card">
              <NDescriptions :column="2" label-placement="left" bordered>
                <NDescriptionsItem label="当前价格">
                  <span class="price-text">{{ formatNumber(positionDetails.currentPrice, 5) }}</span>
                </NDescriptionsItem>
                <NDescriptionsItem label="开仓均价">
                  <span class="price-text">{{ formatNumber(positionDetails.averagePrice, 5) }}</span>
                </NDescriptionsItem>
                <NDescriptionsItem label="标记价格">
                  <span class="price-text">{{ formatNumber(positionDetails.markPrice, 5) }}</span>
                </NDescriptionsItem>
                <NDescriptionsItem v-if="positionDetails.liquidationPrice" label="强平价格">
                  <div class="liquidation-price">
                    <NTooltip>
                      <template #trigger>
                        <NIcon :component="WarningOutlined" color="#fa8c16" />
                      </template>
                      强制平仓价格
                    </NTooltip>
                    <span class="price-text warning">{{ formatNumber(positionDetails.liquidationPrice, 5) }}</span>
                  </div>
                </NDescriptionsItem>
              </NDescriptions>
            </NCard>

            <!-- 盈亏信息 -->
            <NCard title="盈亏信息" class="detail-card">
              <NDescriptions :column="2" label-placement="left" bordered>
                <NDescriptionsItem label="未实现盈亏">
                  <div class="pnl-info">
                    <span
                      class="pnl-amount"
                      :style="{ color: getPnlColor(positionDetails.pnlData.unrealizedPnl) }"
                    >
                      {{ positionDetails.pnlData.unrealizedPnl >= 0 ? '+' : '' }}{{ formatNumber(positionDetails.pnlData.unrealizedPnl, 2) }} USDT
                    </span>
                    <NIcon
                      v-if="positionDetails.pnlData.unrealizedPnl !== 0"
                      :component="positionDetails.pnlData.unrealizedPnl > 0 ? TrendingUpOutlined : TrendingDownOutlined"
                      :color="getPnlColor(positionDetails.pnlData.unrealizedPnl)"
                      size="16"
                    />
                  </div>
                </NDescriptionsItem>
                <NDescriptionsItem label="盈亏比例">
                  <span
                    class="pnl-rate"
                    :style="{ color: getPnlColor(positionDetails.pnlData.unrealizedPnlRatio) }"
                  >
                    {{ formatPercent(positionDetails.pnlData.unrealizedPnlRatio) }}
                  </span>
                </NDescriptionsItem>
                <NDescriptionsItem label="已实现盈亏">
                  <span
                    class="pnl-amount"
                    :style="{ color: getPnlColor(positionDetails.pnlData.realizedPnl) }"
                  >
                    {{ positionDetails.pnlData.realizedPnl >= 0 ? '+' : '' }}{{ formatNumber(positionDetails.pnlData.realizedPnl, 2) }} USDT
                  </span>
                </NDescriptionsItem>
                <NDescriptionsItem label="持仓价值">
                  <span class="amount-text">{{ formatNumber(positionDetails.positionNotionalUsd || Math.abs(positionDetails.positionAmount) * positionDetails.averagePrice, 2) }} USDT</span>
                </NDescriptionsItem>
              </NDescriptions>
            </NCard>

            <!-- 保证金信息 -->
            <NCard title="保证金信息" class="detail-card">
              <NDescriptions :column="2" label-placement="left" bordered>
                <NDescriptionsItem label="保证金余额">
                  <span class="amount-text">{{ formatNumber(positionDetails.marginInfo.margin, 2) }} USDT</span>
                </NDescriptionsItem>
                <NDescriptionsItem label="保证金率">
                  <div class="margin-ratio-info">
                    <span
                      class="ratio-text"
                      :style="{ color: positionDetails.riskInfo.color }"
                    >
                      {{ formatPercent(positionDetails.marginInfo.marginRatio) }}
                    </span>
                    <NIcon
                      v-if="positionDetails.marginInfo.marginRatio >= 0.8"
                      :component="WarningOutlined"
                      color="#fa8c16"
                      size="16"
                    />
                  </div>
                </NDescriptionsItem>
                <NDescriptionsItem label="风险等级">
                  <NTag :type="positionDetails.riskInfo.level === '高风险' ? 'error' : positionDetails.riskInfo.level === '中风险' ? 'warning' : 'success'">
                    {{ positionDetails.riskInfo.level }}
                  </NTag>
                </NDescriptionsItem>
                <NDescriptionsItem label="维持保证金">
                  <span class="amount-text">{{ formatNumber(positionDetails.maintainMargin || 0, 2) }} USDT</span>
                </NDescriptionsItem>
              </NDescriptions>
            </NCard>
          </div>
        </NTabPane>

        <!-- 交易记录 -->
        <NTabPane name="trades" tab="交易记录">
          <div class="records-content">
            <NSpin :show="loading">
              <NDataTable
                v-if="tradeRecords.length > 0"
                :columns="tradeColumns"
                :data="tradeRecords"
                :pagination="{ pageSize: 10 }"
                size="small"
              />
              <NEmpty v-else description="暂无交易记录" />
            </NSpin>
          </div>
        </NTabPane>

        <!-- 资金记录 -->
        <NTabPane name="funding" tab="资金记录">
          <div class="records-content">
            <NSpin :show="loading">
              <NDataTable
                v-if="fundingRecords.length > 0"
                :columns="fundingColumns"
                :data="fundingRecords"
                :pagination="{ pageSize: 10 }"
                size="small"
              />
              <NEmpty v-else description="暂无资金记录" />
            </NSpin>
          </div>
        </NTabPane>
      </NTabs>
    </div>
  </NModal>
</template>

<style scoped lang="scss">
.position-detail-container {
  .detail-content {
    @apply grid grid-cols-1 lg:grid-cols-2 gap-4;
  }

  .detail-card {
    @apply shadow-sm;

    :deep(.n-card-header) {
      @apply text-base font-semibold;
    }
  }

  .records-content {
    @apply mt-4;
  }
}

.trading-pair-info {
  @apply flex items-center gap-2;
}

.pair-symbol {
  @apply text-lg font-bold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.leverage-text {
  @apply font-bold text-blue-600;
}

.amount-text {
  @apply font-semibold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.price-text {
  @apply font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;

  &.warning {
    @apply text-orange-600;
  }
}

.liquidation-price {
  @apply flex items-center gap-2;
}

.pnl-info {
  @apply flex items-center gap-2;
}

.pnl-amount {
  @apply text-lg font-bold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.pnl-rate {
  @apply text-lg font-bold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.margin-ratio-info {
  @apply flex items-center gap-2;
}

.ratio-text {
  @apply text-lg font-bold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

:deep(.n-descriptions-item-label) {
  @apply font-medium text-gray-700;
  width: 120px !important;
}

:deep(.n-descriptions-item-content) {
  @apply text-gray-900;
}
</style>