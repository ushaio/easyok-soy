<script setup lang="tsx">
import { reactive, ref, watch } from 'vue';
import { NButton, NInput, NPopover, NSelect, NSpace, NTag, NTooltip, useDialog, useMessage } from 'naive-ui';
import {
  fetchGetExchangeHistoryPositionList,
  fetchSyncExchangeHistoryPosition
} from '@/service/api/exchange/hisPosition';
import { useAppStore } from '@/store/modules/app';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { useDict } from '@/hooks/business/dict';
import { formatNumber, formatPercent } from '@/utils/exchangeUtils';
import { $t } from '@/locales';
import TableHeaderOperation from '@/components/advanced/table-header-operation.vue';
import PositionDetailModal from './modules/position-detail-modal.vue';

// 统一管理字典数据
const { options: smExchangeCodeOptions } = useDict('sm_exchange_code');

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

// 持仓方向选项
const positionSideOptions = [
  { label: '全部', value: '' },
  { label: '做多', value: 'long' },
  { label: '做空', value: 'short' },
  { label: '买卖模式', value: 'net' }
];

// 将字典数据合并到一个对象中

defineOptions({
  name: 'HistoryPosition'
});

const message = useMessage();
const dialog = useDialog();
const appStore = useAppStore();

// 明细弹窗状态
const detailModalVisible = ref(false);
const detailPosition = ref<any>(null);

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
    lastCloseType: '',
    positionSide: '',
    realizedPnlMin: null,
    realizedPnlMax: null,
    feeMin: null,
    feeMax: null
  },
  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48
    },
    {
      key: 'index',
      title: $t('common.index'),
      align: 'center',
      width: 64,
      fixed: 'left'
    },
    {
      key: 'exchangeCode',
      title: '交易所',
      align: 'center',
      width: 100,
      fixed: 'left',
      render: (row: any) => row.exchangeCode?.toUpperCase() || '--'
    },
    {
      key: 'instId',
      title: '交易对',
      align: 'left',
      width: 160,
      fixed: 'left',
      render: (row: any) => row.instId || '--'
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
        return config ? (
          <NTag type={config.type} size="small">
            {config.label}
          </NTag>
        ) : (
          row.instType
        );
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
        return config ? (
          <NTag type={config.type} size="small">
            {config.label}
          </NTag>
        ) : (
          row.marginMode
        );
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
        return config ? (
          <NTag type={config.type} size="small">
            {config.label}
          </NTag>
        ) : (
          '--'
        );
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
        return config ? (
          <NTag type={config.type} size="small">
            {config.label}
          </NTag>
        ) : (
          row.positionSide
        );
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
      key: 'nonSettleAvgPx',
      title: '未结算均价',
      align: 'right',
      width: 120,
      render: (row: any) => formatNumber(row.nonSettleAvgPx, 4)
    },
    {
      key: 'direction',
      title: '持仓方向',
      align: 'center',
      width: 100,
      render: (row: any) => {
        const directionMap: Record<string, { label: string; type: any }> = {
          long: { label: '多', type: 'success' },
          short: { label: '空', type: 'error' }
        };
        const config = directionMap[row.direction];
        return config ? (
          <NTag type={config.type} size="small">
            {config.label}
          </NTag>
        ) : (
          row.direction || '--'
        );
      }
    },
    {
      key: 'realizedPnl',
      title: '已实现盈亏',
      align: 'right',
      width: 150,
      render: (row: any) => {
        const pnl = Number(row.realizedPnl) || 0;
        const color = pnl >= 0 ? '#52c41a' : '#f5222d';
        return (
          <span style={{ color, fontWeight: 'bold' }}>
            {pnl >= 0 ? '+' : ''}
            {formatNumber(pnl, 2)}
          </span>
        );
      }
    },
    {
      key: 'pnl',
      title: '已实现收益',
      align: 'right',
      width: 150,
      render: (row: any) => {
        const pnl = Number(row.pnl) || 0;
        const color = pnl >= 0 ? '#52c41a' : '#f5222d';
        return (
          <span style={{ color, fontWeight: 'bold' }}>
            {pnl >= 0 ? '+' : ''}
            {formatNumber(pnl, 2)}
          </span>
        );
      }
    },
    {
      key: 'settledPnl',
      title: '已结算收益',
      align: 'right',
      width: 150,
      render: (row: any) => {
        const pnl = Number(row.settledPnl) || 0;
        const color = pnl >= 0 ? '#52c41a' : '#f5222d';
        return (
          <span style={{ color, fontWeight: 'bold' }}>
            {pnl >= 0 ? '+' : ''}
            {formatNumber(pnl, 2)}
          </span>
        );
      }
    },
    {
      key: 'pnlRatio',
      title: '收益率',
      align: 'right',
      width: 110,
      render: (row: any) => {
        const ratio = Number(row.pnlRatio) || 0;
        const color = ratio >= 0 ? '#52c41a' : '#f5222d';
        return <span style={{ color, fontWeight: 'bold' }}>{formatPercent(ratio)}</span>;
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
        return <span style={{ color }}>{formatNumber(fee, 4)}</span>;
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
      key: 'liqPenalty',
      title: '爆仓罚金',
      align: 'right',
      width: 120,
      render: (row: any) => {
        const penalty = Number(row.liqPenalty) || 0;
        return penalty !== 0 ? (
          <span style={{ color: '#f5222d' }}>{formatNumber(penalty, 4)}</span>
        ) : (
          '--'
        );
      }
    },
    {
      key: 'posId',
      title: '仓位ID',
      align: 'center',
      width: 180,
      render: (row: any) => row.posId || '--'
    },
    {
      key: 'openMaxPos',
      title: '最大持仓量',
      align: 'right',
      width: 120,
      render: (row: any) => formatNumber(row.openMaxPos, 4)
    },
    {
      key: 'closeTotalPos',
      title: '累计平仓量',
      align: 'right',
      width: 120,
      render: (row: any) => formatNumber(row.closeTotalPos, 4)
    },
    {
      key: 'posCreateTime',
      title: '仓位创建时间',
      align: 'center',
      width: 180,
      render: (row: any) => row.posCreateTime || '--'
    },
    {
      key: 'posUpdateTime',
      title: '仓位更新时间',
      align: 'center',
      width: 180,
      render: (row: any) => row.posUpdateTime || '--'
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 100,
      fixed: 'right',
      render: (row: any) => {
        return (
          <NButton size="small" type="info" ghost onClick={() => handleShowDetail(row)}>
            明细
          </NButton>
        );
      }
    }
  ]
});

