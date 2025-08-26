# KLineChart API 完整文档

> 基于 klinechart 官方API文档整理，移除包含引用，便于查阅使用

## 目录

- [图表方法 (Chart Methods)](#图表方法)
- [实例方法 (Instance Methods)](#实例方法)
- [数据格式](#数据格式)
- [配置选项](#配置选项)
- [使用示例](#使用示例)

---

## 图表方法

### init(ds, options?)

**用途：** 初始化一个图表。

**注意：** 调用时，需要等待容器 `dom` 准备完成之后。

**参数：**
- `ds` - 容器，可以是dom元素或者元素id
- `options` - 可选配置项
  - `layout` - 自定义布局，是一个数组
    - `type` - 窗口类型，支持 `candle`，`indicator` 和 `xAxis`
    - `content` - 窗口内容，仅仅支持指标
    - `options` - 窗口配置
      - `id` - 窗口id
      - `height` - 高度
      - `minHeight` - 最小高度
      - `dragEnabled` - 是否可以拖拽调整高度
      - `order` - 顺序
      - `state` - 状态，支持 `normal`，`maximize` 和 `minimize`
      - `axis` - 坐标轴配置
        - `name` - 坐标轴名称
        - `reverse` - 是否反向
        - `inside` - 是否在内部
        - `position` - 位置，支持 `left` 和 `right`
        - `scrollZoomEnabled` - 是否允许滚动缩放
        - `gap` - 上下边距配置
          - `top` - 上边距
          - `bottom` - 下边距
        - `createRange` - 创建轴上取值范围回调方法
        - `createTicks` - 创建分割信息回调方法
  - `locale` - 语言，内置支持 `zh-CN` 和 `en-US`
  - `timezone` - 时区名，如 `Asia/Shanghai`
  - `styles` - 样式配置，可以是通过 `klinecharts.registerStyles` 注册的样式名，也可以是 `Styles` 对象
  - `formatter` - 格式化配置
    - `formatDate` - 格式化日期
    - `formatBigNumber` - 格式化大的数字
  - `thousandsSeparator` - 千分符配置
    - `sign` - 标识符
    - `format` - 自定义格式化方法
  - `decimalFold` - 小数 0 折叠配置
    - `threshold` - 折叠阈值
    - `format` - 自定义格式化方法

**返回值：** 图表实例对象 `Chart`

**示例：**
```javascript
import { init } from 'klinecharts';

// 基本初始化
const chart = init('chart-container');

// 带配置初始化
const chart = init('chart-container', {
  locale: 'zh-CN',
  timezone: 'Asia/Shanghai',
  styles: {
    candle: {
      bar: {
        upColor: '#26a69a',
        upBorderColor: '#26a69a',
        downColor: '#ef5350',
        downBorderColor: '#ef5350'
      }
    }
  }
});
```

### dispose(dcs)

**用途：** 销毁一个图表。

**参数：**
- `dcs` - 图表实例，`dom` 元素或者 `dom` 元素id

**返回值：** `undefined`

**示例：**
```javascript
import { dispose } from 'klinecharts';

// 销毁图表
dispose('chart-container');
// 或
dispose(chartInstance);
```

### version()

**用途：** 获取当前版本。

**返回值：** 版本字符串

---

## 实例方法

### 数据相关

#### setDataLoader(dataLoader)

**用途：** 设置数据加载器。

**参数：**
- `dataLoader` - 数据加载器
  - `getBars` - 获取数据，会在设置交易对信息，设置周期和图表左右拖动到边界时触发
  - `subscribeBar` - 订阅实时的数据，会在设置交易对信息，设置周期，`getBars` 完成之后触发
  - `unsubscribeBar` - 取消订阅实时的数据，会在设置交易对信息，设置周期后触发

**返回值：** `undefined`

**示例：**
```javascript
chart.setDataLoader({
  getBars: ({ callback }) => {
    // 获取历史数据
    const data = await fetchHistoryData();
    callback(data);
  },
  subscribeBar: (params) => {
    // 订阅实时数据
    subscribeRealTimeData(params);
  },
  unsubscribeBar: (params) => {
    // 取消订阅
    unsubscribeRealTimeData(params);
  }
});
```

#### getDataList()

**用途：** 获取数据源数据。

**返回值：** 数据数组

#### resetData()

**用途：** 重置数据。

**返回值：** `undefined`

### 交易对相关

#### setSymbol(symbol)

**用途：** 设置交易对。

**参数：**
- `symbol` - 交易对信息
  - `ticker` - 交易对唯一标识
  - `pricePrecision` - 价格精度
  - `volumePrecision` - 数量精度

**返回值：** `undefined`

**示例：**
```javascript
chart.setSymbol({
  ticker: 'BTC-USDT',
  pricePrecision: 2,
  volumePrecision: 4
});
```

#### getSymbol()

**用途：** 获取交易对。

**返回值：** 交易对信息对象

### 周期相关

#### setPeriod(period)

**用途：** 设置周期。

**参数：**
- `period` - 时间周期
  - `type` - 类型，支持 `second`，`minute`，`hour`，`day`，`week`，`month` 和 `year`
  - `span` - 时间跨度

**返回值：** `undefined`

**示例：**
```javascript
// 1小时周期
chart.setPeriod({ type: 'hour', span: 1 });

// 5分钟周期
chart.setPeriod({ type: 'minute', span: 5 });

// 1天周期
chart.setPeriod({ type: 'day', span: 1 });
```

#### getPeriod()

**用途：** 获取周期。

**返回值：** 周期对象

### 样式相关

#### setStyles(styles)

**用途：** 设置样式。

**参数：**
- `styles` - 样式配置对象

**返回值：** `undefined`

**示例：**
```javascript
chart.setStyles({
  candle: {
    bar: {
      upColor: '#26a69a',
      upBorderColor: '#26a69a',
      upWickColor: '#26a69a',
      downColor: '#ef5350',
      downBorderColor: '#ef5350',
      downWickColor: '#ef5350'
    }
  },
  grid: {
    horizontal: {
      color: '#f0f0f0'
    },
    vertical: {
      color: '#f0f0f0'
    }
  }
});
```

#### getStyles()

**用途：** 获取样式。

**返回值：** 样式配置对象

### 国际化相关

#### setLocale(locale)

**用途：** 设置语言。

**参数：**
- `locale` - 语言标识，如 `zh-CN`，`en-US`

**返回值：** `undefined`

#### getLocale()

**用途：** 获取语言。

**返回值：** 语言标识字符串

#### setTimezone(timezone)

**用途：** 设置时区。

**参数：**
- `timezone` - 时区名称，如 `Asia/Shanghai`

**返回值：** `undefined`

#### getTimezone()

**用途：** 获取时区。

**返回值：** 时区名称字符串

### 布局控制

#### resize()

**用途：** 重新调整图表尺寸。

**返回值：** `undefined`

#### getSize()

**用途：** 获取图表尺寸。

**返回值：** 尺寸对象 `{ width, height }`

#### getDom()

**用途：** 获取图表dom。

**返回值：** DOM元素

### 缩放和滚动

#### setBarSpace(space)

**用途：** 设置一条数据的空间。

**参数：**
- `space` - 空间大小

**返回值：** `undefined`

#### getBarSpace()

**用途：** 获取一条数据的空间。

**返回值：** 空间大小数值

#### setScrollEnabled(enabled)

**用途：** 设置是否可以滚动。

**参数：**
- `enabled` - 是否启用滚动

**返回值：** `undefined`

#### isScrollEnabled()

**用途：** 获取是否可以滚动。

**返回值：** 布尔值

#### setZoomEnabled(enabled)

**用途：** 设置是否可以缩放。

**参数：**
- `enabled` - 是否启用缩放

**返回值：** `undefined`

#### isZoomEnabled()

**用途：** 获取是否可以缩放。

**返回值：** 布尔值

#### scrollToRealTime()

**用途：** 滚动到实时数据。

**返回值：** `undefined`

#### scrollToDataIndex(index)

**用途：** 滚动到某个数据索引。

**参数：**
- `index` - 数据索引

**返回值：** `undefined`

#### scrollToTimestamp(timestamp)

**用途：** 滚动到某个时间。

**参数：**
- `timestamp` - 时间戳

**返回值：** `undefined`

#### scrollByDistance(distance)

**用途：** 按距离滚动。

**参数：**
- `distance` - 滚动距离

**返回值：** `undefined`

#### zoomAtDataIndex(zoom, dataIndex?)

**用途：** 在某个数据索引上缩放。

**参数：**
- `zoom` - 缩放倍数
- `dataIndex` - 数据索引（可选）

**返回值：** `undefined`

#### zoomAtTimestamp(zoom, timestamp?)

**用途：** 在某个时间上缩放。

**参数：**
- `zoom` - 缩放倍数
- `timestamp` - 时间戳（可选）

**返回值：** `undefined`

#### zoomAtCoordinate(zoom, coordinate?)

**用途：** 在某个坐标上缩放。

**参数：**
- `zoom` - 缩放倍数
- `coordinate` - 坐标对象（可选）

**返回值：** `undefined`

### 指标相关

#### createIndicator(indicator, paneId?)

**用途：** 创建指标。

**参数：**
- `indicator` - 指标配置
- `paneId` - 窗口ID（可选）

**返回值：** 指标ID

#### removeIndicator(paneId, indicatorId?)

**用途：** 移除指标。

**参数：**
- `paneId` - 窗口ID
- `indicatorId` - 指标ID（可选）

**返回值：** `undefined`

#### getIndicators(paneId?)

**用途：** 获取指标。

**参数：**
- `paneId` - 窗口ID（可选）

**返回值：** 指标数组

### 覆盖物相关

#### createOverlay(overlay, paneId?)

**用途：** 创建覆盖物。

**参数：**
- `overlay` - 覆盖物配置
- `paneId` - 窗口ID（可选）

**返回值：** 覆盖物ID

#### removeOverlay(paneId?, overlayId?)

**用途：** 移除覆盖物。

**参数：**
- `paneId` - 窗口ID（可选）
- `overlayId` - 覆盖物ID（可选）

**返回值：** `undefined`

#### getOverlays(paneId?)

**用途：** 获取覆盖物。

**参数：**
- `paneId` - 窗口ID（可选）

**返回值：** 覆盖物数组

### 事件订阅

#### subscribeAction(type, callback)

**用途：** 订阅图表动作。

**参数：**
- `type` - 动作类型
- `callback` - 回调函数

**返回值：** `undefined`

#### unsubscribeAction(type, callback?)

**用途：** 取消订阅图表动作。

**参数：**
- `type` - 动作类型
- `callback` - 回调函数（可选）

**返回值：** `undefined`

### 坐标转换

#### convertFromPixel(coordinate)

**用途：** 将屏幕坐标转换为图表上的值。

**参数：**
- `coordinate` - 屏幕坐标 `{ x, y }`

**返回值：** 图表坐标对象

#### convertToPixel(coordinate)

**用途：** 将图表上的值转换为屏幕坐标。

**参数：**
- `coordinate` - 图表坐标对象

**返回值：** 屏幕坐标 `{ x, y }`

### 其他方法

#### executeAction(action)

**用途：** 执行动作。

**参数：**
- `action` - 动作配置

**返回值：** `undefined`

#### getConvertPictureUrl(includeFloat?, type?, backgroundColor?)

**用途：** 获取转换后的图片url。

**参数：**
- `includeFloat` - 是否包含浮动层（可选）
- `type` - 图片类型（可选）
- `backgroundColor` - 背景颜色（可选）

**返回值：** 图片URL字符串

---

## 数据格式

### K线数据格式

```typescript
interface KLineData {
  timestamp: number;    // 时间戳（毫秒）
  open: number;         // 开盘价
  close: number;        // 收盘价
  high: number;         // 最高价
  low: number;          // 最低价
  volume?: number;      // 成交量（可选）
  turnover?: number;    // 成交额（可选）
}
```

### 交易对格式

```typescript
interface Symbol {
  ticker: string;           // 交易对标识，如 'BTC-USDT'
  pricePrecision?: number;  // 价格精度
  volumePrecision?: number; // 数量精度
}
```

### 周期格式

```typescript
interface Period {
  type: 'second' | 'minute' | 'hour' | 'day' | 'week' | 'month' | 'year';
  span: number;  // 时间跨度，如 1, 5, 15, 30 等
}
```

### 数据加载器格式

```typescript
interface DataLoader {
  getBars: (params: { callback: (dataList: KLineData[]) => void }) => void;
  subscribeBar?: (params: any) => void;
  unsubscribeBar?: (params: any) => void;
}
```

---

## 配置选项

### 初始化样式配置

```typescript
interface StylesConfig {
  candle?: {
    bar?: {
      upColor?: string;         // 上涨颜色
      downColor?: string;       // 下跌颜色
      upBorderColor?: string;   // 上涨边框颜色
      downBorderColor?: string; // 下跌边框颜色
      upWickColor?: string;     // 上涨影线颜色
      downWickColor?: string;   // 下跌影线颜色
    };
  };
  grid?: {
    horizontal?: {
      color?: string;  // 水平网格线颜色
    };
    vertical?: {
      color?: string;  // 垂直网格线颜色
    };
  };
  // 更多样式配置...
}
```

---

## 使用示例

### 完整使用示例

```typescript
import { init, dispose } from 'klinecharts';

// 1. 初始化图表
const chart = init('chart-container', {
  locale: 'zh-CN',
  timezone: 'Asia/Shanghai',
  styles: {
    candle: {
      bar: {
        upColor: '#26a69a',
        upBorderColor: '#26a69a',
        upWickColor: '#26a69a',
        downColor: '#ef5350',
        downBorderColor: '#ef5350',
        downWickColor: '#ef5350',
      },
    },
    grid: {
      horizontal: { color: '#f0f0f0' },
      vertical: { color: '#f0f0f0' },
    },
  }
});

// 2. 设置数据加载器
chart.setDataLoader({
  getBars: ({ callback }) => {
    // 模拟获取数据
    const mockData = [
      {
        timestamp: 1640995200000,
        open: 50000,
        close: 51000,
        high: 52000,
        low: 49500,
        volume: 1000,
        turnover: 51000000
      },
      // ... 更多数据
    ];
    callback(mockData);
  },
  subscribeBar: (params) => {
    console.log('订阅实时数据', params);
  },
  unsubscribeBar: (params) => {
    console.log('取消订阅', params);
  }
});

// 3. 设置交易对
chart.setSymbol({
  ticker: 'BTC-USDT',
  pricePrecision: 2,
  volumePrecision: 4
});

// 4. 设置周期
chart.setPeriod({ type: 'hour', span: 1 });

// 5. 组件卸载时清理资源
// dispose('chart-container');
```

### Vue 3 组合式API示例

```vue
<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import { init, dispose } from 'klinecharts';

const chartContainer = ref<HTMLElement>();
let chartInstance: any = null;

async function initChart() {
  await nextTick();
  
  chartInstance = init('chart-container', {
    locale: 'zh-CN',
    timezone: 'Asia/Shanghai'
  });

  chartInstance.setDataLoader({
    getBars: ({ callback }: { callback: (data: any[]) => void }) => {
      // 加载数据逻辑
      const data = loadKLineData();
      callback(data);
    }
  });

  chartInstance.setSymbol({ ticker: 'BTC-USDT' });
  chartInstance.setPeriod({ type: 'hour', span: 1 });
}

onMounted(() => {
  initChart();
});

onUnmounted(() => {
  if (chartInstance) {
    dispose('chart-container');
    chartInstance = null;
  }
});
</script>

<template>
  <div id="chart-container" style="height: 500px;"></div>
</template>
```

---

## 常见问题

### Q: 如何更新图表数据？
A: 通过重新调用 `setDataLoader` 方法，在 `getBars` 回调中返回新数据。

### Q: 如何切换交易对？
A: 调用 `chart.setSymbol({ ticker: '新交易对' })`，图表会自动触发数据重新加载。

### Q: 如何切换时间周期？
A: 调用 `chart.setPeriod({ type: 'minute', span: 5 })`，图表会自动触发数据重新加载。

### Q: 如何自定义图表样式？
A: 通过 `chart.setStyles(styleConfig)` 方法动态更新样式，或在初始化时通过 `styles` 参数设置。

### Q: 如何处理实时数据更新？
A: 在数据加载器的 `subscribeBar` 方法中订阅实时数据推送，通过重新调用 `setDataLoader` 更新图表。

---

*本文档基于 klinechart 官方API文档整理，版本信息请以官方为准。*