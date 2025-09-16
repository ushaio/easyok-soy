<script setup lang="tsx">
import { computed, h, onMounted, ref } from 'vue';
import {
  NButton,
  NCard,
  NDataTable,
  NGrid,
  NGridItem,
  NIcon,
  NInput,
  NNumberAnimation,
  NSelect,
  NSpace,
  NStatistic,
  NTag,
  useMessage
} from 'naive-ui';
import { ReloadOutlined, SearchOutlined, SyncOutlined } from '@vicons/antd';
import {
  fetchGetExchangeHistoryPositionList,
  fetchSyncExchangeHistoryPosition
} from '@/service/api/exchange/history-position';
import { useTable } from '@/hooks/common/table';
import { useDict } from '@/hooks/business/dict';
import { formatNumber, formatPercent } from '@/utils/exchangeUtils';

defineOptions({
  name: 'HistoryPosition'
});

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

// 表格配置
const { columns, data, getData, getDataByPage, loading, mobilePagination, searchParams, resetSearchParams } = useTable({
  apiFn: fetchGetExchangeHistoryPositionList,
  apiParams: {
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
  },
  columns: () => [
    {
      key: 'instId',
      title: '交易对',
      align: 'left',
      width: 150,
      fixed: 'left',
      render: (row: any) => {
        return row.instId || '--';
      }
    },
    {
      key: 'instType',
      title: '产品类型',
      align: 'center',
      width: 100,
      render: (row: any) => {
        const typeMap: Record<string, { label: string; type: any }> = {
          MARGIN: { label: '币币杠杆', type: 'default' },
          SWAP: { label: '永续合约', type: 'info' },
          FUTURES: { label: '交割合约', type: 'warning' },
          OPTION: { label: '期权', type: 'success' }
        };
        const config = typeMap[row.instType];
        return config ? h(NTag, { type: config.type, size: 'small' }, () => config.label) : row.instType;
      }
    },
    {
      key: 'marginMode',
      title: '保证金模式',
      align: 'center',
      width: 100,
      render: (row: any) => {
        const modeMap: Record<string, { label: string; type: any }> = {
          cross: { label: '全仓', type: 'info' },
          isolated: { label: '逐仓', type: 'warning' }
        };
        const config = modeMap[row.marginMode];
        return config ? h(NTag, { type: config.type, size: 'small' }, () => config.label) : row.marginMode;
      }
    },
    {
      key: 'lastCloseType',
      title: '平仓类型',
      align: 'center',
      width: 120,
      render: (row: any) => {
        const typeMap: Record<string, { label: string; type: any }> = {
          '1': { label: '部分平仓', type: 'default' },
          '2': { label: '完全平仓', type: 'info' },
          '3': { label: '强平', type: 'error' },
          '4': { label: '强减', type: 'error' },
          '5': { label: 'ADL自动减仓', type: 'warning' }
        };
        const config = typeMap[row.lastCloseType];
        return config ? h(NTag, { type: config.type, size: 'small' }, () => config.label) : '--';
      }
    },
    {
      key: 'positionSide',
      title: '持仓方向',
      align: 'center',
      width: 100,
      render: (row: any) => {
        const sideMap: Record<string, { label: string; type: any }> = {
          long: { label: '做多', type: 'success' },
          short: { label: '做空', type: 'error' },
          net: { label: '买卖', type: 'default' }
        };
        const config = sideMap[row.positionSide];
        return config ? h(NTag, { type: config.type, size: 'small' }, () => config.label) : row.positionSide;
      }
    },
    {
      key: 'openAvgPx',
      title: '开仓均价',
      align: 'right',
      width: 120,
      render: (row: any) => formatNumber(row.openAvgPx, 4)
    },
    {
      key: 'closeAvgPx',
      title: '平仓均价',
      align: 'right',
      width: 120,
      render: (row: any) => formatNumber(row.closeAvgPx, 4)
    },
    {
      key: 'realizedPnl',
      title: '已实现盈亏',
      align: 'right',
      width: 150,
      render: (row: any) => {
        const pnl = Number(row.realizedPnl) || 0;
        const color = pnl >= 0 ? '#52c41a' : '#f5222d';
        return h('span', { style: { color, fontWeight: 'bold' } }, `${pnl >= 0 ? '+' : ''}${formatNumber(pnl, 2)}`);
      }
    },
    {
      key: 'pnlRatio',
      title: '收益率',
      align: 'right',
      width: 100,
      render: (row: any) => {
        const ratio = Number(row.pnlRatio) || 0;
        const color = ratio >= 0 ? '#52c41a' : '#f5222d';
        return h('span', { style: { color, fontWeight: 'bold' } }, formatPercent(ratio));
      }
    },
    {
      key: 'lever',
      title: '杠杆',
      align: 'center',
      width: 80,
      render: (row: any) => `${row.lever || 1}x`
    },
    {
      key: 'fee',
      title: '手续费',
      align: 'right',
      width: 120,
      render: (row: any) => {
        const fee = Number(row.fee) || 0;
        const color = fee >= 0 ? '#52c41a' : '#f5222d';
        return h('span', { style: { color } }, formatNumber(fee, 4));
      }
    },
    {
      key: 'fundingFee',
      title: '资金费用',
      align: 'right',
      width: 120,
      render: (row: any) => formatNumber(row.fundingFee, 4)
    },
    {
      key: 'createTime',
      title: '创建时间',
      align: 'center',
      width: 180,
      render: (row: any) => {
        if (row.createTime) {
          return new Date(Number(row.createTime)).toLocaleString();
        }
        return '--';
      }
    },
    {
      key: 'updateTime',
      title: '更新时间',
      align: 'center',
      width: 180,
      render: (row: any) => {
        if (row.updateTime) {
          return new Date(Number(row.updateTime)).toLocaleString();
        }
        return '--';
      }
    }
  ]
});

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
      getDataByPage();
    }
  } catch (err) {
    message.error('同步失败，请重试');
  } finally {
    syncLoading.value = false;
  }
}

