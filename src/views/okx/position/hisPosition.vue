<script setup lang="tsx">
import { reactive } from 'vue';
import { NButton, NTag, useDialog, useMessage } from 'naive-ui';
import {
  fetchGetExchangeHistoryPositionList,
  fetchSyncExchangeHistoryPosition
} from '@/service/api/exchange/hisPosition';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useDownload } from '@/hooks/business/download';
import { useTable } from '@/hooks/common/table';
import { useDict } from '@/hooks/business/dict';
import { formatNumber, formatPercent } from '@/utils/exchangeUtils';
import { $t } from '@/locales';
import TableHeaderOperation from '@/components/advanced/table-header-operation.vue';
import HistoryPositionSearch from './modules/historyPositionSearch.vue';

// 统一管理字典数据
const { options: smExchangeCodeOptions } = useDict('sm_exchange_code');

// 将字典数据合并到一个对象中
const dictData = reactive({
  smExchangeCode: smExchangeCodeOptions
});

defineOptions({
  name: 'HistoryPosition'
});

const message = useMessage();
const dialog = useDialog();
const appStore = useAppStore();
const { download } = useDownload();
const { hasAuth } = useAuth();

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
      width: 150,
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
      key: 'positionId',
      title: '仓位ID',
      align: 'center',
      width: 180,
      render: (row: any) => row.positionId || '--'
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
      width: 100,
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

function handleExport() {
  download('/exchange/historyPosition/export', searchParams, `历史持仓数据_${new Date().getTime()}.xlsx`);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <HistoryPositionSearch
      v-model:model="searchParams"
      :dict-data="dictData"
      @reset="resetSearchParams"
      @search="getDataByPage"
    />
    <NCard title="历史持仓" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :loading="loading"
          :show-add="false"
          :show-delete="false"
          :show-export="hasAuth('exchange:historyPosition:export')"
          @export="handleExport"
          @refresh="getData"
        >
          <template #after>
            <NButton size="small" ghost type="info" @click="handleSync">
              <template #icon>
                <icon-material-symbols:sync class="text-icon" />
              </template>
              同步数据
            </NButton>
          </template>
        </TableHeaderOperation>
      </template>
      <NDataTable
        :single-line="false"
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1400"
        :loading="loading"
        remote
        :row-key="(row: any) => row.rowId || row.positionId"
        :pagination="mobilePagination"
        class="sm:h-full"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
