<script setup lang="ts">
import { h, onMounted, reactive, ref } from 'vue';
import {
  NButton,
  NCard,
  NDataTable,
  NForm,
  NFormItem,
  NIcon,
  NInput,
  NModal,
  NPopconfirm,
  NRadio,
  NRadioGroup,
  NSpace,
  NSwitch,
  NTag,
  useMessage
} from 'naive-ui';
import {
  fetchCreateUserAlert,
  fetchDeleteUserAlerts,
  fetchTestSendAlert,
  fetchTriggerAlert,
  fetchUpdateUserAlert,
  fetchUserAlertList
} from '@/service/api/alert/alertConfig';
import { useAppStore } from '@/store/modules/app';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { useAuth } from '@/hooks/business/auth';
import { $t } from '@/locales';
import TableHeaderOperation from '@/components/advanced/table-header-operation.vue';
import TableSiderLayout from '@/components/advanced/table-sider-layout.vue';
import AlertAddEdit from './modules/alertAddEdit.vue';
import AlertHistory from './modules/alertHistory.vue';
import AlertSearch from './modules/alertSearch.vue';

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
  apiFn: fetchUserAlertList,
  apiParams: {
    alertName: null,
    alertType: null,
    instId: null,
    status: null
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
      align: 'left',
      minWidth: 150
    },
    {
      key: 'instId',
      title: '交易对',
      align: 'center',
      width: 120,
      render(row: Api.Alert.AlertConfig) {
        return row.instId || '--';
      }
    },
    {
      key: 'alertType',
      title: '预警类型',
      align: 'center',
      width: 120,
      render(row: Api.Alert.AlertConfig) {
        const typeMap = {
          price: '价格预警',
          change: '涨跌幅预警',
          volume: '成交量预警',
          position: '持仓预警'
        };
        const type = row.alertType;
        if (!type) return '--';

        const colorMap = {
          price: 'success',
          change: 'info',
          volume: 'warning',
          position: 'error'
        };

        return h(
          NTag,
          {
            type: colorMap[type] as any,
            bordered: false,
            size: 'small'
          },
          { default: () => typeMap[type] || type }
        );
      }
    },
    {
      key: 'condition',
      title: '触发条件',
      align: 'center',
      width: 180,
      render(row: Api.Alert.AlertConfig) {
        const conditionMap = {
          gte: '大于等于',
          lte: '小于等于',
          break_above: '突破',
          break_below: '跌破'
        };

        let unit = '';
        if (row.alertType === 'change') {
          unit = '%';
        } else if (row.alertType === 'price') {
          unit = ' USDT';
        }

        return `${conditionMap[row.condition]} ${row.threshold}${unit}`;
      }
    },
    {
      key: 'notifyTypes',
      title: '通知方式',
      align: 'center',
      width: 150,
      render(row: Api.Alert.AlertConfig) {
        const types = row.notifyTypes?.split(',') || [];
        const typeMap = {
          system: '系统通知',
          email: '邮件',
          sms: '短信',
          wechat: '微信',
          feishu: '飞书'
        };

        return h(
          NSpace,
          { size: 4 },
          {
            default: () =>
              types.map((type: string) =>
                h(
                  NTag,
                  {
                    key: type,
                    type: 'success',
                    size: 'small',
                    bordered: false
                  },
                  { default: () => typeMap[type as keyof typeof typeMap] || type }
                )
              )
          }
        );
      }
    },
    {
      key: 'triggerCount',
      title: '触发次数',
      align: 'center',
      width: 100,
      render(row: Api.Alert.AlertConfig) {
        return h(
          NTag,
          {
            type: (row.triggerCount || 0) > 0 ? 'warning' : 'default',
            size: 'small'
          },
          { default: () => (row.triggerCount || 0).toString() }
        );
      }
    },
    {
      key: 'status',
      title: '状态',
      align: 'center',
      width: 80,
      render(row: Api.Alert.AlertConfig) {
        return h(NSwitch, {
          value: row.status === '1',
          onUpdateValue: (value: boolean) => handleStatusChange(row.id, value ? '1' : '0')
        });
      }
    },
    {
      key: 'lastTriggerTime',
      title: '最后触发时间',
      align: 'center',
      width: 160,
      render(row: Api.Alert.AlertConfig) {
        return row.lastTriggerTime || '--';
      }
    },
    {
      key: 'createTime',
      title: '创建时间',
      align: 'center',
      width: 160
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 180,
      fixed: 'right',
      render(row: Api.Alert.AlertConfig) {
        return h(
          NSpace,
          { justify: 'center', size: 4 },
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
                NButton,
                {
                  quaternary: true,
                  size: 'small',
                  type: 'warning',
                  onClick: () => handleSimulateTrigger(row)
                },
                { default: () => '模拟触发' }
              ),
              h(
                NPopconfirm,
                {
                  onPositiveClick: () => handleDelete(row.id)
                },
                {
                  default: () => '确定要删除此预警吗？删除后相关配置可能会被清理。',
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
async function handleStatusChange(id: CommonType.IdType, status: '0' | '1') {
  try {
    // 通过更新预警来改变状态
    await fetchUpdateUserAlert({ id, status });
    message.success('状态更新成功');
    await getData();
  } catch (error) {
    message.error('状态更新失败');
  }
}

// 查看预警历史
function handleViewHistory(row: Api.Alert.AlertConfig) {
  // 侧边栏模式下，历史记录会自动显示，这里可以进行一些相关处理
  console.log('查看预警历史:', row);
  // 刷新历史数据
  alertHistoryRef.value?.refresh();
}

// 批量删除预警
async function handleBatchDelete() {
  const { error } = await fetchDeleteUserAlerts(checkedRowKeys.value);
  if (error) return;
  onBatchDeleted();
  message.success('删除成功');
}

// 删除单个预警
async function handleDelete(id: CommonType.IdType) {
  const { error } = await fetchDeleteUserAlerts([id]);
  if (error) return;
  onDeleted();
  message.success('删除成功');
}

// 编辑预警
async function edit(id: CommonType.IdType) {
  handleEdit(id);
}

// 引用子组件
const alertAddEditRef = ref<InstanceType<typeof AlertAddEdit>>();
const alertHistoryRef = ref<InstanceType<typeof AlertHistory>>();

// 处理预警历史选择
function handleSelectAlert(alertId: string) {
  console.log('选择的预警ID:', alertId);
  // 可以在这里添加根据预警ID筛选当前列表的逻辑
}

// 测试预警通知相关状态
const testAlertVisible = ref(false);
const testAlertLoading = ref(false);
const testAlertForm = reactive({
  channel: 'email' as Api.Alert.TestSendParams['channel'],
  message: '这是一条测试预警通知，用于验证通知渠道是否正常工作。'
});

// 通知渠道选项
const channelOptions = [
  { label: '系统通知', value: 'system', disabled: false },
  { label: '邮箱', value: 'email', disabled: false },
  { label: '短信', value: 'sms', disabled: true },
  { label: '微信', value: 'wechat', disabled: true },
  { label: '飞书', value: 'feishu', disabled: true }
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
    // 调用测试预警通知接口
    const { error } = await fetchTestSendAlert({
      channel: testAlertForm.channel,
      message: testAlertForm.message
    });

    if (error) {
      throw new Error(error.message || '测试通知发送失败');
    }

    message.success('测试通知发送成功');
    testAlertVisible.value = false;

    // 发送成功后刷新预警历史数据
    await refreshAlertHistory();
  } catch (error) {
    message.error(`测试通知发送失败: ${error instanceof Error ? error.message : '未知错误'}`);
    console.error('测试通知发送失败:', error);
  } finally {
    testAlertLoading.value = false;
  }
}

// 刷新预警历史数据
async function refreshAlertHistory() {
  try {
    // 刷新侧边栏的预警历史
    alertHistoryRef.value?.refresh();
  } catch (error) {
    console.error('刷新预警历史失败:', error);
  }
}

// 模拟预警触发
async function handleSimulateTrigger(row: Api.Alert.AlertConfig) {
  try {
    // 生成模拟触发值
    let triggerValue = 0;
    let triggerMessage = '';

    // 根据预警类型生成合适的触发值
    const { alertType, threshold, instId } = row;

    switch (alertType) {
      case 'price':
        triggerValue = threshold + (Math.random() - 0.5) * threshold * 0.1; // 阈值附近10%范围内
        triggerMessage = `${instId} 价格预警触发，当前价格 ${triggerValue.toFixed(2)} USDT`;
        break;
      case 'change':
        triggerValue = threshold + (Math.random() - 0.5) * 5; // 阈值附近5%范围内
        triggerMessage = `${instId} 涨跌幅预警触发，当前涨跌幅 ${triggerValue.toFixed(2)}%`;
        break;
      case 'volume':
        triggerValue = threshold * (1 + Math.random() * 0.5); // 阈值的1-1.5倍
        triggerMessage = `${instId} 成交量预警触发，当前成交量 ${triggerValue.toFixed(2)}`;
        break;
      case 'position':
        triggerValue = threshold + (Math.random() - 0.5) * threshold * 0.2; // 阈值附近20%范围内
        triggerMessage = `${instId} 持仓预警触发，当前持仓 ${triggerValue.toFixed(4)}`;
        break;
    }

    // 调用触发API
    await fetchTriggerAlert({
      alertUserId: row.id,
      triggerValue,
      message: triggerMessage
    });

    message.success('预警触发成功');

    // 刷新相关数据
    await Promise.all([
      getData(), // 刷新预警列表（更新触发次数等）
      refreshAlertHistory() // 刷新预警历史
    ]);

    // 重新计算统计信息
    loadStatistics();

    // 通知历史组件有新的触发记录
    alertHistoryRef.value?.handleAlertTriggered(row.id.toString());
  } catch (error) {
    message.error('模拟预警触发失败');
    console.error('模拟预警触发失败:', error);
  }
}

// 批量模拟预警触发
async function handleBatchSimulateTrigger() {
  if (checkedRowKeys.value.length === 0) {
    message.warning('请先选择要触发的预警');
    return;
  }

  try {
    const selectedRows = data.value.filter(row => checkedRowKeys.value.includes(row.id));
    const triggerPromises = selectedRows.map(row => {
      let triggerValue = 0;
      let triggerMessage = '';

      const { alertType, threshold, instId } = row;

      switch (alertType) {
        case 'price':
          triggerValue = threshold + (Math.random() - 0.5) * threshold * 0.1;
          triggerMessage = `${instId} 价格预警触发，当前价格 ${triggerValue.toFixed(2)} USDT`;
          break;
        case 'change':
          triggerValue = threshold + (Math.random() - 0.5) * 5;
          triggerMessage = `${instId} 涨跌幅预警触发，当前涨跌幅 ${triggerValue.toFixed(2)}%`;
          break;
        case 'volume':
          triggerValue = threshold * (1 + Math.random() * 0.5);
          triggerMessage = `${instId} 成交量预警触发，当前成交量 ${triggerValue.toFixed(2)}`;
          break;
        case 'position':
          triggerValue = threshold + (Math.random() - 0.5) * threshold * 0.2;
          triggerMessage = `${instId} 持仓预警触发，当前持仓 ${triggerValue.toFixed(4)}`;
          break;
      }

      return fetchTriggerAlert({
        alertUserId: row.id,
        triggerValue,
        message: triggerMessage
      });
    });

    await Promise.all(triggerPromises);

    message.success(`成功触发 ${selectedRows.length} 个预警`);

    // 刷新相关数据
    await Promise.all([getData(), refreshAlertHistory()]);

    // 重新计算统计信息
    loadStatistics();

    // 清空选择
    checkedRowKeys.value = [];
  } catch (error) {
    message.error('批量模拟预警触发失败');
    console.error('批量模拟预警触发失败:', error);
  }
}

// 统计信息
const statistics = ref({
  totalAlerts: 0,
  activeAlerts: 0,
  todayTriggers: 0,
  configReuseRate: 0
});

// 加载统计信息
async function loadStatistics() {
  try {
    // 基于当前数据计算统计信息
    const total = data.value.length;
    const active = data.value.filter(item => item.status === '1').length;
    const triggered = data.value.filter(item => (item.triggerCount || 0) > 0).length;

    statistics.value = {
      totalAlerts: total,
      activeAlerts: active,
      todayTriggers: triggered,
      configReuseRate: total > 0 ? active / total : 0
    };
  } catch (error) {
    console.error('加载统计信息失败:', error);
  }
}

onMounted(() => {
  getData();
  loadStatistics();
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

    <!-- 预警历史侧边栏 -->
    <template #sider>
      <AlertHistory ref="alertHistoryRef" @select-alert="handleSelectAlert" />
    </template>

    <div class="h-full flex-col-stretch gap-12px overflow-hidden lt-sm:overflow-auto">
      <!-- 统计信息卡片 -->
      <NCard v-if="statistics" size="small" class="stats-overview-card">
        <template #header>
          <div class="overview-header">
            <div class="header-left">
              <NIcon size="18" class="header-icon">
                <icon-ic-round-dashboard />
              </NIcon>
              <span class="header-title">预警系统概览</span>
            </div>
            <div class="system-status">
              <div class="status-dot online"></div>
              <span class="status-text">系统运行中</span>
            </div>
          </div>
        </template>

        <div class="stats-container">
          <div class="stat-card total">
            <div class="stat-icon">
              <NIcon size="20">
                <icon-ic-round-notifications />
              </NIcon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statistics.totalAlerts }}</div>
              <div class="stat-title">总预警数</div>
            </div>
          </div>

          <div class="stat-card active">
            <div class="stat-icon">
              <NIcon size="20">
                <icon-ic-round-check-circle />
              </NIcon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statistics.activeAlerts }}</div>
              <div class="stat-title">启用预警</div>
            </div>
          </div>

          <div class="stat-card triggered">
            <div class="stat-icon">
              <NIcon size="20">
                <icon-ic-round-trending-up />
              </NIcon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ statistics.todayTriggers }}</div>
              <div class="stat-title">今日触发</div>
            </div>
          </div>

          <div class="stat-card reuse">
            <div class="stat-icon">
              <NIcon size="20">
                <icon-ic-round-autorenew />
              </NIcon>
            </div>
            <div class="stat-content">
              <div class="stat-number">{{ (statistics.configReuseRate * 100).toFixed(1) }}%</div>
              <div class="stat-title">配置复用率</div>
            </div>
          </div>
        </div>
      </NCard>

      <!-- 搜索区域 -->
      <AlertSearch v-model:model="searchParams" @reset="resetSearchParams" @search="getData" />

      <!-- 预警列表 -->
      <NCard title="预警通知管理" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
        <template #header-extra>
          <TableHeaderOperation
            v-model:columns="columnChecks"
            :disabled-delete="checkedRowKeys.length === 0"
            :loading="loading"
            :show-add="hasAuth('alert:add')"
            :show-delete="hasAuth('alert:remove')"
            :show-export="hasAuth('alert:export')"
            @add="handleAdd"
            @delete="handleBatchDelete"
            @refresh="getData"
          >
            <template #prefix>
              <NSpace>
                <NButton size="small" ghost type="info" @click="openTestAlertModal">
                  <template #icon>
                    <icon-ic-round-send class="text-icon" />
                  </template>
                  测试通知
                </NButton>
                <NButton size="small" ghost type="success" @click="loadStatistics">
                  <template #icon>
                    <icon-ic-round-analytics class="text-icon" />
                  </template>
                  刷新统计
                </NButton>
                <NButton size="small" ghost type="warning" @click="handleBatchSimulateTrigger">
                  <template #icon>
                    <icon-ic-round-play-arrow class="text-icon" />
                  </template>
                  批量模拟触发
                </NButton>
              </NSpace>
            </template>
          </TableHeaderOperation>
        </template>

        <NDataTable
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
          class="sm:h-full"
        />

        <!-- 预警新增/编辑组件 -->
        <AlertAddEdit
          ref="alertAddEditRef"
          v-model:visible="drawerVisible"
          :operate-type="operateType"
          :row-data="editingData"
          @submitted="getData"
        />

        <!-- 测试预警通知弹窗 -->
        <NModal v-model:show="testAlertVisible" preset="card" title="测试预警通知" class="w-600px">
          <NForm :model="testAlertForm" label-placement="left" label-width="100px">
            <NFormItem label="通知渠道" required>
              <NRadioGroup v-model:value="testAlertForm.channel">
                <NSpace>
                  <NRadio
                    v-for="option in channelOptions"
                    :key="option.value"
                    :value="option.value"
                    :disabled="option.disabled"
                  >
                    {{ option.label }}
                    <span v-if="option.disabled" class="ml-1 text-gray-400">(暂未开放)</span>
                  </NRadio>
                </NSpace>
              </NRadioGroup>
            </NFormItem>
            <NFormItem label="测试消息">
              <NInput
                v-model:value="testAlertForm.message"
                type="textarea"
                placeholder="请输入测试消息内容"
                :rows="3"
              />
            </NFormItem>
          </NForm>

          <template #footer>
            <NSpace justify="end">
              <NButton @click="testAlertVisible = false">取消</NButton>
              <NButton type="primary" :loading="testAlertLoading" @click="handleTestSendAlert">发送测试</NButton>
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

