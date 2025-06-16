# K线图表实时更新功能使用说明

## 功能介绍

K线图表组件现在支持通过 WebSocket 实时更新K线数据，可以显示最新的市场价格变化。

## 配置参数

### 新增Props

| 参数名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| enableRealtime | boolean | false | 是否启用实时更新 |
| realtimeDataType | 'index' \| 'mark-price' | 'index' | 实时数据类型 |

### 数据类型说明

- **index**: 指数K线数据，适用于现货市场分析
- **mark-price**: 标记价格K线数据，适用于衍生品市场（期货、永续合约）

## 使用示例

### 基础用法

```vue
<template>
  <KLineChart
    :instrumentId="'BTC-USDT'"
    :enableRealtime="true"
    :realtimeDataType="'index'"
    :height="'600px'"
  />
</template>
```

### 现货交易K线（推荐使用指数K线）

```vue
<template>
  <KLineChart
    :instrumentId="'BTC-USDT'"
    :exchangeCode="'OKX'"
    :enableRealtime="true"
    :realtimeDataType="'index'"
    :defaultPeriod="'1m'"
    :height="'600px'"
  />
</template>
```

### 合约交易K线（推荐使用标记价格K线）

```vue
<template>
  <KLineChart
    :instrumentId="'BTC-USDT'"
    :exchangeCode="'OKX'"
    :enableRealtime="true"
    :realtimeDataType="'mark-price'"
    :defaultPeriod="'1m'"
    :height="'600px'"
  />
</template>
```

### 动态控制实时更新

```vue
<template>
  <div>
    <div class="controls">
      <n-switch v-model:value="realtimeEnabled" @update:value="toggleRealtime">
        {{ realtimeEnabled ? '实时更新开' : '实时更新关' }}
      </n-switch>
      
      <n-select 
        v-model:value="dataType" 
        :options="dataTypeOptions" 
        @update:value="changeDataType"
        style="width: 150px;"
      />
    </div>
    
    <KLineChart
      ref="chartRef"
      :instrumentId="'BTC-USDT'"
      :enableRealtime="realtimeEnabled"
      :realtimeDataType="dataType"
      :height="'600px'"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const chartRef = ref()
const realtimeEnabled = ref(true)
const dataType = ref<'index' | 'mark-price'>('index')

const dataTypeOptions = [
  { label: '指数K线', value: 'index' },
  { label: '标记价格K线', value: 'mark-price' }
]

// 切换实时更新
function toggleRealtime(enabled: boolean) {
  if (enabled) {
    chartRef.value?.initRealtimeConnection()
  } else {
    chartRef.value?.disconnectRealtime()
  }
}

// 切换数据类型
function changeDataType(newType: 'index' | 'mark-price') {
  console.log('切换数据类型:', newType)
}

// 获取实时连接状态
function getRealtimeStatus() {
  const status = chartRef.value?.getRealtimeState()
  console.log('实时连接状态:', status)
}
</script>
```

## 暴露的方法

### 实时连接管理

| 方法名 | 说明 |
|--------|------|
| initRealtimeConnection() | 初始化实时连接 |
| disconnectRealtime() | 断开实时连接 |
| subscribeKlineData() | 订阅K线数据 |
| unsubscribeKlineData() | 取消订阅K线数据 |

### 状态获取

| 方法名 | 返回值 | 说明 |
|--------|--------|------|
| getRealtimeState() | Object | 获取实时连接状态 |

#### getRealtimeState() 返回值结构

```typescript
{
  wsConnected: boolean,      // WebSocket是否已连接
  wsError: string,           // WebSocket错误信息
  lastUpdateTime: number,    // 最后更新时间戳
  enableRealtime: boolean,   // 是否启用实时更新
  realtimeDataType: string   // 实时数据类型
}
```

## 状态指示器

当启用实时更新时，组件会在周期选择器旁边显示一个状态指示器：

- **绿色圆点 + "实时"**: 连接正常，正在接收实时数据
- **红色圆点 + "离线"**: 连接异常或已断开

## 注意事项

### 1. 交易对格式转换

- **指数K线**: `BTC-USDT` → `BTC-USD` (转换为指数格式)
- **标记价格K线**: `BTC-USDT` → `BTC-USDT-SWAP` (添加合约后缀)

### 2. 支持的时间周期

根据OKX API限制，支持以下时间周期：
- `1m`, `3m`, `5m`, `15m`, `30m`
- `1h`, `2h`, `4h`, `6h`, `12h`  
- `1d`, `3d`, `1w`, `1M`

### 3. 数据更新机制

- 使用 `klineChart.updateData()` 方法更新数据
- 自动判断是更新最后一条数据还是添加新数据
- 实时数据推送频率最快为1秒

### 4. 连接管理

- 组件会自动管理WebSocket连接的生命周期
- 支持自动重连机制
- 在组件销毁时自动断开连接

## 调试建议

1. 打开浏览器开发者工具查看控制台日志
2. 观察WebSocket连接状态和数据推送
3. 检查网络连接和防火墙设置
4. 确认交易对格式是否正确

## 常见问题

### Q: 为什么没有收到实时数据？
A: 请检查：
- 是否设置了 `enableRealtime="true"`
- 交易对是否正确
- 网络连接是否正常
- 查看控制台是否有错误信息

### Q: 指数K线和标记价格K线有什么区别？
A: 
- **指数K线**: 基于多个交易所现货价格计算，适合现货交易分析
- **标记价格K线**: 考虑资金费率等因素，适合合约交易分析

### Q: 如何提高实时数据的准确性？
A: 
- 选择合适的数据类型（现货用index，合约用mark-price）
- 确保网络连接稳定
- 避免频繁切换周期和交易对 