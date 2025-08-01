<script setup lang="ts">
import { computed, h, ref } from 'vue';
import {
  NBadge,
  NButton,
  NCard,
  NDataTable,
  NDivider,
  NGrid,
  NGridItem,
  NIcon,
  NPopconfirm,
  NSpace,
  NStatistic,
  NTag,
  NTooltip
} from 'naive-ui';
import { fetchBatchDeleteExchangePosition, fetchGetExchangePositionList } from '@/service/api/exchange/position';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useDownload } from '@/hooks/business/download';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import TableHeaderOperation from '@/components/advanced/table-header-operation.vue';
import ButtonIcon from '@/components/custom/button-icon.vue';
import ExchangePositionOperateDrawer from './modules/okx-position-operate-drawer.vue';
import ExchangePositionSearch from './modules/okx-position-search.vue';

defineOptions({
  name: 'ExchangePositionList'
});

const appStore = useAppStore();
const { download } = useDownload();
const { hasAuth } = useAuth();

// 产品类型映射
const instTypeMap: Record<string, { label: string; color: string; bgColor: string }> = {
  MARGIN: { label: '杠杆', color: '#1890ff', bgColor: '#e6f7ff' },
  SWAP: { label: '永续', color: '#52c41a', bgColor: '#f6ffed' },
  FUTURES: { label: '交割', color: '#fa8c16', bgColor: '#fff7e6' },
  OPTION: { label: '期权', color: '#722ed1', bgColor: '#f9f0ff' }
};

// 保证金模式映射
const marginModeMap: Record<string, { label: string; color: string }> = {
  cross: { label: '全仓', color: '#52c41a' },
  isolated: { label: '逐仓', color: '#1890ff' }
};

// 持仓方向映射
const positionSideMap: Record<string, { label: string; color: string; icon: string }> = {
  long: { label: '做多', color: '#52c41a', icon: '↗' },
  short: { label: '做空', color: '#ff4d4f', icon: '↘' },
  net: { label: '净持仓', color: '#1890ff', icon: '↔' }
};

// 格式化数字
const formatNumber = (value: number | null | undefined, decimals = 4): string => {
  if (value === null || value === undefined) return '--';
  const num = Number(value);
  if (Math.abs(num) >= 1000000) {
    return `${(num / 1000000).toFixed(2)}M`;
  }
  if (Math.abs(num) >= 1000) {
    return `${(num / 1000).toFixed(2)}K`;
  }
  return num.toFixed(decimals);
};

// 格式化百分比
const formatPercent = (value: number | null | undefined): string => {
  if (value === null || value === undefined) return '--';
  const percent = Number(value) * 100;
  return `${percent >= 0 ? '+' : ''}${percent.toFixed(2)}%`;
};

// 获取盈亏颜色
const getPnlColor = (value: number | null | undefined): string => {
  if (value === null || value === undefined || value === 0) return '#8c8c8c';
  return value > 0 ? '#52c41a' : '#ff4d4f';
};

// 获取风险等级颜色
const getRiskColor = (ratio: number | null | undefined): string => {
  if (!ratio) return '#8c8c8c';
  const r = Number(ratio);
  if (r >= 0.8) return '#ff4d4f';
  if (r >= 0.6) return '#fa8c16';
  if (r >= 0.4) return '#fadb14';
  return '#52c41a';
};

