<script setup lang="ts">
import { h, onMounted, reactive, ref } from 'vue';
import { NButton, NPopconfirm, NSpace, NSwitch, NTag, NModal, NCard, NForm, NFormItem, NRadioGroup, NRadio, NInput, useMessage } from 'naive-ui';
import {
  fetchBatchDeleteAlert,
  fetchCreateAlert,
  fetchGetAlertList,
  fetchUpdateAlert,
  fetchUpdateAlertStatus,
  fetchTestSendAlert
} from '@/service/api/alert/alert';
import { useAppStore } from '@/store/modules/app';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { useAuth } from '@/hooks/business/auth';
import { $t } from '@/locales';
import TableHeaderOperation from '@/components/advanced/table-header-operation.vue';
import TableSiderLayout from '@/components/advanced/table-sider-layout.vue';
import AlertAddEdit from './modules/alertAddEdit.vue';
import AlertHis from './modules/alertHis.vue';
import AssetAlertAddEdit from './modules/assetAlertAddEdit.vue';
import AlertSearch from './modules/alertSearch.vue';
import AlertHistory from './modules/alertHistory.vue';

defineOptions({
  name: 'AlertList'
});

const { hasAuth } = useAuth();
const message = useMessage();
const appStore = useAppStore();

// 使用标准的表格hooks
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
  apiFn: fetchGetAlertList,
  apiParams: {
    pageNum: 1,
    pageSize: 10,
    alertName: null,
    alertType: null,
    instId: null
  },

  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48
    },
    {
      key: 'alertName',
      title: '预警名称',
      align: 'left'
    },
    {
      key: 'instId',
      title: '交易对',
      align: 'center'
    },
    {
      key: 'alertType',
      title: '预警类型',
      align: 'center',
      render(row) {
        const typeMap = {
          PRICE: '价格预警',
          CHANGE: '涨跌幅预警',
          VOLUME: '成交量预警',
          POSITION: '持仓预警'
        };
        return h(
          NTag,
          {
            type: 'info',
            bordered: false
          },
          { default: () => typeMap[row.alertType] || row.alertType }
        );
      }
    },
    {
      key: 'condition',
      title: '条件',
      align: 'center',
      render(row) {
        const conditionMap = {
          GTE: '大于等于',
          LTE: '小于等于',
          BREAK_ABOVE: '突破',
          BREAK_BELOW: '跌破',
          RISE_ABOVE: '上涨超过',
          FALL_BELOW: '下跌超过',
          INCREASE_ABOVE: '增加超过',
          DECREASE_BELOW: '减少超过'
        };

        let unit = '';
        if (row.alertType === 'CHANGE') {
          unit = '%';
        }

        return `${conditionMap[row.condition]} ${row.threshold}${unit}`;
      }
    },
    {
      key: 'notifyTypes',
      title: '通知方式',
      align: 'center',
      render(row) {
        return row.notifyTypes?.map(type => {
          const typeMap = {
            SYSTEM: '系统通知',
            EMAIL: '邮件',
            SMS: '短信'
          };
          return h(
            NTag,
            {
              style: { marginRight: '6px' },
              type: 'success',
              size: 'small',
              bordered: false
            },
            { default: () => typeMap[type] || type }
          );
        });
      }
    },
    {
      key: 'status',
      title: '状态',
      align: 'center',
      render(row) {
        return h(NSwitch, {
          value: row.status === '1',
          onUpdateValue: value => handleStatusChange(row.id, value ? '1' : '0')
        });
      }
    },
    {
      key: 'createTime',
      title: '创建时间',
      align: 'center'
    },
    {
      key: 'actions',
      title: '操作',
      align: 'center',
      width: 180,
      render(row) {
        return h(
          NSpace,
          { justify: 'center' },
          {
            default: () => [
              h(
                NButton,
                {
                  quaternary: true,
                  size: 'small',
                  type: 'info',
                  onClick: () => edit(row.id)
                },
                { default: () => '编辑' }
              ),
              h(
                NButton,
                {
                  quaternary: true,
                  size: 'small',
                  type: 'success',
                  onClick: () => handleViewHistory(row)
                },
                { default: () => '历史' }
              ),
              h(
                NPopconfirm,
                {
                  onPositiveClick: () => handleDelete(row.id)
                },
                {
                  default: () => '确定要删除此预警吗？',
                  trigger: () =>
                    h(
                      NButton,
                      {
                        quaternary: true,
                        size: 'small',
                        type: 'error'
                      },
                      { default: () => '删除' }
                    )
                }
              )
            ]
          }
        );
      }
    }
  ]
});

