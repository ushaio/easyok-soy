# WebSocket 统一订阅接口使用说明

## 概述

为了简化WebSocket订阅管理，我们提供了统一的订阅和取消订阅接口，替代了之前分散的多个接口。

## 后端接口

### 统一订阅接口

```
POST /exchanges/{exchangeCode}/websocket/subscribe/{apiId}
```

**参数说明：**
- `exchangeCode`: 交易所代码（如：okx）
- `apiId`: API ID
- `channel`: 订阅频道类型（必填）
- `instId`: 交易对（部分频道需要）
- `interval`: 时间间隔（K线频道需要）

**支持的频道类型：**
- `kline`: K线数据（需要 instId 和 interval）
- `positions`: 持仓信息
- `balance`: 账户余额
- `orders`: 订单信息
- `tickers`: 行情信息（需要 instId）
- `trades`: 成交信息（需要 instId）
- `books`: 订单簿（需要 instId）
- `books5`: 5档订单簿（需要 instId）
- `mark-price`: 标记价格（需要 instId）
- `account-greeks`: 账户Greeks
- `balance-position`: 账户余额和持仓

### 统一取消订阅接口

```
POST /exchanges/{exchangeCode}/websocket/unsubscribe/{apiId}
```

**参数说明：**
- `exchangeCode`: 交易所代码（如：okx）
- `apiId`: API ID
- `channel`: 订阅频道类型（必填）
- `instId`: 交易对（部分频道需要）
- `interval`: 时间间隔（K线频道需要）

**注意：** 目前只支持K线数据的取消订阅，其他频道的取消订阅功能需要在WebSocketService中实现。

## 前端API调用

### 统一订阅

```typescript
import { fetchSubscribe } from '@/service/api/exchanges/websocket';

// 订阅K线数据
const result = await fetchSubscribe('okx', apiId, 'kline', 'BTC-USDT', '1m');

// 订阅持仓信息
const result = await fetchSubscribe('okx', apiId, 'positions');

// 订阅行情信息
const result = await fetchSubscribe('okx', apiId, 'tickers', 'BTC-USDT');
```

### 统一取消订阅

```typescript
import { fetchUnsubscribe } from '@/service/api/exchanges/websocket';

// 取消订阅K线数据
const result = await fetchUnsubscribe('okx', apiId, 'kline', 'BTC-USDT', '1m');
```

## 使用示例

### Vue组件中的使用

```vue
<script setup>
import { fetchSubscribe, fetchUnsubscribe } from '@/service/api/exchanges/websocket';

// 订阅K线
async function subscribeKline(apiId, instId, interval) {
  const { error } = await fetchSubscribe('okx', apiId, 'kline', instId, interval);
  if (!error) {
    console.log('订阅K线成功');
  }
}

// 订阅持仓
async function subscribePositions(apiId) {
  const { error } = await fetchSubscribe('okx', apiId, 'positions');
  if (!error) {
    console.log('订阅持仓成功');
  }
}

// 取消订阅K线
async function unsubscribeKline(apiId, instId, interval) {
  const { error } = await fetchUnsubscribe('okx', apiId, 'kline', instId, interval);
  if (!error) {
    console.log('取消订阅K线成功');
  }
}
</script>
```

## 迁移指南

### 旧接口 → 新接口

| 旧接口 | 新接口 |
|--------|--------|
| `fetchSubscribeKline(exchangeCode, apiId, instId, interval)` | `fetchSubscribe(exchangeCode, apiId, 'kline', instId, interval)` |
| `fetchSubscribePositions(exchangeCode, apiId)` | `fetchSubscribe(exchangeCode, apiId, 'positions')` |
| `fetchSubscribeBalance(exchangeCode, apiId)` | `fetchSubscribe(exchangeCode, apiId, 'balance')` |
| `fetchSubscribeOrders(exchangeCode, apiId)` | `fetchSubscribe(exchangeCode, apiId, 'orders')` |
| `fetchSubscribeTickers(exchangeCode, apiId, instId)` | `fetchSubscribe(exchangeCode, apiId, 'tickers', instId)` |
| `fetchUnsubscribeKline(exchangeCode, apiId, instId, interval)` | `fetchUnsubscribe(exchangeCode, apiId, 'kline', instId, interval)` |

## 优势

1. **接口统一**: 所有订阅操作使用同一个接口，减少接口数量
2. **参数灵活**: 根据不同频道类型动态传递所需参数
3. **易于扩展**: 新增频道类型只需在后端switch语句中添加case
4. **代码简洁**: 前端调用更加简洁统一
5. **维护方便**: 统一的错误处理和参数验证
