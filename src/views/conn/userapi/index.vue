<script setup lang="tsx">
import { computed, ref } from 'vue';
import { NButton, NDivider, NTag, NTooltip, NIcon, NPopconfirm } from 'naive-ui';
import { useBoolean } from '@sa/hooks';
import { jsonClone } from '@sa/utils';
import {
  fetchBatchDeleteUserExchangeApi,
  fetchGetUserExchangeApiList,
  fetchRefreshUserApiCache,
  fetchCheckUserApiValidity,
  fetchGetUserApiStats,
  fetchSwitchUserApiStatus
} from '@/service/api/conn/userapi/userExchangeApi';
import { useAppStore } from '@/store/modules/app';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { useDict } from '@/hooks/business/dict';
import { useAuth } from '@/hooks/business/auth';
import { useDownload } from '@/hooks/business/download';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { $t } from '@/locales';
import StatusSwitch from '@/components/custom/status-switch.vue';
import UserExchangeApiOperateDrawer from './modules/user-exchange-api-operate-drawer.vue';
import UserExchangeApiSearch from './modules/user-exchange-api-search.vue';

defineOptions({
  name: 'UserExchangeApiList'
});

// 字典数据
const { options: exchangeCodeOptions } = useDict('sm_exchange_code');
const { options: statusOptions } = useDict('sys_normal_disable');

const { hasAuth } = useAuth();
const appStore = useAppStore();
const { download } = useDownload();

// 统计数据
const apiStats = ref<Api.Conn.UserApiStats>({});
const { bool: statsLoading, setTrue: startStatsLoading, setFalse: endStatsLoading } = useBoolean();

// 交易所选项配置
const exchangeOptionsConfig = computed(() => {
  // 交易所图标和颜色配置
  const iconConfigs: Record<string, { icon: string; color: string }> = {
    okx: { icon: '🟠', color: '#1890ff' },
    binance: { icon: '🟡', color: '#f7b500' },
    huobi: { icon: '🔵', color: '#2db7f5' },
    bybit: { icon: '🟣', color: '#722ed1' },
    gate: { icon: '🟢', color: '#52c41a' }
  };
  
  // 基于字典数据构建交易所选项配置
  return exchangeCodeOptions.value.map(option => ({
    label: option.label,
    value: option.value,
    icon: iconConfigs[option.value]?.icon || '⚪',
    color: iconConfigs[option.value]?.color || '#666'
  }));
});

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
  apiFn: fetchGetUserExchangeApiList,
  apiParams: {
    pageNum: 1,
    pageSize: 10,
    userId: null,
    exchangeCode: null,
    apiKey: null,
    projectId: null,
    projectName: null,
    status: null,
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
      key: 'exchangeCode',
      title: '交易所',
      align: 'center',
      width: 120,
      render: row => {
        const config = exchangeOptionsConfig.value.find(opt => opt.value === row.exchangeCode);
        return (
          <div class="flex-center gap-8px">
            <span style={{ fontSize: '16px' }}>{config?.icon || '⚪'}</span>
            <span style={{ color: config?.color, fontWeight: 'bold' }}>
              {config?.label || row.exchangeCode}
            </span>
          </div>
        );
      }
    },
    {
      key: 'apiKey',
      title: 'API Key',
      align: 'center',
      minWidth: 200,
      ellipsis: true,
      render: row => {
        const maskedKey = row.apiKey ? `${row.apiKey.slice(0, 8)}****${row.apiKey.slice(-8)}` : '--';
        return (
          <NTooltip trigger="hover">
            {{
              trigger: () => (
                <span class="font-mono text-sm cursor-help">
                  {maskedKey}
                </span>
              ),
              default: () => '点击查看完整API Key（需要编辑权限）'
            }}
          </NTooltip>
        );
      }
    },
    {
      key: 'projectName',
      title: '项目名称',
      align: 'center',
      minWidth: 120,
      ellipsis: true,
      render: row => row.projectName || '--'
    },
    {
      key: 'status',
      title: '状态',
      align: 'center',
      width: 100,
      render: row => {
        return (
          <StatusSwitch
            v-model:value={row.status}
            info={`${row.exchangeCode} API`}
            onSubmitted={(value, callback) => handleStatusChange(row, value, callback)}
          />
        );
      }
    },
    {
      key: 'validity',
      title: '有效性',
      align: 'center',
      width: 100,
      render: row => {
        return (
          <NButton
            size="small"
            type="info"
            ghost
            onClick={() => handleCheckValidity(row)}
          >
            检测
          </NButton>
        );
      }
    },
    {
      key: 'remark',
      title: '备注',
      align: 'center',
      minWidth: 150,
      ellipsis: true,
      render: row => row.remark || '--'
    },
    {
      key: 'createTime',
      title: '创建时间',
      align: 'center',
      minWidth: 160
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 180,
      render: row => {
        const editBtn = () => {
          return (
            <ButtonIcon
              text
              type="primary"
              icon="material-symbols:edit-outline"
              tooltipContent="编辑"
              onClick={() => edit(row.id!)}
            />
          );
        };

        const cacheBtn = () => {
          return (
            <ButtonIcon
              text
              type="info"
              icon="material-symbols:refresh"
              tooltipContent="刷新缓存"
              onClick={() => handleRefreshCache(row.userId!)}
            />
          );
        };

        const deleteBtn = () => {
          return (
            <ButtonIcon
              text
              type="error"
              icon="material-symbols:delete-outline"
              tooltipContent="删除"
              popconfirmContent="确认删除此API配置？"
              onPositiveClick={() => handleDelete(row.id!)}
            />
          );
        };

        const buttons = [];
        if (hasAuth('conn:userapi:edit')) buttons.push(editBtn());
        if (hasAuth('conn:userapi:cache')) buttons.push(cacheBtn());
        if (hasAuth('conn:userapi:remove')) buttons.push(deleteBtn());

        return (
          <div class="flex-center gap-8px">
            {buttons.map((btn, index) => (
              <>
                {index !== 0 && <NDivider vertical />}
                {btn}
              </>
            ))}
          </div>
        );
      }
    }
  ]
});

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, checkedRowKeys, onBatchDeleted, onDeleted } =
  useTableOperate(data, getData);

