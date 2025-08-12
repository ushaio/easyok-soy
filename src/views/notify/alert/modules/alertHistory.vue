<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { NButton, NCard, NEmpty, NIcon, NSpace, NTag, NText, NTime, NModal, NDescriptions, NDescriptionsItem, NSpin, NScrollbar } from 'naive-ui';
import { BellOutlined, CheckCircleOutlined, CloseCircleOutlined, ClockCircleOutlined, InfoCircleOutlined } from '@vicons/antd';
import { fetchAlertHistoryList } from '@/service/api/alert/alertConfig';

defineOptions({
  name: 'AlertHistory'
});

interface Emits {
  (e: 'select-alert', alertId: string): void;
}

const emit = defineEmits<Emits>();

// 数据状态
const loading = ref(false);
const data = ref<Api.Alert.AlertHis[]>([]);
const selectedRecord = ref<Api.Alert.AlertHis | null>(null);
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
function formatTriggerValue(record: Api.Alert.AlertHis) {
  let unit = '';
  // 根据预警类型添加单位
  return `${record.triggerValue}`;
}

// 显示详情
function showDetail(record: Api.Alert.AlertHis) {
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
  const success = data.value.filter((item: Api.Alert.AlertHis) => item.notifyStatus === 'success').length;
  const failed = data.value.filter((item: Api.Alert.AlertHis) => item.notifyStatus === 'failed').length;
  const pending = data.value.filter((item: Api.Alert.AlertHis) => item.notifyStatus === 'pending').length;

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
        <NScrollbar style="max-height: calc(100vh - 280px);">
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
                    <NIcon size="12" :color="statusMap[record.notifyStatus]?.color || '#909399'">
                      <component :is="statusMap[record.notifyStatus]?.icon || ClockCircleOutlined" />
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
    <NModal v-model:show="detailVisible" preset="card" title="预警触发详情" class="alert-detail-modal" :mask-closable="true"
      :closable="true" :auto-focus="false" :style="{ width: '520px', maxWidth: '90vw' }">
      <div v-if="selectedRecord" class="detail-content">
        <!-- 头部信息卡片 -->
        <div class="detail-header">
          <div class="alert-info">
            <div class="alert-title">
              <NIcon size="18" :color="typeMap[selectedRecord.alertType]?.color || '#2080f0'">
                <BellOutlined />
              </NIcon>
              <span class="alert-name">{{ selectedRecord.alertName }}</span>
            </div>
            <div class="alert-meta">
              <NTag size="small" type="info">{{ selectedRecord.instId }}</NTag>
              <NTag size="small" :type="typeMap[selectedRecord.alertType]?.color === '#18a058' ? 'success' : 'info'">
                {{ typeMap[selectedRecord.alertType]?.label || selectedRecord.alertType }}
              </NTag>
            </div>
          </div>
          <div class="status-badge">
            <div class="status-indicator-large" :class="selectedRecord.notifyStatus">
              <NIcon size="24" :color="statusMap[selectedRecord.notifyStatus]?.color || '#909399'">
                <component :is="statusMap[selectedRecord.notifyStatus]?.icon || ClockCircleOutlined" />
              </NIcon>
            </div>
            <div class="status-text">
              {{ statusMap[selectedRecord.notifyStatus]?.label || '未知' }}
            </div>
          </div>
        </div>

        <!-- 触发信息 -->
        <div class="detail-section">
          <div class="section-title">
            <NIcon size="14" color="#2080f0">
              <InfoCircleOutlined />
            </NIcon>
            <span>触发信息</span>
          </div>
          <div class="trigger-info-grid">
            <div class="info-item">
              <div class="info-label">触发值</div>
              <div class="info-value highlight">{{ formatTriggerValue(selectedRecord) }}</div>
            </div>
            <div class="info-item">
              <div class="info-label">触发时间</div>
              <div class="info-value">
                <NTime :time="new Date(selectedRecord.triggerTime)" format="MM-dd HH:mm:ss" />
              </div>
            </div>
          </div>
        </div>

        <!-- 详细时间信息 -->
        <div class="detail-section">
          <div class="section-title">
            <NIcon size="14" color="#f0a020">
              <ClockCircleOutlined />
            </NIcon>
            <span>时间详情</span>
          </div>
          <div class="time-info">
            <div class="time-item">
              <span class="time-label">完整时间：</span>
              <NTime :time="new Date(selectedRecord.triggerTime)" format="yyyy年MM月dd日 HH:mm:ss" />
            </div>
            <div class="time-item">
              <span class="time-label">相对时间：</span>
              <NTime :time="new Date(selectedRecord.triggerTime)" :to="Date.now()" type="relative" />
            </div>
          </div>
        </div>

        <!-- 触发消息 -->
        <div v-if="selectedRecord.message" class="detail-section">
          <div class="section-title">
            <NIcon size="14" color="#18a058">
              <BellOutlined />
            </NIcon>
            <span>触发消息</span>
          </div>
          <div class="message-content">
            {{ selectedRecord.message }}
          </div>
        </div>
      </div>

      <template #footer>
        <NSpace justify="space-between">
          <NButton size="small" @click="detailVisible = false">
            关闭
          </NButton>
          <NSpace>
            <NButton size="small" type="info" ghost @click="refresh">
              <template #icon>
                <icon-ic-round-refresh class="text-icon" />
              </template>
              刷新历史
            </NButton>
            <NButton size="small" type="primary" @click="handleSelectAlert(selectedRecord.alertUserId.toString())">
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
  max-width: 520px;
}

