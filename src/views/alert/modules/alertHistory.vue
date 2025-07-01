<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { NButton, NCard, NEmpty, NList, NListItem, NSpace, NSpin, NTag, NTime } from 'naive-ui';
import { fetchGetAlertHistoryList } from '@/service/api/alert/alert';
import { $t } from '@/locales';

defineOptions({
  name: 'AlertHistory'
});

interface AlertHistoryRecord {
  id: string;
  alertId: string;
  alertName: string;
  instId: string;
  alertType: string;
  triggerValue: string;
  triggerTime: string;
  status: string;
  message: string;
}

const emit = defineEmits<{
  selectAlert: [alertId: string];
}>();

const loading = ref(false);
const historyData = ref<AlertHistoryRecord[]>([]);
const selectedAlertId = ref<string | null>(null);

// 获取预警历史记录
async function getHistoryData() {
  loading.value = true;
  try {
    // 这里需要根据实际API调整
    const { data } = await fetchGetAlertHistoryList({
      pageNum: 1,
      pageSize: 100
    });
    historyData.value = data?.records || [];
  } catch (error) {
    console.error('获取预警历史失败:', error);
    historyData.value = [];
  } finally {
    loading.value = false;
  }
}

// 选择预警记录
function handleSelectAlert(record: AlertHistoryRecord) {
  selectedAlertId.value = record.alertId;
  emit('selectAlert', record.alertId);
}

// 获取预警类型标签
function getAlertTypeTag(type: string) {
  const typeMap = {
    PRICE: { label: '价格预警', type: 'info' },
    CHANGE: { label: '涨跌幅预警', type: 'warning' },
    VOLUME: { label: '成交量预警', type: 'success' },
    POSITION: { label: '持仓预警', type: 'error' }
  };
  return typeMap[type] || { label: type, type: 'default' };
}

// 获取状态标签
function getStatusTag(status: string) {
  const statusMap = {
    TRIGGERED: { label: '已触发', type: 'success' },
    PENDING: { label: '待处理', type: 'warning' },
    PROCESSED: { label: '已处理', type: 'info' }
  };
  return statusMap[status] || { label: status, type: 'default' };
}

// 刷新数据
function refresh() {
  getHistoryData();
}

// 清除选择
function clearSelection() {
  selectedAlertId.value = null;
}

defineExpose({
  refresh,
  clearSelection
});

onMounted(() => {
  getHistoryData();
});
</script>

<template>
  <div class="h-full flex-col-stretch">
    <div class="flex-y-center justify-between mb-12px">
      <span class="text-16px font-500">预警历史</span>
      <NButton size="small" text @click="refresh">
        <template #icon>
          <icon-ic-round-refresh class="text-icon" />
        </template>
      </NButton>
    </div>
    
    <NSpin :show="loading" class="flex-1">
      <div v-if="historyData.length === 0" class="h-full">
        <NEmpty description="暂无预警历史记录" class="h-full justify-center" />
      </div>
      
      <NList v-else class="h-full overflow-auto">
        <NListItem
          v-for="record in historyData"
          :key="record.id"
          class="cursor-pointer transition-colors hover:bg-gray-50 dark:hover:bg-gray-800"
          :class="{
            'bg-primary-50 dark:bg-primary-900': selectedAlertId === record.alertId
          }"
          @click="handleSelectAlert(record)"
        >
          <div class="w-full">
            <div class="flex-y-center justify-between mb-8px">
              <span class="font-500 text-14px truncate flex-1 mr-8px">{{ record.alertName }}</span>
              <NTag
                :type="getStatusTag(record.status).type"
                size="small"
                :bordered="false"
              >
                {{ getStatusTag(record.status).label }}
              </NTag>
            </div>
            
            <div class="flex-y-center justify-between mb-8px">
              <span class="text-12px text-gray-500">{{ record.instId }}</span>
              <NTag
                :type="getAlertTypeTag(record.alertType).type"
                size="small"
                :bordered="false"
              >
                {{ getAlertTypeTag(record.alertType).label }}
              </NTag>
            </div>
            
            <div class="text-12px text-gray-500 mb-8px">
              触发值: {{ record.triggerValue }}
            </div>
            
            <div class="text-12px text-gray-400">
              <NTime :time="new Date(record.triggerTime)" format="MM-dd HH:mm" />
            </div>
            
            <div v-if="record.message" class="text-12px text-gray-500 mt-8px truncate">
              {{ record.message }}
            </div>
          </div>
        </NListItem>
      </NList>
    </NSpin>
  </div>
</template>

<style scoped>
.n-list-item {
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 8px;
}

.n-list-item:last-child {
  margin-bottom: 0;
}
</style>