function handleSync() {
  // 获取搜索条件的数据
  const searchParamsData = { ...searchParams };
  if (!searchParamsData.exchangeCode) {
    message.error('请先选择交易所');
    return;
  }

  // 显示确认弹窗
  const dialogInst = dialog.warning({
    title: '确认同步',
    content: `确定要同步交易所「${searchParamsData.exchangeCode}」历史持仓数据吗？`,
    positiveText: '确认',
    negativeText: '取消',
    loading: false,
    onPositiveClick: async () => {
      // 设置弹窗加载状态，禁用按钮
      dialogInst.loading = true;

      try {
        const { error } = await fetchSyncExchangeHistoryPosition(searchParamsData.exchangeCode!);
        if (!error) {
          message.success('同步成功');
          // 刷新数据
          await getDataByPage();
        }
        // 同步成功后关闭弹窗
        return true;
      } catch {
        message.error('同步失败');
        // 同步失败，恢复按钮状态但保持弹窗打开
        dialogInst.loading = false;
        return false;
      }
    }
  });
}

// 显示持仓明细
function handleShowDetail(position: any) {
  detailPosition.value = position;
  detailModalVisible.value = true;
}

const { checkedRowKeys } = useTableOperate(data, getData);

// 监听搜索条件变化，自动触发搜索
watch(
  () => ({
    exchangeCode: searchParams.exchangeCode,
    instType: searchParams.instType,
    instId: searchParams.instId,
    marginMode: searchParams.marginMode,
    lastCloseType: searchParams.lastCloseType,
    positionSide: searchParams.positionSide
  }),
  (newValues, oldValues) => {
    // 检查是否有任何值发生变化
    const hasChanged = Object.keys(newValues).some(
      key => newValues[key as keyof typeof newValues] !== oldValues?.[key as keyof typeof oldValues]
    );

    // 检查是否至少有一个关键条件不为空（交易所）
    const hasKeyCondition = newValues.exchangeCode;

    if (hasChanged && hasKeyCondition) {
      getDataByPage();
    }
  },
  { deep: true }
);
</script>

