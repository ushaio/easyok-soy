# MyKLineChartProV0 组件使用文档

## 概述

`MyKLineChartProV0` 是基于 KLineChartPro v0.1.1 封装的 Vue 3 组件，提供了专业的金融图表解决方案，集成了数据接入、技术指标、绘图工具等完整功能。

## 特性

- ✅ **专业图表** - 基于 KLineChartPro 专业金融图表库
- ✅ **完整功能** - 包含绘图工具、技术指标、多时间周期
- ✅ **Vue 3 Composition API** - 完整的 Vue 3 支持和响应式数据
- ✅ **TypeScript 类型支持** - 提供完整的类型定义和智能提示
- ✅ **模拟数据支持** - 内置模拟数据生成器用于开发测试
- ✅ **自定义数据接入** - 灵活的数据接入接口
- ✅ **主题切换** - 内置浅色/深色主题支持
- ✅ **事件处理** - 完整的图表事件响应和回调
- ✅ **自动调整大小** - 支持容器大小变化时自动调整

## 依赖关系

MyKLineChartProV0 依赖以下组件：

- **klinecharts-pro-v0** - KLineChartPro 专业图表库
- **klinecharts-v9** - KLineChart 核心库
- **Vue 3** - Vue.js 框架

## 快速开始

### 1. 导入组件

```vue
<script setup>
import MyKLineChartProV0 from '@/components/myKLineChartProV0/index.vue'
import type { 
  MyKLineChartProOptions, 
  SymbolInfo, 
  Period, 
  MockDataConfig 
} from '@/components/myKLineChartProV0/types'
</script>
```

### 2. 基础使用（模拟数据）

```vue
<template>
  <MyKLineChartProV0
    :use-mock-data="true"
    height="600px"
    width="100%"
    @chart-ready="handleChartReady"
  />
</template>

<script setup>
const handleChartReady = (chart) => {
  console.log('图表已就绪:', chart)
}
</script>
```

### 3. 高级配置

```vue
<template>
  <MyKLineChartProV0
    :options="chartOptions"
    :mock-config="mockConfig"
    :use-mock-data="true"
    height="600px"
    width="100%"
    :auto-resize="true"
    @chart-ready="handleChartReady"
    @symbol-change="handleSymbolChange"
    @period-change="handlePeriodChange"
    @error="handleError"
  />
</template>

<script setup>
import { reactive } from 'vue'
import { DEFAULT_SYMBOLS, DEFAULT_PERIODS } from '@/components/myKLineChartProV0/types'

const chartOptions = reactive({
  theme: 'light',
  locale: 'zh-CN',
  drawingBarVisible: true,
  symbol: DEFAULT_SYMBOLS[0],
  period: DEFAULT_PERIODS[6], // 1D
  periods: DEFAULT_PERIODS,
  mainIndicators: ['MA'],
  subIndicators: ['VOL'],
  onReady: () => {
    console.log('图表就绪回调')
  }
})

const mockConfig = reactive({
  symbol: 'BTCUSD',
  startPrice: 50000,
  days: 365,
  volatility: 0.02,
  trend: 'up',
  volume: {
    min: 100,
    max: 1000
  }
})

const handleChartReady = (chart) => {
  console.log('图表已就绪:', chart)
}

const handleSymbolChange = (symbol) => {
  console.log('交易对变更:', symbol)
}

const handlePeriodChange = (period) => {
  console.log('周期变更:', period)
}

const handleError = (error) => {
  console.error('图表错误:', error)
}
</script>
```

## 组件属性 (Props)

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `options` | `MyKLineChartProOptions` | `{}` | 图表配置选项 |
| `mockConfig` | `MockDataConfig` | 默认配置 | 模拟数据配置 |
| `useMockData` | `boolean` | `true` | 是否使用模拟数据 |
| `height` | `string \| number` | `'600px'` | 图表高度 |
| `width` | `string \| number` | `'100%'` | 图表宽度 |
| `autoResize` | `boolean` | `true` | 是否自动调整大小 |

## 配置选项 (MyKLineChartProOptions)

```typescript
interface MyKLineChartProOptions {
  // 基础配置
  container?: string | HTMLElement
  styles?: DeepPartial<Styles>
  watermark?: string | Node
  theme?: 'light' | 'dark'
  locale?: string
  timezone?: string
  
  // 功能配置
  drawingBarVisible?: boolean
  mainIndicators?: string[]
  subIndicators?: string[]
  
  // 初始数据
  symbol?: SymbolInfo
  period?: Period
  periods?: Period[]
  
  // 数据源
  datafeed?: Datafeed
  
  // 事件回调
  onReady?: () => void
  onSymbolChange?: (symbol: SymbolInfo) => void
  onPeriodChange?: (period: Period) => void
  onError?: (error: Error) => void
  
  // 尺寸
  height?: string | number
  width?: string | number
  autoResize?: boolean
}
```

## 模拟数据配置 (MockDataConfig)

```typescript
interface MockDataConfig {
  symbol: string          // 交易对标识
  startPrice: number      // 起始价格
  days: number           // 生成天数
  volatility: number     // 波动率 (0-1)
  trend: 'up' | 'down' | 'sideways'  // 趋势方向
  volume: {              // 成交量范围
    min: number
    max: number
  }
}
```