const {
  columns,
  columnChecks,
  data,
  getData,
  getDataByPage,
  loading,
  mobilePagination,
  searchParams,
  resetSearchParams
} = useTable({
  apiFn: fetchGetExchangePositionList,
  apiParams: {
    pageNum: 1,
    pageSize: 10,
    exchangeCode: '',
    userId: '',
    instType: '',
    marginMode: '',
    positionId: '',
    positionSide: '',
    instId: '',
    positionAmount: '',
    positionCurrency: '',
    unrealizedProfitLoss: '',
    leverage: '',
    markPrice: '',
    liquidationPrice: '',
    marginRatio: '',
    positionCreateTime: '',
    positionUpdateTime: ''
  },
  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48
    },
    {
      key: 'instId',
      title: '交易对',
      align: 'left',
      width: 160,
      fixed: 'left',
      render: (row: any) => {
        const config = instTypeMap[row.instType];
        return h('div', { class: 'flex items-center gap-2' }, [
          h('div', { class: 'flex flex-col' }, [
            h('span', { class: 'font-bold text-base trading-pair' }, row.instId || '--'),
            config
              ? h(
                  'span',
                  {
                    class: 'text-xs px-1 rounded',
                    style: { color: config.color, backgroundColor: config.bgColor }
                  },
                  config.label
                )
              : null
          ])
        ]);
      }
    },
    {
      key: 'positionInfo',
      title: '持仓信息',
      align: 'left',
      width: 180,
      render: (row: any) => {
        const sideConfig = positionSideMap[row.positionSide];
        const marginConfig = marginModeMap[row.marginMode];

        return h('div', { class: 'flex flex-col gap-1' }, [
          h('div', { class: 'flex items-center gap-2' }, [
            sideConfig
              ? h(
                  'span',
                  {
                    class: 'text-base font-bold',
                    style: { color: sideConfig.color }
                  },
                  sideConfig.icon
                )
              : null,
            h(
              'span',
              {
                class: 'font-semibold text-sm',
                style: { color: sideConfig?.color || '#8c8c8c' }
              },
              sideConfig?.label || row.positionSide
            ),
            h('span', { class: 'text-xs px-1 rounded bg-gray-100' }, `${row.leverage || '--'}x`)
          ]),
          marginConfig
            ? h(
                'span',
                {
                  class: 'text-xs',
                  style: { color: marginConfig.color }
                },
                marginConfig.label
              )
            : null
        ]);
      }
    },
    {
      key: 'positionAmount',
      title: '持仓数量',
      align: 'right',
      width: 140,
      render: (row: any) => {
        const amount = Number(row.positionAmount || 0);
        return h('div', { class: 'flex flex-col items-end' }, [
          h(
            'span',
            {
              class: 'font-mono font-semibold',
              style: { color: getPnlColor(amount) }
            },
            formatNumber(amount, 6)
          ),
          h('span', { class: 'text-xs text-gray-500' }, row.positionCurrency || '--')
        ]);
      }
    },
    {
      key: 'priceInfo',
      title: '价格信息',
      align: 'right',
      width: 160,
      render: (row: any) => {
        return h('div', { class: 'flex flex-col items-end gap-1' }, [
          h('div', { class: 'flex items-center gap-2' }, [
            h('span', { class: 'text-xs text-gray-500' }, '标记:'),
            h('span', { class: 'font-mono text-sm' }, formatNumber(row.markPrice, 2))
          ]),
          h('div', { class: 'flex items-center gap-2' }, [
            h('span', { class: 'text-xs text-gray-500' }, '开仓:'),
            h('span', { class: 'font-mono text-sm' }, formatNumber(row.averagePrice, 2))
          ]),
          row.liquidationPrice
            ? h('div', { class: 'flex items-center gap-2' }, [
                h(
                  NTooltip,
                  {},
                  {
                    trigger: () =>
                      h(
                        'span',
                        {
                          class: 'text-xs font-bold',
                          style: { color: '#fa8c16' }
                        },
                        '⚠'
                      ),
                    default: () => '强平价格'
                  }
                ),
                h(
                  'span',
                  {
                    class: 'font-mono text-xs',
                    style: { color: '#fa8c16' }
                  },
                  formatNumber(row.liquidationPrice, 2)
                )
              ])
            : null
        ]);
      }
    },
    {
      key: 'pnlInfo',
      title: '盈亏信息',
      align: 'right',
      width: 160,
      render: (row: any) => {
        const pnl = Number(row.unrealizedProfitLoss || 0);
        const pnlRate = Number(row.unrealizedProfitLossRate || 0);

        return h('div', { class: 'flex flex-col items-end gap-1' }, [
          h(
            'span',
            {
              class: 'font-mono font-bold text-base',
              style: { color: getPnlColor(pnl) }
            },
            `${pnl >= 0 ? '+' : ''}${formatNumber(pnl, 2)}`
          ),
          h(
            'span',
            {
              class: 'font-mono text-sm',
              style: { color: getPnlColor(pnlRate) }
            },
            formatPercent(pnlRate)
          )
        ]);
      }
    },
    {
      key: 'marginInfo',
      title: '保证金信息',
      align: 'right',
      width: 160,
      render: (row: any) => {
        const ratio = Number(row.marginRatio || 0);
        const balance = Number(row.marginBalance || 0);

        return h('div', { class: 'flex flex-col items-end gap-1' }, [
          h('div', { class: 'flex items-center gap-2' }, [
            h('span', { class: 'text-xs text-gray-500' }, '余额:'),
            h('span', { class: 'font-mono text-sm' }, formatNumber(balance, 2))
          ]),
          h('div', { class: 'flex items-center gap-2' }, [
            h('span', { class: 'text-xs text-gray-500' }, '保证金率:'),
            h(
              'span',
              {
                class: 'font-mono text-sm font-semibold',
                style: { color: getRiskColor(ratio) }
              },
              formatPercent(ratio)
            )
          ])
        ]);
      }
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 120,
      fixed: 'right',
      render: (row: any) => {
        const showEdit = hasAuth('position:exchangePosition:edit');
        const showDelete = hasAuth('position:exchangePosition:remove');

        if (!showEdit && !showDelete) return null;

        const buttons = [];

        if (showEdit) {
          buttons.push(
            h(
              NButton,
              {
                size: 'small',
                type: 'primary',
                ghost: true,
                onClick: () => edit(row.rowId)
              },
              () => '编辑'
            )
          );
        }

        if (showDelete) {
          buttons.push(
            h(
              NPopconfirm,
              {
                onPositiveClick: () => handleDelete(row.rowId)
              },
              {
                trigger: () =>
                  h(
                    NButton,
                    {
                      size: 'small',
                      type: 'error',
                      ghost: true
                    },
                    () => '删除'
                  ),
                default: () => '确认删除此持仓？'
              }
            )
          );
        }

        return h(NSpace, { size: 8 }, () => buttons);
      }
    }
  ]
});