onMounted(() => {
  getData();
});
</script>

<template>
  <div class="history-position-container">
    <!-- 顶部统计概览区域 -->
    <div class="statistics-section">
      <NCard class="stats-overview" :bordered="false">
        <div class="stats-header">
          <div class="header-content">
            <div class="title-section">
              <NIcon :component="SearchOutlined" class="title-icon" />
              <h3 class="section-title">历史持仓概览</h3>
            </div>
            <div class="total-count">
              <span class="count-label">总持仓数</span>
              <NNumberAnimation
                :from="0"
                :to="statistics.totalPositions"
                :duration="1000"
                class="count-value"
              />
            </div>
          </div>
        </div>

        <!-- 统计指标网格 -->
        <div class="metrics-grid">
          <div class="metric-item primary">
            <div class="metric-icon">
              <div class="icon-wrapper pnl" :class="{ profit: statistics.totalPnl >= 0, loss: statistics.totalPnl < 0 }">
                💰
              </div>
            </div>
            <div class="metric-content">
              <div class="metric-label">累计盈亏</div>
              <div class="metric-value" :class="{ profit: statistics.totalPnl >= 0, loss: statistics.totalPnl < 0 }">
                <span class="prefix">{{ statistics.totalPnl >= 0 ? '+' : '' }}</span>
                <NNumberAnimation
                  :from="0"
                  :to="statistics.totalPnl"
                  :precision="2"
                  show-separator
                  :duration="1500"
                />
              </div>
            </div>
          </div>

          <div class="metric-item">
            <div class="metric-icon">
              <div class="icon-wrapper success">📈</div>
            </div>
            <div class="metric-content">
              <div class="metric-label">盈利交易</div>
              <div class="metric-value success">{{ statistics.profitCount }}</div>
              <div class="metric-extra">{{ statistics.totalPositions > 0 ? `${((statistics.profitCount / statistics.totalPositions) * 100).toFixed(1)}%` : '0%' }}</div>
            </div>
          </div>

          <div class="metric-item">
            <div class="metric-icon">
              <div class="icon-wrapper error">📉</div>
            </div>
            <div class="metric-content">
              <div class="metric-label">亏损交易</div>
              <div class="metric-value error">{{ statistics.lossCount }}</div>
              <div class="metric-extra">{{ statistics.totalPositions > 0 ? `${((statistics.lossCount / statistics.totalPositions) * 100).toFixed(1)}%` : '0%' }}</div>
            </div>
          </div>

          <div class="metric-item">
            <div class="metric-icon">
              <div class="icon-wrapper info">🎯</div>
            </div>
            <div class="metric-content">
              <div class="metric-label">胜率</div>
              <div class="metric-value info">{{ formatPercent(statistics.winRate / 100) }}</div>
              <div class="metric-extra">{{ statistics.profitCount }}/{{ statistics.totalPositions }}</div>
            </div>
          </div>

          <div class="metric-item">
            <div class="metric-icon">
              <div class="icon-wrapper warning">💸</div>
            </div>
            <div class="metric-content">
              <div class="metric-label">累计手续费</div>
              <div class="metric-value" :class="{ success: statistics.totalFee >= 0, error: statistics.totalFee < 0 }">
                {{ formatNumber(statistics.totalFee, 4) }}
              </div>
            </div>
          </div>
        </div>
      </NCard>
    </div>

    <!-- 筛选控制区域 -->
    <div class="filter-section">
      <NCard class="filter-controls" :bordered="false">
        <div class="filter-header">
          <h4 class="filter-title">筛选条件</h4>
          <div class="filter-actions">
            <NButton size="small" :loading="loading" @click="handleRefresh" secondary>
              <template #icon>
                <NIcon :component="ReloadOutlined" />
              </template>
              刷新数据
            </NButton>
            <NButton size="small" type="primary" :loading="syncLoading" @click="handleSync">
              <template #icon>
                <NIcon :component="SyncOutlined" />
              </template>
              同步历史
            </NButton>
          </div>
        </div>

        <div class="filter-controls-grid">
          <div class="filter-group">
            <label class="filter-label">搜索交易对</label>
            <NInput
              v-model:value="quickFilter"
              placeholder="输入交易对名称..."
              clearable
              size="small"
            >
              <template #prefix>
                <NIcon :component="SearchOutlined" />
              </template>
            </NInput>
          </div>

          <div class="filter-group">
            <label class="filter-label">交易所</label>
            <NSelect
              v-model:value="exchangeFilter"
              :options="exchangeOptions"
              placeholder="选择交易所"
              size="small"
            />
          </div>

          <div class="filter-group">
            <label class="filter-label">产品类型</label>
            <NSelect
              v-model:value="instTypeFilter"
              :options="instTypeOptions"
              placeholder="选择产品类型"
              size="small"
            />
          </div>

          <div class="filter-group">
            <label class="filter-label">保证金模式</label>
            <NSelect
              v-model:value="marginModeFilter"
              :options="marginModeOptions"
              placeholder="选择保证金模式"
              size="small"
            />
          </div>

          <div class="filter-group">
            <label class="filter-label">平仓类型</label>
            <NSelect
              v-model:value="lastCloseTypeFilter"
              :options="lastCloseTypeOptions"
              placeholder="选择平仓类型"
              size="small"
            />
          </div>
        </div>
      </NCard>
    </div>

    <!-- 数据展示区域 -->
    <div class="data-section">
      <NCard class="data-table-card" :bordered="false">
        <template #header>
          <div class="table-header">
            <div class="table-title">
              <span>持仓记录</span>
              <NTag size="small" :bordered="false" class="result-count">
                {{ filteredData.length }} 条记录
              </NTag>
            </div>
          </div>
        </template>

        <NDataTable
          :columns="columns"
          :data="filteredData"
          :loading="loading"
          :pagination="mobilePagination"
          :row-key="(row: any) => row.positionId"
          :scroll-x="1800"
          :single-line="false"
          flex-height
          striped
          class="position-table"
        />
      </NCard>
    </div>
  </div>