// 使用标准的表格操作hooks
const { drawerVisible, operateType, editingData, handleAdd, handleEdit, checkedRowKeys, onBatchDeleted, onDeleted } =
  useTableOperate(data, getData);

// 预警状态切换
async function handleStatusChange(id: string, status: string) {
  try {
    await fetchUpdateAlertStatus(id, status);
    message.success('状态更新成功');
    await getData();
  } catch (error) {
    message.error('状态更新失败');
  }
}

// 查看预警历史
function handleViewHistory(row: any) {
  alertHisRef.value?.open(row.id);
}

// 批量删除预警
async function handleBatchDelete() {
  const { error } = await fetchBatchDeleteAlert(checkedRowKeys.value);
  if (error) return;
  onBatchDeleted();
}

// 删除单个预警
async function handleDelete(id: CommonType.IdType) {
  const { error } = await fetchBatchDeleteAlert([id]);
  if (error) return;
  onDeleted();
}

// 编辑预警
async function edit(id: CommonType.IdType) {
  handleEdit('id', id);
}

// 资产预警相关状态
const assetAlertVisible = ref(false);
const assetAlertOperateType = ref('add');
const assetAlertRowData = ref(null);

// 打开资产预警抽屉
const openAssetAlertModal = () => {
  assetAlertOperateType.value = 'add';
  assetAlertRowData.value = null;
  assetAlertVisible.value = true;
};

// 引用子组件
const alertAddEditRef = ref<InstanceType<typeof AlertAddEdit>>();
const alertHisRef = ref<InstanceType<typeof AlertHis>>();
const assetAlertAddEditRef = ref<InstanceType<typeof AssetAlertAddEdit>>();
const alertHistoryRef = ref<InstanceType<typeof AlertHistory>>();

// 处理预警历史选择
function handleSelectAlert(alertId: string) {
  // 根据选择的预警ID过滤数据或执行其他操作
  console.log('选择的预警ID:', alertId);
  // 可以在这里添加根据预警ID筛选当前列表的逻辑
}

// 测试预警通知相关状态
const testAlertVisible = ref(false);
const testAlertLoading = ref(false);
const testAlertForm = reactive({
  channel: 'EMAIL' as Api.Alert.TestSendParams['channel'],
  message: '这是一条测试预警通知，用于验证通知渠道是否正常工作。'
});

// 通知渠道选项
const channelOptions = [
  { label: '邮箱', value: 'EMAIL', disabled: false },
  { label: '微信', value: 'WECHAT', disabled: true },
  { label: '飞书', value: 'FEISHU', disabled: true }
];

// 打开测试预警通知弹窗
function openTestAlertModal() {
  testAlertVisible.value = true;
}

// 发送测试预警通知
async function handleTestSendAlert() {
  if (testAlertLoading.value) return;

  testAlertLoading.value = true;
  try {
    await fetchTestSendAlert({
      channel: testAlertForm.channel,
      message: testAlertForm.message
    });
    testAlertVisible.value = false;
  } catch (error) {
    message.error('测试通知发送失败');
  } finally {
    testAlertLoading.value = false;
  }
}

onMounted(() => {
  getData();
});
</script>

