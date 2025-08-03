<script setup lang="ts">
import { computed, h, ref, watch } from 'vue';
import {
  NBadge,
  NButton,
  NCard,
  NDataTable,
  NDivider,
  NGrid,
  NGridItem,
  NIcon,
  NInput,
  NPopconfirm,
  NProgress,
  NSelect,
  NSpace,
  NStatistic,
  NSwitch,
  NTag,
  NTooltip,
  useMessage
} from 'naive-ui';
import {
  FallOutlined,
  ReloadOutlined,
  RiseOutlined,
  SearchOutlined,
  SyncOutlined,
  WarningOutlined
} from '@vicons/antd';
import {
  fetchBatchDeleteExchangePosition,
  fetchGetExchangePositionList,
  fetchSyncExchangePosition
} from '@/service/api/exchange/position';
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
const message = useMessage();

// 视图模式
const viewMode = ref<'card' | 'table'>('table');
const showOnlyProfit = ref(false);
const quickFilter = ref('');
const exchangeFilter = ref('all');
const sortBy = ref<'pnl' | 'amount' | 'time'>('pnl');
const sortOrder = ref<'asc' | 'desc'>('desc');

// 同步相关状态
const syncLoading = ref(false);
const syncExchangeVisible = ref(false);
const selectedSyncExchange = ref('okx');

// 交易所选项
const exchangeOptions = [
  { label: '全部交易所', value: 'all' },
  { label: 'OKX', value: 'okx' },
  { label: 'Binance', value: 'binance' }
];

// 产品类型映射
const instTypeMap: Record<string, { label: string; color: string; bgColor: string; icon: string }> = {
  MARGIN: { label: '杠杆', color: '#1890ff', bgColor: '#e6f7ff', icon: '⚡' },
  SWAP: { label: '永续', color: '#52c41a', bgColor: '#f6ffed', icon: '∞' },
  FUTURES: { label: '交割', color: '#fa8c16', bgColor: '#fff7e6', icon: '📅' },
  OPTION: { label: '期权', color: '#722ed1', bgColor: '#f9f0ff', icon: '🎯' }
};

// 保证金模式映射
const marginModeMap: Record<string, { label: string; color: string; icon: string }> = {
  cross: { label: '全仓', color: '#52c41a', icon: '🔗' },
  isolated: { label: '逐仓', color: '#1890ff', icon: '🔒' }
};

