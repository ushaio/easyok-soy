<script setup lang="tsx">
import { reactive } from 'vue';
import { NButton, NDivider, useDialog, useMessage } from 'naive-ui';
import {
  fetchBatchDeleteAdminExchangeInstrument,
  fetchGetAdminExchangeInstrumentList,
  fetchSyncAdminExchangeInstrument,
  getAdminExchangeInstrumentDetail
} from '@/service/api/admin/admin-exchange-instrument';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useDownload } from '@/hooks/business/download';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { useDict } from '@/hooks/business/dict';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import DictTag from '@/components/custom/dict-tag.vue';
import AdminExchangeInstrumentOperateDrawer from './modules/adminExchangeInstrumentEdit.vue';
import AdminExchangeInstrumentSearch from './modules/adminExchangeInstrumentSearch.vue';

// 统一管理字典数据
const { options: okStateOptions } = useDict('ok_state');
const { options: okRuleTypeOptions } = useDict('ok_rule_type');
const { options: smExchangeCodeOptions } = useDict('sm_exchange_code');
const { options: okCtTypeOptions } = useDict('ok_ct_type');
const { options: okInstTypeOptions } = useDict('ok_inst_type');
// 将所有字典数据合并到一个对象中
const dictData = reactive({
  okState: okStateOptions,
  okRuleType: okRuleTypeOptions,
  smExchangeCode: smExchangeCodeOptions,
  okCtType: okCtTypeOptions,
  okInstType: okInstTypeOptions
});

defineOptions({
  name: 'AdminExchangeInstrumentList'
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
  apiFn: fetchGetAdminExchangeInstrumentList,
  apiParams: {
    pageNum: 1,
    pageSize: 50,
    // if you want to use the searchParams in Form, you need to define the following properties, and the value is null
    // the value can not be undefined, otherwise the property in Form will not be reactive
    exchangeCode: 'okx',
    instType: '',
    instId: null,
    underlying: null,
    instFamily: null,
    baseCurrency: null,
    quoteCurrency: null,
    settlementCurrency: null,
    contractValue: null,
    contractMultiplier: null,
    contractValueCurrency: null,
    optionType: null,
    strikePrice: null,
    listTime: null,
    auctionEndTime: null,
    expireTime: null,
    maxLever: null,
    contractType: null,
    alias: null,
    state: null,
    ruleType: null,
    params: {}
  },
  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48
    },
    {
      key: 'operate',
      title: $t('common.operate'),
      align: 'center',
      width: 130,
      render: row => {
        const divider = () => {
          const hasDetailBtn = hasAuth('admin:adminExchangeInstrument:edit');
          const hasEditBtn = hasAuth('admin:adminExchangeInstrument:edit');

          // 如果没有按钮或只有一个按钮，不显示分隔符
          const buttonCount = [hasDetailBtn, hasEditBtn].filter(Boolean).length;
          if (buttonCount <= 1) {
            return null;
          }

          return <NDivider vertical />;
        };

        const editBtn = () => {
          if (!hasAuth('admin:adminExchangeInstrument:edit')) {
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
        // 明细按钮
        const detailBtn = () => {
          if (!hasAuth('admin:adminExchangeInstrument:edit')) {
            return null;
          }
          return (
            <ButtonIcon
              text
              type="info"
              icon="material-symbols:visibility-outline"
              tooltipContent="查看详情"
              onClick={() => detail(row.rowId!)}
            />
          );
        };

        return (
          <div class="flex-center gap-8px">
            {editBtn()}
            {divider()}
            {detailBtn()}
          </div>
        );
      }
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
      width: 120,
      fixed: 'left',
      render(row) {
        return <DictTag size="small" value={row.exchangeCode} dict-code="sm_exchange_code" />;
      }
    },
    {
      key: 'instType',
      title: '产品类型',
      align: 'center',
      width: 120,
      fixed: 'left',
      render(row) {
        return <DictTag size="small" value={row.instType} dict-code="ok_inst_type" />;
      }
    },
    {
      key: 'instId',
      title: '产品ID',
      align: 'center',
      width: 180,
      fixed: 'left'
    },
    {
      key: 'baseCurrency',
      title: '交易货币币种',
      align: 'center',
      width: 120
    },
    {
      key: 'quoteCurrency',
      title: '计价货币',
      align: 'center',
      width: 120
    },
    {
      key: 'underlying',
      title: '标的指数',
      align: 'center',
      width: 120
    },
    {
      key: 'instFamily',
      title: '交易品种',
      align: 'center',
      width: 120
    },
    {
      key: 'settlementCurrency',
      title: '盈|保金币种',
      align: 'center',
      width: 120
    },
    {
      key: 'contractValue',
      title: '合约面值',
      align: 'center',
      width: 120
    },
    {
      key: 'contractMultiplier',
      title: '合约乘数',
      align: 'center',
      width: 120
    },
    {
      key: 'listTime',
      title: '上线时间',
      align: 'center',
      width: 200,
      render(row) {
        if (row.exchangeCode === 'okx' && row.listTime) {
          return new Date(Number(row.listTime)).toLocaleString();
        }
        return row.listTime;
      }
    },
    {
      key: 'contractType',
      title: '合约类型',
      align: 'center',
      width: 120,
      render(row) {
        return <DictTag size="small" value={row.contractType} dict-code="ok_ct_type" />;
      }
    },
    {
      key: 'state',
      title: '产品状态',
      align: 'center',
      width: 120,
      render(row) {
        return <DictTag size="small" value={row.state} dict-code="ok_state" />;
      }
    },
    {
      key: 'ruleType',
      title: '交易规则',
      align: 'center',
      width: 120,
      render(row) {
        return <DictTag size="small" value={row.ruleType} dict-code="ok_rule_type" />;
      }
    },
    {
      key: 'auctionEndTime',
      title: '集合竞价结束时间',
      align: 'center',
      width: 170
    }
  ]
});

