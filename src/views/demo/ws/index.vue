<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';
import { NButton, NCard, NDivider, NInput, NTag, useMessage } from 'naive-ui';
import { sendMsg } from '@/utils/websocket';

defineOptions({
  name: 'DemoWebSocket'
});

interface MessageRecord {
  type: 'send' | 'receive' | 'system';
  message: string;
  error?: string;
  timestamp: string;
}

// 响应式数据
const messageInput = ref('');
const sending = ref(false);
const sendingHeartbeat = ref(false);
const messageHistory = ref<MessageRecord[]>([]);

const message = useMessage();

// 获取消息类型标签类型
const getMessageTagType = (type: string) => {
  const typeMap = {
    send: 'info',
    receive: 'success',
    system: 'default'
  };
  return typeMap[type as keyof typeof typeMap] || 'default';
};

// 获取消息类型文本
const getMessageTypeText = (type: string) => {
  const textMap = {
    send: '发送',
    receive: '接收',
    system: '系统'
  };
  return textMap[type as keyof typeof textMap] || '未知';
};

// 获取消息样式类
const getMessageClass = (type: string) => {
  const classMap = {
    send: 'bg-blue-50 border-l-4 border-blue-400',
    receive: 'bg-green-50 border-l-4 border-green-400',
    system: 'bg-gray-50 border-l-4 border-gray-400'
  };
  return classMap[type as keyof typeof classMap] || '';
};

// 添加消息记录
const addMessageRecord = (type: MessageRecord['type'], msg: string, error?: string) => {
  messageHistory.value.unshift({
    type,
    message: msg,
    error,
    timestamp: new Date().toLocaleTimeString()
  });

  // 限制记录数量
  if (messageHistory.value.length > 100) {
    messageHistory.value = messageHistory.value.slice(0, 100);
  }
};

// 发送测试消息
const sendTestMessage = async () => {
  sending.value = true;

  try {
    // 默认消息
    const defaultMessage = '{"type":"test","message":"默认测试消息"}';

    // 直接发送用户输入的内容，如果为空则使用默认消息
    const messageToSend = messageInput.value.trim() || defaultMessage;

    // 使用工具的sendMsg方法发送消息
    sendMsg(messageToSend);

    addMessageRecord('send', `发送消息: ${messageToSend}`);
    message.success('消息发送成功');

    // 清空消息输入
    messageInput.value = '';
  } catch (error: any) {
    const errorMsg = error?.message || '发送失败';
    addMessageRecord('send', `发送失败: ${messageInput.value.trim() || '默认测试消息'}`, errorMsg);
    message.error(`消息发送失败: ${errorMsg}`);
    console.error('Send message error:', error);
  } finally {
    sending.value = false;
  }
};

// 发送心跳消息
const sendHeartbeatMessage = async () => {
  sendingHeartbeat.value = true;

  try {
    // 使用工具的sendMsg方法发送心跳消息
    sendMsg(JSON.stringify({ type: 'ping' }));

    addMessageRecord('send', `手动发送心跳: ${JSON.stringify({ type: 'ping' })}`);
    message.success('心跳消息发送成功');
  } catch (error: any) {
    const errorMsg = error?.message || '发送失败';
    addMessageRecord('send', `心跳发送失败: ${JSON.stringify({ type: 'ping' })}`, errorMsg);
    message.error(`心跳消息发送失败: ${errorMsg}`);
    console.error('Send heartbeat error:', error);
  } finally {
    sendingHeartbeat.value = false;
  }
};

// 填充测试消息
const fillTestMessage = () => {
  messageInput.value = JSON.stringify(
    {
      type: 'test',
      message: '这是一条测试消息'
    },
    null,
    2
  );
};

// 清空输入
const clearInputs = () => {
  messageInput.value = '';
};

// 清空历史记录
const clearHistory = () => {
  messageHistory.value = [];
  message.success('消息记录已清空');
};

// 组件挂载时
onMounted(() => {
  addMessageRecord('system', 'WebSocket测试页面已加载');
});

