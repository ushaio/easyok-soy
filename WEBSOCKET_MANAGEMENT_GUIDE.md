# WebSocket管理指南

本文档提供了EasyOK系统中WebSocket连接管理功能的使用说明。

## 功能概述

WebSocket管理页面提供了以下主要功能：

1. **连接管理**：创建、断开和监控WebSocket连接
2. **频道订阅**：订阅和取消订阅各种WebSocket频道
3. **状态监控**：查看连接状态、在线用户和订阅统计
4. **消息路由**：支持统一的WebSocket消息路由

## 页面导航

WebSocket管理页面位于系统的"连接管理 > WebSocket通道"菜单下。

## 使用指南

### 连接管理

1. **选择交易所**：
   - 在页面顶部的交易所选择区域，点击对应的交易所按钮（欧易、币安、火币等）
   - 系统会自动加载该交易所的WebSocket连接和频道信息

2. **创建连接**：
   - 点击"创建连接"按钮，系统会为当前用户创建一个到所选交易所的WebSocket连接
   - 连接成功后，状态会显示为"已连接"

3. **断开连接**：
   - 点击"断开连接"按钮，系统会断开当前用户到所选交易所的WebSocket连接
   - 断开后，状态会显示为"未连接"

4. **查看连接详情**：
   - 在WebSocket频道表格中，点击"查看详情"按钮可以查看连接的详细信息
   - 详情包括交易所、频道类型、状态、最后心跳时间等信息

### 频道订阅

1. **查看订阅列表**：
   - 在"订阅列表"区域，可以查看当前用户已订阅的所有频道
   - 可以通过标签页筛选不同类型的频道（全部、公共频道、私有频道、业务频道）

2. **订阅频道**：
   - 对于未订阅的频道，点击对应行的"重新订阅"按钮进行订阅
   - 订阅成功后，状态会更新为"已订阅"

3. **取消订阅**：
   - 对于已订阅的频道，点击对应行的"取消订阅"按钮取消订阅
   - 取消成功后，状态会更新为"订阅失败"

4. **重新订阅**：
   - 点击"重新订阅"按钮，系统会为当前用户重新订阅所选交易所的默认频道
   - 这对于连接异常或订阅丢失的情况特别有用

### 统计信息

页面顶部的统计卡片提供了以下实时统计信息：

- **总连接数**：系统中的WebSocket连接总数
- **活跃连接**：当前活跃的WebSocket连接数
- **总订阅数**：系统中的频道订阅总数
- **活跃订阅**：当前活跃的频道订阅数
- **在线用户**：当前在线的用户数

## WebSocket消息格式

系统支持统一的WebSocket消息路由，消息格式如下：

```json
{
  "type": "subscribe|unsubscribe|send",
  "exchangeCode": "okx|binance|huobi",
  "ws": "public|private|business",
  "message": "具体的WebSocket消息内容"
}
```

### 消息类型说明

- **type**：消息类型
  - `subscribe`：订阅频道
  - `unsubscribe`：取消订阅频道
  - `send`：发送普通消息
  - `ping`：心跳消息

- **exchangeCode**：交易所代码
  - `okx`：欧易交易所
  - `binance`：币安交易所
  - `huobi`：火币交易所

- **ws**：WebSocket类型
  - `public`：公共频道
  - `private`：私有频道
  - `business`：业务频道

- **message**：具体的WebSocket消息内容，通常是JSON字符串

## 示例

### 订阅OKX的行情频道

```json
{
  "type": "subscribe",
  "exchangeCode": "okx",
  "ws": "public",
  "message": "{\"op\":\"subscribe\",\"args\":[{\"channel\":\"tickers\",\"instId\":\"BTC-USDT\"}]}"
}
```

### 取消订阅OKX的行情频道

```json
{
  "type": "unsubscribe",
  "exchangeCode": "okx",
  "ws": "public",
  "message": "{\"op\":\"unsubscribe\",\"args\":[{\"channel\":\"tickers\",\"instId\":\"BTC-USDT\"}]}"
}
```

### 发送心跳消息

```json
{
  "type": "ping"
}
```

## 故障排除

如果遇到WebSocket连接或订阅问题，请尝试以下步骤：

1. **检查连接状态**：确认WebSocket连接状态是否为"已连接"
2. **重新连接**：断开连接后重新创建连接
3. **重新订阅**：点击"重新订阅"按钮，重新订阅默认频道
4. **检查API配置**：确认已在系统中配置了对应交易所的API密钥
5. **查看日志**：检查浏览器控制台日志，查找可能的错误信息

如果问题仍然存在，请联系系统管理员获取帮助。

## 注意事项

1. WebSocket连接需要有效的API密钥才能创建
2. 私有频道和业务频道需要用户登录并有相应权限
3. 系统会定期发送心跳消息以保持连接活跃
4. 长时间不活动的连接可能会被服务器自动断开
5. 页面会每30秒自动刷新连接状态和在线用户数

## 高级功能

### 批量订阅

系统支持批量订阅频道，可以通过API接口实现：

```
POST /conn/ws/manage/{exchangeCode}/manual/channels/batch
```

请求体为要订阅的频道名称数组。

### 自动订阅

系统支持自动订阅功能，会在用户登录后自动订阅默认频道。可以通过以下API触发：

```
POST /conn/ws/manage/auto-subscribe/manual-resubscribe
```

## 更多信息

有关WebSocket API的详细信息，请参考各交易所的API文档：

- [OKX WebSocket API](https://www.okx.com/docs-v5/zh/#websocket-api)
- [Binance WebSocket API](https://binance-docs.github.io/apidocs/spot/cn/#websocket)
- [Huobi WebSocket API](https://huobiapi.github.io/docs/spot/v1/cn/#websocket)