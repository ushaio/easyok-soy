# K线订阅问题排查指南

## 🔍 常见问题及解决方案

### 问题1：进入交易页面没有发送K线订阅消息

#### 现象描述
- WebSocket连接成功，能收到pong消息
- K线图表初始化成功
- 但没有发送K线订阅消息

#### 原因分析
1. **K线图组件没有启用实时功能** - 最常见原因
2. **WebSocket连接类型错误** - K线数据需要连接到business WebSocket而不是public
3. **WebSocket连接已存在时回调未触发** - 连接复用导致订阅逻辑跳过
4. **组件Props配置错误** - 缺少必要的配置参数

#### 解决步骤

##### 1. 检查K线图组件配置
确保K线图组件包含以下必要属性：
```vue
<KLineChart 
  :instrument-id="instrumentId" 
  :enable-realtime="true"          <!-- 必须为true -->
  :realtime-data-type="'index'"    <!-- 或'mark-price' -->
  :default-period="'1m'"
/>
```

##### 2. 理解WebSocket连接类型
**重要更新**：系统现在支持两种WebSocket连接类型：
- **Public WebSocket** (`wss://ws.okx.com:8443/ws/v5/public`) - 用于一般行情数据
- **Business WebSocket** (`wss://ws.okx.com:8443/ws/v5/business`) - 用于K线数据

**K线频道自动连接到Business WebSocket**：
- `index-candle` (指数K线)
- `mark-price-candle` (标记价格K线)

##### 3. 使用调试工具排查
在交易页面使用内置调试工具：
- 点击 **"WebSocket调试"** 按钮查看连接状态
- 查看"连接状态"中的`business`部分（K线需要business连接）
- 点击 **"测试K线订阅"** 按钮手动触发订阅
- 点击 **"控制台调试"** 查看详细日志

##### 4. 浏览器控制台检查
查看控制台日志，正常流程应该包含：
```
K线图表初始化成功: SOL-USD, 周期: 1d, 数据量: 100
初始化实时K线连接...
开始建立 business WebSocket连接
business WebSocket连接成功
K线实时连接初始化成功
Business WebSocket已连接，直接开始订阅K线数据
准备订阅K线数据:
- 频道名称: index-candle1D
- 交易对: SOL-USD
- 数据类型: index
- 周期: 1d
发送订阅请求到 business: {channel: "index-candle1D", instId: "SOL-USD"}
```

##### 5. 手动测试订阅
如果自动订阅失败，可以手动测试：
```javascript
// 在浏览器控制台执行
window.$klineChart?.forceSubscribeKlineData?.();
```

### 问题2：WebSocket连接类型混淆

#### 现象描述
- Public WebSocket连接成功
- 但K线订阅消息发送失败或无响应

#### 解决方案
确保K线相关频道连接到正确的WebSocket类型：
```javascript
// 查看连接状态（应该显示business连接为true）
okxWebSocketManager.getState();

// 强制连接business WebSocket
connectOkxWebSocket('business');
```

### 问题3：订阅消息发送但没收到数据

#### 可能原因
1. **交易对格式错误** - 指数K线需要USD后缀，标记价格需要SWAP后缀
2. **周期映射错误** - 某些周期可能不支持
3. **频道名称错误** - 指数K线和标记价格K线频道名不同
4. **连接到错误的WebSocket类型** - K线数据必须从business WebSocket获取

#### 排查方法
检查发送的订阅参数：
```javascript
// 查看当前订阅统计
okxWebSocketManager.getSubscriptionStats();

// 查看已订阅频道（注意wsType字段）
okxWebSocketManager.getSubscribedChannels();
```

### 问题4：WebSocket连接状态异常

#### 检查连接状态
```javascript
// 检查所有连接状态
okxWebSocketManager.getState();

// 检查特定类型连接状态
okxWebSocketManager.getState('business');  // K线数据
okxWebSocketManager.getState('public');    // 一般行情数据

// 强制重新连接特定类型
connectOkxWebSocket('business');
connectOkxWebSocket('public');
```

## 🛠️ 调试工具使用指南

### 1. 交易页面调试面板
- **WebSocket调试**：显示连接状态和订阅信息
  - 查看`byType.business.connected`确认business连接状态
  - 查看`channelDetails`中的`wsType`字段
- **控制台调试**：输出详细调试日志到控制台
- **测试K线订阅**：手动触发K线订阅

### 2. K线图组件状态指示器
- 🟢 **绿色"实时"**：business连接正常，应该有订阅消息
- 🔴 **红色"离线"**：business连接失败或未启用

### 3. 浏览器开发者工具
- **Network标签**：查看WebSocket连接和消息
  - 确认连接到`wss://ws.okx.com:8443/ws/v5/business`
- **Console标签**：查看详细日志输出

## 📋 完整排查清单

### 步骤1：基础检查
- [ ] K线图组件是否设置了 `enable-realtime="true"`
- [ ] 交易对ID是否正确传入
- [ ] Business WebSocket连接是否成功建立

### 步骤2：连接状态检查
- [ ] 查看实时状态指示器颜色
- [ ] 检查`okxWebSocketManager.getState().business.isConnected`
- [ ] 确认没有business连接错误信息

### 步骤3：订阅逻辑检查
- [ ] 查看控制台是否有business WebSocket连接日志
- [ ] 确认订阅请求发送到business WebSocket
- [ ] 检查频道名称和周期映射

### 步骤4：手动测试
- [ ] 使用"测试K线订阅"按钮
- [ ] 在控制台手动调用订阅函数
- [ ] 查看订阅统计中business类型的数据

### 步骤5：网络检查
- [ ] 检查network标签中的business WebSocket连接
- [ ] 确认防火墙没有阻止business WebSocket连接
- [ ] 查看business WebSocket的订阅和数据消息

## 🔧 常用修复方法

### 方法1：重新初始化
```javascript
// 重新初始化实时连接
klineChartRef.value?.initRealtimeConnection?.();
```

### 方法2：强制订阅
```javascript
// 强制订阅K线数据
klineChartRef.value?.forceSubscribeKlineData?.();
```

### 方法3：重新连接Business WebSocket
```javascript
// 断开并重新连接business连接
disconnectOkxWebSocket('business');
setTimeout(() => {
  connectOkxWebSocket('business');
}, 1000);
```

### 方法4：检查连接类型
```javascript
// 查看连接状态分布
const stats = okxWebSocketManager.getSubscriptionStats();
console.log('连接类型统计:', stats.byType);

// 确保business连接存在
if (!stats.byType.business.connected) {
  connectOkxWebSocket('business');
}
```

## 🆕 更新说明

**版本更新**：WebSocket管理器现在支持多连接类型：
- **Public连接**：用于ticker、depth等一般行情数据
- **Business连接**：用于K线数据（index-candle、mark-price-candle）

**重要变化**：
1. K线频道自动路由到business WebSocket
2. 每种连接类型独立管理，可同时存在
3. 调试工具显示按连接类型分组的状态信息

## 📞 获取支持

如果按照以上步骤仍无法解决问题，请提供以下信息：

1. **浏览器控制台完整日志**（特别是business WebSocket相关）
2. **WebSocket调试面板截图**（显示business连接状态）
3. **Network标签中的business WebSocket消息**
4. **组件配置代码片段**
5. **具体的交易对和周期信息**
6. **`okxWebSocketManager.getSubscriptionStats()`输出**

这些信息将帮助快速定位和解决问题。 