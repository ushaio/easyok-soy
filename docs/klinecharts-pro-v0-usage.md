# KLineChartPro v0.1.1 使用文档

## 概述

`klinecharts-pro-v0` 是基于 KLineChartPro v0.1.1 官方 CDN 版本构建的本地组件，提供了完整的金融图表解决方案。

## 特性

- ✅ **完整功能** - 包含 KLineChartPro 的所有功能
- ✅ **本地构建** - 基于官方 CDN 文件本地化
- ✅ **TypeScript 支持** - 完整的类型定义
- ✅ **样式支持** - 内置 CSS 样式
- ✅ **依赖 KLineChart** - 与 klinecharts-v9 配合使用

## 依赖关系

KLineChartPro 依赖于 KLineChart 核心库：

- **klinecharts-v9** - 必需的核心 K线图库
- **klinecharts-pro-v0** - 专业版扩展功能

## 快速开始

### 1. 导入组件

```typescript
import { KLineChartPro } from '@/components/klinecharts-pro-v0'
import type { ChartProOptions, Datafeed, SymbolInfo, Period } from '@/components/klinecharts-pro-v0'
```

### 2. 基础使用

```typescript
// 创建数据源
const datafeed: Datafeed = {
  async searchSymbols(search?: string) {
    // 搜索交易对
    return [
      {
        ticker: 'AAPL',
        name: 'Apple Inc.',
        exchange: 'NASDAQ',
        market: 'stocks',
        pricePrecision: 2
      }
    ]
  },
  
  async getHistoryKLineData(symbol, period, from, to) {
    // 获取历史K线数据
    return [
      {
        timestamp: 1587660000000,
        open: 4972.89,
        close: 4976.16,
        high: 4977.99,
        low: 4970.12,
        volume: 204
      }
      // ... 更多数据
    ]
  },
  
  subscribe(symbol, period, callback) {
    // 订阅实时数据
  },
  
  unsubscribe(symbol, period) {
    // 取消订阅
  }
}

// 创建图表
const chart = new KLineChartPro({
  container: 'chart-container',
  datafeed: datafeed,
  symbol: {
    ticker: 'AAPL',
    name: 'Apple Inc.'
  },
  period: {
    multiplier: 15,
    timespan: 'minute',
    text: '15m'
  },
  styles: {
    // 自定义样式
  },
  watermark: 'KLineChart Pro'
})
```

### 3. Vue 组件中使用

```vue
<template>
  <div>
    <div id="pro-chart" style="width: 100%; height: 600px;"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { KLineChartPro } from '@/components/klinecharts-pro-v0'
import type { ChartPro, Datafeed } from '@/components/klinecharts-pro-v0'

let chartInstance: ChartPro | null = null

// 数据源配置
const datafeed: Datafeed = {
  // 实现数据源接口
}

onMounted(() => {
  chartInstance = new KLineChartPro({
    container: 'pro-chart',
    datafeed: datafeed,
    symbol: {
      ticker: 'BTCUSD',
      name: 'Bitcoin'
    },
    period: {
      multiplier: 1,
      timespan: 'day',
      text: '1D'
    }
  })
})

onUnmounted(() => {
  if (chartInstance) {
    chartInstance.dispose()
    chartInstance = null
  }
})
</script>
```

## API 文档

### ChartProOptions

```typescript
interface ChartProOptions {
  container: string | HTMLElement       // 容器ID或DOM元素
  datafeed: Datafeed                   // 数据源
  symbol?: SymbolInfo                  // 初始交易对
  period?: Period                      // 初始周期
  styles?: DeepPartial<Styles>         // 样式配置
  watermark?: string | Node            // 水印
  drawingBarVisible?: boolean          // 绘图工具栏可见性
  locales?: string[]                   // 语言包
}
```

### Datafeed 接口

数据源接口，需要实现以下方法：

- `searchSymbols(search?: string): Promise<SymbolInfo[]>` - 搜索交易对
- `getHistoryKLineData(symbol, period, from, to): Promise<KLineData[]>` - 获取历史数据
- `subscribe(symbol, period, callback): void` - 订阅实时数据
- `unsubscribe(symbol, period): void` - 取消订阅

### SymbolInfo 接口

```typescript
interface SymbolInfo {
  ticker: string            // 交易对标识
  name?: string            // 完整名称
  shortName?: string       // 简称
  exchange?: string        // 交易所
  market?: string          // 市场
  pricePrecision?: number  // 价格精度
  volumePrecision?: number // 成交量精度
  priceCurrency?: string   // 计价货币
  type?: string           // 类型
  logo?: string           // Logo URL
}
```

### Period 接口

```typescript
interface Period {
  multiplier: number       // 倍数
  timespan: string        // 时间单位 (minute, hour, day, week, month)
  text: string           // 显示文本
}
```

## 构建和维护

### 重新构建

```bash
# 运行构建脚本
node scripts/build-klinecharts-pro.js
```

构建脚本会：

1. 从官方 CDN 下载最新文件
2. 修复类型定义中的导入路径
3. 创建本地入口文件
4. 输出到 `src/components/klinecharts-pro-v0/`

### 文件结构

```
src/components/klinecharts-pro-v0/
├── klinecharts-pro.js      # ESM 模块
├── klinecharts-pro.umd.js  # UMD 模块
├── klinecharts-pro.css     # 样式文件
├── index.d.ts              # 类型定义
├── index.js                # JS 入口文件
└── index.ts                # TS 入口文件
```

## 注意事项

1. **依赖关系** - 确保 klinecharts-v9 已正确配置
2. **版本兼容** - 使用与 KLineChart 兼容的版本
3. **样式导入** - CSS 样式会自动导入
4. **浏览器支持** - 支持现代浏览器，IE11+

## 示例项目

查看完整示例：`src/views/klinechart/pro-test/index.vue`（待创建）

## 故障排除

1. **类型错误** - 检查 klinecharts-v9 类型定义是否正确
2. **样式问题** - 确认 CSS 文件正确加载
3. **依赖缺失** - 验证 KLineChart 核心库存在
4. **构建失败** - 检查网络连接和 CDN 可访问性