<template>
  <div class="h-full overflow-hidden lt-sm:overflow-auto">
    <NCard title="历史持仓" :bordered="false" size="small" class="h-full card-wrapper">
      <template #header-extra>
        <div class="header-filters">
          <!-- 移动端：使用下拉菜单聚合筛选条件 -->
          <div class="mobile-filters sm:hidden">
            <NPopover trigger="click" placement="bottom-end">
              <template #trigger>
                <NButton size="small" type="primary" ghost>
                  <template #icon>
                    <icon-ic-round-filter-list class="text-icon" />
                  </template>
                  筛选
                </NButton>
              </template>
              <div class="mobile-filter-content">
                <div class="filter-row">
                  <span class="filter-label">交易所</span>
                  <NSelect
                    v-model:value="searchParams.exchangeCode"
                    :options="smExchangeCodeOptions"
                    placeholder="请选择"
                    style="width: 140px"
                    size="small"
                    clearable
                  />
                </div>
                <div class="filter-row">
                  <span class="filter-label">产品类型</span>
                  <NSelect
                    v-model:value="searchParams.instType"
                    :options="instTypeOptions"
                    placeholder="请选择"
                    style="width: 140px"
                    size="small"
                    clearable
                  />
                </div>
                <div class="filter-row">
                  <span class="filter-label">交易对</span>
                  <NInput
                    v-model:value="searchParams.instId"
                    placeholder="如 BTC-USDT"
                    style="width: 140px"
                    size="small"
                    clearable
                  />
                </div>
                <div class="filter-row">
                  <span class="filter-label">保证金模式</span>
                  <NSelect
                    v-model:value="searchParams.marginMode"
                    :options="marginModeOptions"
                    placeholder="请选择"
                    style="width: 140px"
                    size="small"
                    clearable
                  />
                </div>
                <div class="filter-row">
                  <span class="filter-label">平仓类型</span>
                  <NSelect
                    v-model:value="searchParams.lastCloseType"
                    :options="lastCloseTypeOptions"
                    placeholder="请选择"
                    style="width: 140px"
                    size="small"
                    clearable
                  />
                </div>
                <div class="filter-row">
                  <span class="filter-label">持仓方向</span>
                  <NSelect
                    v-model:value="searchParams.positionSide"
                    :options="positionSideOptions"
                    placeholder="请选择"
                    style="width: 140px"
                    size="small"
                    clearable
                  />
                </div>
              </div>
            </NPopover>
          </div>

          <!-- 桌面端：横向排列筛选条件 -->
          <div class="desktop-filters hidden items-center gap-3 sm:flex">
            <NTooltip trigger="hover">
              <template #trigger>
                <NSelect
                  v-model:value="searchParams.exchangeCode"
                  :options="smExchangeCodeOptions"
                  placeholder="交易所"
                  style="width: 120px"
                  size="small"
                  clearable
                />
              </template>
              交易所
            </NTooltip>

            <NTooltip trigger="hover">
              <template #trigger>
                <NSelect
                  v-model:value="searchParams.instType"
                  :options="instTypeOptions"
                  placeholder="产品类型"
                  style="width: 120px"
                  size="small"
                  clearable
                />
              </template>
              产品类型
            </NTooltip>

            <NTooltip trigger="hover">
              <template #trigger>
                <NInput
                  v-model:value="searchParams.instId"
                  placeholder="交易对"
                  style="width: 140px"
                  size="small"
                  clearable
                />
              </template>
              交易对
            </NTooltip>

            <NTooltip trigger="hover">
              <template #trigger>
                <NSelect
                  v-model:value="searchParams.marginMode"
                  :options="marginModeOptions"
                  placeholder="保证金模式"
                  style="width: 120px"
                  size="small"
                  clearable
                />
              </template>
              保证金模式
            </NTooltip>

            <NTooltip trigger="hover">
              <template #trigger>
                <NSelect
                  v-model:value="searchParams.lastCloseType"
                  :options="lastCloseTypeOptions"
                  placeholder="平仓类型"
                  style="width: 120px"
                  size="small"
                  clearable
                />
              </template>
              平仓类型
            </NTooltip>

            <NTooltip trigger="hover">
              <template #trigger>
                <NSelect
                  v-model:value="searchParams.positionSide"
                  :options="positionSideOptions"
                  placeholder="持仓方向"
                  style="width: 120px"
                  size="small"
                  clearable
                />
              </template>
              持仓方向
            </NTooltip>
          </div>

          <TableHeaderOperation
            v-model:columns="columnChecks"
            :loading="loading"
            :show-add="false"
            :show-delete="false"
            :show-export="false"
            @refresh="getData"
          >
            <template #after>
              <NButton size="small" ghost type="info" @click="handleSync">
                <template #icon>
                  <icon-material-symbols:sync class="text-icon" />
                </template>
                <span class="hidden sm:inline">同步数据</span>
                <span class="sm:hidden">同步</span>
              </NButton>
            </template>
          </TableHeaderOperation>
        </div>
      </template>
      <NDataTable
        v-model:checked-row-keys="checkedRowKeys"
        :columns="columns"
        :single-line="false"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="962"
        :loading="loading"
        remote
        :row-key="row => row.rowId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />

      <!-- 历史持仓明细弹窗 -->
      <PositionDetailModal
        v-model:visible="detailModalVisible"
        :position-data="detailPosition"
      />
    </NCard>
  </div>
</template>

<style scoped lang="scss">
.header-filters {
  @apply flex items-center gap-3;
}

.mobile-filter-content {
  @apply p-4 min-w-280px;
}

.filter-row {
  @apply flex items-center justify-between mb-3 last:mb-0;
}

.filter-label {
  @apply text-sm font-medium text-gray-700 min-w-80px;
}
</style>
