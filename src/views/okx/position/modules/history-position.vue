<script setup lang="tsx">
import { computed, h, onMounted, ref } from 'vue';
import {
  NButton,
  NCard,
  NEmpty,
  NGrid,
  NGridItem,
  NIcon,
  NInput,
  NNumberAnimation,
  NSelect,
  NSpace,
  NSpin,
  NStatistic,
  NTag,
  NTime,
  NDivider,
  NPagination,
  useMessage
} from 'naive-ui';
import { ReloadOutlined, SearchOutlined, SyncOutlined, TrendingUpOutlined, TrendingDownOutlined } from '@vicons/antd';
import {
  fetchGetExchangeHistoryPositionList,
  fetchSyncExchangeHistoryPosition
} from '@/service/api/exchange/history-position';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useDict } from '@/hooks/business/dict';
import { formatNumber, formatPercent } from '@/utils/exchangeUtils';
import type { Api } from '@/typings/api';

defineOptions({
  name: 'HistoryPosition'
});

const appStore = useAppStore();
const { hasAuth } = useAuth();
const message = useMessage();

// 字典数据
const { options: smExchangeCodeOptions } = useDict('sm_exchange_code');

// 筛选条件
const quickFilter = ref('');
const exchangeFilter = ref('okx');
const instTypeFilter = ref<string>('');
const marginModeFilter = ref<string>('');
const lastCloseTypeFilter = ref<string>('');
const syncLoading = ref(false);

// 分页配置
const pageSize = ref(12);
const currentPage = ref(1);
const loading = ref(false);
const data = ref<any[]>([]);

// 请求参数
const searchParams = ref({
  pageNum: 1,
  pageSize: 20,
  exchangeCode: 'okx',
  instType: '',
  instId: '',
  marginMode: '',
  lastType: '',
  positionId: '',
  after: '',
  before: '',
  limit: 100
});

// 交易所选项
const exchangeOptions = computed(() => [{ label: '全部交易所', value: 'all' }, ...smExchangeCodeOptions.value]);

// 产品类型选项
const instTypeOptions = [
  { label: '全部', value: '' },
  { label: '币币杠杆', value: 'MARGIN' },
  { label: '永续合约', value: 'SWAP' },
  { label: '交割合约', value: 'FUTURES' },
  { label: '期权', value: 'OPTION' }
];

// 保证金模式选项
const marginModeOptions = [
  { label: '全部', value: '' },
  { label: '全仓', value: 'cross' },
  { label: '逐仓', value: 'isolated' }
];

// 平仓类型选项
const lastCloseTypeOptions = [
  { label: '全部', value: '' },
  { label: '部分平仓', value: '1' },
  { label: '完全平仓', value: '2' },
  { label: '强平', value: '3' },
  { label: '强减', value: '4' },
  { label: 'ADL自动减仓', value: '5' }
];

// 获取数据
async function getData() {
  loading.value = true;
  try {
    const params = {
      ...searchParams.value,
      exchangeCode: exchangeFilter.value === 'all' ? '' : exchangeFilter.value,
      instType: instTypeFilter.value,
      marginMode: marginModeFilter.value,
      lastType: lastCloseTypeFilter.value,
      instId: quickFilter.value
    };

    const { data: result } = await fetchGetExchangeHistoryPositionList(params);
    data.value = result?.list || [];
  } catch (error) {
    console.error('获取数据失败:', error);
    data.value = [];
  } finally {
    loading.value = false;
  }
}

// 过滤后的数据
const filteredData = computed(() => {
  let filtered = data.value || [];

  if (exchangeFilter.value !== 'all') {
    filtered = filtered.filter(pos => pos.exchangeCode?.toLowerCase() === exchangeFilter.value);
  }

  if (instTypeFilter.value) {
    filtered = filtered.filter(pos => pos.instType === instTypeFilter.value);
  }

  if (marginModeFilter.value) {
    filtered = filtered.filter(pos => pos.marginMode === marginModeFilter.value);
  }

  if (lastCloseTypeFilter.value) {
    filtered = filtered.filter(pos => pos.lastCloseType === lastCloseTypeFilter.value);
  }

  if (quickFilter.value) {
    const filter = quickFilter.value.toLowerCase();
    filtered = filtered.filter(pos => pos.instId?.toLowerCase().includes(filter));
  }

  return filtered;
});

// 分页后的数据
const paginatedData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredData.value.slice(start, end);
});

