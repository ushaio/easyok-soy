<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import {
  NButton,
  NCard,
  NDescriptions,
  NDescriptionsItem,
  NEmpty,
  NIcon,
  NModal,
  NScrollbar,
  NSpace,
  NSpin,
  NTag,
  NText,
  NTime
} from 'naive-ui';
import {
  BellOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  CloseCircleOutlined,
  InfoCircleOutlined
} from '@vicons/antd';
import { fetchAlertHistoryDetail, fetchAlertHistoryList } from '@/service/api/alert/alertConfig';

defineOptions({
  name: 'AlertHistory'
});

interface Emits {
  (e: 'select-alert', alertId: string): void;
}

const emit = defineEmits<Emits>();

// 数据状态
const loading = ref(false);
const data = ref<Api.Alert.AlertHistoryRecord[]>([]);
const selectedRecord = ref<Api.Alert.AlertHistoryRecord | null>(null);
const detailVisible = ref(false);

// 获取历史数据
async function getData() {
  loading.value = true;
  try {
    const { data: result } = await fetchAlertHistoryList({
      pageNum: 1,
      pageSize: 20 // 侧边栏显示最近20条记录
    });
    data.value = result?.rows || [];
  } catch (error) {
    console.error('获取预警历史失败:', error);
    data.value = [];
  } finally {
    loading.value = false;
  }
}

// 状态映射
const statusMap: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: '待发送', color: '#909399', icon: ClockCircleOutlined },
  sending: { label: '发送中', color: '#2080f0', icon: ClockCircleOutlined },
  success: { label: '成功', color: '#18a058', icon: CheckCircleOutlined },
  failed: { label: '失败', color: '#d03050', icon: CloseCircleOutlined }
};

const typeMap: Record<string, { label: string; color: string }> = {
  price: { label: '价格', color: '#18a058' },
  change: { label: '涨跌', color: '#2080f0' },
  volume: { label: '成交量', color: '#f0a020' },
  position: { label: '持仓', color: '#d03050' }
};

// 格式化触发值
function formatTriggerValue(record: Api.Alert.AlertHistoryRecord) {
  if (!record || !record.triggerValue) return '--';
  return record.triggerValue;
}

// 显示详情
function showDetail(record: Api.Alert.AlertHistoryRecord) {
  selectedRecord.value = record;
  detailVisible.value = true;
}

// 选择预警
function handleSelectAlert(alertUserId: string) {
  emit('select-alert', alertUserId);
}

// 刷新数据
function refresh() {
  getData();
}

// 处理预警触发后的数据更新
function handleAlertTriggered(alertUserId: string) {
  refresh();
}

// 统计信息
const statistics = computed(() => {
  const total = data.value.length;
  const success = data.value.filter(item => item.status === 'success').length;
  const failed = data.value.filter(item => item.status === 'failed').length;
  const pending = data.value.filter(item => item.status === 'pending' || item.status === 'sending').length;

  return { total, success, failed, pending };
});

// 对外暴露方法
defineExpose({
  refresh,
  handleAlertTriggered
});

onMounted(() => {
  getData();
});
</script>

