<template>
  <!-- 状态信息卡片（底部，紧凑布局） -->
  <n-card class="status-info-card">
    <template #header>
      <div class="flex items-center justify-between">
        <span class="text-sm font-medium">状态信息</span>
        <div class="text-xs text-gray-500">
          图表: {{ chartInstance ? '✅' : '❌' }} | v{{ version }}
        </div>
      </div>
    </template>
    
    <div class="status-content">
      <!-- 错误/成功提示（紧凑行内显示） -->
      <div v-if="error || success" class="alert-row">
        <n-alert v-if="error" type="error" :title="error" size="small" />
        <n-alert v-if="success" type="success" :title="success" size="small" />
      </div>
      
      <!-- 数据加载状态信息（紧凑版） -->
      <div v-if="dataLoadingInfo.totalData > 0" class="loading-info">
        <div class="info-row">
          <span class="label">📊 加载进度:</span>
          <span class="value">{{ dataLoadingInfo.currentlyLoaded }}/{{ dataLoadingInfo.totalData }} ({{ loadingProgress }}%)</span>
        </div>
        <div class="info-row">
          <span class="label">最后操作:</span>
          <span class="value">{{ dataLoadingInfo.lastLoadType }} - {{ dataLoadingInfo.lastLoadTime }}</span>
        </div>
        <div v-if="dataLoadingInfo.currentlyLoaded < dataLoadingInfo.totalData" class="info-row warning">
          <span class="label">⚠️ 提示:</span>
          <span class="value">还有 {{ remainingDataCount }} 条数据，请滚动查看</span>
        </div>
        <div v-else class="info-row success">
          <span class="label">✅ 状态:</span>
          <span class="value">所有数据已加载完成</span>
        </div>
      </div>
    </div>
  </n-card>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { NCard, NSpace, NAlert } from 'naive-ui';

// 定义类型
interface DataLoadingInfo {
  totalData: number;
  currentlyLoaded: number;
  lastLoadType: string;
  lastLoadTime: string;
}

// 定义 props
interface Props {
  error: string;
  success: string;
  chartInstance: any;
  version: string;
  dataLoadingInfo: DataLoadingInfo;
}

const props = withDefaults(defineProps<Props>(), {
  error: '',
  success: '',
  chartInstance: null,
  version: '',
  dataLoadingInfo: () => ({
    totalData: 0,
    currentlyLoaded: 0,
    lastLoadType: '',
    lastLoadTime: ''
  })
});

// 计算加载进度百分比
const loadingProgress = computed(() => {
  const { totalData, currentlyLoaded } = props.dataLoadingInfo;
  if (totalData === 0) return 0;
  return ((currentlyLoaded / totalData) * 100).toFixed(1);
});

// 计算剩余数据条数
const remainingDataCount = computed(() => {
  const { totalData, currentlyLoaded } = props.dataLoadingInfo;
  return totalData - currentlyLoaded;
});
</script>

<style scoped>
/* 状态信息卡片样式 - 紧凑布局 */
.status-info-card {
  width: 100%;
}

.status-info-card :deep(.n-card__content) {
  padding: 8px 16px; /* 减少内边距 */
}

.status-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.alert-row {
  display: flex;
  gap: 8px;
}

.loading-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
}

.info-row {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 16px;
}

.info-row .label {
  font-weight: 500;
  min-width: 60px;
  flex-shrink: 0;
}

.info-row .value {
  color: #666;
  flex: 1;
}

.info-row.warning .value {
  color: #f56a00;
}

.info-row.success .value {
  color: #52c41a;
}

/* 暗色主题适配 */
:global(.dark) .info-row .value {
  color: #d9d9d9;
}

:global(.dark) .info-row.warning .value {
  color: #ff9c6e;
}

:global(.dark) .info-row.success .value {
  color: #73d13d;
}
</style>