<template>
  <TableSiderLayout sider-title="预警历史">
    <template #header-extra>
      <NButton size="small" text class="h-18px" @click="() => alertHistoryRef?.refresh()">
        <template #icon>
          <icon-ic-round-refresh class="text-icon" />
        </template>
      </NButton>
    </template>
    <!-- 预警历史抽屉 -->
    <template #sider>
      <AlertHistory ref="alertHistoryRef" @select-alert="handleSelectAlert" />
    </template>

    <div class="h-full flex-col-stretch gap-12px overflow-hidden lt-sm:overflow-auto">
      <!-- 搜索区域 -->
      <AlertSearch v-model:model="searchParams" @reset="resetSearchParams" @search="getDataByPage" />

      <!-- 预警列表 -->
      <NCard title="预警通知" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
        <template #header-extra>
          <TableHeaderOperation v-model:columns="columnChecks" :disabled-delete="checkedRowKeys.length === 0"
            :loading="loading" :show-add="hasAuth('alert:add')" :show-delete="hasAuth('alert:remove')"
            :show-export="false" @add="handleAdd" @delete="handleBatchDelete" @refresh="getData">
            <template #prefix>
              <NSpace>
                <NButton size="small" ghost type="info" @click="openTestAlertModal">
                  <template #icon>
                    <icon-ic-round-send class="text-icon" />
                  </template>
                  测试通知
                </NButton>
                <NButton size="small" ghost type="primary" @click="openAssetAlertModal">
                  <template #icon>
                    <icon-ic-round-plus class="text-icon" />
                  </template>
                  资产预警
                </NButton>
              </NSpace>
            </template>
          </TableHeaderOperation>
        </template>

        <NDataTable v-model:checked-row-keys="checkedRowKeys" :columns="columns" :data="data" size="small"
          :flex-height="!appStore.isMobile" :scroll-x="962" :loading="loading" remote :row-key="row => row.id"
          :pagination="mobilePagination" class="sm:h-full" />

        <!-- 引入预警新增/编辑组件 -->
        <AlertAddEdit ref="alertAddEditRef" v-model:visible="drawerVisible" :operate-type="operateType"
          :row-data="editingData" @submitted="getDataByPage" />

        <!-- 引入资产预警新增/编辑组件 -->
        <AssetAlertAddEdit ref="assetAlertAddEditRef" v-model:visible="assetAlertVisible"
          :operate-type="assetAlertOperateType" :row-data="assetAlertRowData" @submitted="getData" />

        <!-- 引入预警历史组件 -->
        <AlertHis ref="alertHisRef" />

        <!-- 测试预警通知弹窗 -->
        <NModal v-model:show="testAlertVisible" preset="card" title="测试预警通知" class="w-600px">
          <NForm :model="testAlertForm" label-placement="left" label-width="100px">
            <NFormItem label="通知渠道" required>
              <NRadioGroup v-model:value="testAlertForm.channel">
                <NSpace>
                  <NRadio v-for="option in channelOptions" :key="option.value" :value="option.value"
                    :disabled="option.disabled">
                    {{ option.label }}
                    <span v-if="option.disabled" class="text-gray-400 ml-1">(暂未开放)</span>
                  </NRadio>
                </NSpace>
              </NRadioGroup>
            </NFormItem>
            <NFormItem label="测试消息">
              <NInput v-model:value="testAlertForm.message" type="textarea" placeholder="请输入测试消息内容" :rows="3" />
            </NFormItem>
          </NForm>

          <template #footer>
            <NSpace justify="end">
              <NButton @click="testAlertVisible = false">取消</NButton>
              <NButton type="primary" :loading="testAlertLoading" @click="handleTestSendAlert">
                发送测试
              </NButton>
            </NSpace>
          </template>
        </NModal>
      </NCard>
    </div>
  </TableSiderLayout>
</template>

<style scoped>
.card-wrapper {
  @apply rounded-8px shadow-sm;
}
</style>
