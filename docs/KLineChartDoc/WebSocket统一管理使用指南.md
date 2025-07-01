# WebSocket统一管理使用指南

## 概述

为了避免多个组件创建重复的WebSocket连接，我们实现了一个全局的WebSocket管理器 `OkxWebSocketManager`。该管理器采用单例模式，确保整个应用只有一个WebSocket连接，并统一管理所有的频道订阅。

## 核心特性

### 1. 单例模式
- 整个应用只创建一个WebSocket连接
- 避免资源浪费和连接冲突
- 统一管理连接状态

### 2. 智能订阅管理
- 自动处理重复订阅（同一频道多个组件订阅时只发送一次请求到服务器）
- 组件销毁时自动清理订阅
- 频道无订阅者时自动取消WebSocket订阅

### 3. 自动重连
- 连接断开时自动重连
- 重连成功后自动恢复所有订阅
- 指数退避重连策略

## 使用方法

### 基础用法

```typescript
import { 
  okxWebSocketManager, 
  subscribeOkxChannel, 
  unsubscribeOkxChannel, 
  connectOkxWebSocket 
} from '@/utils/okxWebSocketManager';

// 连接WebSocket
await connectOkxWebSocket();

// 订阅频道
const subscriptionId = subscribeOkxChannel(
  {
    channel: 'mark-price',
    instId: 'BTC-USDT'
  },
  (data) => {
    console.log('收到标记价格数据:', data);
  },
  'MyComponent' // 组件名称，用于调试
);

// 取消订阅
unsubscribeOkxChannel(subscriptionId);
```

### 在Vue组件中使用

```vue
<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { subscribeOkxChannel, unsubscribeOkxChannel, connectOkxWebSocket } from '@/utils/okxWebSocketManager';

const subscriptionIds = ref<string[]>([]);

onMounted(async () => {
  // 确保WebSocket已连接
  await connectOkxWebSocket();
  
  // 订阅多个频道
  const id1 = subscribeOkxChannel(
    { channel: 'mark-price', instId: 'BTC-USDT' },
    handleMarkPriceData,
    'MyComponent'
  );
  
  const id2 = subscribeOkxChannel(
    { channel: 'index-candle1m', instId: 'BTC-USD' },
    handleKlineData,
    'MyComponent'
  );
  
  subscriptionIds.value = [id1, id2];
});

onUnmounted(() => {
  // 清理所有订阅
  subscriptionIds.value.forEach(id => unsubscribeOkxChannel(id));
});

function handleMarkPriceData(data: any) {
  console.log('标记价格数据:', data);
}

function handleKlineData(data: any) {
  console.log('K线数据:', data);
}
</script>
```

### 高级用法

#### 1. 监听连接状态

```typescript
import { okxWebSocketManager } from '@/utils/okxWebSocketManager';

// 添加连接状态回调
okxWebSocketManager.addConnectionCallback('connected', () => {
  console.log('WebSocket已连接');
});

okxWebSocketManager.addConnectionCallback('disconnected', () => {
  console.log('WebSocket已断开');
});

okxWebSocketManager.addConnectionCallback('error', (error) => {
  console.error('WebSocket错误:', error);
});
```

#### 2. 获取订阅统计

```typescript
// 获取当前订阅统计
const stats = okxWebSocketManager.getSubscriptionStats();
console.log('总频道数:', stats.totalChannels);
console.log('总订阅数:', stats.totalSubscribers);
console.log('详细信息:', stats.channelDetails);
```

#### 3. 按组件清理订阅

```typescript
import { unsubscribeOkxByComponent } from '@/utils/okxWebSocketManager';

// 清理某个组件的所有订阅
unsubscribeOkxByComponent('MyComponent');
```

## K线图组件集成示例

K线图组件已经成功集成了WebSocket管理器：

```vue
<template>
  <KLineChart 
    :instrument-id="'BTC-USDT'"
    :enable-realtime="true"
    :realtime-data-type="'index'"
    :default-period="'1m'"
  />
</template>

<script setup lang="ts">
import KLineChart from '@/components/KLineChart/KLineChart.vue';
</script>
```

## 迁移指南

### 从旧版本迁移

如果您的组件之前直接使用 `createOkxWebSocket`，请按以下步骤迁移：

#### 1. 更新导入

