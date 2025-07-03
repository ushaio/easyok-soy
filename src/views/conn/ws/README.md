# WebSocket连接管理页面改造说明

## 改造概述

将原来的WebSocket频道管理页面改造为WebSocket连接管理页面，以兼容后端的 `ExchangeWebSocketController` 控制器接口。

## 主要变更

### 1. 新增API接口文件
- **文件**: `src/service/api/exchanges/websocket.ts`
- **功能**: 对接后端WebSocket管理控制器的所有接口
- **包含接口**:
  - 创建/关闭WebSocket连接
  - 检查连接状态
  - 各种订阅功能（K线、持仓、余额、订单、行情等）
  - 连接管理（断开、重连、列表查询）

### 2. 新增类型定义
- **文件**: `src/typings/api/exchanges/websocket.d.ts`
- **定义**: WebSocket连接相关的TypeScript类型

### 3. 页面功能改造
- **文件**: `src/views/conn/ws/index.vue`
- **主要变更**:
  - 从频道管理改为连接管理
  - 新增交易所选择功能
  - 新增订阅管理面板
  - 重新设计表格列结构
  - 新增连接状态显示和操作按钮
  - 新增快速订阅操作面板

### 4. 演示页面
- **文件**: `src/views/conn/ws/demo.vue`
- **功能**: 提供模拟数据的演示版本，便于测试界面功能

## 功能特性

### 连接管理
- 查看当前用户的WebSocket连接列表
- 显示连接状态（已连接/已断开）
- 支持断开和重连操作
- 显示连接时间和最后活跃时间

### 订阅管理
- 支持多种数据订阅：
  - K线数据（可选择时间间隔）
  - 持仓信息
  - 账户余额
  - 订单信息
  - 行情数据
  - 成交数据
  - 订单簿数据
- 可视化显示已订阅的频道
- 快速订阅/取消订阅操作

### 交易所支持
- 当前支持OKX交易所
- 架构设计支持后续扩展其他交易所

## 使用方法

### 1. 查看连接
1. 选择交易所（当前仅支持OKX）
2. 点击"刷新连接列表"查看当前连接
3. 表格显示所有连接的详细信息

### 2. 管理连接
- 对于已连接的WebSocket，可以点击"断开"按钮
- 对于已断开的WebSocket，可以点击"重连"按钮

### 3. 订阅数据
1. 在"订阅管理"区域设置交易对和时间间隔
2. 在"快速订阅操作"面板中选择要订阅的数据类型
3. 只有状态为"已连接"的WebSocket才能进行订阅操作

## 技术实现

### 前端技术栈
- Vue 3 + TypeScript
- Naive UI 组件库
- 响应式数据管理

### API设计
- RESTful API风格
- 统一的错误处理
- 类型安全的接口定义

### 状态管理
- 实时连接状态显示
- 自动刷新机制
- 用户友好的操作反馈

## 后端接口对应关系

| 前端方法 | 后端接口 | 功能描述 |
|---------|---------|----------|
| `fetchListMyConnections` | `GET /exchanges/websocket/{exchangeCode}/my-connections` | 获取当前用户连接列表 |
| `fetchCreateWebSocket` | `POST /exchanges/websocket/{exchangeCode}/create/{apiId}` | 创建WebSocket连接 |
| `fetchCloseWebSocket` | `POST /exchanges/websocket/{exchangeCode}/close/{apiId}` | 关闭WebSocket连接 |
| `fetchDisconnectWebSocket` | `POST /exchanges/websocket/{exchangeCode}/disconnect/{userId}/{apiId}` | 断开WebSocket连接 |
| `fetchReconnectWebSocket` | `POST /exchanges/websocket/{exchangeCode}/reconnect/{userId}/{apiId}` | 重新连接WebSocket |
| `fetchSubscribeKline` | `POST /exchanges/websocket/{exchangeCode}/subscribe/kline/{apiId}` | 订阅K线数据 |
| `fetchSubscribePositions` | `POST /exchanges/websocket/{exchangeCode}/subscribe/positions/{apiId}` | 订阅持仓信息 |
| `fetchSubscribeBalance` | `POST /exchanges/websocket/{exchangeCode}/subscribe/balance/{apiId}` | 订阅账户余额 |
| `fetchSubscribeOrders` | `POST /exchanges/websocket/{exchangeCode}/subscribe/orders/{apiId}` | 订阅订单信息 |
| `fetchSubscribeTickers` | `POST /exchanges/websocket/{exchangeCode}/subscribe/tickers/{apiId}` | 订阅行情信息 |

## 注意事项

1. **权限控制**: 普通用户只能查看和操作自己的WebSocket连接
2. **状态同步**: 连接状态需要与后端保持同步
3. **错误处理**: 所有API调用都包含错误处理机制
4. **用户体验**: 提供清晰的操作反馈和状态提示

## 扩展建议

1. **实时更新**: 可以考虑使用WebSocket或SSE实现连接状态的实时更新
2. **批量操作**: 支持批量订阅/取消订阅操作
3. **历史记录**: 添加连接历史和订阅历史记录
4. **监控面板**: 添加连接质量和数据流量监控
5. **多交易所**: 扩展支持更多交易所