// 批量删除
async function handleBatchDelete() {
  const { error } = await fetchBatchDeleteUserExchangeApi(checkedRowKeys.value);
  if (error) return;
  onBatchDeleted();
  loadApiStats();
}

// 单个删除
async function handleDelete(id: CommonType.IdType) {
  const { error } = await fetchBatchDeleteUserExchangeApi([id]);
  if (error) return;
  onDeleted();
  loadApiStats();
}

// 编辑
async function edit(id: CommonType.IdType) {
  handleEdit('id', id);
}

// 状态切换
async function handleStatusChange(
  row: Api.Conn.UserExchangeApi,
  value: Api.Common.EnableStatus,
  callback: (flag: boolean) => void
) {
  const { error } = await fetchSwitchUserApiStatus(row.userId!, row.exchangeCode, value);
  
  callback(!error);
  
  if (!error) {
    window.$message?.success('状态切换成功');
    getData();
    loadApiStats();
  }
}

// 检查API有效性
async function handleCheckValidity(row: Api.Conn.UserExchangeApi) {
  const { data: isValid, error } = await fetchCheckUserApiValidity(row.userId!, row.exchangeCode);
  
  if (error) {
    window.$message?.error('检测失败，请重试');
    return;
  }
  
  if (isValid) {
    window.$message?.success(`${row.exchangeCode} API配置有效`);
  } else {
    window.$message?.warning(`${row.exchangeCode} API配置无效，请检查配置信息`);
  }
}

// 刷新缓存
async function handleRefreshCache(userId: CommonType.IdType) {
  const { error } = await fetchRefreshUserApiCache(userId);
  
  if (error) {
    window.$message?.error('刷新缓存失败');
    return;
  }
  
  window.$message?.success('缓存刷新成功');
}

// 导出
function handleExport() {
  download('/conn/userapi/export', searchParams, `用户API配置_${new Date().getTime()}.xlsx`);
}

// 加载统计数据
async function loadApiStats() {
  if (!searchParams.userId) return;
  
  startStatsLoading();
  const { data, error } = await fetchGetUserApiStats(searchParams.userId);
  if (!error && data) {
    apiStats.value = data;
  }
  endStatsLoading();
}