```typescript
// 旧版本
import { createOkxWebSocket, type OkxWebSocket } from '@/utils/okxWebSocket';

// 新版本
import { 
  subscribeOkxChannel, 
  unsubscribeOkxChannel, 
  connectOkxWebSocket 
} from '@/utils/okxWebSocketManager';
```

#### 2. 替换连接逻辑

```typescript
// 旧版本
const wsInstance = createOkxWebSocket({
  onMessage: handleMessage,
  onConnected: handleConnected,
  onDisconnected: handleDisconnected,
  onError: handleError
});
wsInstance.connect();

// 新版本
await connectOkxWebSocket();
```

#### 3. 替换订阅逻辑

```typescript
// 旧版本
wsInstance.subscribe([{
  channel: 'mark-price',
  instId: 'BTC-USDT'
}]);

// 新版本
const subscriptionId = subscribeOkxChannel(
  { channel: 'mark-price', instId: 'BTC-USDT' },
  handleMessage,
  'ComponentName'
);
```

#### 4. 替换清理逻辑

```typescript
// 旧版本
wsInstance.disconnect();

// 新版本
unsubscribeOkxChannel(subscriptionId);
// 或者清理整个组件的订阅
unsubscribeOkxByComponent('ComponentName');
```

## 最佳实践

### 1. 组件命名
为每个组件指定唯一的名称，便于调试和管理：

```typescript
subscribeOkxChannel(arg, callback, 'HeaderPriceDisplay');
subscribeOkxChannel(arg, callback, 'TradingPanel');
subscribeOkxChannel(arg, callback, 'KLineChart');
```

### 2. 订阅ID管理
在组件中妥善管理订阅ID：

```typescript
const subscriptionIds = ref<string[]>([]);

// 添加订阅
const id = subscribeOkxChannel(arg, callback, 'Component');
subscriptionIds.value.push(id);

// 组件销毁时清理
onUnmounted(() => {
  subscriptionIds.value.forEach(id => unsubscribeOkxChannel(id));
});
```

### 3. 错误处理
订阅回调中添加错误处理：

```typescript
const handleData = (data: any) => {
  try {
    // 处理数据
    processData(data);
  } catch (error) {
    console.error('处理数据失败:', error);
  }
};
```

### 4. 避免重复连接
在应用启动时统一连接，避免多处重复调用：

```typescript
// 在 main.ts 或应用入口处
import { connectOkxWebSocket } from '@/utils/okxWebSocketManager';

// 应用启动时连接
connectOkxWebSocket().then(connected => {
  if (connected) {
    console.log('WebSocket连接成功');
  }
});
```

## 调试和监控

### 1. 查看连接状态

```typescript
import { okxWebSocketManager } from '@/utils/okxWebSocketManager';

console.log('连接状态:', okxWebSocketManager.getState());
console.log('是否已连接:', okxWebSocketManager.isConnected());
```

### 2. 查看订阅情况

```typescript
const channels = okxWebSocketManager.getSubscribedChannels();
console.log('已订阅频道:', channels);

const stats = okxWebSocketManager.getSubscriptionStats();
console.log('订阅统计:', stats);
```

### 3. 开发者工具
在浏览器控制台中，可以直接访问管理器实例：

```javascript
// 在控制台中执行
window.okxWebSocketManager = okxWebSocketManager;

// 然后可以调用各种方法进行调试
okxWebSocketManager.getSubscriptionStats();
```

## 注意事项

1. **单例特性**：整个应用只有一个WebSocket连接，请勿在多个地方调用 `disconnect()`
2. **组件清理**：组件销毁时必须清理订阅，避免内存泄漏
3. **频道格式**：确保订阅参数格式正确，参考OKX官方文档
4. **错误处理**：在数据处理回调中添加适当的错误处理
5. **性能考虑**：避免在高频数据处理中进行复杂计算

## 常见问题

### Q: 如何确保WebSocket已连接再进行订阅？
A: 使用 `await connectOkxWebSocket()` 或检查 `okxWebSocketManager.isConnected()`

### Q: 多个组件订阅同一频道会发送多次请求吗？
A: 不会，管理器会自动去重，只向服务器发送一次订阅请求

### Q: 如何处理连接断开重连的情况？
A: 管理器会自动处理重连，并恢复所有订阅，无需手动干预

### Q: 可以同时订阅不同类型的频道吗？
A: 可以，管理器支持同时订阅mark-price、index、candle等各种频道

通过使用WebSocket统一管理器，您可以更高效地管理WebSocket连接，避免资源浪费，并获得更好的开发体验。 