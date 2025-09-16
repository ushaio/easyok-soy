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
  <div class="h-full min-h-screen flex flex-col gap-4 bg-gray-50 p-4">
    <!-- 顶部统计概览区域 -->
    <div class="flex-none">
      <NCard
        class="overflow-hidden border border-gray-200 rounded-lg bg-white shadow-sm transition-shadow hover:shadow-md"
        :bordered="false"
      >
        <div class="border-b border-gray-200 px-3 py-2">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-[6px]">
              <NIcon :component="SearchOutlined" class="text-sm text-blue-500" />
              <h3 class="m-0 text-sm text-gray-800 font-semibold">历史持仓概览</h3>
            </div>
            <div class="flex items-center gap-[6px]">
              <span class="text-xs text-gray-500">总持仓数</span>
              <NNumberAnimation
                :from="0"
                :to="statistics.totalPositions"
                :duration="1000"
                class="text-base text-blue-500 font-semibold"
              />
            </div>
          </div>
        </div>

        <!-- 统计指标网格 -->
        <div class="grid grid-cols-5 gap-px bg-gray-200 p-0">
          <div
            class="flex flex-col items-center gap-[2px] bg-blue-50 p-2 text-center transition-colors hover:bg-blue-100"
          >
            <div class="metric-content">
              <div
                class="mb-[2px] overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-gray-500 font-medium"
              >
                累计盈亏
              </div>
              <div
                class="flex items-baseline justify-center gap-px text-xs text-blue-500 font-semibold"
                :class="{ 'text-green-500': statistics.totalPnl >= 0, 'text-red-500': statistics.totalPnl < 0 }"
              >
                <span class="text-[11px]">{{ statistics.totalPnl >= 0 ? '+' : '' }}</span>
                <NNumberAnimation :from="0" :to="statistics.totalPnl" :precision="2" show-separator :duration="1500" />
              </div>
            </div>
          </div>

          <div class="flex flex-col items-center gap-[2px] bg-white p-2 text-center transition-colors hover:bg-gray-50">
            <div class="metric-content">
              <div
                class="mb-[2px] overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-gray-500 font-medium"
              >
                盈利交易
              </div>
              <div class="flex items-baseline justify-center gap-px text-xs text-green-500 font-semibold">
                {{ statistics.profitCount }}
              </div>
              <div class="mt-px text-[9px] text-gray-500 font-normal leading-none">
                {{
                  statistics.totalPositions > 0
                    ? `${((statistics.profitCount / statistics.totalPositions) * 100).toFixed(1)}%`
                    : '0%'
                }}
              </div>
            </div>
          </div>

          <div class="flex flex-col items-center gap-[2px] bg-white p-2 text-center transition-colors hover:bg-gray-50">
            <div class="metric-content">
              <div
                class="mb-[2px] overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-gray-500 font-medium"
              >
                亏损交易
              </div>
              <div class="flex items-baseline justify-center gap-px text-xs text-red-500 font-semibold">
                {{ statistics.lossCount }}
              </div>
              <div class="mt-px text-[9px] text-gray-500 font-normal leading-none">
                {{
                  statistics.totalPositions > 0
                    ? `${((statistics.lossCount / statistics.totalPositions) * 100).toFixed(1)}%`
                    : '0%'
                }}
              </div>
            </div>
          </div>

          <div class="flex flex-col items-center gap-[2px] bg-white p-2 text-center transition-colors hover:bg-gray-50">
            <div class="metric-content">
              <div
                class="mb-[2px] overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-gray-500 font-medium"
              >
                胜率
              </div>
              <div class="flex items-baseline justify-center gap-px text-xs text-blue-600 font-semibold">
                {{ formatPercent(statistics.winRate / 100) }}
              </div>
              <div class="mt-px text-[9px] text-gray-500 font-normal leading-none">
                {{ statistics.profitCount }}/{{ statistics.totalPositions }}
              </div>
            </div>
          </div>

          <div class="flex flex-col items-center gap-[2px] bg-white p-2 text-center transition-colors hover:bg-gray-50">
            <div class="metric-content">
              <div
                class="mb-[2px] overflow-hidden text-ellipsis whitespace-nowrap text-[10px] text-gray-500 font-medium"
              >
                累计手续费
              </div>
              <div
                class="flex items-baseline justify-center gap-px text-xs font-semibold"
                :class="{ 'text-green-500': statistics.totalFee >= 0, 'text-red-500': statistics.totalFee < 0 }"
              >
                {{ formatNumber(statistics.totalFee, 4) }}
              </div>
            </div>
          </div>
        </div>
      </NCard>
    </div>

    <!-- 筛选控制区域 -->
    <div class="flex-none">
      <NCard class="overflow-hidden border border-gray-200 rounded-lg bg-white" :bordered="false">
        <!-- 筛选条件网格 - 移除头部，直接显示控件 -->
        <div class="grid grid-cols-[1.5fr_repeat(4,1fr)] gap-4 p-4 bg-gray-25 items-end">
          <div class="flex flex-col gap-1">
            <label class="m-0 text-xs text-gray-600 font-medium">搜索交易对</label>
            <NInput
              v-model:value="quickFilter"
              placeholder="输入交易对名称..."
              clearable
              size="small"
              class="transition-all hover:border-blue-300 focus-within:border-blue-500"
            >
              <template #prefix>
                <NIcon :component="SearchOutlined" class="text-gray-400" />
              </template>
            </NInput>
          </div>

          <div class="flex flex-col gap-1">
            <label class="m-0 text-xs text-gray-600 font-medium">交易所</label>
            <NSelect
              v-model:value="exchangeFilter"
              :options="exchangeOptions"
              placeholder="选择交易所"
              size="small"
              class="min-w-0"
            />
          </div>

          <div class="flex flex-col gap-1">
            <label class="m-0 text-xs text-gray-600 font-medium">产品类型</label>
            <NSelect
              v-model:value="instTypeFilter"
              :options="instTypeOptions"
              placeholder="选择产品类型"
              size="small"
              class="min-w-0"
            />
          </div>

          <div class="flex flex-col gap-1">
            <label class="m-0 text-xs text-gray-600 font-medium">保证金模式</label>
            <NSelect
              v-model:value="marginModeFilter"
              :options="marginModeOptions"
              placeholder="选择保证金模式"
              size="small"
              class="min-w-0"
            />
          </div>

          <div class="flex flex-col gap-1">
            <label class="m-0 text-xs text-gray-600 font-medium">平仓类型</label>
            <NSelect
              v-model:value="lastCloseTypeFilter"
              :options="lastCloseTypeOptions"
              placeholder="选择平仓类型"
              size="small"
              class="min-w-0"
            />
          </div>
        </div>

        <!-- 操作按钮区域 -->
        <div class="border-t border-gray-200 bg-gray-50 px-4 py-3">
          <div class="flex justify-between items-center">
            <div class="flex items-center gap-2 text-xs text-gray-500">
              <NIcon :component="SearchOutlined" class="text-blue-500" />
              <span>{{ filteredData.length }} 条记录符合条件</span>
            </div>
            <div class="flex gap-2">
              <NButton size="small" :loading="loading" quaternary @click="handleRefresh">
                <template #icon>
                  <NIcon :component="ReloadOutlined" />
                </template>
                刷新
              </NButton>
              <NButton size="small" type="primary" :loading="syncLoading" @click="handleSync">
                <template #icon>
                  <NIcon :component="SyncOutlined" />
                </template>
                同步数据
              </NButton>
            </div>
          </div>
        </div>
      </NCard>
    </div>

    <!-- 数据展示区域 -->
    <div class="min-h-0 flex-1">
      <NCard
        class="m-[2px] h-full flex flex-col overflow-hidden border border-gray-200 rounded-lg p-[5px]"
        :bordered="false"
      >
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
          class="min-h-0 flex-1"
        />
      </NCard>
    </div>
  </div>
</template>

<style scoped lang="scss">
// 保持表格的深度样式控制
:deep(.n-card__content) {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

:deep(.n-data-table) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

:deep(.n-data-table-wrapper) {
  flex: 1;
  min-height: 0;
}

:deep(.n-data-table__pagination) {
  flex-shrink: 0;
  padding: 12px 16px;
  border-top: 1px solid var(--n-divider-color);
}

:deep(.n-data-table-base-table-header) {
  background: #f5f5f5;
  flex-shrink: 0;
}

:deep(.n-data-table-th) {
  font-weight: 600;
  color: var(--n-text-color-2);
  border-bottom: 1px solid var(--n-divider-color);
  font-size: 12px;
  padding: 8px 12px;
  background: #f5f5f5;
}

:deep(.n-data-table-td) {
  border-bottom: 1px solid var(--n-divider-color);
  font-size: 12px;
  padding: 6px 12px;
  background: var(--n-color);
}

:deep(.n-data-table-tr:hover .n-data-table-td) {
  background: #f9f9f9;
}

:deep(.n-data-table-tr:nth-child(even) .n-data-table-td) {
  background: #fdfdfd;
}
</style>