/* 预警系统概览卡片 - 简约原生风格 */
.stats-overview-card {
  border: 1px solid var(--n-border-color);
  background: var(--n-card-color);
  border-radius: 8px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  transition: all 0.2s ease;
}

.stats-overview-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
}

.stats-overview-card :deep(.n-card__header) {
  padding: 16px 20px 12px;
  border-bottom: 1px solid var(--n-divider-color);
}

.stats-overview-card :deep(.n-card__content) {
  padding: 20px;
}

/* 概览头部 */
.overview-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  width: 100%;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.header-icon {
  color: var(--n-primary-color);
}

.header-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--n-text-color-1);
}

.system-status {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  position: relative;
}

.status-dot.online {
  background-color: #18a058;
  animation: statusPulse 2s infinite;
}

.status-dot.offline {
  background-color: #d03050;
}

.status-text {
  font-size: 12px;
  color: var(--n-text-color-3);
  font-weight: 500;
}

@keyframes statusPulse {
  0% {
    box-shadow: 0 0 0 0 rgba(24, 160, 88, 0.3);
  }

  70% {
    box-shadow: 0 0 0 4px rgba(24, 160, 88, 0);
  }

  100% {
    box-shadow: 0 0 0 0 rgba(24, 160, 88, 0);
  }
}

