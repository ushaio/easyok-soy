<script setup lang="tsx">
import { NDivider } from 'naive-ui';
import { fetchBatchDeleteWsChannel, fetchGetWsChannelList } from '@/service/api/conn/ws/wsChannel';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useDownload } from '@/hooks/business/download';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import WsChannelOperateDrawer from './modules/wsChannelAddEdit.vue';
import WsChannelSearch from './modules/wsChannelSearch.vue';

defineOptions({
  name: 'WsChannelList'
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
  apiFn: fetchGetWsChannelList,
  apiParams: {
    pageNum: 1,
    pageSize: 10,
    // if you want to use the searchParams in Form, you need to define the following properties, and the value is null
    // the value can not be undefined, otherwise the property in Form will not be reactive
    exchangeCode: null,
    channelType: null,
    channelName: null,
    statusFlag: null,
    remark: null,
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
          if (!hasAuth('system:wsChannel:edit') || !hasAuth('system:wsChannel:remove')) {
            return null;
          }
          return <NDivider vertical />;
        };

        const editBtn = () => {
          if (!hasAuth('system:wsChannel:edit')) {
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
          if (!hasAuth('system:wsChannel:remove')) {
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
      title: '',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'exchangeCode',
      title: '',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'channelType',
      title: '类型：私有、公共、业务',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'channelName',
      title: '',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'statusFlag',
      title: '',
      align: 'center',
      minWidth: 120
    },
    {
      key: 'remark',
      title: '',
      align: 'center',
      minWidth: 120
    }
  ]
});

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, checkedRowKeys, onBatchDeleted, onDeleted } =
  useTableOperate(data, getData);

async function handleBatchDelete() {
  // request
  const { error } = await fetchBatchDeleteWsChannel(checkedRowKeys.value);
  if (error) return;
  onBatchDeleted();
}

async function handleDelete(rowId: CommonType.IdType) {
  // request
  const { error } = await fetchBatchDeleteWsChannel([rowId]);
  if (error) return;
  onDeleted();
}

function edit(rowId: CommonType.IdType) {
  handleEdit('rowId', rowId);
}

function handleExport() {
  download('/conn/ws/wsChannel/export', searchParams, `websocket频道列_${new Date().getTime()}.xlsx`);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <WsChannelSearch v-model:model="searchParams" @reset="resetSearchParams" @search="getDataByPage" />
    <NCard title="websocket频道列列表" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :disabled-delete="checkedRowKeys.length === 0"
          :loading="loading"
          :show-add="hasAuth('system:wsChannel:add')"
          :show-delete="hasAuth('system:wsChannel:remove')"
          :show-export="hasAuth('system:wsChannel:export')"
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
      <WsChannelOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        @submitted="getDataByPage"
      />
    </NCard>
  </div>
</template>

<style scoped></style>