// 统计数据
const statistics = computed(() => {
  const positions = filteredData.value || [];

  const totalPnl = positions.reduce((sum, pos) => {
    return sum + (Number(pos.realizedPnl) || 0);
  }, 0);

  const totalFee = positions.reduce((sum, pos) => {
    return sum + (Number(pos.fee) || 0);
  }, 0);

  const profitCount = positions.filter(pos => Number(pos.realizedPnl) > 0).length;
  const lossCount = positions.filter(pos => Number(pos.realizedPnl) < 0).length;

  const winRate = positions.length > 0 ? (profitCount / positions.length) * 100 : 0;

  return {
    totalPositions: positions.length,
    totalPnl,
    totalFee,
    profitCount,
    lossCount,
    winRate
  };
});

// 刷新数据
function handleRefresh() {
  getData();
}

// 同步历史持仓数据
async function handleSync() {
  if (exchangeFilter.value === 'all') {
    message.warning('请先选择具体的交易所');
    return;
  }

  syncLoading.value = true;
  try {
    const { error } = await fetchSyncExchangeHistoryPosition(exchangeFilter.value);
    if (!error) {
      message.success('同步成功');
      getData();
    }
  } catch (err) {
    message.error('同步失败，请重试');
  } finally {
    syncLoading.value = false;
  }
}

// 处理分页变化
function handlePageChange(page: number) {
  currentPage.value = page;
}

// 处理页面大小变化
function handlePageSizeChange(size: number) {
  pageSize.value = size;
  currentPage.value = 1;
}

// 获取产品类型显示配置
function getInstTypeConfig(instType: string) {
  const typeMap: Record<string, { label: string; type: any }> = {
    MARGIN: { label: '币币杠杆', type: 'default' },
    SWAP: { label: '永续合约', type: 'info' },
    FUTURES: { label: '交割合约', type: 'warning' },
    OPTION: { label: '期权', type: 'success' }
  };
  return typeMap[instType] || { label: instType, type: 'default' };
}

// 获取保证金模式显示配置
function getMarginModeConfig(marginMode: string) {
  const modeMap: Record<string, { label: string; type: any }> = {
    cross: { label: '全仓', type: 'info' },
    isolated: { label: '逐仓', type: 'warning' }
  };
  return modeMap[marginMode] || { label: marginMode, type: 'default' };
}

// 获取平仓类型显示配置
function getCloseTypeConfig(closeType: string) {
  const typeMap: Record<string, { label: string; type: any }> = {
    '1': { label: '部分平仓', type: 'default' },
    '2': { label: '完全平仓', type: 'info' },
    '3': { label: '强平', type: 'error' },
    '4': { label: '强减', type: 'error' },
    '5': { label: 'ADL自动减仓', type: 'warning' }
  };
  return typeMap[closeType] || { label: closeType, type: 'default' };
}

// 获取持仓方向显示配置
function getPositionSideConfig(side: string) {
  const sideMap: Record<string, { label: string; type: any }> = {
    long: { label: '做多', type: 'success' },
    short: { label: '做空', type: 'error' },
    net: { label: '买卖', type: 'default' }
  };
  return sideMap[side] || { label: side, type: 'default' };
}

onMounted(() => {
  getData();
});
</script>