/* 统计容器 */
.stats-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

/* 统计卡片 - 简约原生风格 */
.stat-card {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: var(--n-card-color);
  border: 1px solid var(--n-border-color);
  border-radius: 6px;
  transition: all 0.2s ease;
  position: relative;
  overflow: hidden;
}

.stat-card::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  transition: all 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.06);
  border-color: var(--n-primary-color-hover);
}

.stat-card.total::before {
  background: #18a0ff;
}

.stat-card.active::before {
  background: #18a058;
}

.stat-card.triggered::before {
  background: #f0a020;
}

.stat-card.reuse::before {
  background: #2080f0;
}

/* 统计图标 */
.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 8px;
  flex-shrink: 0;
}

.stat-card.total .stat-icon {
  background: rgba(24, 160, 255, 0.08);
  color: #18a0ff;
}

.stat-card.active .stat-icon {
  background: rgba(24, 160, 88, 0.08);
  color: #18a058;
}

.stat-card.triggered .stat-icon {
  background: rgba(240, 160, 32, 0.08);
  color: #f0a020;
}

.stat-card.reuse .stat-icon {
  background: rgba(32, 128, 240, 0.08);
  color: #2080f0;
}

/* 统计内容 */
.stat-content {
  flex: 1;
  min-width: 0;
}

.stat-number {
  font-size: 24px;
  font-weight: 700;
  line-height: 1.2;
  margin-bottom: 2px;
  color: var(--n-text-color-1);
}

.stat-title {
  font-size: 13px;
  color: var(--n-text-color-3);
  font-weight: 500;
  line-height: 1.2;
}

/* 暗色主题适配 */
.dark .stats-overview-card {
  border-color: var(--n-border-color);
  background: var(--n-card-color);
}

.dark .stat-card {
  background: var(--n-card-color);
  border-color: var(--n-border-color);
}

.dark .stat-card:hover {
  border-color: var(--n-primary-color-hover);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-container {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .stat-number {
    font-size: 20px;
  }

  .stat-title {
    font-size: 12px;
  }
}
</style>