.detail-content {
  padding: 4px 0;
}

.detail-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 16px;
  background: linear-gradient(135deg, var(--n-primary-color-hover) 0%, var(--n-primary-color) 100%);
  border-radius: 8px;
  margin-bottom: 16px;
  color: white;
}

.alert-info {
  flex: 1;
}

.alert-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.alert-name {
  font-size: 16px;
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
  gap: 4px;
}

.status-indicator-large {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
}

.status-indicator-large.success {
  background: rgba(24, 160, 88, 0.2);
}

.status-indicator-large.failed {
  background: rgba(208, 48, 80, 0.2);
}

.status-indicator-large.pending {
  background: rgba(144, 147, 153, 0.2);
}

.status-text {
  font-size: 12px;
  font-weight: 500;
  opacity: 0.9;
}

.detail-section {
  margin-bottom: 20px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 14px;
  font-weight: 600;
  color: var(--n-text-color-1);
  margin-bottom: 12px;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--n-border-color);
}

.trigger-info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.info-item {
  padding: 12px;
  background: var(--n-modal-color);
  border-radius: 6px;
  border: 1px solid var(--n-border-color);
}

.info-label {
  font-size: 12px;
  color: var(--n-text-color-3);
  margin-bottom: 4px;
}

.info-value {
  font-size: 14px;
  font-weight: 500;
  color: var(--n-text-color-1);
}

.info-value.highlight {
  color: var(--n-primary-color);
  font-weight: 600;
  font-size: 16px;
}

.time-info {
  background: var(--n-modal-color);
  border-radius: 6px;
  padding: 12px;
  border: 1px solid var(--n-border-color);
}

.time-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
}

.time-item:not(:last-child) {
  border-bottom: 1px solid var(--n-divider-color);
  margin-bottom: 6px;
  padding-bottom: 12px;
}

.time-label {
  font-size: 12px;
  color: var(--n-text-color-3);
  font-weight: 500;
}

.message-content {
  background: var(--n-modal-color);
  border-radius: 6px;
  padding: 12px;
  border: 1px solid var(--n-border-color);
  font-size: 13px;
  line-height: 1.5;
  color: var(--n-text-color-2);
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

  .trigger-info-grid {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .time-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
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