const { drawerVisible, operateType, editingData, handleAdd, checkedRowKeys, onBatchDeleted } = useTableOperate(
  data,
  getData
);

async function handleBatchDelete() {
  // request
  const { error } = await fetchBatchDeleteAdminExchangeInstrument(checkedRowKeys.value);
  if (error) return;
  onBatchDeleted();
}

async function edit(rowId: CommonType.IdType) {
  // 获取最新的详细数据
  const result = await getAdminExchangeInstrumentDetail(rowId);
  if (result.error) return;

  // 设置操作类型和数据
  operateType.value = 'edit';
  editingData.value = { ...result.data, index: 0 };
  drawerVisible.value = true;
}

/**
 * 查看详情
 *
 * @param rowId
 */
async function detail(rowId: CommonType.IdType) {
  // 获取最新的详细数据
  const result = await getAdminExchangeInstrumentDetail(rowId);
  if (result.error) return;

  // 设置操作类型和数据（用edit类型，通过抽屉组件区分只读模式）
  operateType.value = 'detail';
  editingData.value = { ...result.data, index: 0 };
  drawerVisible.value = true;
}

function handleExport() {
  download('/admin/adminExchangeInstrument/export', searchParams, `交易品种维护_${new Date().getTime()}.xlsx`);
}

function handleSync() {
  // 获取搜索条件的数据
  const searchParamsData = { ...searchParams };
  // if (!searchParamsData.exchangeCode || !searchParamsData.instType) {
  //   message.error('请先选择交易所和产品类型');
  //   return;
  // }

  // 显示确认弹窗
  const dialogInst = dialog.warning({
    title: '确认同步',
    content: `确定要同步交易所「${searchParamsData.exchangeCode}」交易对数据吗？`,
    positiveText: '确认',
    negativeText: '取消',
    loading: false,
    onPositiveClick: async () => {
      // 设置弹窗加载状态，禁用按钮
      dialogInst.loading = true;

      try {
        const { error } = await fetchSyncAdminExchangeInstrument({
          exchangeCode: searchParamsData.exchangeCode!,
          instType: '' // 固定传空
        });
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
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <AdminExchangeInstrumentSearch
      v-model:model="searchParams"
      :dict-data="dictData"
      @reset="resetSearchParams"
      @search="getDataByPage"
    />
    <NCard title="交易品种" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :disabled-delete="checkedRowKeys.length === 0"
          :loading="loading"
          :show-add="hasAuth('admin:adminExchangeInstrument:add')"
          :show-delete="hasAuth('admin:adminExchangeInstrument:remove')"
          :show-export="hasAuth('admin:adminExchangeInstrument:export')"
          @add="handleAdd"
          @delete="handleBatchDelete"
          @export="handleExport"
          @refresh="getData"
        >
          <template #after>
            <NButton size="small" ghost type="info" @click="handleSync">
              <template #icon>
                <icon-material-symbols:sync class="text-icon" />
              </template>
              同步
            </NButton>
          </template>
        </TableHeaderOperation>
      </template>
      <NDataTable
        v-model:checked-row-keys="checkedRowKeys"
        :single-line="false"
        :columns="columns"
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
      <AdminExchangeInstrumentOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
