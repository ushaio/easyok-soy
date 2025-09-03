# K线历史数据后端接口文档

## 概述

本文档描述了EasyOK系统中K线历史数据的后端接口规范，包括请求参数、响应格式、错误处理等详细信息。

## 接口列表

### 1. 获取K线数据（智能缓存）

**接口地址：** `GET /exchange/{exchangeCode}/kline/data`

**功能描述：** 获取K线数据，带智能缓存机制，适合常规数据查询

#### 请求参数

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| exchange | string | 是 | - | 交易所代码：okx, binance, huobi |
| symbol | string | 是 | - | 交易对符号，如：BTC-USDT |
| timeframe | string | 是 | - | 时间粒度：1m,5m,15m,30m,1h,4h,1d,1w,1M |
| limit | number | 否 | 300 | 返回数据条数，最大1000 |
| forceRefresh | boolean | 否 | false | 是否强制刷新缓存 |

#### 请求示例

```bash
GET /exchange/okx/kline/data?symbol=BTC-USDT&timeframe=1d&limit=500
```

#### 响应格式

```typescript
interface KlineResponse {
  code: number;
  message: string;
  data: KlineData[];
}

interface KlineData {
  id?: string;
  symbolId?: string;
  symbol: string;           // 交易对符号
  timestamp: number;        // 时间戳（毫秒）
  openPrice: number;        // 开盘价
  highPrice: number;        // 最高价
  lowPrice: number;         // 最低价
  closePrice: number;       // 收盘价
  volume?: number;          // 成交量
  quoteVolume?: number;     // 成交额
  tradeCount?: number;      // 成交笔数
  takerBuyVolume?: number;  // 主动买入成交量
  takerBuyQuoteVolume?: number; // 主动买入成交额
  dataSource?: string;      // 数据来源
  status?: string;          // 数据状态
  remark?: string;          // 备注信息
}
```

#### 响应示例

```json
{
  "code": 200,
  "message": "success",
  "data": [
    {
      "symbol": "BTC-USDT",
      "timestamp": 1704067200000,
      "openPrice": 43250.50,
      "highPrice": 44180.00,
      "lowPrice": 41900.25,
      "closePrice": 43580.75,
      "volume": 125480000,
      "quoteVolume": 5467284350.50,
      "tradeCount": 458632,
      "dataSource": "okx",
      "status": "confirmed"
    }
  ]
}
```

---

### 2. 获取历史K线数据（分页加载）

**接口地址：** `GET /exchange/{exchangeCode}/kline/history`

**功能描述：** 分页获取历史K线数据，用于图表回拉加载更多数据

#### 请求参数

| 参数名 | 类型 | 必填 | 默认值 | 说明 |
|--------|------|------|--------|------|
| exchange | string | 是 | - | 交易所代码：okx, binance, huobi |
| symbol | string | 是 | - | 交易对符号，如：BTC-USDT |
| timeframe | string | 是 | - | 时间粒度：1m,5m,15m,30m,1h,4h,1d,1w,1M |
| beforeTimestamp | number | 是 | - | 获取此时间戳之前的数据（毫秒） |
| limit | number | 否 | 100 | 返回数据条数，最大500 |

#### 请求示例

```bash
GET /exchange/okx/kline/history?symbol=BTC-USDT&timeframe=1d&beforeTimestamp=1704067200000&limit=200
```

#### 响应格式

与 `/exchange/kline/data` 相同的 `KlineResponse` 格式。

---

### 3. 多交易所K线接口

#### 3.1 OKX指数K线

**接口地址：** `POST /exchange/okx/kline/index-candles`

#### 3.2 OKX历史指数K线

**接口地址：** `POST /exchange/okx/kline/history-index-candles`

#### 3.3 OKX标记价格K线

**接口地址：** `POST /exchange/okx/kline/mark-price-candles`

#### 3.4 OKX历史标记价格K线

**接口地址：** `POST /exchange/okx/kline/history-mark-price-candles`

#### 请求参数（OKX）

```typescript
interface OKXKLineParams {
  instId: string;    // 产品ID，如：BTC-USDT
  bar: string;       // 时间粒度：1m,5m,15m,30m,1H,4H,1D,1W,1M
  after?: string;    // 分页游标-请求此时间戳之前的数据
  before?: string;   // 分页游标-请求此时间戳之后的数据
  limit?: number;    // 返回数据条数，默认100，最大1000
}
```

#### 请求参数（币安）

```typescript
interface BinanceKLineParams {
  symbol: string;     // 交易对，如：BTCUSDT（无连字符）
  interval: string;   // 时间间隔：1m,5m,15m,30m,1h,4h,1d,1w,1M
  limit?: number;     // 返回数据条数
}
```

#### 请求参数（火币）

```typescript
interface HuobiKLineParams {
  symbol: string;     // 交易对，如：btcusdt（小写无连字符）
  period: string;     // 时间粒度：1min,5min,15min,30min,60min,4hour,1day,1week,1mon
  size?: number;      // 返回数据条数
}
```

---

## 时间粒度映射表

