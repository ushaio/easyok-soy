<script setup lang="ts">
import { ref } from 'vue';
import { NTabPane, NTabs } from 'naive-ui';
import CurrentPosition from './modules/current-position.vue';
import HistoryPosition from './modules/history-position.vue';

defineOptions({
  name: 'ExchangePositionList'
});

// 当前激活的tab
const activeTab = ref('current');
</script>

<template>
  <div class="position-page">
    <NTabs v-model:value="activeTab" type="card" animated>
      <NTabPane name="current" tab="当前持仓">
        <CurrentPosition />
      </NTabPane>
      <NTabPane name="history" tab="历史持仓">
        <HistoryPosition />
      </NTabPane>
    </NTabs>
  </div>
</template>

<style scoped lang="scss">
.position-page {
  @apply h-full flex flex-col;
  background-color: #f5f5f5;
}

:deep(.n-tabs) {
  @apply h-full flex flex-col;
}

:deep(.n-tabs-nav) {
  @apply bg-white px-4 pt-4;
  border-bottom: 1px solid #e8e8e8;
}

:deep(.n-tabs-pane-wrapper) {
  @apply flex-1 overflow-hidden;
}

:deep(.n-tab-pane) {
  @apply h-full;
  padding: 0 !important;
}
</style>
