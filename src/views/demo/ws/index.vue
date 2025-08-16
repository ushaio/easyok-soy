<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <NCard title="WebSocket 测试" class="flex-1-hidden sm:flex-1-hidden">
      <div class="h-full flex-col-stretch gap-12px">
        <!-- 连接状态 -->
        <div class="flex items-center gap-12px">
          <span class="text-14px font-medium">连接状态:</span>
          <NTag :type="connectionStatus === 'connected' ? 'success' : connectionStatus === 'connecting' ? 'warning' : 'error'">
            {{ getStatusText(connectionStatus) }}
          </NTag>
          <NButton
            v-if="connectionStatus === 'disconnected'"
            type="primary"
            size="small"
            @click="connect"
          >
            连接
          </NButton>
          <NButton
            v-else-if="connectionStatus === 'connected'"
            type="error"
            size="small"
            @click="disconnect"
          >
            断开
          </NButton>
        </div>

        <!-- 发送消息区域 -->
        <NCard title="发送消息" size="small">
          <div class="flex-col-stretch gap-12px">
            <!-- Session Keys 输入 -->
            <div class="flex-col-stretch gap-8px">
              <span class="text-14px font-medium">目标 Session Keys (用逗号分隔):</span>
              <NInput
                v-model:value="sessionKeysInput"
                placeholder="例如: 1,2,3 或留空发送给所有连接"
                clearable
              />
            </div>

            <!-- 消息内容输入 -->
            <div class="flex-col-stretch gap-8px">
              <span class="text-14px font-medium">消息内容:</span>
              <NInput
                v-model:value="messageInput"
                type="textarea"
                placeholder="请输入要发送的消息内容"
                :rows="3"
                clearable
              />
            </div>

            <!-- 发送按钮 -->
            <div class="flex justify-end gap-8px">
              <NButton @click="clearInputs">清空</NButton>
              <NButton
                type="primary"
                :loading="sending"
                :disabled="!messageInput.trim()"
                @click="sendMessage"
              >
                发送消息
              </NButton>
            </div>
          </div>
        </NCard>

        <!-- 消息历史 -->
        <NCard title="消息历史" size="small" class="flex-1-hidden">
          <template #header-extra>
            <NButton size="small" @click="clearMessages">清空历史</NButton>
          </template>
          <div class="h-300px overflow-auto">
            <div v-if="messages.length === 0" class="flex-center h-full text-gray-400">
              暂无消息
            </div>
            <div v-else class="flex-col-stretch gap-8px">
              <div
                v-for="(msg, index) in messages"
                :key="index"
                class="flex-col-stretch gap-4px p-12px border-radius-6px"
                :class="getMessageClass(msg.type)"
              >
                <div class="flex items-center justify-between">
                  <NTag :type="getMessageTagType(msg.type)" size="small">
                    {{ getMessageTypeText(msg.type) }}
                  </NTag>
                  <span class="text-12px text-gray-400">{{ msg.timestamp }}</span>
                </div>
                <div class="text-14px break-words">{{ msg.content }}</div>
              </div>
            </div>
          </div>
        </NCard>
      </div>
    </NCard>

    <!-- 快捷操作 -->
    <NCard title="快捷操作" size="small">
      <div class="flex flex-wrap gap-8px">
        <NButton size="small" @click="sendTestMessage('系统通知', '这是一条系统通知消息')">
          发送系统通知
        </NButton>
        <NButton size="small" @click="sendTestMessage('用户消息', '这是一条用户消息')">
          发送用户消息
        </NButton>
        <NButton size="small" @click="sendTestMessage('警告信息', '这是一条警告信息')">
          发送警告信息
        </NButton>
        <NButton size="small" @click="sendBroadcastMessage">
          广播消息
        </NButton>
      </div>
    </NCard>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { NCard, NTag, NButton, NInput, useMessage } from 'naive-ui';
import { request } from '@/service/request';

defineOptions({
  name: 'DemoWebSocket'
});

interface Message {
  type: 'sent' | 'received' | 'system' | 'error';
  content: string;
  timestamp: string;
}

interface WebSocketMessageDto {
  sessionKeys?: number[];
  message: string;
}

// 响应式数据
const connectionStatus = ref<'disconnected' | 'connecting' | 'connected'>('disconnected');
const sessionKeysInput = ref('');
const messageInput = ref('');
const sending = ref(false);
const messages = ref<Message[]>([]);

// WebSocket 实例
let ws: WebSocket | null = null;
const message = useMessage();

// 获取状态文本
const getStatusText = (status: string) => {
  const statusMap = {
    disconnected: '已断开',
    connecting: '连接中',
    connected: '已连接'
  };
  return statusMap[status as keyof typeof statusMap] || '未知';
};

