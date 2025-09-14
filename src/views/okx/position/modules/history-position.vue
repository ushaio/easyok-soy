<script setup lang="tsx">
import { computed, h, onMounted, ref } from 'vue';
import { NButton, NDataTable, NEmpty, NIcon, NInput, NSelect, NSpin, NTag, useMessage } from 'naive-ui';
import { ReloadOutlined, SearchOutlined } from '@vicons/antd';
import { useTable } from '@/hooks/common/table';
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
  apiFn: async () => {
    // TODO: 调用历史持仓API
    return {
      data: [],
      error: null
    };
  },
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
        return h(
          'span',
          { style: { color, fontWeight: 'bold' } },
          `${pnl >= 0 ? '+' : ''}${formatNumber(pnl, 2)}`
        );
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

onMounted(() => {
  getData();
});
</script>

<template>
  <div class="history-position-container">
    <!-- 统计卡片 -->
    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-label">历史持仓</div>
        <div class="stat-value">{{ statistics.totalPositions }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">累计盈亏</div>
        <div class="stat-value" :style="{ color: statistics.totalPnl >= 0 ? '#52c41a' : '#f5222d' }">
          {{ statistics.totalPnl >= 0 ? '+' : '' }}{{ formatNumber(statistics.totalPnl, 2) }}
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-label">盈利/亏损</div>
        <div class="stat-value">
          <span style="color: #52c41a">{{ statistics.profitCount }}</span>
          /
          <span style="color: #f5222d">{{ statistics.lossCount }}</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-label">胜率</div>
        <div class="stat-value">{{ formatPercent(statistics.winRate / 100) }}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">累计手续费</div>
        <div class="stat-value" :style="{ color: statistics.totalFee >= 0 ? '#52c41a' : '#f5222d' }">
          {{ formatNumber(statistics.totalFee, 4) }}
        </div>
      </div>
    </div>

    <!-- 筛选栏 -->
    <div class="filter-section">
      <div class="filter-left">
        <NInput v-model:value="quickFilter" placeholder="搜索交易对..." clearable class="search-input">
          <template #prefix>
            <NIcon :component="SearchOutlined" />
          </template>
        </NInput>

        <NSelect
          v-model:value="exchangeFilter"
          :options="exchangeOptions"
          placeholder="交易所"
          class="filter-select"
        />

        <NSelect
          v-model:value="instTypeFilter"
          :options="instTypeOptions"
          placeholder="产品类型"
          class="filter-select"
        />

        <NSelect
          v-model:value="marginModeFilter"
          :options="marginModeOptions"
          placeholder="保证金模式"
          class="filter-select"
        />

        <NSelect
          v-model:value="lastCloseTypeFilter"
          :options="lastCloseTypeOptions"
          placeholder="平仓类型"
          class="filter-select"
        />
      </div>

      <div class="filter-right">
        <NButton size="small" :loading="loading" @click="handleRefresh">
          <template #icon>
            <NIcon :component="ReloadOutlined" />
          </template>
          刷新
        </NButton>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="table-section">
      <NDataTable
        :columns="columns"
        :data="filteredData"
        :loading="loading"
        :pagination="mobilePagination"
        :row-key="(row: any) => row.positionId"
        :scroll-x="1800"
        :single-line="false"
        :flex-height="!appStore.isMobile"
        size="small"
        remote
        class="history-table"
      />
      <div v-if="loading" class="loading-container">
        <NSpin size="large" />
      </div>
      <div v-else-if="filteredData.length === 0" class="empty-container">
        <NEmpty description="暂无历史持仓数据" />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.history-position-container {
  @apply flex flex-col gap-4 h-full;
  padding: 1rem;
}

/* 统计卡片 */
.stats-cards {
  @apply grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4;
}

.stat-card {
  @apply bg-white rounded-lg p-4 shadow-sm border border-gray-200;
}

.stat-label {
  @apply text-sm text-gray-500 mb-1;
}

.stat-value {
  @apply text-xl font-bold text-gray-900;
}

/* 筛选栏 */
.filter-section {
  @apply bg-white rounded-lg p-3 shadow-sm border border-gray-200 flex items-center justify-between;
}

.filter-left {
  @apply flex items-center gap-3;
}

.filter-right {
  @apply flex items-center gap-3;
}

.search-input {
  @apply w-64;
}

.filter-select {
  @apply w-36;
}

/* 表格区域 */
.table-section {
  @apply bg-white rounded-lg shadow-sm border border-gray-200 flex-1 overflow-hidden;
  position: relative;
}

.history-table {
  @apply h-full;
}

.loading-container,
.empty-container {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}
</style>