// 重置搜索
function handleResetSearch() {
  resetSearchParams();
  apiStats.value = {};
}

// 统计卡片数据
const statsCards = computed(() => {
  const total = Object.values(apiStats.value).reduce((sum, count) => sum + parseInt(count || '0'), 0);
  const enabled = parseInt(apiStats.value.enabled || '0');
  const disabled = total - enabled;
  
  return [
    { label: '总配置', value: total, color: '#1890ff', icon: '📊' },
    { label: '已启用', value: enabled, color: '#52c41a', icon: '✅' },
    { label: '已禁用', value: disabled, color: '#ff4d4f', icon: '❌' },
    ...exchangeOptionsConfig.value.map(exchange => ({
      label: exchange.label,
      value: parseInt(apiStats.value[exchange.value] || '0'),
      color: exchange.color,
      icon: exchange.icon
    }))
  ];
});
</script>

<template>
  <div class="h-full flex-col-stretch gap-12px overflow-hidden lt-sm:overflow-auto">
    <!-- 搜索区域 -->
    <UserExchangeApiSearch 
      v-model:model="searchParams" 
      :exchange-options="exchangeOptionsConfig"
      @reset="handleResetSearch" 
      @search="() => { getDataByPage(); loadApiStats(); }" 
    />
    
    <!-- 统计卡片 -->
    <div v-if="Object.keys(apiStats).length > 0" class="stats-section">
      <div class="stats-grid">
        <div 
          v-for="stat in statsCards" 
          :key="stat.label" 
          class="stat-card"
          :style="{ borderColor: stat.color }"
        >
          <div class="stat-icon" :style="{ backgroundColor: stat.color + '15' }">
            <span style="font-size: 20px">{{ stat.icon }}</span>
          </div>
          <div class="stat-info">
            <div class="stat-value" :style="{ color: stat.color }">{{ stat.value }}</div>
            <div class="stat-label">{{ stat.label }}</div>
          </div>
        </div>
      </div>
    </div>
    
    <!-- 选中行提示 -->
    <TableRowCheckAlert v-model:checked-row-keys="checkedRowKeys" />
    
    <!-- 主表格 -->
    <NCard title="用户API配置管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :disabled-delete="checkedRowKeys.length === 0"
          :loading="loading"
          :show-add="hasAuth('conn:userapi:add')"
          :show-delete="hasAuth('conn:userapi:remove')"
          :show-export="hasAuth('conn:userapi:export')"
          @add="handleAdd"
          @delete="handleBatchDelete"
          @export="handleExport"
          @refresh="() => { getData(); loadApiStats(); }"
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
        :row-key="row => row.id"
        :pagination="mobilePagination"
        class="h-full"
      />
      
      <!-- 操作抽屉 -->
      <UserExchangeApiOperateDrawer
        v-model:visible="drawerVisible"
        :operate-type="operateType"
        :row-data="editingData"
        :exchange-options="exchangeOptionsConfig"
        @submitted="() => { getDataByPage(); loadApiStats(); }"
      />
    </NCard>
  </div>
</template>

<style scoped lang="scss">
// 统计卡片样式
.stats-section {
  @apply bg-white rounded-lg p-4 shadow-sm border border-gray-200;
}

.stats-grid {
  @apply grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4;
}

.stat-card {
  @apply flex items-center gap-3 p-3 bg-white rounded-lg border-2 border-solid transition-all duration-200;
  
  &:hover {
    @apply shadow-md transform scale-105;
  }
}

.stat-icon {
  @apply w-12 h-12 rounded-full flex items-center justify-center;
}

.stat-info {
  @apply flex flex-col;
}

.stat-value {
  @apply text-xl font-bold;
}

.stat-label {
  @apply text-sm text-gray-500;
}

// 表格样式优化
:deep(.n-data-table-wrapper),
:deep(.n-data-table-base-table),
:deep(.n-data-table-base-table-body) {
  height: 100%;
}

@media screen and (max-width: 800px) {
  :deep(.n-data-table-base-table-body) {
    max-height: calc(100vh - 400px - var(--calc-footer-height, 0px));
  }
}

// 字体样式
.font-mono {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

// 工具类
.flex-center {
  @apply flex items-center justify-center;
}

.cursor-help {
  cursor: help;
}
</style>