<template>
  <div class="history-position-container">
    <!-- 统计卡片 -->
    <NCard size="small" :bordered="false" class="stats-card">
      <div class="stats-header">
        <NStatistic label="历史持仓">
          <template #prefix>
            <NIcon :component="SearchOutlined" />
          </template>
          {{ statistics.totalPositions }}
        </NStatistic>
      </div>
      <NGrid :x-gap="12" :y-gap="12" :cols="5" responsive="screen" style="margin-top: 12px">
        <NGridItem>
          <div class="stat-item">
            <div class="stat-value" :class="{ profit: statistics.totalPnl >= 0, loss: statistics.totalPnl < 0 }">
              <NNumberAnimation :from="0" :to="statistics.totalPnl" :precision="2" show-separator :duration="1000" />
              <span class="prefix">{{ statistics.totalPnl >= 0 ? '+' : '' }}</span>
            </div>
            <div class="stat-label">累计盈亏</div>
          </div>
        </NGridItem>
        <NGridItem>
          <div class="stat-item">
            <div class="stat-value profit">{{ statistics.profitCount }}</div>
            <div class="stat-label">盈利笔数</div>
          </div>
        </NGridItem>
        <NGridItem>
          <div class="stat-item">
            <div class="stat-value loss">{{ statistics.lossCount }}</div>
            <div class="stat-label">亏损笔数</div>
          </div>
        </NGridItem>
        <NGridItem>
          <div class="stat-item">
            <div class="stat-value">{{ formatPercent(statistics.winRate / 100) }}</div>
            <div class="stat-label">胜率</div>
          </div>
        </NGridItem>
        <NGridItem>
          <div class="stat-item">
            <div class="stat-value" :class="{ profit: statistics.totalFee >= 0, loss: statistics.totalFee < 0 }">
              {{ formatNumber(statistics.totalFee, 4) }}
            </div>
            <div class="stat-label">累计手续费</div>
          </div>
        </NGridItem>
      </NGrid>
    </NCard>

    <!-- 筛选栏 -->
    <NCard size="small" :bordered="false" class="filter-card">
      <NSpace wrap>
        <NInput v-model:value="quickFilter" placeholder="搜索交易对..." clearable style="width: 200px">
          <template #prefix>
            <NIcon :component="SearchOutlined" />
          </template>
        </NInput>

        <NSelect v-model:value="exchangeFilter" :options="exchangeOptions" placeholder="交易所" style="width: 150px" />

        <NSelect
          v-model:value="instTypeFilter"
          :options="instTypeOptions"
          placeholder="产品类型"
          style="width: 150px"
        />

        <NSelect
          v-model:value="marginModeFilter"
          :options="marginModeOptions"
          placeholder="保证金模式"
          style="width: 150px"
        />

        <NSelect
          v-model:value="lastCloseTypeFilter"
          :options="lastCloseTypeOptions"
          placeholder="平仓类型"
          style="width: 150px"
        />

        <NButton :loading="loading" @click="handleRefresh">
          <template #icon>
            <NIcon :component="ReloadOutlined" />
          </template>
          刷新
        </NButton>

        <NButton type="primary" :loading="syncLoading" @click="handleSync">
          <template #icon>
            <NIcon :component="SyncOutlined" />
          </template>
          同步历史
        </NButton>
      </NSpace>
    </NCard>

    <!-- 持仓卡片列表 -->
    <div class="positions-container">
      <NSpin :show="loading">
        <div v-if="paginatedData.length === 0" class="empty-state">
          <NEmpty description="暂无历史持仓数据" />
        </div>
        <div v-else class="positions-grid">
          <NCard
            v-for="position in paginatedData"
            :key="position.positionId"
            class="position-card"
            hoverable
            size="small"
          >
            <!-- 卡片头部 -->
            <div class="card-header">
              <div class="trading-pair">
                <span class="symbol">{{ position.instId || '--' }}</span>
                <NTag
                  v-if="position.instType"
                  :type="getInstTypeConfig(position.instType).type"
                  size="small"
                  class="inst-type-tag"
                >
                  {{ getInstTypeConfig(position.instType).label }}
                </NTag>
              </div>
              <div class="position-side">
                <NTag
                  :type="getPositionSideConfig(position.positionSide).type"
                  size="small"
                >
                  {{ getPositionSideConfig(position.positionSide).label }}
                </NTag>
              </div>
            </div>

            <!-- 价格信息 -->
            <div class="price-section">
              <div class="price-row">
                <div class="price-item">
                  <span class="label">开仓均价</span>
                  <span class="value">{{ formatNumber(position.openAvgPx, 4) }}</span>
                </div>
                <div class="price-item">
                  <span class="label">平仓均价</span>
                  <span class="value">{{ formatNumber(position.closeAvgPx, 4) }}</span>
                </div>
                <div class="price-item">
                  <span class="label">杠杆</span>
                  <span class="value leverage">{{ position.lever || 1 }}x</span>
                </div>
              </div>
            </div>

            <!-- 盈亏信息 -->
            <div class="pnl-section">
              <div class="pnl-main">
                <div class="pnl-amount">
                  <NIcon
                    :component="Number(position.realizedPnl) >= 0 ? TrendingUpOutlined : TrendingDownOutlined"
                    :class="{ profit: Number(position.realizedPnl) >= 0, loss: Number(position.realizedPnl) < 0 }"
                  />
                  <span
                    class="amount"
                    :class="{ profit: Number(position.realizedPnl) >= 0, loss: Number(position.realizedPnl) < 0 }"
                  >
                    {{ Number(position.realizedPnl) >= 0 ? '+' : '' }}{{ formatNumber(position.realizedPnl, 2) }}
                  </span>
                </div>
                <div
                  class="pnl-ratio"
                  :class="{ profit: Number(position.pnlRatio) >= 0, loss: Number(position.pnlRatio) < 0 }"
                >
                  {{ formatPercent(position.pnlRatio) }}
                </div>
              </div>
            </div>

            <!-- 附加信息 -->
            <div class="additional-info">
              <div class="info-row">
                <div class="info-item">
                  <span class="label">保证金</span>
                  <NTag
                    :type="getMarginModeConfig(position.marginMode).type"
                    size="tiny"
                  >
                    {{ getMarginModeConfig(position.marginMode).label }}
                  </NTag>
                </div>
                <div class="info-item">
                  <span class="label">平仓类型</span>
                  <NTag
                    :type="getCloseTypeConfig(position.lastCloseType).type"
                    size="tiny"
                  >
                    {{ getCloseTypeConfig(position.lastCloseType).label }}
                  </NTag>
                </div>
              </div>
              <div class="info-row">
                <div class="info-item">
                  <span class="label">手续费</span>
                  <span
                    class="value"
                    :class="{ profit: Number(position.fee) >= 0, loss: Number(position.fee) < 0 }"
                  >
                    {{ formatNumber(position.fee, 4) }}
                  </span>
                </div>
                <div class="info-item">
                  <span class="label">资金费用</span>
                  <span class="value">{{ formatNumber(position.fundingFee, 4) }}</span>
                </div>
              </div>
            </div>

            <!-- 时间信息 -->
            <div class="time-section">
              <div class="time-item">
                <span class="label">创建时间</span>
                <NTime
                  v-if="position.createTime"
                  :time="Number(position.createTime)"
                  format="yyyy-MM-dd HH:mm:ss"
                />
                <span v-else class="no-data">--</span>
              </div>
              <div class="time-item">
                <span class="label">更新时间</span>
                <NTime
                  v-if="position.updateTime"
                  :time="Number(position.updateTime)"
                  format="yyyy-MM-dd HH:mm:ss"
                />
                <span v-else class="no-data">--</span>
              </div>
            </div>
          </NCard>
        </div>
      </NSpin>

      <!-- 分页 -->
      <div v-if="filteredData.length > 0" class="pagination-container">
        <NPagination
          v-model:page="currentPage"
          v-model:page-size="pageSize"
          :item-count="filteredData.length"
          :page-sizes="[6, 12, 24, 48]"
          show-size-picker
          show-quick-jumper
          :on-update:page="handlePageChange"
          :on-update:page-size="handlePageSizeChange"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.history-position-container {
  @apply flex flex-col h-full p-4;
  gap: 16px;
}

