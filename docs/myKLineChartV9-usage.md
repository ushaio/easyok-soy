# MyKLineChartV9 组件使用文档

## 概述

`MyKLineChartV9` 是基于 KLineChart v9.8.10 官方源码封装的 Vue 3 组件，提供了更易用的接口和完整的 TypeScript 类型支持。

## 特性

- ✅ **基于官方源码构建** - 使用 KLineChart v9.8.10 构建版本，确保稳定性
- ✅ **Vue 3 Composition API** - 完整的 Vue 3 支持和响应式数据
- ✅ **TypeScript 类型支持** - 提供完整的类型定义和智能提示
- ✅ **简化的 API** - 封装复杂操作，提供直观的属性和方法
- ✅ **内置指标管理** - 预设常用技术指标，支持动态添加移除
- ✅ **覆盖物支持** - 支持多种绘图工具和自定义覆盖物
- ✅ **事件处理** - 完整的图表事件响应和回调
- ✅ **主题切换** - 内置浅色/深色主题支持
- ✅ **自动调整大小** - 支持容器大小变化时自动调整
- ✅ **数据加载** - 支持实时数据更新和历史数据加载

## 快速开始

### 1. 导入组件

```vue
<script setup>
import MyKLineChartV9 from '@/components/custom/myKLineChartV9'
import { COMMON_INDICATORS } from '@/components/custom/myKLineChartV9.types'
</script>
```

### 2. 基础使用

```vue
<template>
  <MyKLineChartV9
    :data="klineData"
    :options="chartOptions"
    :indicators="indicators"
    height="600px"
    width="100%"
    @chart-ready="handleChartReady"
    @data-loaded="handleDataLoaded"
  />
</template>

<script setup>
const klineData = [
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

const chartOptions = {
  theme: 'light',
  locale: 'zh-CN',
  pricePrecision: 2,
  volumePrecision: 0,
  zoomEnabled: true,
  scrollEnabled: true
}

const indicators = [
  { ...COMMON_INDICATORS.MA },
  { ...COMMON_INDICATORS.VOL }
]
</script>
```

## 组件属性 (Props)

| 属性 | 类型 | 默认值 | 描述 |
|------|------|--------|------|
| `data` | `KLineDataItem[]` | `[]` | K线数据数组 |
| `options` | `MyKLineChartOptions` | `{}` | 图表配置选项 |
| `indicators` | `IndicatorConfig[]` | `[]` | 技术指标配置 |
| `overlays` | `OverlayConfig[]` | `[]` | 覆盖物配置 |
| `height` | `string \| number` | `'400px'` | 图表高度 |
| `width` | `string \| number` | `'100%'` | 图表宽度 |
| `loadMore` | `boolean` | `false` | 是否支持加载更多数据 |
| `events` | `ChartEvents` | `{}` | 事件处理器 |
| `autoResize` | `boolean` | `true` | 是否自动调整大小 |

## 配置选项 (MyKLineChartOptions)

```typescript
interface MyKLineChartOptions {
  // 基础配置
  locale?: string              // 语言：'zh-CN' | 'en-US'
  timezone?: string           // 时区
  theme?: 'light' | 'dark'    // 主题模式
  
  // 精度设置
  pricePrecision?: number     // 价格精度，默认 2
  volumePrecision?: number    // 成交量精度，默认 0
  
  // 交互配置
  zoomEnabled?: boolean       // 是否允许缩放
  scrollEnabled?: boolean     // 是否允许滚动
  crosshairEnabled?: boolean  // 是否显示十字光标
  
  // 布局配置
  barSpace?: number           // 蜡烛柱宽度
  offsetRightDistance?: number // 右侧边距
  leftMinVisibleBarCount?: number   // 左侧最小可见蜡烛数
  rightMinVisibleBarCount?: number  // 右侧最小可见蜡烛数
}
```

## 预设指标

组件提供了常用技术指标的预设配置：

```typescript
import { COMMON_INDICATORS } from '@/components/custom/myKLineChartV9.types'

// 可用指标
COMMON_INDICATORS.MA     // 移动平均线
COMMON_INDICATORS.EMA    // 指数移动平均线
COMMON_INDICATORS.BOLL   // 布林带
COMMON_INDICATORS.VOL    // 成交量
COMMON_INDICATORS.MACD   // MACD
COMMON_INDICATORS.RSI    // 相对强弱指数
COMMON_INDICATORS.KDJ    // KDJ随机指标
COMMON_INDICATORS.WR     // 威廉指标
COMMON_INDICATORS.ATR    // 平均真实波幅
COMMON_INDICATORS.CCI    // 商品通道指数
```