// 获取消息样式类
const getMessageClass = (type: string) => {
  const classMap = {
    sent: 'bg-blue-50 border-l-4 border-blue-400',
    received: 'bg-green-50 border-l-4 border-green-400',
    system: 'bg-gray-50 border-l-4 border-gray-400',
    error: 'bg-red-50 border-l-4 border-red-400'
  };
  return classMap[type as keyof typeof classMap] || '';
};

// 获取消息标签类型
const getMessageTagType = (type: string) => {
  const typeMap = {
    sent: 'info',
    received: 'success',
    system: 'default',
    error: 'error'
  };
  return typeMap[type as keyof typeof typeMap] || 'default';
};

// 获取消息类型文本
const getMessageTypeText = (type: string) => {
  const textMap = {
    sent: '已发送',
    received: '已接收',
    system: '系统',
    error: '错误'
  };
  return textMap[type as keyof typeof textMap] || '未知';
};

// 添加消息到历史
const addMessage = (type: Message['type'], content: string) => {
  messages.value.unshift({
    type,
    content,
    timestamp: new Date().toLocaleTimeString()
  });
  
  // 限制消息数量
  if (messages.value.length > 100) {
    messages.value = messages.value.slice(0, 100);
  }
};

// 连接 WebSocket
const connect = () => {
  if (connectionStatus.value === 'connected' || connectionStatus.value === 'connecting') {
    return;
  }

  connectionStatus.value = 'connecting';
  addMessage('system', '正在连接 WebSocket...');

  try {
    // 构建 WebSocket URL
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/websocket`;

    ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      connectionStatus.value = 'connected';
      addMessage('system', 'WebSocket 连接成功');
      message.success('WebSocket 连接成功');
    };

    ws.onmessage = (event) => {
      addMessage('received', event.data);
    };

    ws.onclose = (event) => {
      connectionStatus.value = 'disconnected';
      addMessage('system', `WebSocket 连接关闭 (code: ${event.code})`);
      if (event.code !== 1000) {
        message.warning('WebSocket 连接意外关闭');
      }
    };

    ws.onerror = (error) => {
      connectionStatus.value = 'disconnected';
      addMessage('error', 'WebSocket 连接错误');
      message.error('WebSocket 连接失败');
      console.error('WebSocket error:', error);
    };

  } catch (error) {
    connectionStatus.value = 'disconnected';
    addMessage('error', `连接失败: ${error}`);
    message.error('WebSocket 连接失败');
    console.error('WebSocket connection error:', error);
  }
};

// 断开 WebSocket
const disconnect = () => {
  if (ws) {
    ws.close(1000, '用户主动断开');
    ws = null;
  }
  connectionStatus.value = 'disconnected';
  addMessage('system', '已断开 WebSocket 连接');
};

// 发送消息
const sendMessage = async () => {
  if (!messageInput.value.trim()) {
    message.warning('请输入消息内容');
    return;
  }

  sending.value = true;

  try {
    const dto: WebSocketMessageDto = {
      message: messageInput.value.trim()
    };

    // 处理 sessionKeys
    if (sessionKeysInput.value.trim()) {
      const keys = sessionKeysInput.value
        .split(',')
        .map(key => parseInt(key.trim()))
        .filter(key => !isNaN(key));
      
      if (keys.length > 0) {
        dto.sessionKeys = keys;
      }
    }

    // 调用后端接口发送消息
    await request.get('/demo/websocket/send', {
      params: dto
    });

    addMessage('sent', `发送消息: ${dto.message}${dto.sessionKeys ? ` (目标: ${dto.sessionKeys.join(',')})` : ' (广播)'}`);
    message.success('消息发送成功');
    
    // 清空消息输入
    messageInput.value = '';
    
  } catch (error) {
    addMessage('error', `发送失败: ${error}`);
    message.error('消息发送失败');
    console.error('Send message error:', error);
  } finally {
    sending.value = false;
  }
};

// 发送测试消息
const sendTestMessage = async (title: string, content: string) => {
  messageInput.value = `${title}: ${content}`;
  await sendMessage();
};

// 发送广播消息
const sendBroadcastMessage = async () => {
  sessionKeysInput.value = '';
  messageInput.value = `广播消息 - ${new Date().toLocaleString()}`;
  await sendMessage();
};

// 清空输入
const clearInputs = () => {
  sessionKeysInput.value = '';
  messageInput.value = '';
};

// 清空消息历史
const clearMessages = () => {
  messages.value = [];
  message.success('消息历史已清空');
};

// 组件挂载时自动连接
onMounted(() => {
  addMessage('system', 'WebSocket 测试页面已加载');
});

// 组件卸载时断开连接
onUnmounted(() => {
  disconnect();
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

.break-words {
  word-break: break-all;
  word-wrap: break-word;
}
</style>