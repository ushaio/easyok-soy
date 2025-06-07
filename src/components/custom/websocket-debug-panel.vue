<script setup lang="ts">
import { ref, watch } from 'vue';
import { NBadge, NButton, NIcon, NModal } from 'naive-ui';

defineOptions({
  name: 'WebsocketDebugPanel'
});

interface Props {
  logs: string[];
  maxHeight?: string;
  maxWidth?: string;
  title?: string;
}

const props = withDefaults(defineProps<Props>(), {
  maxHeight: '300px',
  maxWidth: '800px',
  title: 'WebSocket调试信息'
});

// 事件
const emit = defineEmits<{
  (e: 'clear-logs'): void;
}>();

// 是否显示调试面板
const visible = ref(false);

// 是否有新消息
const hasNewMessages = ref(false);

// 监听logs变化，当有新日志且面板未显示时，标记hasNewMessages为true
const lastLogCount = ref(props.logs.length);
watch(
  () => props.logs.length,
  newCount => {
    if (newCount > lastLogCount.value && !visible.value) {
      hasNewMessages.value = true;
    }
    lastLogCount.value = newCount;
  }
);

// 显示调试面板
function showPanel() {
  visible.value = true;
  hasNewMessages.value = false;
}

// 关闭调试面板
function hidePanel() {
  visible.value = false;
}

// 清空日志
function clearLogs() {
  // 使用emit向父组件发送清空日志的请求
  emit('clear-logs');
}

// 复制日志到剪贴板
function copyLogs() {
  const logText = props.logs.join('\n');
  navigator.clipboard
    .writeText(logText)
    .then(() => {
      // 复制成功
      window.$message?.success('日志已复制到剪贴板');
    })
    .catch(err => {
      // 复制失败
      window.$message?.error(`复制失败: ${err}`);
    });
}
</script>

<template>
  <div>
    <!-- 调试按钮 -->
    <NButton size="small" ghost :type="hasNewMessages ? 'warning' : 'default'" @click="showPanel">
      <template #icon>
        <NIcon>
          <icon-material-symbols:bug-report-outline class="text-icon" :class="{ 'animate-pulse': hasNewMessages }" />
        </NIcon>
      </template>
      调试
      <template v-if="hasNewMessages">
        <NBadge dot />
      </template>
    </NButton>

    <!-- 调试面板 -->
    <NModal v-model:show="visible" preset="card" style="width: auto; max-width: 90vw">
      <template #header>
        <div class="flex items-center justify-between">
          <span>{{ title }}</span>
          <div class="flex gap-2">
            <NButton size="small" @click="copyLogs">
              <template #icon>
                <NIcon>
                  <icon-material-symbols:content-copy-outline class="text-icon" />
                </NIcon>
              </template>
              复制
            </NButton>
            <NButton size="small" @click="clearLogs">
              <template #icon>
                <NIcon>
                  <icon-material-symbols:delete-outline class="text-icon" />
                </NIcon>
              </template>
              清空
            </NButton>
            <NButton size="small" @click="hidePanel">
              <template #icon>
                <NIcon>
                  <icon-material-symbols:close class="text-icon" />
                </NIcon>
              </template>
              关闭
            </NButton>
          </div>
        </div>
      </template>

      <div
        class="websocket-debug-panel"
        :style="{
          maxHeight,
          maxWidth,
          minWidth: '400px',
          minHeight: '200px'
        }"
      >
        <div v-if="logs.length === 0" class="empty-logs">
          <p>暂无日志信息</p>
        </div>
        <div v-else class="logs-container">
          <div v-for="(log, index) in logs" :key="index" class="log-item">
            <pre>{{ log }}</pre>
          </div>
        </div>
      </div>
    </NModal>
  </div>
</template>

<style scoped>
.websocket-debug-panel {
  overflow-y: auto;
  padding: 8px;
  background-color: #f5f5f5;
  border-radius: 4px;
}

.log-item {
  margin-bottom: 4px;
  font-size: 12px;
  line-height: 1.5;
}

.log-item pre {
  margin: 0;
  white-space: pre-wrap;
  word-break: break-all;
}

.empty-logs {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  color: #999;
}

.animate-pulse {
  animation: pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}
</style>