// 统计卡片样式
.stats-card {
  .stats-header {
    margin-bottom: 12px;
  }

  .stat-item {
    text-align: center;
    padding: 8px;
    border-radius: 8px;
    background: var(--n-color);
    border: 1px solid var(--n-border-color);
    transition: all 0.3s ease;

    &:hover {
      border-color: var(--n-primary-color);
      box-shadow: 0 2px 8px rgba(24, 144, 255, 0.15);
    }

    .stat-value {
      font-size: 18px;
      font-weight: 600;
      margin-bottom: 4px;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 4px;

      &.profit {
        color: #52c41a;
      }

      &.loss {
        color: #f5222d;
      }

      .prefix {
        font-size: 14px;
      }
    }

    .stat-label {
      font-size: 12px;
      color: var(--n-text-color-2);
    }
  }
}

// 筛选卡片样式
.filter-card {
  .n-space {
    flex-wrap: wrap;
  }
}

// 持仓容器样式
.positions-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;

  .empty-state {
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 400px;
  }

  .positions-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(380px, 1fr));
    gap: 16px;
    margin-bottom: 24px;
  }
}

// 持仓卡片样式
.position-card {
  border: 1px solid var(--n-border-color);
  border-radius: 12px;
  transition: all 0.3s ease;
  overflow: hidden;

  &:hover {
    border-color: var(--n-primary-color);
    box-shadow: 0 4px 16px rgba(24, 144, 255, 0.15);
    transform: translateY(-2px);
  }

  .card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--n-divider-color);

    .trading-pair {
      display: flex;
      align-items: center;
      gap: 8px;

      .symbol {
        font-size: 16px;
        font-weight: 600;
        color: var(--n-text-color-1);
      }

      .inst-type-tag {
        font-size: 10px;
      }
    }

    .position-side {
      .n-tag {
        font-weight: 500;
      }
    }
  }

  .price-section {
    margin-bottom: 16px;

    .price-row {
      display: grid;
      grid-template-columns: 1fr 1fr 80px;
      gap: 12px;
    }

    .price-item {
      text-align: center;
      padding: 8px;
      background: var(--n-color-target);
      border-radius: 6px;

      .label {
        display: block;
        font-size: 11px;
        color: var(--n-text-color-3);
        margin-bottom: 4px;
      }

      .value {
        display: block;
        font-size: 13px;
        font-weight: 500;
        color: var(--n-text-color-1);

        &.leverage {
          color: var(--n-warning-color);
          font-weight: 600;
        }
      }
    }
  }

  .pnl-section {
    margin-bottom: 16px;
    padding: 12px;
    background: var(--n-color-target);
    border-radius: 8px;
    border: 1px solid var(--n-border-color);

    .pnl-main {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .pnl-amount {
      display: flex;
      align-items: center;
      gap: 6px;

      .n-icon {
        font-size: 16px;

        &.profit {
          color: #52c41a;
        }

        &.loss {
          color: #f5222d;
        }
      }

      .amount {
        font-size: 16px;
        font-weight: 600;

        &.profit {
          color: #52c41a;
        }

        &.loss {
          color: #f5222d;
        }
      }
    }

    .pnl-ratio {
      font-size: 14px;
      font-weight: 500;
      padding: 4px 8px;
      border-radius: 4px;
      background: var(--n-color);

      &.profit {
        color: #52c41a;
        background-color: rgba(82, 196, 26, 0.1);
      }

      &.loss {
        color: #f5222d;
        background-color: rgba(245, 34, 45, 0.1);
      }
    }
  }

  .additional-info {
    margin-bottom: 16px;

    .info-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;

      &:last-child {
        margin-bottom: 0;
      }
    }

    .info-item {
      display: flex;
      align-items: center;
      gap: 6px;
      flex: 1;

      .label {
        font-size: 11px;
        color: var(--n-text-color-3);
        white-space: nowrap;
      }

      .value {
        font-size: 12px;
        font-weight: 500;

        &.profit {
          color: #52c41a;
        }

        &.loss {
          color: #f5222d;
        }
      }

      .n-tag {
        font-size: 10px;
        line-height: 1.2;
        padding: 2px 6px;
      }
    }
  }

  .time-section {
    padding-top: 12px;
    border-top: 1px solid var(--n-divider-color);
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;

    .time-item {
      .label {
        display: block;
        font-size: 10px;
        color: var(--n-text-color-3);
        margin-bottom: 2px;
      }

      .n-time {
        font-size: 11px;
        color: var(--n-text-color-2);
      }

      .no-data {
        font-size: 11px;
        color: var(--n-text-color-3);
      }
    }
  }
}