// 计算统计数据
const statistics = computed(() => {
  const positions = data.value || [];
  const totalPnl = positions.reduce((sum, pos) => sum + (pos.unrealizedProfitLoss || 0), 0);
  const longCount = positions.filter(pos => pos.positionSide === 'long').length;
  const shortCount = positions.filter(pos => pos.positionSide === 'short').length;
  const profitCount = positions.filter(pos => (pos.unrealizedProfitLoss || 0) > 0).length;

  return {
    totalPnl,
    totalPositions: positions.length,
    longCount,
    shortCount,
    profitCount,
    lossCount: positions.length - profitCount
  };
});

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, checkedRowKeys, onBatchDeleted, onDeleted } =
  useTableOperate(data, getData);

async function handleBatchDelete() {
  const { error } = await fetchBatchDeleteExchangePosition(checkedRowKeys.value);
  if (error) return;
  onBatchDeleted();
}

async function handleDelete(rowId: string | number) {
  const { error } = await fetchBatchDeleteExchangePosition([rowId]);
  if (error) return;
  onDeleted();
}

function edit(rowId: string | number) {
  handleEdit('rowId', rowId);
}

function handleExport() {
  download('/position/exchangePosition/export', searchParams, `持仓数据_${new Date().getTime()}.xlsx`);
}
</script>