## 组件事件

| 事件 | 参数 | 描述 |
|------|------|------|
| `chart-ready` | `Chart` | 图表初始化完成 |
| `data-loaded` | `KLineDataItem[]` | 数据加载完成 |
| `load-more-data` | `LoadDataParams` | 请求加载更多数据 |
| `indicator-created` | `{name, paneId}` | 指标创建成功 |
| `overlay-created` | `{name, id}` | 覆盖物创建成功 |
| `zoom` | `any` | 缩放事件 |
| `scroll` | `any` | 滚动事件 |
| `crosshair-change` | `any` | 十字光标变化 |
| `candle-click` | `any` | 蜡烛点击事件 |

## 组件方法

通过模板引用访问组件实例方法：

```vue
<script setup>
const chartRef = ref()

// 数据操作
chartRef.value?.loadData(newData)
chartRef.value?.updateData(singleData)

// 指标管理
chartRef.value?.createIndicator(indicatorConfig)
chartRef.value?.removeIndicator('MA')

// 覆盖物管理
chartRef.value?.createOverlay(overlayConfig)
chartRef.value?.removeOverlay(overlayId)

// 图表导航
chartRef.value?.scrollToStart()
chartRef.value?.scrollToEnd()
chartRef.value?.zoomIn()
chartRef.value?.zoomOut()

// 获取信息
const dataList = chartRef.value?.getDataList()
const visibleRange = chartRef.value?.getVisibleRange()

// 导出图片
const imageUrl = chartRef.value?.getConvertPictureUrl()
</script>
```

## 实时数据更新

```vue
<script setup>
// 单条数据更新（追加或更新最后一条）
const updateRealTimeData = (newData) => {
  chartRef.value?.updateData({
    timestamp: Date.now(),
    open: 4970,
    close: 4980,
    high: 4985,
    low: 4965,
    volume: 120
  })
}

// 批量数据加载
const loadHistoryData = (dataList) => {
  chartRef.value?.loadData(dataList)
}
</script>
```

## 动态指标管理

```vue
<script setup>
const addMACDIndicator = () => {
  chartRef.value?.createIndicator({
    name: 'MACD',
    shortName: 'MACD',
    calcParams: [12, 26, 9],
    paneOptions: {
      height: 120,
      dragEnabled: true,
      gap: { top: 0.02, bottom: 0.02 }
    }
  })
}

const removeMACDIndicator = () => {
  chartRef.value?.removeIndicator('MACD')
}
</script>
```

## 覆盖物绘制

```vue
<script setup>
const addTrendLine = () => {
  chartRef.value?.createOverlay({
    name: 'segment',
    points: [
      { timestamp: 1587660000000, value: 4970 },
      { timestamp: 1587660600000, value: 4980 }
    ],
    styles: {
      line: {
        color: '#ff6b6b',
        size: 2,
        style: 'solid'
      }
    },
    mode: 'normal'
  })
}
</script>
```

## 主题切换

```vue
<script setup>
const chartOptions = ref({
  theme: 'light' // 或 'dark'
})

const toggleTheme = () => {
  chartOptions.value.theme = chartOptions.value.theme === 'light' ? 'dark' : 'light'
}
</script>
```

## 完整示例

查看 `src/views/klinechart/v9test/index.vue` 获取完整的使用示例，包括：

- 数据生成和加载
- 实时数据模拟
- 指标动态管理
- 覆盖物绘制
- 图表导航控制
- 主题切换
- 高级配置
- 状态监控

## 最佳实践

1. **数据格式**：确保 K线数据包含必需的字段 (timestamp, open, close, high, low)
2. **性能优化**：大数据量时考虑分页加载，避免一次性加载过多数据
3. **内存管理**：组件自动处理图表销毁，无需手动清理
4. **错误处理**：监听组件事件，处理数据加载失败等异常情况
5. **类型安全**：使用 TypeScript 获得更好的开发体验和类型检查

## 故障排除

1. **图表不显示**：检查容器高度是否设置，数据格式是否正确
2. **指标不生效**：确认指标名称正确，参数格式符合要求
3. **类型错误**：确保导入了正确的类型定义文件
4. **样式问题**：检查 CSS 样式是否与组件冲突