<template>
  <div class="alert-history-container">
    <!-- 统计信息 -->
    <div class="history-stats">
      <div class="stats-mini-grid">
        <div class="stat-mini-item">
          <span class="stat-mini-value">{{ statistics.total }}</span>
          <span class="stat-mini-label">总数</span>
        </div>
        <div class="stat-mini-item success">
          <span class="stat-mini-value">{{ statistics.success }}</span>
          <span class="stat-mini-label">成功</span>
        </div>
        <div class="stat-mini-item error">
          <span class="stat-mini-value">{{ statistics.failed }}</span>
          <span class="stat-mini-label">失败</span>
        </div>
        <div class="stat-mini-item warning">
          <span class="stat-mini-value">{{ statistics.pending }}</span>
          <span class="stat-mini-label">待处理</span>
        </div>
      </div>
    </div>

    <!-- 历史记录列表 -->
    <div class="history-content">
      <NSpin :show="loading" size="small">
        <NScrollbar style="max-height: calc(100vh - 280px)">
          <div v-if="data.length === 0 && !loading" class="empty-state">
            <NEmpty description="暂无预警触发记录" size="small">
              <template #icon>
                <NIcon size="32" color="#d0d0d0">
                  <BellOutlined />
                </NIcon>
              </template>
            </NEmpty>
          </div>

          <div v-else class="history-list">
            <div v-for="record in data" :key="record.id" class="history-item" @click="showDetail(record)">
              <!-- 第一行：预警名称 + 状态 + 触发值 -->
              <div class="item-row-1">
                <div class="alert-name" :title="record.alertName">
                  {{ record.alertName }}
                </div>
                <div class="right-info">
                  <div class="trigger-value">
                    {{ formatTriggerValue(record) }}
                  </div>
                  <div class="status-indicator">
                    <NIcon size="12" :color="statusMap[record.status]?.color || '#909399'">
                      <component :is="statusMap[record.status]?.icon || ClockCircleOutlined" />
                    </NIcon>
                  </div>
                </div>
              </div>

              <!-- 第二行：交易对 + 类型 + 时间 -->
              <div class="item-row-2">
                <div class="left-tags">
                  <NTag size="tiny" :type="typeMap[record.alertType]?.color === '#18a058' ? 'success' : 'info'">
                    {{ record.instId }}
                  </NTag>
                  <NTag size="tiny" bordered>
                    {{ typeMap[record.alertType]?.label || record.alertType }}
                  </NTag>
                </div>
                <div class="trigger-time">
                  <NTime :time="new Date(record.triggerTime)" format="MM-dd HH:mm" :to="Date.now()" type="relative" />
                </div>
              </div>
            </div>
          </div>
        </NScrollbar>
      </NSpin>
    </div>

    <!-- 详情弹窗 -->
    <NModal
      v-model:show="detailVisible"
      preset="card"
      title="预警触发详情"
      class="alert-detail-modal"
      :mask-closable="true"
      :closable="true"
      :auto-focus="false"
      :style="{ width: '580px', maxWidth: '90vw' }"
    >
      <div v-if="selectedRecord" class="detail-content">
        <!-- 头部信息卡片 -->
        <div
          class="detail-header"
          :style="{
            background: `linear-gradient(135deg, ${typeMap[selectedRecord.alertType]?.color || '#2080f0'}80 0%, ${typeMap[selectedRecord.alertType]?.color || '#2080f0'} 100%)`
          }"
        >
          <div class="alert-info">
            <div class="alert-title">
              <NIcon size="20" color="rgba(255, 255, 255, 0.95)">
                <BellOutlined />
              </NIcon>
              <span class="alert-name">{{ selectedRecord.alertName }}</span>
            </div>
            <div class="alert-meta">
              <NTag
                size="small"
                round
                :bordered="false"
                :color="{ color: 'rgba(255, 255, 255, 0.2)', textColor: '#ffffff' }"
              >
                {{ selectedRecord.instId }}
              </NTag>
              <NTag
                size="small"
                round
                :bordered="false"
                :color="{ color: 'rgba(255, 255, 255, 0.2)', textColor: '#ffffff' }"
              >
                {{ typeMap[selectedRecord.alertType]?.label || selectedRecord.alertType }}
              </NTag>
            </div>
          </div>
          <div class="status-badge">
            <div class="status-indicator-large" :class="selectedRecord.status">
              <NIcon size="24" :color="statusMap[selectedRecord.status]?.color || '#909399'">
                <component :is="statusMap[selectedRecord.status]?.icon || ClockCircleOutlined" />
              </NIcon>
            </div>
            <div class="status-text">
              {{ statusMap[selectedRecord.status]?.label || '未知' }}
            </div>
          </div>
        </div>

        <!-- 触发信息卡片 -->
        <NCard class="info-card" size="small" :bordered="false">
          <div class="trigger-summary">
            <div class="trigger-value-display">
              <div class="value-label">触发值</div>
              <div class="value-number" :style="{ color: typeMap[selectedRecord.alertType]?.color || '#2080f0' }">
                {{ selectedRecord.triggerValue }}
                <span class="value-unit">
                  {{ selectedRecord.alertType === 'price' ? 'USDT' : selectedRecord.alertType === 'change' ? '%' : '' }}
                </span>
              </div>
            </div>
          </div>
        </NCard>

        <!-- 时间信息卡片 -->
        <NCard class="info-card" size="small" :bordered="false">
          <template #header>
            <div class="card-header">
              <NIcon size="16" color="#f0a020">
                <ClockCircleOutlined />
              </NIcon>
              <span>触发时间</span>
            </div>
          </template>

          <div class="time-info">
            <div class="time-item">
              <div class="time-main">
                <NTime :time="new Date(selectedRecord.triggerTime)" format="yyyy年MM月dd日 HH:mm:ss" />
              </div>
              <div class="time-relative">
                <NTag
                  size="small"
                  round
                  :bordered="false"
                  :color="{ color: 'rgba(240, 160, 32, 0.1)', textColor: '#f0a020' }"
                >
                  <NTime :time="new Date(selectedRecord.triggerTime)" :to="Date.now()" type="relative" />
                </NTag>
              </div>
            </div>
          </div>
        </NCard>

        <!-- 通知信息卡片 -->
        <NCard class="info-card" size="small" :bordered="false">
          <template #header>
            <div class="card-header">
              <NIcon size="16" color="#18a058">
                <BellOutlined />
              </NIcon>
              <span>通知信息</span>
            </div>
          </template>

          <div class="notify-info">
            <!-- 通知状态 -->
            <div class="notify-status-details">
              <div class="status-label">通知状态:</div>
              <div class="status-value">
                <NTag
                  :type="
                    selectedRecord.status === 'success'
                      ? 'success'
                      : selectedRecord.status === 'failed'
                        ? 'error'
                        : selectedRecord.status === 'sending'
                          ? 'info'
                          : 'warning'
                  "
                  size="small"
                  round
                >
                  {{ statusMap[selectedRecord.status]?.label || '未知' }}
                </NTag>
              </div>
            </div>
          </div>

          <!-- 触发消息 -->
          <div v-if="selectedRecord.message" class="message-section">
            <div class="message-header">通知内容:</div>
            <div class="message-content">
              {{ selectedRecord.message }}
            </div>
          </div>
        </NCard>
      </div>

      <template #footer>
        <NSpace justify="space-between">
          <NButton size="small" @click="detailVisible = false">关闭</NButton>
          <NSpace>
            <NButton size="small" type="info" ghost @click="refresh">
              <template #icon>
                <icon-ic-round-refresh class="text-icon" />
              </template>
              刷新历史
            </NButton>
            <NButton size="small" type="primary" @click="handleSelectAlert(selectedRecord?.alertId.toString() || '')">
              查看预警配置
            </NButton>
          </NSpace>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.alert-history-container {
  height: 100%;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.history-header {
  padding: 8px 12px;
  border-bottom: 1px solid var(--n-border-color);
  background: var(--n-card-color);
  border-radius: 6px 6px 0 0;
  flex-shrink: 0;
}

.history-stats {
  padding: 8px 12px;
  background: var(--n-card-color);
  border-bottom: 1px solid var(--n-border-color);
  flex-shrink: 0;
}

.stats-mini-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  text-align: center;
}