</template>

<style scoped lang="scss">
// 整体容器
.history-position-container {
  @apply flex flex-col h-full;
  padding: 20px;
  gap: 20px;
  background: var(--n-color-target);
  min-height: 100vh;
}

// 统计概览区域 (占比: ~25%)
.statistics-section {
  flex: 0 0 auto;

  .stats-overview {
    background: linear-gradient(135deg, var(--n-color) 0%, var(--n-color-target) 100%);
    border: 1px solid var(--n-border-color);
    border-radius: 12px;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
    overflow: hidden;
    transition: all 0.3s ease;

    &:hover {
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
    }

    .stats-header {
      padding: 20px 24px 16px;
      border-bottom: 1px solid var(--n-divider-color);

      .header-content {
        display: flex;
        justify-content: space-between;
        align-items: center;

        .title-section {
          display: flex;
          align-items: center;
          gap: 12px;

          .title-icon {
            font-size: 20px;
            color: var(--n-primary-color);
          }

          .section-title {
            margin: 0;
            font-size: 18px;
            font-weight: 600;
            color: var(--n-text-color-1);
          }
        }

        .total-count {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 4px;

          .count-label {
            font-size: 12px;
            color: var(--n-text-color-3);
          }

          .count-value {
            font-size: 24px;
            font-weight: 700;
            color: var(--n-primary-color);
          }
        }
      }
    }

    .metrics-grid {
      display: grid;
      grid-template-columns: 2fr repeat(4, 1fr);
      gap: 1px;
      padding: 0;
      background: var(--n-divider-color);

      .metric-item {
        background: var(--n-color);
        padding: 20px;
        display: flex;
        align-items: center;
        gap: 16px;
        transition: all 0.3s ease;
        position: relative;

        &:hover {
          background: var(--n-color-target);
          transform: translateY(-1px);
        }

        &.primary {
          background: linear-gradient(135deg, var(--n-primary-color-hover) 0%, var(--n-primary-color) 100%);
          color: white;

          &:hover {
            background: linear-gradient(135deg, var(--n-primary-color) 0%, var(--n-primary-color-pressed) 100%);
          }

          .metric-label,
          .metric-value,
          .prefix {
            color: white !important;
          }
        }

        .metric-icon {
          flex: 0 0 auto;

          .icon-wrapper {
            width: 48px;
            height: 48px;
            border-radius: 12px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 20px;
            font-weight: bold;
            transition: transform 0.3s ease;

            &:hover {
              transform: scale(1.05);
            }

            &.pnl {
              &.profit {
                background: rgba(82, 196, 26, 0.15);
                color: #52c41a;
                box-shadow: 0 0 0 1px rgba(82, 196, 26, 0.2);
              }

              &.loss {
                background: rgba(245, 34, 45, 0.15);
                color: #f5222d;
                box-shadow: 0 0 0 1px rgba(245, 34, 45, 0.2);
              }
            }

            &.success {
              background: rgba(82, 196, 26, 0.15);
              color: #52c41a;
              box-shadow: 0 0 0 1px rgba(82, 196, 26, 0.2);
            }

            &.error {
              background: rgba(245, 34, 45, 0.15);
              color: #f5222d;
              box-shadow: 0 0 0 1px rgba(245, 34, 45, 0.2);
            }

            &.info {
              background: rgba(24, 144, 255, 0.15);
              color: #1890ff;
              box-shadow: 0 0 0 1px rgba(24, 144, 255, 0.2);
            }

            &.warning {
              background: rgba(250, 173, 20, 0.15);
              color: #faad14;
              box-shadow: 0 0 0 1px rgba(250, 173, 20, 0.2);
            }
          }
        }

        .metric-content {
          flex: 1;
          min-width: 0;

          .metric-label {
            font-size: 12px;
            color: var(--n-text-color-3);
            margin-bottom: 4px;
            font-weight: 500;
          }

          .metric-value {
            font-size: 18px;
            font-weight: 700;
            color: var(--n-text-color-1);
            display: flex;
            align-items: baseline;
            gap: 2px;
            margin-bottom: 2px;

            &.profit {
              color: #52c41a;
            }

            &.loss {
              color: #f5222d;
            }

            &.success {
              color: #52c41a;
            }

            &.error {
              color: #f5222d;
            }

            &.info {
              color: #1890ff;
            }

            .prefix {
              font-size: 14px;
              font-weight: 600;
            }
          }

          .metric-extra {
            font-size: 11px;
            color: var(--n-text-color-3);
            font-weight: 500;
          }
        }
      }
    }
  }
}

