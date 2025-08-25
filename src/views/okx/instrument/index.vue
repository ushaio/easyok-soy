<script setup lang="tsx">
import { h, ref } from 'vue';
import { NButton, NTag } from 'naive-ui';
import {
  fetchCollectExchangeInstrument,
  fetchGetExchangeInstrumentCollectList,
  fetchGetExchangeInstrumentList
} from '@/service/api/exchange/instrument';
import { useAppStore } from '@/store/modules/app';
import { useTabStore } from '@/store/modules/tab';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { useDownload } from '@/hooks/business/download';
import { useRouterPush } from '@/hooks/common/router';
import InstrumentSearch from './modules/instrument-search.vue';

defineOptions({
  name: 'OkxInstrumentList'
});

const appStore = useAppStore();
const { download } = useDownload();
const { routerPushByKey } = useRouterPush();
const tabStore = useTabStore();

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
  apiFn: (params: any) => fetchGetExchangeInstrumentList('okx', params),
  apiParams: {
    pageNum: 1,
    pageSize: 10,
    instType: null,
    instId: null,
    underlying: null,
    instFamily: null,
    baseCurrency: null,
    quoteCurrency: null,
    searchValue: null,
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
      title: '序号',
      align: 'center',
      width: 64
    },
    {
      key: 'instId',
      title: '交易对',
      align: 'center',
      minWidth: 140,
      render: (row: any) => {
        return h('div', { class: 'flex items-center gap-2' }, [
          h('img', {
            style: 'width: 20px; height: 20px',
            src: `https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/128/color/${(row.baseCurrency || '').toLowerCase()}.png`,
            alt: row.baseCurrency,
            onError: (e: any) => {
              e.target.src = 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/128/color/generic.png';
            }
          }),
          h('span', { class: 'font-semibold' }, row.instId)
        ]);
      }
    },
    {
      key: 'baseCurrency',
      title: '交易货币',
      align: 'center',
      minWidth: 90
    },
    {
      key: 'quoteCurrency',
      title: '计价货币',
      align: 'center',
      minWidth: 90
    },
    {
      key: 'instType',
      title: '类型',
      align: 'center',
      minWidth: 80,
      render: (row: any) => {
        const typeMap: Record<string, { label: string; type: any }> = {
          SPOT: { label: '现货', type: 'info' },
          FUTURES: { label: '期货', type: 'warning' },
          OPTION: { label: '期权', type: 'error' }
        };
        const config = typeMap[row.instType] || { label: row.instType, type: 'default' };
        return h(NTag, { type: config.type, size: 'small' }, { default: () => config.label });
      }
    },
    {
      key: 'state',
      title: '状态',
      align: 'center',
      minWidth: 80,
      render: (row: any) => {
        const isActive = row.state === 'live';
        return h(
          NTag,
          { type: isActive ? 'success' : 'error', size: 'small' },
          { default: () => (isActive ? '活跃' : '暂停') }
        );
      }
    },
    {
      key: 'minSz',
      title: '最小交易量',
      align: 'center',
      minWidth: 100
    },
    {
      key: 'lotSz',
      title: '交易单位',
      align: 'center',
      minWidth: 100
    },
    {
      key: 'tickSz',
      title: '价格精度',
      align: 'center',
      minWidth: 100
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 200,
      render: (row: any) => {
        return h('div', { class: 'flex-center gap-8px' }, [
          h(
            NButton,
            {
              size: 'small',
              type: 'primary',
              quaternary: true,
              onClick: () => handleCollect(row.instId)
            },
            { default: () => '收藏' }
          ),
          h(
            NButton,
            {
              size: 'small',
              type: 'info',
              quaternary: true,
              onClick: () => handleViewKline(row.instId)
            },
            { default: () => 'K线' }
          ),
          h(
            NButton,
            {
              size: 'small',
              type: 'success',
              quaternary: true,
              onClick: () => handleTrade(row.instId, row.instType || 'SPOT')
            },
            { default: () => '交易' }
          )
        ]);
      }
    }
  ]
});

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, checkedRowKeys, onBatchDeleted, onDeleted } =
  useTableOperate(data, getData);

// 收藏交易对
async function handleCollect(instId: string) {
  try {
    const { error } = await fetchCollectExchangeInstrument('okx', instId);
    if (!error) {
      window.$message?.success('收藏成功');
      getData();
    }
  } catch (error) {
    console.error('收藏失败:', error);
    window.$message?.error('收藏失败');
  }
}

// 查看K线
function handleViewKline(instId: string) {
  window.open(`https://www.okx.com/trade-spot/${instId.toLowerCase()}`, '_blank');
}

// 跳转交易页面
function handleTrade(instId: string, instType: string = 'SPOT') {
  routerPushByKey('okx_trade', {
    query: {
      instId,
      exchangeCode: 'okx',
      instType
    }
  }).then(() => {
    setTimeout(() => {
      const typeMap: Record<string, string> = {
        SPOT: '现货',
        FUTURES: '期货',
        OPTION: '期权'
      };
      const typeLabel = typeMap[instType] || instType;
      const title = `${instId} ${typeLabel}`;
      tabStore.setTabLabel(title);
    }, 100);
  });
}

// 导出数据
function handleExport() {
  download('/okx/instrument/export', searchParams, `交易品种信息_${new Date().getTime()}.xlsx`);
}

// 重置搜索
function handleResetSearch() {
  resetSearchParams();
}
</script>

<template>
  <div class="h-full flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <InstrumentSearch v-model:model="searchParams" @reset="handleResetSearch" @search="getDataByPage" />
    <TableRowCheckAlert v-model:checked-row-keys="checkedRowKeys" />
    <NCard title="交易品种管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :disabled-delete="checkedRowKeys.length === 0"
          :loading="loading"
          @add="handleAdd"
          @delete="() => {}"
          @export="handleExport"
          @refresh="getData"
        />
      </template>
      <DataTable
        v-model:checked-row-keys="checkedRowKeys"
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1200"
        :loading="loading"
        remote
        :row-key="row => row.instId"
        :pagination="mobilePagination"
        class="h-full"
      />
    </NCard>
  </div>
</template>

<style scoped>
.card-wrapper {
  --n-color: var(--card-color);
}
</style>
