<script setup lang="tsx">
import { computed, h, onMounted, ref } from 'vue';
import {
  NButton,
  NCard,
  NDataTable,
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
  useMessage
} from 'naive-ui';
import { ReloadOutlined, SearchOutlined, SyncOutlined } from '@vicons/antd';
import { useTable } from '@/hooks/common/table';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useDict } from '@/hooks/business/dict';
import { formatNumber, formatPercent } from '@/utils/exchangeUtils';
import { fetchGetExchangeHistoryPositionList, fetchSyncExchangeHistoryPosition } from '@/service/api/exchange/history-position';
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
    <!-- 统计卡片 -->
    <NCard size="small" :bordered="false">
      <NStatistic label="历史持仓">
        <template #prefix>
          <NIcon :component="SearchOutlined" />
        </template>
        {{ statistics.totalPositions }}
      </NStatistic>
      <NGrid :x-gap="12" :y-gap="12" :cols="5" style="margin-top: 12px">
        <NGridItem>
          <NStatistic label="累计盈亏">
            <NNumberAnimation
              :from="0"
              :to="statistics.totalPnl"
              :precision="2"
              show-separator
              :duration="1000"
            />
            <template #prefix>
              <span :style="{ color: statistics.totalPnl >= 0 ? '#52c41a' : '#f5222d' }">
                {{ statistics.totalPnl >= 0 ? '+' : '' }}
              </span>
            </template>
          </NStatistic>
        </NGridItem>
        <NGridItem>
          <NStatistic label="盈利笔数">
            <span style="color: #52c41a">{{ statistics.profitCount }}</span>
          </NStatistic>
        </NGridItem>
        <NGridItem>
          <NStatistic label="亏损笔数">
            <span style="color: #f5222d">{{ statistics.lossCount }}</span>
          </NStatistic>
        </NGridItem>
        <NGridItem>
          <NStatistic label="胜率">
            {{ formatPercent(statistics.winRate / 100) }}
          </NStatistic>
        </NGridItem>
        <NGridItem>
          <NStatistic label="累计手续费">
            <span :style="{ color: statistics.totalFee >= 0 ? '#52c41a' : '#f5222d' }">
              {{ formatNumber(statistics.totalFee, 4) }}
            </span>
          </NStatistic>
        </NGridItem>
      </NGrid>
    </NCard>

    <!-- 筛选栏 -->
    <NCard size="small" :bordered="false" style="margin-top: 16px">
      <NSpace>
        <NInput v-model:value="quickFilter" placeholder="搜索交易对..." clearable style="width: 200px">
          <template #prefix>
            <NIcon :component="SearchOutlined" />
          </template>
        </NInput>

        <NSelect
          v-model:value="exchangeFilter"
          :options="exchangeOptions"
          placeholder="交易所"
          style="width: 150px"
        />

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

    <!-- 数据表格 -->
    <NCard size="small" :bordered="false" style="margin-top: 16px; flex: 1">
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
      />
    </NCard>
  </div>
</template>

<style scoped lang="scss">
.history-position-container {
  @apply flex flex-col h-full p-4;
}
</style>