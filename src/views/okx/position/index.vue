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
    <NTabs v-model:value="activeTab" type="line" animated>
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
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1000;
  background-color: var(--body-bg-color, #ffffff);
  overflow: auto;
  padding: 16px;
  box-sizing: border-box;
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
}
</style>
