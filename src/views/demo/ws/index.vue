<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <!-- 订阅测试 -->
    <NCard title="WebSocket 消息发送测试" class="flex-1-hidden">
      <div class="flex-col-stretch gap-16px">
        <!-- 订阅表单 -->
        <div class="flex-col-stretch gap-12px">
          <!-- 消息内容输入 -->
          <div class="flex-col-stretch gap-8px">
            <span class="text-14px font-medium">备注信息 (可选):</span>
            <NInput
              v-model:value="messageInput"
              type="textarea"
              placeholder="可输入备注信息，实际发送内容固定为 {type:test}"
              :rows="4"
              clearable
            />
          </div>

          <!-- 发送内容预览 -->
          <div class="flex-col-stretch gap-8px">
            <span class="text-14px font-medium">将要发送的内容:</span>
            <div class="p-12px bg-gray-50 border border-gray-200 rounded-6px">
              <code class="text-14px">{{ JSON.stringify({ type: 'test' }) }}</code>
            </div>
          </div>

          <!-- 操作按钮 -->
          <div class="flex justify-between items-center">
            <div class="flex gap-8px">
              <NButton @click="fillTestMessage">填充备注</NButton>
              <NButton @click="clearInputs">清空</NButton>
            </div>
            <NButton
              type="primary"
              :loading="sending"
              :disabled="sending"
              @click="sendTestMessage"
            >
              发送测试消息
            </NButton>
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
            <div v-if="messageHistory.length === 0" class="flex-center h-full text-gray-400">
              暂无消息记录
            </div>
            <div v-else class="flex-col-stretch gap-8px">
              <div
                v-for="(record, index) in messageHistory"
                :key="index"
                class="p-12px border-radius-6px"
                :class="getMessageClass(record.type)"
              >
                <div class="flex items-center justify-between mb-4px">
                  <NTag :type="getMessageTagType(record.type)" size="small">
                    {{ getMessageTypeText(record.type) }}
                  </NTag>
                  <span class="text-12px text-gray-400">{{ record.timestamp }}</span>
                </div>
                <div class="text-14px">
                  <div v-if="record.type === 'send'">
                    <div><strong>类型:</strong> test</div>
                    <div><strong>消息:</strong> {{ record.message }}</div>
                    <div v-if="record.error" class="text-red-500">
                      <strong>错误:</strong> {{ record.error }}
                    </div>
                  </div>
                  <div v-else-if="record.type === 'receive'">
                    <div><strong>收到消息:</strong></div>
                    <pre class="text-12px mt-4px">{{ record.message }}</pre>
                  </div>
                  <div v-else>
                    <strong>系统消息:</strong> {{ record.message }}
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

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { NCard, NInput, NButton, NTag, NDivider, useMessage } from 'naive-ui';
import { initWebSocket, sendMsg } from '@/utils/websocket';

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
const messageHistory = ref<MessageRecord[]>([]);

// WebSocket实例
let ws: any = null;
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
    // 每次发送前都重新初始化WebSocket连接
    const wsUrl = `${window.location.protocol === 'https:' ? 'wss:' : 'ws:'}//${window.location.host}/websocket/message`;
    ws = initWebSocket(wsUrl);
    
    if (!ws) {
      throw new Error('WebSocket初始化失败');
    }

    // 等待WebSocket连接建立
    await new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('WebSocket连接超时'));
      }, 5000);

      if (ws.readyState === WebSocket.OPEN) {
        clearTimeout(timeout);
        resolve(true);
      } else {
        ws.onopen = () => {
          clearTimeout(timeout);
          resolve(true);
        };
        ws.onerror = () => {
          clearTimeout(timeout);
          reject(new Error('WebSocket连接失败'));
        };
      }
    });

    // 构建测试消息 - 固定格式
    const testMessage = {
      type: 'test'
    };

    // 使用工具的sendMsg方法发送消息
    sendMsg(JSON.stringify(testMessage));

    const displayMessage = messageInput.value.trim() || '默认测试消息';
    addMessageRecord('send', `发送内容: ${JSON.stringify(testMessage)} | 备注: ${displayMessage}`);
    message.success('测试消息发送成功');
    
    // 清空消息输入
    messageInput.value = '';
    
  } catch (error: any) {
    const errorMsg = error?.message || '发送失败';
    addMessageRecord('send', `发送失败: ${JSON.stringify({ type: 'test' })}`, errorMsg);
    message.error(`消息发送失败: ${errorMsg}`);
    console.error('Send message error:', error);
  } finally {
    sending.value = false;
  }
};

// 填充测试消息
const fillTestMessage = () => {
  messageInput.value = `测试消息 - ${new Date().toLocaleString()}`;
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
  if (ws) {
    ws.close();
    ws = null;
  }
});
</script>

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