## 组件事件

| 事件 | 参数 | 描述 |
|------|------|------|
| `chart-ready` | `ChartPro` | 图表初始化完成 |
| `symbol-change` | `SymbolInfo` | 交易对变更 |
| `period-change` | `Period` | 周期变更 |
| `error` | `Error` | 错误事件 |

## 组件方法

通过模板引用访问组件实例方法：

```vue
<script setup>
const chartRef = ref()

// 主题和样式
chartRef.value?.setTheme('dark')
const theme = chartRef.value?.getTheme()

// 语言和时区
chartRef.value?.setLocale('en-US')
const locale = chartRef.value?.getLocale()

// 交易对和周期
chartRef.value?.setSymbol(newSymbol)
const symbol = chartRef.value?.getSymbol()

chartRef.value?.setPeriod(newPeriod)
const period = chartRef.value?.getPeriod()

// 基础操作
chartRef.value?.resize()
chartRef.value?.dispose()

// 状态查询
const isReady = chartRef.value?.isReady()
const container = chartRef.value?.getContainer()
</script>
```

## 预设常量

### 默认交易对

```typescript
const DEFAULT_SYMBOLS = [
  {
    ticker: 'BTCUSD',
    name: 'Bitcoin',
    shortName: 'BTC',
    exchange: 'Binance',
    market: 'crypto'
  },
  {
    ticker: 'ETHUSD', 
    name: 'Ethereum',
    shortName: 'ETH',
    exchange: 'Binance',
    market: 'crypto'
  },
  {
    ticker: 'AAPL',
    name: 'Apple Inc.',
    shortName: 'AAPL', 
    exchange: 'NASDAQ',
    market: 'stocks'
  }
]
```

### 默认周期

```typescript
const DEFAULT_PERIODS = [
  { multiplier: 1, timespan: 'minute', text: '1m' },
  { multiplier: 5, timespan: 'minute', text: '5m' },
  { multiplier: 15, timespan: 'minute', text: '15m' },
  { multiplier: 30, timespan: 'minute', text: '30m' },
  { multiplier: 1, timespan: 'hour', text: '1H' },
  { multiplier: 4, timespan: 'hour', text: '4H' },
  { multiplier: 1, timespan: 'day', text: '1D' },
  { multiplier: 1, timespan: 'week', text: '1W' },
  { multiplier: 1, timespan: 'month', text: '1M' }
]
```

### 默认指标

```typescript
const DEFAULT_MAIN_INDICATORS = ['MA', 'EMA', 'BOLL']
const DEFAULT_SUB_INDICATORS = ['VOL', 'MACD', 'RSI', 'KDJ']
```

## 自定义数据接入

### 实现 Datafeed 接口

```typescript
class CustomDatafeed implements Datafeed {
  async searchSymbols(search?: string): Promise<SymbolInfo[]> {
    // 搜索交易对
    return await api.searchSymbols(search)
  }

  async getHistoryKLineData(
    symbol: SymbolInfo, 
    period: Period, 
    from: number, 
    to: number
  ): Promise<KLineDataItem[]> {
    // 获取历史K线数据
    return await api.getKLineData(symbol, period, from, to)
  }

  subscribe(symbol: SymbolInfo, period: Period, callback: (data: KLineDataItem) => void): void {
    // 订阅实时数据
    websocket.subscribe(symbol, period, callback)
  }

  unsubscribe(symbol: SymbolInfo, period: Period): void {
    // 取消订阅
    websocket.unsubscribe(symbol, period)
  }
}

// 使用自定义数据源
const chartOptions = {
  datafeed: new CustomDatafeed(),
  // 其他配置...
}
```

### 禁用模拟数据

```vue
<MyKLineChartProV0
  :use-mock-data="false"
  :options="{ datafeed: customDatafeed }"
/>
```

## 完整示例

查看 `src/views/klinechart/v9rprotest/index.vue` 获取完整的使用示例，包括：

- 基础图表创建
- 交易对和周期切换
- 主题切换
- 模拟数据配置
- 技术指标管理
- 绘图工具使用
- 事件处理
- 状态监控

## 最佳实践

1. **数据源选择**：开发阶段使用模拟数据，生产环境实现自定义 Datafeed
2. **性能优化**：大数据量时注意数据分页和内存管理
3. **错误处理**：监听 error 事件，处理数据加载失败等异常
4. **响应式设计**：使用 autoResize 确保图表适配不同屏幕
5. **类型安全**：使用 TypeScript 获得更好的开发体验

## 故障排除

1. **图表不显示**：检查容器高度设置，确认数据源配置正确
2. **数据加载失败**：检查 Datafeed 实现，确认网络连接正常
3. **类型错误**：确保导入了正确的类型定义文件
4. **样式问题**：检查 CSS 样式是否与组件冲突
5. **性能问题**：检查数据量大小，考虑使用数据分页

## 版本信息

- **MyKLineChartProV0**: v1.0.0
- **基于**: KLineChartPro v0.1.1
- **核心库**: KLineChart v9.8.10
- **框架**: Vue 3 + TypeScript