<script setup lang="ts">
import { ref } from 'vue';
import { NTabPane, NTabs } from 'naive-ui';
import CurrentPosition from './curPosition.vue';
import HistoryPosition from './hisPosition.vue';

defineOptions({
  name: 'ExchangePositionList'
});

// 当前激活的tab
const activeTab = ref('current');
</script>

<template>
  <div class="position-page">
    <NTabs v-model:value="activeTab" type="line">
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
  height: calc(100vh - var(--header-height, 64px) - var(--tab-height, 44px));
  display: flex;
  flex-direction: column;
}

:deep(.n-tabs) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

:deep(.n-tabs-tab-wrapper) {
  flex-shrink: 0;
}

:deep(.n-tabs-content) {
  flex: 1;
  overflow: hidden;
}

:deep(.n-tab-pane) {
  height: 100%;
  overflow: auto;
}
</style>
