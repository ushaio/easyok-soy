<script setup lang="tsx">
import { NDivider } from 'naive-ui';
import { fetchBatchDeleteExchangePosition, fetchGetExchangePositionList } from '@/service/api/exchange/position';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useDownload } from '@/hooks/business/download';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import ExchangePositionOperateDrawer from './modules/okx-position-operate-drawer.vue';
import ExchangePositionSearch from './modules/okx-position-search.vue';

defineOptions({
  name: 'ExchangePositionList'
});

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
  apiFn: fetchGetExchangePositionList,
  apiParams: {
    pageNum: 1,
    pageSize: 10,
    // if you want to use the searchParams in Form, you need to define the following properties, and the value is null
    // the value can not be undefined, otherwise the property in Form will not be reactive
    exchangeCode: null,
    userId: null,
    instType: null,
    marginMode: null,
    positionId: null,
    positionSide: null,
    positionAmount: null,
    positionCurrency: null,
    availablePosition: null,
    averagePrice: null,
    unsettledAveragePrice: null,
    unrealizedProfitLoss: null,
    unrealizedProfitLossRate: null,
    uplBasedOnLastPrice: null,
    uplRateBasedOnLastPrice: null,
    instId: null,
    leverage: null,
    liquidationPrice: null,
    markPrice: null,
    lastTradePrice: null,
    indexPrice: null,
    breakEvenPrice: null,
    initialMarginRequirement: null,
    marginBalance: null,
    marginRatio: null,
    maintenanceMargin: null,
    marginCurrency: null,
    liabilityAmount: null,
    liabilityCurrency: null,
    interestAccrued: null,
    tradeId: null,
    pendingCloseOrderLiability: null,
    positionNotionalUsd: null,
    adlSignalZone: null,
    spotInUseAmount: null,
    spotInUseCurrency: null,
    customSpotInUseAmount: null,
    maxSpotInUseAmount: null,
    realizedProfitLoss: null,
    settledProfitLoss: null,
    cumulativePnl: null,
    cumulativeFee: null,
    cumulativeFundingFee: null,
    liquidationPenalty: null,
    businessReferenceId: null,
    businessReferenceType: null,
    positionCreateTime: null,
    positionUpdateTime: null,
    params: {}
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
      width: 64
    },
    {
      key: 'operate',
      title: $t('common.operate'),
      align: 'center',
      width: 130,
      render: row => {
        const divider = () => {
          if (!hasAuth('position:exchangePosition:edit') || !hasAuth('position:exchangePosition:remove')) {
            return null;
          }
          return <NDivider vertical />;
        };

        const editBtn = () => {
          if (!hasAuth('position:exchangePosition:edit')) {
            return null;
          }
          return (
            <ButtonIcon
              text
              type="primary"
              icon="material-symbols:drive-file-rename-outline-outline"
              tooltipContent={$t('common.edit')}
              onClick={() => edit(row.rowId!)}
            />
          );
        };

        const deleteBtn = () => {
          if (!hasAuth('position:exchangePosition:remove')) {
            return null;
          }
          return (
            <ButtonIcon
              text
              type="error"
              icon="material-symbols:delete-outline"
              tooltipContent={$t('common.delete')}
              popconfirmContent={$t('common.confirmDelete')}
              onPositiveClick={() => handleDelete(row.rowId!)}
            />
          );
        };

        return (
          <div class="flex-center gap-8px">
            {editBtn()}
            {divider()}
            {deleteBtn()}
          </div>
        );
      }
    },
    {
      key: 'rowId',
      title: '主键ID',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'exchangeCode',
      title: '交易所代码',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'userId',
      title: '用户ID',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'instType',
      title: '产品类型 MARGIN(币币杠杆)/SWAP(永续合约)/FUTURES(交割合约)/OPTION(期权)',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'marginMode',
      title: '保证金模式 cross(全仓)/isolated(逐仓)',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'positionId',
      title: '持仓ID',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'positionSide',
      title: '持仓方向 long(开多)/short(开空)/net(买卖模式)',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'positionAmount',
      title: '持仓数量，逐仓自主划转模式下，转入保证金后会产生pos为0的仓位',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'positionCurrency',
      title: '仓位资产币种，仅适用于币币杠杆仓位',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'availablePosition',
      title: '可平仓数量，适用于币币杠杆、期权',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'averagePrice',
      title: '开仓均价，会随结算周期变化',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'unsettledAveragePrice',
      title: '未结算均价，不受结算影响的加权开仓价格',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'unrealizedProfitLoss',
      title: '未实现收益（以标记价格计算）',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'unrealizedProfitLossRate',
      title: '未实现收益率（以标记价格计算）',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'uplBasedOnLastPrice',
      title: '以最新成交价格计算的未实现收益，主要做展示使用',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'uplRateBasedOnLastPrice',
      title: '以最新成交价格计算的未实现收益率',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'instId',
      title: '产品ID，如 BTC-USDT-SWAP;',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'instId',
      title: '产品ID，如 BTC-USDT-SWAP;',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'leverage',
      title: '杠杆倍数，不适用于期权以及组合保证金模式下的全仓仓位',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'liquidationPrice',
      title: '预估强平价，不适用于期权',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'markPrice',
      title: '最新标记价格',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'lastTradePrice',
      title: '最新成交价',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'indexPrice',
      title: '最新指数价格',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'breakEvenPrice',
      title: '盈亏平衡价',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'initialMarginRequirement',
      title: '初始保证金，仅适用于全仓',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'marginBalance',
      title: '保证金余额，可增减，仅适用于逐仓',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'marginRatio',
      title: '保证金率',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'maintenanceMargin',
      title: '维持保证金',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'marginCurrency',
      title: '占用保证金的币种',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'liabilityAmount',
      title: '负债额，仅适用于币币杠杆',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'liabilityCurrency',
      title: '负债币种，仅适用于币币杠杆',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'interestAccrued',
      title: '利息，已经生成的未扣利息',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'tradeId',
      title: '最新成交ID',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'pendingCloseOrderLiability',
      title: '逐仓杠杆负债对应平仓挂单的数量',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'positionNotionalUsd',
      title: '以美金价值为单位的持仓数量',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'adlSignalZone',
      title: 'ADL信号区，分为5档，从1到5，数字越小代表adl强度越弱',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'spotInUseAmount',
      title: '现货对冲占用数量，适用于组合保证金模式',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'spotInUseCurrency',
      title: '现货对冲占用币种，如 BTC，适用于组合保证金模式',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'customSpotInUseAmount',
      title: '用户自定义现货占用数量，适用于组合保证金模式',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'maxSpotInUseAmount',
      title: '系统计算得到的最大可能现货占用数量，适用于组合保证金模式',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'realizedProfitLoss',
      title: '已实现收益，仅适用于交割/永续/期权',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'settledProfitLoss',
      title: '已结算收益，仅适用于全仓交割',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'cumulativePnl',
      title: '平仓订单累计收益额',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'cumulativeFee',
      title: '累计手续费金额，正数代表平台返佣，负数代表平台扣除',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'cumulativeFundingFee',
      title: '累计资金费用',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'liquidationPenalty',
      title: '累计爆仓罚金，有值时为负数',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'businessReferenceId',
      title: '外部业务id，如体验券id',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'businessReferenceType',
      title: '外部业务类型',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'positionCreateTime',
      title: '持仓创建时间',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'positionUpdateTime',
      title: '最近一次持仓更新时间',
      align: 'center',
      minWidth: 120
    }
  ]
});

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, checkedRowKeys, onBatchDeleted, onDeleted } =
  useTableOperate(data, getData);

async function handleBatchDelete() {
  // request
  const { error } = await fetchBatchDeleteExchangePosition(checkedRowKeys.value);
  if (error) return;
  onBatchDeleted();
}

async function handleDelete(rowId: CommonType.IdType) {
  // request
  const { error } = await fetchBatchDeleteExchangePosition([rowId]);
  if (error) return;
  onDeleted();
}

function edit(rowId: CommonType.IdType) {
  handleEdit('rowId', rowId);
}

function handleExport() {
  download('/position/exchangePosition/export', searchParams, `持仓_${new Date().getTime()}.xlsx`);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <ExchangePositionSearch v-model:model="searchParams" @reset="resetSearchParams" @search="getDataByPage" />
    <NCard title="持仓列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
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
      <ExchangePositionOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