// 组件卸载时
onUnmounted(() => {
  // 清理资源
});
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <!-- 订阅测试 -->
    <NCard title="WebSocket 消息发送测试" class="flex-1-hidden">
      <div class="flex-col-stretch gap-16px">
        <!-- 订阅表单 -->
        <div class="flex-col-stretch gap-12px">
          <!-- 消息内容输入 -->
          <div class="flex-col-stretch gap-8px">
            <span class="text-14px font-medium">WebSocket消息内容:</span>
            <NInput
              v-model:value="messageInput"
              type="textarea"
              placeholder='输入要发送的WebSocket消息，例如：
{
  "type": "subscribe","exchangeCode":"okx","ws":"public",
  "message": "{\"op\":\"subscribe\",\"args\":[{\"channel\":\"mark-price\",\"instId\":\"BTC-USDT\"}]}"
}'
              :rows="8"
              clearable
            />
          </div>

          <!-- 发送内容预览 -->
          <div class="flex-col-stretch gap-8px">
            <span class="text-14px font-medium">将要发送的消息:</span>
            <div class="flex gap-12px">
              <div class="flex-1 border border-gray-200 rounded-6px bg-gray-50 p-12px">
                <div class="mb-4px text-12px text-gray-600">测试消息:</div>
                <code class="break-all text-12px">
                  {{
                    messageInput ||
                    '{"type": "easyok", "message": "{\"op\":\"subscribe\",\"args\":[{\"channel\":\"mark-price\",\"instId\":\"BTC-USDT\"}]}"}'
                  }}
                </code>
              </div>
              <div class="flex-1 border border-gray-200 rounded-6px bg-gray-50 p-12px">
                <div class="mb-4px text-12px text-gray-600">心跳消息:</div>
                <code class="text-14px">{{ JSON.stringify({ type: 'ping' }) }}</code>
              </div>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex flex-col gap-12px lt-sm:gap-8px">
            <div class="flex gap-8px">
              <NButton @click="fillTestMessage">填充备注</NButton>
              <NButton @click="clearInputs">清空</NButton>
            </div>
            <div class="flex flex-wrap gap-8px">
              <NButton
                type="primary"
                :loading="sending"
                :disabled="sending"
                class="flex-1 lt-sm:min-w-120px"
                @click="sendTestMessage"
              >
                发送测试消息
              </NButton>
              <NButton
                type="warning"
                :loading="sendingHeartbeat"
                :disabled="sendingHeartbeat"
                class="flex-1 lt-sm:min-w-120px"
                @click="sendHeartbeatMessage"
              >
                发送心跳消息
              </NButton>
            </div>
          </div>
        </div>

        <NDivider />

        <!-- 消息记录 -->
        <div class="flex-col-stretch gap-8px">
          <div class="flex items-center justify-between">
            <span class="text-16px font-medium">消息记录</span>
            <NButton size="small" @click="clearHistory">清空记录</NButton>
          </div>

          <div class="h-300px overflow-auto border border-gray-200 rounded-6px p-12px">
            <div v-if="messageHistory.length === 0" class="h-full flex-center text-gray-400">暂无消息记录</div>
            <div v-else class="flex-col-stretch gap-8px">
              <div
                v-for="(record, index) in messageHistory"
                :key="index"
                class="border-radius-6px p-12px"
                :class="getMessageClass(record.type)"
              >
                <div class="mb-4px flex items-center justify-between">
                  <NTag :type="getMessageTagType(record.type)" size="small">
                    {{ getMessageTypeText(record.type) }}
                  </NTag>
                  <span class="text-12px text-gray-400">{{ record.timestamp }}</span>
                </div>
                <div class="text-14px">
                  <div v-if="record.type === 'send'">
                    <div>
                      <strong>类型:</strong>
                      test
                    </div>
                    <div>
                      <strong>消息:</strong>
                      {{ record.message }}
                    </div>
                    <div v-if="record.error" class="text-red-500">
                      <strong>错误:</strong>
                      {{ record.error }}
                    </div>
                  </div>
                  <div v-else-if="record.type === 'receive'">
                    <div><strong>收到消息:</strong></div>
                    <pre class="mt-4px text-12px">{{ record.message }}</pre>
                  </div>
                  <div v-else>
                    <strong>系统消息:</strong>
                    {{ record.message }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </NCard>
  </div>
</template>

<style scoped>
.flex-center {
  display: flex;
  align-items: center;
  justify-content: center;
}

.flex-col-stretch {
  display: flex;
  flex-direction: column;
  align-items: stretch;
}

.flex-1-hidden {
  flex: 1;
  overflow: hidden;
}

pre {
  white-space: pre-wrap;
  word-break: break-all;
  font-family: 'Courier New', monospace;
  background-color: #f5f5f5;
  padding: 8px;
  border-radius: 4px;
  margin: 0;
}
</style>
