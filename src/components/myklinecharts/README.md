# MyKLineChart 统一K线图组件使用指南

## 🎯 概述

`MyKLineChart` 是一个高度集成的K线图组件，将所有K线图相关的子组件整合在一起，提供简单易用的统一接口。业务页面只需要引用这一个组件即可获得完整的K线图功能。

## 🚀 快速开始

### 最简单的使用方式

```vue
<template>
  <div>
    <MyKLineChart @chart-ready="onChartReady" />
  </div>
</template>

<script setup>
import MyKLineChart from '@/components/myklinecharts/index.vue';

const onChartReady = (chartInstance) => {
  console.log('图表就绪:', chartInstance);
};
</script>
```

### 高级配置使用

```vue
<template>
  <div>
    <MyKLineChart 
      :symbol="symbol"
      :current-price="marketData.price"
      :price-change="marketData.change"
      :theme="theme"
      :initial-period="period"
      :enabled-indicators="indicators"
      @chart-ready="onChartReady"
      @period-changed="onPeriodChanged"
      @success="onSuccess"
      @error="onError"
    />
  </div>
</template>

<script setup>
const symbol = ref('BTC-USDT');
const theme = ref('dark');
const period = ref('1h');
const marketData = ref({
  price: 43250.50,
  change: 1325.40,
  changePercent: 3.17
});
const indicators = ref({
  MA: true,
  VOL: true,
  MACD: true
});
</script>
```

## 📋 Props 属性

### 基础配置
| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `width` | `string \| number` | `'100%'` | 图表宽度 |
| `height` | `string \| number` | `'600px'` | 图表高度 |
| `showBorder` | `boolean` | `true` | 是否显示边框 |
| `showStatusPanel` | `boolean` | `false` | 是否显示状态面板 |

### 交易对数据
| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `symbol` | `string` | `'BTC-USDT'` | 交易对符号 |
| `currentPrice` | `number` | `43250.50` | 当前价格 |
| `priceChange` | `number` | `1325.40` | 24h价格变化 |
| `priceChangePercent` | `number` | `3.17` | 24h涨跌幅百分比 |
| `high24h` | `number` | `44180.00` | 24h最高价 |
| `low24h` | `number` | `41900.25` | 24h最低价 |
| `volume24h` | `number` | `125480000` | 24h成交量 |

### 图表配置
| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `initialPeriod` | `string` | `'1d'` | 初始时间周期 |
| `initialChartType` | `string` | `'candle_solid'` | 初始图表类型 |
| `showGrid` | `boolean` | `true` | 显示网格 |
| `showCrosshair` | `boolean` | `true` | 显示十字线 |
| `theme` | `'light' \| 'dark'` | `'light'` | 主题模式 |

### 指标配置
| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `enabledIndicators` | `Record<string, boolean>` | `{}` | 启用的指标 |
| `indicatorConfigs` | `Record<string, any>` | `{}` | 指标配置参数 |

### 功能开关
| 属性 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| `enableAutoUpdate` | `boolean` | `false` | 启用自动更新 |
| `autoUpdateInterval` | `number` | `3000` | 自动更新间隔(ms) |
| `enablePersistence` | `boolean` | `true` | 启用设置持久化 |

## 📤 Events 事件

### 图表事件
| 事件名 | 参数 | 说明 |
|--------|------|------|
| `chart-ready` | `chartInstance: any` | 图表初始化完成 |
| `chart-error` | `error: string` | 图表发生错误 |
| `chart-destroyed` | - | 图表已销毁 |

### 数据事件
| 事件名 | 参数 | 说明 |
|--------|------|------|
| `data-loaded` | `data: any[]` | 数据加载完成 |
| `loading-status` | `status: string` | 加载状态变化 |
| `loading-error` | `error: string` | 数据加载错误 |

### 交互事件
| 事件名 | 参数 | 说明 |
|--------|------|------|
| `period-changed` | `period: string` | 时间周期变化 |
| `chart-type-changed` | `chartType: string` | 图表类型变化 |
| `indicator-toggled` | `indicatorName: string, enabled: boolean` | 指标开关切换 |

### 状态事件
| 事件名 | 参数 | 说明 |
|--------|------|------|
| `success` | `message: string` | 操作成功消息 |
| `error` | `error: string` | 错误消息 |

## 🛠️ 暴露的方法

通过 `ref` 可以访问以下方法：

### 基础操作
```javascript
const chartRef = ref();

// 获取图表实例
const chart = chartRef.value.getChartInstance();

// 切换图表类型
chartRef.value.changeChartType('area');

// 切换时间周期  
chartRef.value.changePeriod('1h');

// 切换样式
chartRef.value.toggleGrid(false);
chartRef.value.toggleCrosshair(true);

// 图表操作
chartRef.value.resetZoom();
chartRef.value.scrollToLatest();
chartRef.value.exportChart();
```