// 分页容器样式
.pagination-container {
  display: flex;
  justify-content: center;
  padding: 16px 0;
  border-top: 1px solid var(--n-divider-color);
  margin-top: auto;
}

// 响应式设计
@media (max-width: 768px) {
  .positions-grid {
    grid-template-columns: 1fr;
  }

  .filter-card {
    .n-space {
      > * {
        flex: 1;
        min-width: 120px;
      }
    }
  }

  .stats-card {
    .n-grid {
      grid-template-columns: repeat(2, 1fr) !important;

      .n-grid-item:last-child {
        grid-column: span 2;
      }
    }
  }

  .position-card {
    .price-section .price-row {
      grid-template-columns: 1fr 1fr;

      .price-item:last-child {
        grid-column: span 2;
      }
    }

    .additional-info .info-row {
      flex-direction: column;
      gap: 8px;
    }
  }
}

@media (max-width: 480px) {
  .history-position-container {
    padding: 8px;
    gap: 12px;
  }

  .positions-grid {
    gap: 12px;
  }

  .stats-card .n-grid {
    grid-template-columns: 1fr !important;
  }

  .position-card {
    .card-header {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }

    .price-section .price-row {
      grid-template-columns: 1fr;
    }

    .pnl-section .pnl-main {
      flex-direction: column;
      align-items: flex-start;
      gap: 8px;
    }

    .time-section {
      grid-template-columns: 1fr;
    }
  }
}</style>