// 持仓方向映射
const positionSideMap: Record<string, { label: string; color: string; icon: string; bgColor: string }> = {
  long: { label: '做多', color: '#52c41a', icon: '📈', bgColor: 'rgba(82, 196, 26, 0.1)' },
  short: { label: '做空', color: '#ff4d4f', icon: '📉', bgColor: 'rgba(255, 77, 79, 0.1)' },
  net: { label: '净持仓', color: '#1890ff', icon: '⚖️', bgColor: 'rgba(24, 144, 255, 0.1)' }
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

// 获取风险等级颜色和状态
const getRiskInfo = (ratio: number | null | undefined) => {
  if (!ratio) return { color: '#8c8c8c', level: '安全', percentage: 0 };
  const r = Number(ratio);
  if (r >= 0.9) return { color: '#ff4d4f', level: '极高风险', percentage: r * 100 };
  if (r >= 0.8) return { color: '#ff7875', level: '高风险', percentage: r * 100 };
  if (r >= 0.6) return { color: '#fa8c16', level: '中风险', percentage: r * 100 };
  if (r >= 0.4) return { color: '#fadb14', level: '低风险', percentage: r * 100 };
  return { color: '#52c41a', level: '安全', percentage: r * 100 };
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
    pageSize: 20,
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
      width: 48,
      fixed: 'left'
    },
    {
      key: 'instId',
      title: '交易对',
      align: 'left',
      width: 180,
      fixed: 'left',
      render: (row: any) => {
        const config = instTypeMap[row.instType];
        return h('div', { class: 'trading-pair-cell' }, [
          h('div', { class: 'pair-main' }, [
            h('span', { class: 'pair-symbol' }, row.instId || '--'),
            config
              ? h('span', { class: 'pair-type', style: { color: config.color, backgroundColor: config.bgColor } }, [
                  h('span', { class: 'type-icon' }, config.icon),
                  h('span', {}, config.label)
                ])
              : null
          ])
        ]);
      }
    },
    {
      key: 'positionInfo',
      title: '持仓信息',
      align: 'left',
      width: 200,
      render: (row: any) => {
        const sideConfig = positionSideMap[row.positionSide];
        const marginConfig = marginModeMap[row.marginMode];

        return h('div', { class: 'position-info-cell' }, [
          h('div', { class: 'position-side', style: { backgroundColor: sideConfig?.bgColor } }, [
            h('span', { class: 'side-icon' }, sideConfig?.icon),
            h(
              'span',
              { class: 'side-label', style: { color: sideConfig?.color } },
              sideConfig?.label || row.positionSide
            ),
            h('span', { class: 'leverage-badge' }, `${row.leverage || '--'}x`)
          ]),
          h('div', { class: 'margin-mode' }, [
            h('span', { class: 'mode-icon' }, marginConfig?.icon),
            h(
              'span',
              { class: 'mode-label', style: { color: marginConfig?.color } },
              marginConfig?.label || row.marginMode
            )
          ])
        ]);
      }
    },
    {
      key: 'positionAmount',
      title: '持仓数量',
      align: 'right',
      width: 160,
      render: (row: any) => {
        const amount = Number(row.positionAmount || 0);
        return h('div', { class: 'amount-cell' }, [
          h('span', { class: 'amount-value', style: { color: getPnlColor(amount) } }, formatNumber(amount, 6)),
          h('span', { class: 'amount-currency' }, row.positionCurrency || '--')
        ]);
      }
    },
    {
      key: 'priceInfo',
      title: '价格信息',
      align: 'right',
      width: 180,
      render: (row: any) => {
        return h('div', { class: 'price-info-cell' }, [
          h('div', { class: 'price-row' }, [
            h('span', { class: 'price-label' }, '标记'),
            h('span', { class: 'price-value mark-price' }, formatNumber(row.markPrice, 2))
          ]),
          h('div', { class: 'price-row' }, [
            h('span', { class: 'price-label' }, '开仓'),
            h('span', { class: 'price-value avg-price' }, formatNumber(row.averagePrice, 2))
          ]),
          row.liquidationPrice
            ? h('div', { class: 'price-row liquidation' }, [
                h(
                  NTooltip,
                  {},
                  {
                    trigger: () => h('span', { class: 'price-label warning' }, '⚠ 强平'),
                    default: () => '强制平仓价格'
                  }
                ),
                h('span', { class: 'price-value liq-price' }, formatNumber(row.liquidationPrice, 2))
              ])
            : null
        ]);
      }
    },
    {
      key: 'pnlInfo',
      title: '盈亏信息',
      align: 'right',
      width: 180,
      render: (row: any) => {
        const pnl = Number(row.unrealizedProfitLoss || 0);
        const pnlRate = Number(row.unrealizedProfitLossRate || 0);

        return h('div', { class: 'pnl-cell' }, [
          h('div', { class: 'pnl-amount' }, [
            h(
              'span',
              { class: 'pnl-value', style: { color: getPnlColor(pnl) } },
              `${pnl >= 0 ? '+' : ''}${formatNumber(pnl, 2)}`
            ),
            pnl !== 0
              ? h(
                  NIcon,
                  {
                    size: 16,
                    color: getPnlColor(pnl),
                    class: 'pnl-trend-icon'
                  },
                  {
                    default: () => (pnl > 0 ? h(RiseOutlined) : h(FallOutlined))
                  }
                )
              : null
          ]),
          h('span', { class: 'pnl-rate', style: { color: getPnlColor(pnlRate) } }, formatPercent(pnlRate))
        ]);
      }
    },
    {
      key: 'marginInfo',
      title: '保证金信息',
      align: 'right',
      width: 200,
      render: (row: any) => {
        const ratio = Number(row.marginRatio || 0);
        const balance = Number(row.marginBalance || 0);
        const riskInfo = getRiskInfo(ratio);

        return h('div', { class: 'margin-info-cell' }, [
          h('div', { class: 'margin-balance' }, [
            h('span', { class: 'balance-label' }, '余额'),
            h('span', { class: 'balance-value' }, formatNumber(balance, 2))
          ]),
          h('div', { class: 'margin-ratio' }, [
            h('span', { class: 'ratio-label' }, '保证金率'),
            h('div', { class: 'ratio-info' }, [
              h(NProgress, {
                type: 'line',
                percentage: riskInfo.percentage,
                color: riskInfo.color,
                railColor: '#f0f0f0',
                height: 6,
                showIndicator: false,
                style: { width: '60px', marginRight: '8px' }
              }),
              h('span', { class: 'ratio-value', style: { color: riskInfo.color } }, formatPercent(ratio)),
              ratio >= 0.8 ? h(NIcon, { size: 14, color: '#fa8c16' }, { default: () => h(WarningOutlined) }) : null
            ])
          ])
        ]);
      }
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 140,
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
              { default: () => '编辑' }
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
                    { default: () => '删除' }
                  ),
                default: () => '确认删除此持仓？'
              }
            )
          );
        }

        return h(NSpace, { size: 8 }, { default: () => buttons });
      }
    }
  ]
});

