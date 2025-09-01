<template>
  <!-- 状态信息卡片（底部） -->
  <n-card title="状态信息" class="status-info-card">
    <n-space vertical>
      <n-alert v-if="error" type="error" :title="error" />
      <n-alert v-if="success" type="success" :title="success" />
      <div class="text-sm text-gray-500">
        图表状态: {{ chartInstance ? '已初始化' : '未初始化' }} |
        版本: {{ version }}
      </div>
      <!-- 数据加载状态信息 -->
      <div v-if="dataLoadingInfo.totalData > 0" class="text-sm text-blue-600 bg-blue-50 p-3 rounded">
        <div><strong>📊 智能分页加载状态:</strong></div>
        <div>总数据量: {{ dataLoadingInfo.totalData }} 条</div>
        <div>当前已加载: {{ dataLoadingInfo.currentlyLoaded }} 条</div>
        <div>加载进度: {{ loadingProgress }}%</div>
        <div>最后操作: {{ dataLoadingInfo.lastLoadType }}</div>
        <div>最后更新: {{ dataLoadingInfo.lastLoadTime }}</div>
        <div class="mt-2 p-2 bg-yellow-50 rounded text-xs text-gray-700">
          <div><strong>💡 使用说明:</strong></div>
          <div>• 初始加载200条最新数据</div>
          <div>• 向左滚动加载历史数据（每次100条）</div>
          <div>• 向右滚动加载最新数据（每次50条）</div>
          <div>• 数据会在滚动到边界时自动加载</div>
        </div>
        <div v-if="dataLoadingInfo.currentlyLoaded < dataLoadingInfo.totalData"
          class="mt-2 text-orange-600 font-semibold">
          ⚠️ 还有 {{ remainingDataCount }} 条数据未加载，请滚动查看
        </div>
        <div v-else class="mt-2 text-green-600 font-semibold">
          ✅ 所有数据已加载完成！
        </div>
      </div>
    </n-space>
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
/* 状态信息卡片样式 */
.status-info-card {
  width: 100%;
}
</style>