### 指标操作
```javascript
// 切换指标
chartRef.value.toggleIndicator('MA', true);

// 切换指标标签页
chartRef.value.switchTab('sub');
```

### 状态获取
```javascript
// 获取加载统计
const stats = chartRef.value.getLoadingStats();

// 获取当前设置
const period = chartRef.value.getCurrentPeriod();
const chartType = chartRef.value.getCurrentChartType();
const indicators = chartRef.value.getIndicators();
```

## 🎨 样式定制

组件支持CSS变量定制：

```css
.my-kline-chart {
  --bg-color: #ffffff;
  --border-color: #e0e0e0;
  --text-color: #333333;
}

/* 暗色主题 */
:global(.dark) .my-kline-chart {
  --bg-color: #1a1a1a;
  --border-color: #3a3a3a;
  --text-color: #d9d9d9;
}
```

## 🔧 支持的图表类型

- `candle_solid` - 实心蜡烛图
- `candle_stroke` - 空心蜡烛图  
- `candle_up_stroke` - 涨空心蜡烛图
- `candle_down_stroke` - 跌空心蜡烛图
- `area` - 面积图
- `ohlc` - OHLC图

## 📊 支持的技术指标

### 主图指标
- `MA` - 移动平均线
- `EMA` - 指数移动平均线
- `SMA` - 简单移动平均线
- `BOLL` - 布林带
- `SAR` - 抛物线转向
- `AVP` - 平均价格线
- `BBI` - 多空指标
- `VWAP` - 成交量加权平均价

### 副图指标
- `VOL` - 成交量
- `MACD` - 平滑异同移动平均
- `RSI` - 相对强弱指标
- `KDJ` - 随机指标
- `WR` - 威廉指标
- `CCI` - 顺势指标
- `DMI` - 动向指标
- 以及更多...

## 🌟 最佳实践

### 1. 响应式使用
```vue
<template>
  <div class="responsive-container">
    <MyKLineChart 
      :width="chartWidth"
      :height="chartHeight"
      :theme="systemTheme"
    />
  </div>
</template>

<script setup>
import { useWindowSize } from '@vueuse/core';

const { width, height } = useWindowSize();
const chartWidth = computed(() => Math.min(width.value - 40, 1200));
const chartHeight = computed(() => Math.min(height.value * 0.7, 600));
</script>
```

### 2. 数据更新
```javascript
// 实时数据更新
const updateMarketData = (newData) => {
  marketData.value = {
    ...marketData.value,
    ...newData
  };
};

// WebSocket连接示例
const ws = new WebSocket('wss://api.example.com/ticker');
ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  updateMarketData(data);
};
```

### 3. 错误处理
```javascript
const onError = (error) => {
  console.error('K线图错误:', error);
  
  // 显示用户友好的错误消息
  if (error.includes('网络')) {
    showNotification('网络连接异常，请检查网络');
  } else if (error.includes('数据')) {
    showNotification('数据加载失败，请刷新重试');
  } else {
    showNotification('图表出现异常，请联系技术支持');
  }
};
```

## 🔄 版本升级

如需从旧版本的分散组件迁移到统一组件：

### 升级前（旧版本）
```vue
<template>
  <div>
    <SmartPaginationLoader />
    <TradingInfoHeader />
    <PeriodSelector />
    <KLineChart />
    <IndicatorPanel />
    <StatusPanel />
  </div>
</template>
```

### 升级后（新版本）
```vue
<template>
  <div>
    <MyKLineChart 
      :show-status-panel="true"
      @chart-ready="onChartReady"
    />
  </div>
</template>
```

## 💡 常见问题

### Q: 如何自定义时间周期选项？
A: 通过 `periodOptions` prop 传入自定义选项：

```javascript
const customPeriods = [
  { label: '3分钟', value: '3m', type: 'minute', span: 3 },
  { label: '2小时', value: '2h', type: 'hour', span: 2 }
];
```

### Q: 如何监听特定指标的变化？
A: 使用 `indicator-toggled` 事件：

```javascript
const onIndicatorToggled = (name, enabled) => {
  if (name === 'MACD' && enabled) {
    console.log('MACD指标已启用');
  }
};
```

### Q: 如何实现多图表联动？
A: 通过共享响应式数据：

```javascript
const sharedPeriod = ref('1h');

// 图表A
<MyKLineChart :initial-period="sharedPeriod" @period-changed="sharedPeriod = $event" />

// 图表B  
<MyKLineChart :initial-period="sharedPeriod" @period-changed="sharedPeriod = $event" />
```

---

通过这个统一组件，业务页面的K线图集成变得非常简单，只需要一行代码就能获得完整的K线图功能！