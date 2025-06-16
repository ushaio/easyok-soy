# WebSocket K线订阅调试指南

## 问题排查步骤

### 1. 检查控制台日志

打开浏览器开发者工具，查看控制台输出，重点关注以下信息：

```javascript
// 连接相关日志
'尝试连接OKX WebSocket: wss://ws.okx.com:8443/ws/v5/business'
'OKX WebSocket连接成功'
'K线WebSocket连接成功'

// 订阅相关日志
'准备订阅K线数据:'
'- 频道名称: index-candle1m'
'- 交易对: BTC-USD'
'- 数据类型: index'
'- 周期: 1m'

// 订阅响应日志
'订阅成功响应: {event: "subscribe", arg: {...}}'
'K线频道订阅成功: {...}'

// 数据接收日志
'收到实时K线数据: {...}'
'解析的K线数据: {...}'
```

### 2. 使用调试函数

在浏览器控制台中执行以下代码来调试：

```javascript
// 获取K线图表组件实例（假设ref为chartRef）
const chart = document.querySelector('[data-chart-id]')?.__vueParentComponent?.refs?.chartRef

// 或者通过Vue DevTools找到组件实例
// 执行测试函数
chart?.testWebSocketConnection()

// 查看实时状态
console.log(chart?.getRealtimeState())

// 手动重新连接
chart?.disconnectRealtime()
setTimeout(() => chart?.initRealtimeConnection(), 1000)
```

### 3. 检查WebSocket连接状态

```javascript
// 检查WebSocket状态
const state = chart?.getRealtimeState()
console.log('连接状态:', state?.wsConnected)
console.log('错误信息:', state?.wsError)
console.log('最后更新时间:', new Date(state?.lastUpdateTime))
```

### 4. 验证频道格式

正确的频道订阅格式应该是：

```javascript
// 指数K线（现货）
{
  "op": "subscribe",
  "args": [{
    "channel": "index-candle1m",  // 注意格式：index-candle + 周期
    "instId": "BTC-USD"           // 指数格式：BTC-USD
  }]
}

// 标记价格K线（合约）
{
  "op": "subscribe",
  "args": [{
    "channel": "mark-price-candle1m",  // 注意格式：mark-price-candle + 周期
    "instId": "BTC-USDT-SWAP"          // 合约格式：BTC-USDT-SWAP
  }]
}
```

### 5. 网络连接测试

手动测试WebSocket连接：

```javascript
// 测试业务频道连接
const testWs = new WebSocket('wss://ws.okx.com:8443/ws/v5/business')

testWs.onopen = () => {
  console.log('测试连接成功')
  
  // 发送订阅请求
  testWs.send(JSON.stringify({
    "op": "subscribe",
    "args": [{
      "channel": "index-candle1m",
      "instId": "BTC-USD"
    }]
  }))
}

testWs.onmessage = (event) => {
  console.log('收到消息:', event.data)
}

testWs.onerror = (error) => {
  console.error('连接错误:', error)
}

// 5秒后关闭测试连接
setTimeout(() => testWs.close(), 5000)
```

## 常见问题及解决方案

### 1. 连接失败
- **症状**: 看到 "WebSocket连接错误" 或 "连接超时"
- **解决**: 检查网络连接，确认防火墙设置，尝试不同的网络环境

### 2. 订阅成功但收不到数据
- **症状**: 看到 "订阅成功响应" 但没有实时数据
- **解决**: 
  - 检查交易对格式是否正确
  - 确认市场是否开放
  - 验证周期格式是否支持

### 3. 频道格式错误
- **症状**: 收到 "订阅错误响应" 或 "无效频道"
- **解决**:
  - 检查频道名称格式
  - 确认交易对ID格式
  - 查看OKX API文档确认支持的频道

### 4. 数据格式解析错误
- **症状**: "无效的K线数据格式" 或 "无效的K线数组格式"
- **解决**:
  - 检查API返回的数据结构
  - 确认数据字段映射是否正确

## 支持的周期和格式

### 周期映射表
```javascript
{
  '1m': '1m',   // index-candle1m
  '3m': '3m',   // index-candle3m
  '5m': '5m',   // index-candle5m
  '15m': '15m', // index-candle15m
  '30m': '30m', // index-candle30m
  '1h': '1H',   // index-candle1H
  '2h': '2H',   // index-candle2H
  '4h': '4H',   // index-candle4H
  '6h': '6H',   // index-candle6H
  '12h': '12H', // index-candle12H
  '1d': '1D',   // index-candle1D
  '3d': '3D',   // index-candle3D
  '1w': '1W',   // index-candle1W
  '1M': '1M'    // index-candle1M
}
```

### 交易对格式转换
```javascript
// 指数K线
'BTC-USDT' → 'BTC-USD'
'ETH-USDT' → 'ETH-USD'

// 标记价格K线
'BTC-USDT' → 'BTC-USDT-SWAP'
'ETH-USDT' → 'ETH-USDT-SWAP'
```

## 调试技巧

1. **逐步测试**: 先测试连接，再测试订阅，最后测试数据接收
2. **对比官方文档**: 确保请求格式与OKX官方文档一致
3. **使用WebSocket工具**: 可以使用在线WebSocket测试工具验证连接
4. **检查时区**: 确认时间戳处理是否正确
5. **网络环境**: 在不同网络环境下测试（WiFi、移动网络等） 