// 筛选控制区域 (占比: ~15%)
.filter-section {
  flex: 0 0 auto;

  .filter-controls {
    border: 1px solid var(--n-border-color);
    border-radius: 12px;
    overflow: hidden;

    .filter-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 20px;
      background: var(--n-color-target);
      border-bottom: 1px solid var(--n-divider-color);

      .filter-title {
        margin: 0;
        font-size: 14px;
        font-weight: 600;
        color: var(--n-text-color-2);
      }

      .filter-actions {
        display: flex;
        gap: 8px;
      }
    }

    .filter-controls-grid {
      display: grid;
      grid-template-columns: 2fr repeat(4, 1fr);
      gap: 20px;
      padding: 20px;
      background: var(--n-color);

      .filter-group {
        display: flex;
        flex-direction: column;
        gap: 6px;

        .filter-label {
          font-size: 12px;
          color: var(--n-text-color-3);
          font-weight: 500;
          margin: 0;
        }
      }
    }
  }
}

// 数据展示区域 (占比: ~60%)
.data-section {
  flex: 1;
  min-height: 0;

  .data-table-card {
    height: 100%;
    border: 1px solid var(--n-border-color);
    border-radius: 12px;
    overflow: hidden;
    display: flex;
    flex-direction: column;

    .table-header {
      padding: 16px 20px;
      background: var(--n-color-target);
      border-bottom: 1px solid var(--n-divider-color);

      .table-title {
        display: flex;
        align-items: center;
        justify-content: space-between;

        span {
          font-size: 14px;
          font-weight: 600;
          color: var(--n-text-color-1);
        }

        .result-count {
          background: var(--n-primary-color-hover);
          color: var(--n-primary-color);
          font-weight: 500;
        }
      }
    }

    :deep(.n-card__content) {
      flex: 1;
      padding: 0;
      display: flex;
      flex-direction: column;
    }

    .position-table {
      flex: 1;

      :deep(.n-data-table-wrapper) {
        flex: 1;
      }

      :deep(.n-data-table-base-table-header) {
        background: var(--n-color-target);
      }

      :deep(.n-data-table-th) {
        font-weight: 600;
        color: var(--n-text-color-2);
        border-bottom: 1px solid var(--n-divider-color);
      }

      :deep(.n-data-table-td) {
        border-bottom: 1px solid var(--n-divider-color);
      }

      :deep(.n-data-table-tr:hover .n-data-table-td) {
        background: var(--n-color-target);
      }
    }
  }
}