<template>
  <div class="trading-position-page">
    <!-- 搜索区域 -->
    <ExchangePositionSearch
      v-model:model="searchParams"
      class="search-section"
      @reset="resetSearchParams"
      @search="getDataByPage"
    />

    <!-- 统计概览 -->
    <NCard :bordered="false" size="small" class="stats-card" style="display: none">
      <NGrid :cols="6" :x-gap="24">
        <NGridItem>
          <NStatistic label="总持仓" :value="statistics.totalPositions">
            <template #suffix>
              <span class="text-gray-500">个</span>
            </template>
          </NStatistic>
        </NGridItem>
        <NGridItem>
          <NStatistic
            label="总盈亏"
            :value="formatNumber(statistics.totalPnl, 2)"
            :value-style="{ color: getPnlColor(statistics.totalPnl), fontWeight: 'bold' }"
          >
            <template #prefix>
              <span v-if="statistics.totalPnl >= 0">+</span>
            </template>
          </NStatistic>
        </NGridItem>
        <NGridItem>
          <NStatistic label="做多" :value="statistics.longCount">
            <template #suffix>
              <span class="text-success">个</span>
            </template>
          </NStatistic>
        </NGridItem>
        <NGridItem>
          <NStatistic label="做空" :value="statistics.shortCount">
            <template #suffix>
              <span class="text-error">个</span>
            </template>
          </NStatistic>
        </NGridItem>
        <NGridItem>
          <NStatistic label="盈利" :value="statistics.profitCount">
            <template #suffix>
              <span class="text-success">个</span>
            </template>
          </NStatistic>
        </NGridItem>
        <NGridItem>
          <NStatistic label="亏损" :value="statistics.lossCount">
            <template #suffix>
              <span class="text-error">个</span>
            </template>
          </NStatistic>
        </NGridItem>
      </NGrid>
    </NCard>

    <!-- 持仓列表 -->
    <NCard :bordered="false" size="small" class="position-table-card">
      <template #header>
        <div class="flex items-center gap-2">
          <span class="text-lg font-semibold">持仓列表</span>
          <NBadge :value="statistics.totalPositions" :max="99" />
        </div>
      </template>

      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :disabled-delete="checkedRowKeys.length === 0"
          :loading="loading"
          :show-add="hasAuth('position:exchangePosition:add')"
          :show-delete="hasAuth('position:exchangePosition:remove')"
          :show-export="hasAuth('position:exchangePosition:export')"
          @add="handleAdd"
          @delete="handleBatchDelete"
          @export="handleExport"
          @refresh="getData"
        />
      </template>

      <NDataTable
        v-model:checked-row-keys="checkedRowKeys"
        :columns="columns"
        :data="data"
        :loading="loading"
        :pagination="mobilePagination"
        :row-key="(row: any) => row.rowId"
        :scroll-x="1200"
        :single-line="false"
        :flex-height="!appStore.isMobile"
        :row-class-name="
          (row: any) => {
            const pnl = Number(row.unrealizedProfitLoss || 0);
            return pnl > 0 ? 'profit-row' : pnl < 0 ? 'loss-row' : '';
          }
        "
        size="small"
        remote
        class="position-table"
      />

      <ExchangePositionOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped>
.trading-position-page {
  @apply min-h-screen bg-gray-50 p-4 space-y-4;
}

.search-section {
  @apply mb-4;
}

.stats-card {
  @apply bg-white shadow-sm border border-gray-200;
}

.position-table-card {
  @apply bg-white shadow-sm border border-gray-200 flex-1;
}

.position-table {
  @apply min-h-96;
}

/* 交易对样式 */
.trading-pair {
  @apply text-gray-900 tracking-wide;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

/* 表格行样式 */
:deep(.profit-row) {
  background-color: rgba(82, 196, 26, 0.02);
  border-left: 3px solid #52c41a;
}

:deep(.loss-row) {
  background-color: rgba(255, 77, 79, 0.02);
  border-left: 3px solid #ff4d4f;
}

:deep(.n-data-table-th) {
  @apply bg-gray-50 font-semibold text-gray-700;
  border-bottom: 2px solid #e5e7eb;
}

:deep(.n-data-table-td) {
  @apply border-b border-gray-100;
  padding: 12px 16px;
}

:deep(.n-data-table-tr:hover .n-data-table-td) {
  @apply bg-blue-50;
}

/* 统计卡片样式 */
:deep(.n-statistic .n-statistic-value) {
  @apply text-xl font-bold;
}

:deep(.n-statistic .n-statistic-label) {
  @apply text-sm text-gray-600 font-medium;
}

/* 颜色定义 */
.text-success {
  color: #52c41a;
}

.text-error {
  color: #ff4d4f;
}

.text-warning {
  color: #fa8c16;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .trading-position-page {
    @apply p-2 space-y-2;
  }

  :deep(.n-grid) {
    grid-template-columns: repeat(3, 1fr) !important;
  }
}
</style>