.stat-mini-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 4px;
  border-radius: 4px;
  background: var(--n-modal-color);
  transition: all 0.2s ease;
}

.stat-mini-item:hover {
  transform: translateY(-1px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.stat-mini-item.success {
  color: #18a058;
}

.stat-mini-item.error {
  color: #d03050;
}

.stat-mini-item.warning {
  color: #f0a020;
}

.stat-mini-value {
  font-size: 14px;
  font-weight: bold;
  line-height: 1;
}

.stat-mini-label {
  font-size: 10px;
  opacity: 0.7;
  margin-top: 2px;
}

.history-content {
  flex: 1;
  overflow: hidden;
  background: var(--n-card-color);
  border-radius: 0 0 6px 6px;
}

.empty-state {
  padding: 40px 20px;
  text-align: center;
}

.history-list {
  padding: 8px;
}

.history-item {
  padding: 8px 10px;
  margin-bottom: 6px;
  border-radius: 6px;
  background: var(--n-modal-color);
  border: 1px solid var(--n-border-color);
  cursor: pointer;
  transition: all 0.2s ease;
  min-height: 52px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.history-item:hover {
  background: var(--n-table-color-hover);
  border-color: var(--n-primary-color);
  transform: translateX(2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.history-item:last-child {
  margin-bottom: 0;
}

/* 第一行样式 */
.item-row-1 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
  line-height: 1.2;
}

.alert-name {
  font-size: 12px;
  font-weight: 500;
  color: var(--n-text-color-1);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  margin-right: 8px;
  min-width: 0;
}

.right-info {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.trigger-value {
  font-size: 11px;
  font-weight: 600;
  color: var(--n-primary-color);
  white-space: nowrap;
}

.status-indicator {
  flex-shrink: 0;
}

/* 第二行样式 */
.item-row-2 {
  display: flex;
  justify-content: space-between;
  align-items: center;
  line-height: 1.2;
}

.left-tags {
  display: flex;
  gap: 4px;
  flex: 1;
  min-width: 0;
}

.left-tags :deep(.n-tag) {
  max-width: 60px;
  overflow: hidden;
  text-overflow: ellipsis;
}

.trigger-time {
  font-size: 10px;
  color: var(--n-text-color-3);
  white-space: nowrap;
  flex-shrink: 0;
  margin-left: 8px;
}

/* 详情弹窗样式 */
.alert-detail-modal {
  max-width: 580px;
}

.detail-content {
  padding: 2px 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 12px;
  background: linear-gradient(135deg, var(--n-primary-color-hover) 0%, var(--n-primary-color) 100%);
  border-radius: 6px;
  color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.alert-info {
  flex: 1;
}

.alert-title {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 6px;
}

.alert-name {
  font-size: 14px;
  font-weight: 600;
  line-height: 1.2;
}

.alert-meta {
  display: flex;
  gap: 6px;
}

.status-badge {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.status-indicator-large {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}

.status-indicator-large.success {
  background: rgba(24, 160, 88, 0.2);
}

.status-indicator-large.failed {
  background: rgba(208, 48, 80, 0.2);
}

.status-indicator-large.pending,
.status-indicator-large.sending {
  background: rgba(144, 147, 153, 0.2);
}

.status-text {
  font-size: 12px;
  font-weight: 500;
  opacity: 0.9;
}

/* 信息卡片样式 */
.info-card {
  border-radius: 6px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
}

.info-card:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
}

.info-card :deep(.n-card__content) {
  padding: 12px;
}

.info-card :deep(.n-card__header) {
  padding: 8px 12px;
  border-bottom: 1px solid var(--n-divider-color);
}

.card-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
}

/* 触发信息样式 */
.trigger-summary {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.trigger-value-display {
  text-align: center;
  padding: 10px;
  background: var(--n-card-color);
  border-radius: 6px;
  border: 1px solid var(--n-border-color);
}

.value-label {
  font-size: 11px;
  color: var(--n-text-color-3);
  margin-bottom: 4px;
}

.value-number {
  font-size: 20px;
  font-weight: 700;
  line-height: 1.2;
}

.value-unit {
  font-size: 14px;
  font-weight: 500;
  opacity: 0.8;
  margin-left: 2px;
}

/* 时间信息样式 */
.time-info {
  padding: 4px;
}

.time-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-main {
  font-size: 13px;
  font-weight: 500;
}

.time-relative {
  font-size: 11px;
}

/* 通知信息样式 */
.notify-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 4px;
}

.notify-status-details,
.notify-channels {
  display: flex;
  align-items: center;
  gap: 6px;
}

.status-label,
.channel-label {
  font-size: 12px;
  color: var(--n-text-color-2);
  min-width: 60px;
}

/* 消息内容样式 */
.message-section {
  margin-top: 10px;
  padding: 4px;
}

.message-header {
  font-size: 12px;
  color: var(--n-text-color-2);
  margin-bottom: 4px;
}

.message-content {
  background: var(--n-card-color);
  border-radius: 6px;
  padding: 8px;
  border: 1px solid var(--n-border-color);
  font-size: 12px;
  line-height: 1.4;
  color: var(--n-text-color-1);
  white-space: pre-wrap;
}

/* 弹窗动画 */
.alert-detail-modal :deep(.n-card) {
  animation: modalSlideIn 0.3s ease-out;
}

@keyframes modalSlideIn {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.95);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 响应式弹窗 */
@media (max-width: 600px) {
  .alert-detail-modal {
    max-width: 95vw;
  }

  .detail-header {
    flex-direction: column;
    gap: 12px;
    text-align: center;
  }

  .time-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .notify-status-details,
  .notify-channels {
    flex-direction: column;
    align-items: flex-start;
  }
}

/* 暗色主题适配 */
.dark .history-header,
.dark .history-stats,
.dark .history-content {
  border-color: var(--n-border-color);
}

.dark .history-item {
  background: var(--n-card-color-modal);
}

.dark .history-item:hover {
  background: var(--n-table-color-hover);
}

/* 滚动条样式 */
:deep(.n-scrollbar-rail) {
  right: 2px;
}

:deep(.n-scrollbar-rail--vertical) {
  width: 4px;
}

:deep(.n-scrollbar-handle) {
  background-color: var(--n-scrollbar-color);
  border-radius: 2px;
}

:deep(.n-scrollbar-handle:hover) {
  background-color: var(--n-scrollbar-color-hover);
}

/* 动画效果 */
.alert-history-container {
  animation: slideIn 0.3s ease-out;
}

@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-10px);
  }

  to {
    opacity: 1;
    transform: translateX(0);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .stats-mini-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .stat-mini-value {
    font-size: 12px;
  }

  .stat-mini-label {
    font-size: 9px;
  }
}
</style>