// 响应式设计
@media (max-width: 1200px) {
  .statistics-section {
    .stats-overview .metrics-grid {
      grid-template-columns: 1fr 1fr 1fr;

      .metric-item:first-child {
        grid-column: span 3;
      }
    }
  }

  .filter-section {
    .filter-controls .filter-controls-grid {
      grid-template-columns: repeat(3, 1fr);

      .filter-group:first-child {
        grid-column: span 3;
      }
    }
  }
}

@media (max-width: 768px) {
  .history-position-container {
    padding: 12px;
    gap: 16px;
  }

  .statistics-section {
    .stats-overview {
      .stats-header .header-content {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .metrics-grid {
        grid-template-columns: 1fr;

        .metric-item {
          padding: 16px;

          &:first-child {
            grid-column: span 1;
          }
        }
      }
    }
  }

  .filter-section {
    .filter-controls {
      .filter-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }

      .filter-controls-grid {
        grid-template-columns: 1fr;

        .filter-group:first-child {
          grid-column: span 1;
        }
      }
    }
  }
}

@media (max-width: 480px) {
  .history-position-container {
    padding: 8px;
    gap: 12px;
  }

  .statistics-section .stats-overview .metrics-grid .metric-item {
    padding: 12px;
    gap: 12px;

    .metric-icon .icon-wrapper {
      width: 40px;
      height: 40px;
      font-size: 16px;
    }

    .metric-content .metric-value {
      font-size: 16px;
    }
  }
}
</style>