// 计算统计数据
const statistics = computed(() => {
  const positions = data.value || [];
  const totalPnl = positions.reduce((sum, pos) => sum + (pos.unrealizedProfitLoss || 0), 0);
  const totalValue = positions.reduce((sum, pos) => sum + (pos.positionNotionalUsd || 0), 0);
  const longCount = positions.filter(pos => pos.positionSide === 'long').length;
  const shortCount = positions.filter(pos => pos.positionSide === 'short').length;
  const profitCount = positions.filter(pos => (pos.unrealizedProfitLoss || 0) > 0).length;
  const highRiskCount = positions.filter(pos => (pos.marginRatio || 0) >= 0.8).length;

  return {
    totalPnl,
    totalValue,
    totalPositions: positions.length,
    longCount,
    shortCount,
    profitCount,
    lossCount: positions.length - profitCount,
    highRiskCount
  };
});

// 过滤后的数据
const filteredData = computed(() => {
  let filtered = data.value || [];

  // 交易所筛选
  if (exchangeFilter.value !== 'all') {
    filtered = filtered.filter(pos => pos.exchangeCode?.toLowerCase() === exchangeFilter.value);
  }

  if (showOnlyProfit.value) {
    filtered = filtered.filter(pos => (pos.unrealizedProfitLoss || 0) > 0);
  }

  if (quickFilter.value) {
    const filter = quickFilter.value.toLowerCase();
    filtered = filtered.filter(
      pos => pos.instId?.toLowerCase().includes(filter) || pos.positionCurrency?.toLowerCase().includes(filter)
    );
  }

  // 排序
  filtered.sort((a, b) => {
    let aVal;
    let bVal;
    switch (sortBy.value) {
      case 'pnl':
        aVal = a.unrealizedProfitLoss || 0;
        bVal = b.unrealizedProfitLoss || 0;
        break;
      case 'amount':
        aVal = Math.abs(a.positionAmount || 0);
        bVal = Math.abs(b.positionAmount || 0);
        break;
      case 'time':
        aVal = new Date(a.positionUpdateTime || 0).getTime();
        bVal = new Date(b.positionUpdateTime || 0).getTime();
        break;
      default:
        return 0;
    }
    return sortOrder.value === 'desc' ? bVal - aVal : aVal - bVal;
  });

  return filtered;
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

function handleRefresh() {
  getData();
}

// 同步持仓数据
async function handleSync() {
  if (selectedSyncExchange.value === 'all') {
    message.warning('请选择具体的交易所进行同步');
    return;
  }

  syncLoading.value = true;
  try {
    const { error } = await fetchSyncExchangePosition(selectedSyncExchange.value);
    if (!error) {
      message.success('同步成功');
      getDataByPage();
    }
  } catch (err) {
    message.error('同步失败，请重试');
  } finally {
    syncLoading.value = false;
    syncExchangeVisible.value = false;
  }
}

// 显示同步对话框
function showSyncDialog() {
  syncExchangeVisible.value = true;
}

// 监听交易所筛选器变化，立即触发查询
watch(exchangeFilter, () => {
  getDataByPage();
});
</script>

<template>
  <div class="h-full flex-col-stretch gap-12px overflow-hidden lt-sm:overflow-auto">
    <!-- 搜索区域 -->
    <ExchangePositionSearch v-model:model="searchParams" @reset="resetSearchParams" @search="getDataByPage" />

    <!-- 统计概览卡片 -->
    <div class="stats-overview">
      <NGrid :cols="appStore.isMobile ? 2 : 6" :x-gap="16" :y-gap="16">
        <NGridItem>
          <div class="stat-card">
            <div class="stat-icon total">📊</div>
            <div class="stat-content">
              <div class="stat-value">{{ statistics.totalPositions }}</div>
              <div class="stat-label">总持仓</div>
            </div>
          </div>
        </NGridItem>
        <NGridItem>
          <div class="stat-card">
            <div class="stat-icon" :class="statistics.totalPnl >= 0 ? 'profit' : 'loss'">
              {{ statistics.totalPnl >= 0 ? '📈' : '📉' }}
            </div>
            <div class="stat-content">
              <div class="stat-value" :style="{ color: getPnlColor(statistics.totalPnl) }">
                {{ statistics.totalPnl >= 0 ? '+' : '' }}{{ formatNumber(statistics.totalPnl, 2) }}
              </div>
              <div class="stat-label">总盈亏</div>
            </div>
          </div>
        </NGridItem>
        <NGridItem>
          <div class="stat-card">
            <div class="stat-icon long">🟢</div>
            <div class="stat-content">
              <div class="stat-value text-success">{{ statistics.longCount }}</div>
              <div class="stat-label">做多</div>
            </div>
          </div>
        </NGridItem>
        <NGridItem>
          <div class="stat-card">
            <div class="stat-icon short">🔴</div>
            <div class="stat-content">
              <div class="stat-value text-error">{{ statistics.shortCount }}</div>
              <div class="stat-label">做空</div>
            </div>
          </div>
        </NGridItem>
        <NGridItem>
          <div class="stat-card">
            <div class="stat-icon profit">💰</div>
            <div class="stat-content">
              <div class="stat-value text-success">{{ statistics.profitCount }}</div>
              <div class="stat-label">盈利</div>
            </div>
          </div>
        </NGridItem>
        <NGridItem>
          <div class="stat-card">
            <div class="stat-icon risk">⚠️</div>
            <div class="stat-content">
              <div class="stat-value text-warning">{{ statistics.highRiskCount }}</div>
              <div class="stat-label">高风险</div>
            </div>
          </div>
        </NGridItem>
      </NGrid>
    </div>

    <!-- 工具栏 -->
    <NCard :bordered="false" size="small" class="toolbar-card">
      <div class="toolbar">
        <div class="toolbar-left">
          <NInput v-model:value="quickFilter" placeholder="快速筛选交易对..." clearable class="quick-filter">
            <template #prefix>
              <NIcon :component="SearchOutlined" />
            </template>
          </NInput>

          <NSelect
            v-model:value="exchangeFilter"
            :options="exchangeOptions"
            placeholder="选择交易所"
            class="exchange-select"
          />

          <NSelect
            v-model:value="sortBy"
            :options="[
              { label: '按盈亏排序', value: 'pnl' },
              { label: '按持仓量排序', value: 'amount' },
              { label: '按时间排序', value: 'time' }
            ]"
            class="sort-select"
          />

          <NButton
            :type="sortOrder === 'desc' ? 'primary' : 'default'"
            @click="sortOrder = sortOrder === 'desc' ? 'asc' : 'desc'"
          >
            {{ sortOrder === 'desc' ? '↓' : '↑' }}
          </NButton>
        </div>

        <div class="toolbar-right">
          <div class="filter-switch">
            <span class="switch-label">仅显示盈利</span>
            <NSwitch v-model:value="showOnlyProfit" />
          </div>

          <NButton :loading="loading" @click="handleRefresh">
            <template #icon>
              <NIcon :component="ReloadOutlined" />
            </template>
            刷新
          </NButton>
        </div>
      </div>
    </NCard>

    <!-- 持仓列表 -->
    <NCard title="持仓列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <div class="flex items-center gap-2">
          <NBadge :value="filteredData.length" :max="999" />

          <!-- 同步按钮 -->
          <NButton type="info" size="small" :loading="syncLoading" @click="showSyncDialog">
            <template #icon>
              <NIcon :component="SyncOutlined" />
            </template>
            同步持仓
          </NButton>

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
        </div>
      </template>

      <NDataTable
        v-model:checked-row-keys="checkedRowKeys"
        :columns="columns"
        :data="filteredData"
        :loading="loading"
        :pagination="mobilePagination"
        :row-key="(row: any) => row.rowId"
        :scroll-x="1400"
        :single-line="false"
        :flex-height="!appStore.isMobile"
        :row-class-name="
          (row: any) => {
            const pnl = Number(row.unrealizedProfitLoss || 0);
            const risk = Number(row.marginRatio || 0);
            let classes = [];
            if (pnl > 0) classes.push('profit-row');
            else if (pnl < 0) classes.push('loss-row');
            if (risk >= 0.8) classes.push('high-risk-row');
            return classes.join(' ');
          }
        "
        size="small"
        remote
        class="sm:h-full"
      />

      <ExchangePositionOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>

    <!-- 同步持仓对话框 -->
    <NPopconfirm
      v-model:show="syncExchangeVisible"
      :positive-button-props="{ loading: syncLoading }"
      @positive-click="handleSync"
    >
      <template #trigger>
        <div />
      </template>
      <template #default>
        <div class="sync-dialog-content">
          <div class="mb-3">
            <span class="text-sm text-gray-600">选择要同步的交易所：</span>
          </div>
          <NSelect
            v-model:value="selectedSyncExchange"
            :options="exchangeOptions.filter(opt => opt.value !== 'all')"
            placeholder="选择交易所"
            class="w-full"
          />
          <div class="mt-3 text-xs text-gray-500">同步操作将从交易所获取最新的持仓数据</div>
        </div>
      </template>
    </NPopconfirm>
  </div>
</template>

<style scoped>
.card-wrapper {
  @apply rounded-8px shadow-sm;
}

/* 统计概览 */
.stats-overview {
  @apply mb-4;
}

.stat-card {
  @apply bg-white rounded-lg p-4 shadow-sm border border-gray-200 flex items-center gap-3 hover:shadow-md transition-shadow;
}

.stat-icon {
  @apply w-12 h-12 rounded-full flex items-center justify-center text-xl font-bold;
}

.stat-icon.total {
  @apply bg-blue-50 text-blue-600;
}
.stat-icon.profit {
  @apply bg-green-50 text-green-600;
}
.stat-icon.loss {
  @apply bg-red-50 text-red-600;
}
.stat-icon.long {
  @apply bg-green-50;
}
.stat-icon.short {
  @apply bg-red-50;
}
.stat-icon.risk {
  @apply bg-orange-50;
}

.stat-content {
  @apply flex-1;
}

.stat-value {
  @apply text-xl font-bold text-gray-900;
}

.stat-label {
  @apply text-sm text-gray-500 mt-1;
}

/* 工具栏 */
.toolbar-card {
  @apply bg-white shadow-sm border border-gray-200;
}

.toolbar {
  @apply flex items-center justify-between gap-4;
}

.toolbar-left {
  @apply flex items-center gap-3;
}

.toolbar-right {
  @apply flex items-center gap-3;
}

.quick-filter {
  @apply w-64;
}

.exchange-select {
  @apply w-32;
}

.sort-select {
  @apply w-32;
}

.filter-switch {
  @apply flex items-center gap-2;
}

.switch-label {
  @apply text-sm text-gray-600;
}

/* 表格单元格样式 */
.trading-pair-cell {
  @apply space-y-1;
}

.pair-main {
  @apply flex flex-col gap-1;
}

.pair-symbol {
  @apply font-bold text-base text-gray-900 tracking-wide;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.pair-type {
  @apply text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit;
}

.type-icon {
  @apply text-xs;
}

.position-info-cell {
  @apply space-y-2;
}

.position-side {
  @apply flex items-center gap-2 px-3 py-1 rounded-lg;
}

.side-icon {
  @apply text-base;
}

.side-label {
  @apply font-semibold text-sm;
}

.leverage-badge {
  @apply text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 font-mono;
}

.margin-mode {
  @apply flex items-center gap-1 text-xs;
}

.mode-icon {
  @apply text-sm;
}

.amount-cell {
  @apply flex flex-col items-end gap-1;
}

.amount-value {
  @apply font-mono font-semibold text-base;
}

.amount-currency {
  @apply text-xs text-gray-500;
}

.price-info-cell {
  @apply space-y-1;
}

.price-row {
  @apply flex items-center justify-between gap-2;
}

.price-row.liquidation {
  @apply text-orange-600;
}

.price-label {
  @apply text-xs text-gray-500 min-w-8;
}

.price-label.warning {
  @apply text-orange-600 font-medium;
}

.price-value {
  @apply font-mono text-sm;
}

.mark-price {
  @apply text-gray-900 font-semibold;
}

.avg-price {
  @apply text-gray-700;
}

.liq-price {
  @apply text-orange-600 font-semibold;
}

.pnl-cell {
  @apply flex flex-col items-end gap-1;
}

.pnl-amount {
  @apply flex items-center gap-1;
}

.pnl-value {
  @apply font-mono font-bold text-base;
}

.pnl-trend-icon {
  @apply ml-1;
}

.pnl-rate {
  @apply font-mono text-sm;
}

.margin-info-cell {
  @apply space-y-2;
}

.margin-balance {
  @apply flex items-center justify-between gap-2;
}

.balance-label {
  @apply text-xs text-gray-500;
}

.balance-value {
  @apply font-mono text-sm;
}

.margin-ratio {
  @apply flex items-center justify-between gap-2;
}

.ratio-label {
  @apply text-xs text-gray-500;
}

.ratio-info {
  @apply flex items-center gap-1;
}

.ratio-value {
  @apply font-mono text-xs font-semibold;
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

:deep(.high-risk-row) {
  background-color: rgba(255, 140, 0, 0.02);
  border-left: 3px solid #fa8c16;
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
  .professional-trading-position {
    @apply p-2 space-y-2;
  }

  .toolbar {
    @apply flex-col items-stretch gap-3;
  }

  .toolbar-left {
    @apply flex-wrap;
  }

  .quick-filter {
    @apply w-full;
  }

  .sort-select {
    @apply w-full;
  }

  :deep(.n-grid) {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}

@media (max-width: 480px) {
  .stats-overview :deep(.n-grid) {
    grid-template-columns: 1fr !important;
  }
}

/* 同步对话框样式 */
.sync-dialog-content {
  @apply p-2;
  min-width: 280px;
}
</style>