| 标准格式 | OKX | 币安 | 火币 |
|----------|-----|------|------|
| 1m | 1m | 1m | 1min |
| 5m | 5m | 5m | 5min |
| 15m | 15m | 15m | 15min |
| 30m | 30m | 30m | 30min |
| 1h | 1H | 1h | 60min |
| 4h | 4H | 4h | 4hour |
| 1d | 1D | 1d | 1day |
| 1w | 1W | 1w | 1week |
| 1M | 1M | 1M | 1mon |

---

## 前端使用示例

### 基础K线数据获取

```typescript
import { getKlineData, convertKlineDataToChartFormat } from '@/api/kline';

// 获取K线数据
const fetchChartData = async () => {
  try {
    const response = await getKlineData({
      exchange: 'okx',
      symbol: 'BTC-USDT',
      timeframe: '1d',
      limit: 300
    });
    
    // 转换为图表格式
    const chartData = convertKlineDataToChartFormat(response.data);
    return chartData;
  } catch (error) {
    console.error('获取K线数据失败:', error);
    return [];
  }
};
```

### 历史数据分页加载

```typescript
import { getHistoryKlineData } from '@/api/kline';

// 获取历史数据（用于图表左侧加载更多）
const fetchHistoryData = async (beforeTimestamp: number) => {
  try {
    const response = await getHistoryKlineData({
      exchange: 'okx',
      symbol: 'BTC-USDT',
      timeframe: '1d',
      beforeTimestamp,
      limit: 100
    });
    
    return convertKlineDataToChartFormat(response.data);
  } catch (error) {
    console.error('获取历史数据失败:', error);
    return [];
  }
};
```

### MyKLineChart组件集成

```vue
<template>
  <MyKLineChart
    :trading-pair-info="tradingPairInfo"
    :chart-config="chartConfig"
    :klineData="klineData"
    :history-data="historyData"
    :realtime-data="realtimeData"
    :data-source="'external'"
    @request-more-data="handleRequestMoreData"
  />
</template>

<script setup>
import { ref } from 'vue';
import { getKlineData, getHistoryKlineData } from '@/api/kline';

const klineData = ref([]);
const historyData = ref([]);
const realtimeData = ref(null);

// 处理更多数据请求
const handleRequestMoreData = async (params) => {
  const data = await getHistoryKlineData({
    exchange: params.exchange,
    symbol: params.symbol,
    timeframe: params.period,
    beforeTimestamp: params.before,
    limit: params.limit
  });
  
  historyData.value = data;
};
</script>
```

---

## WebSocket实时数据

### 订阅格式（待实现）

```typescript
// WebSocket连接地址
const wsUrl = `ws://localhost:8080/exchange/{exchangeCode}/kline/ws`;

// 订阅消息格式
const subscribeMessage = {
  action: 'subscribe',
  channel: 'kline',
  params: {
    instId: 'BTC-USDT',
    klineType: 'spot',
    bar: '1m'
  }
};

// 实时数据格式（与历史数据格式相同）
interface RealtimeKLineData extends KlineData {
  confirm: '0' | '1';  // 0: 未完结（实时更新中）, 1: 已完结
}
```

### WebSocket集成示例

```typescript
// 创建WebSocket连接
const ws = new WebSocket(wsUrl);

ws.onopen = () => {
  // 发送订阅消息
  ws.send(JSON.stringify(subscribeMessage));
};

ws.onmessage = (event) => {
  const realtimeData = JSON.parse(event.data);
  
  // 更新组件的实时数据
  myKLineChart.value.updateRealtime(realtimeData);
};
```

---

## 错误处理

### 常见错误码

| 错误码 | 说明 | 解决方案 |
|--------|------|----------|
| 400 | 请求参数错误 | 检查参数格式和必填项 |
| 404 | 交易对不存在 | 确认交易对符号正确 |
| 429 | 请求频率过高 | 降低请求频率，使用缓存 |
| 500 | 服务器内部错误 | 稍后重试或联系技术支持 |

### 错误响应格式

```json
{
  "code": 400,
  "message": "Invalid symbol format",
  "data": null,
  "timestamp": 1704067200000
}
```

---

## 性能优化建议

1. **智能缓存**：优先使用 `/exchange/kline/data` 接口的缓存机制
2. **分页加载**：大量历史数据使用 `/exchange/kline/history` 分页接口
3. **WebSocket连接**：实时数据使用WebSocket推送，避免轮询
4. **数据转换**：使用 `convertKlineDataToChartFormat` 转换为图表格式
5. **错误处理**：实现重试机制和降级策略

---

## 开发注意事项

1. **时间戳格式**：所有时间戳使用毫秒格式
2. **交易对符号**：不同交易所格式不同，需要转换
3. **数据完整性**：检查必要字段（timestamp, open, high, low, close）
4. **内存管理**：大量历史数据注意内存释放
5. **并发控制**：避免同时发起多个相同请求

---

## 更新日志

- 2025-09-03: 创建接口文档，基于现有API定义
- 支持多交易所：OKX、币安、火币
- 支持多种K线类型：现货、指数、标记价格
- 支持WebSocket实时推送（待实现）