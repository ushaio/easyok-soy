# 专业K线图表组件

一个基于Canvas的高性能、专业级K线图表组件，专为金融交易应用设计。

## 🚀 特性

- **🏆 专业级**: 符合金融交易界面标准，功能完善
- **⚡ 高性能**: 基于Canvas渲染，支持大数据量流畅显示
- **🎨 多主题**: 内置5种专业主题，支持自定义样式
- **📱 响应式**: 自适应容器大小，完美支持移动端
- **🔧 易扩展**: 模块化设计，易于添加技术指标和功能
- **🛡️ 类型安全**: 完整的TypeScript支持，开发体验更好
- **🖱️ 丰富交互**: 支持缩放、拖拽、十字线、键盘快捷键等

## 📦 安装使用

### 直接使用

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { KLineChartVue, type KLineData } from '@/components/klinechart';

const klineData = ref<KLineData[]>([
  {
    timestamp: 1640995200000,
    open: 47000,
    high: 48000,
    low: 46500,
    close: 47800,
    volume: 1234567
  }
  // ... 更多数据
]);
</script>

<template>
  <KLineChartVue 
    :data="klineData"
    theme="professional"
    :width="1200"
    :height="600"
    :auto-resize="true"
  />
</template>
```

### 核心类使用

```typescript
import { KLineChart } from '@/components/klinechart';

const canvas = document.getElementById('chart-canvas') as HTMLCanvasElement;
const chart = new KLineChart(canvas, {
  width: 1200,
  height: 600,
  showGrid: true,
  showCrosshair: true,
  showVolume: true
});

chart.setData(klineData);
```

## 🎨 主题系统

内置5种专业主题：

- **light** - 浅色主题（默认）
- **dark** - 深色主题  
- **classic** - 经典交易主题（类似TradingView）
- **professional** - 专业蓝色主题
- **minimal** - 简洁白色主题

```vue
<KLineChartVue theme="professional" />
```

## 📊 数据格式

```typescript
interface KLineData {
  timestamp: number;    // 时间戳（毫秒）
  open: number;        // 开盘价
  high: number;        // 最高价
  low: number;         // 最低价
  close: number;       // 收盘价
  volume: number;      // 成交量
  turnover?: number;   // 成交额（可选）
}
```

## ⚙️ 配置选项

### ChartConfig

```typescript
interface ChartConfig {
  width: number;              // 画布宽度
  height: number;             // 画布高度
  paddingLeft: number;        // 左边距
  paddingRight: number;       // 右边距
  paddingTop: number;         // 上边距
  paddingBottom: number;      // 下边距
  mainHeightRatio: number;    // 主图高度比例 (0-1)
  volumeHeightRatio: number;  // 成交量图高度比例 (0-1)
  showGrid: boolean;          // 是否显示网格
  showCrosshair: boolean;     // 是否显示十字线
  showVolume: boolean;        // 是否显示成交量
  yAxisScaleCount: number;    // Y轴刻度数量
  xAxisScaleCount: number;    // X轴刻度数量
  candleMinWidth: number;     // K线最小宽度
  candleMaxWidth: number;     // K线最大宽度
  candleSpacing: number;      // K线间距
}
```

### Vue组件Props

```typescript
interface Props {
  data?: KLineData[];         // K线数据
  config?: Partial<ChartConfig>; // 图表配置
  styles?: Partial<ChartStyles>; // 图表样式
  theme?: string;             // 主题名称
  themeType?: ThemeType;      // 主题类型
  width?: number;             // 图表宽度
  height?: number;            // 图表高度
  autoResize?: boolean;       // 是否自动调整大小
  loading?: boolean;          // 是否显示加载状态
  error?: string;             // 错误信息
}
```

## 🎯 事件系统

### Vue组件事件

```vue
<KLineChartVue
  @crosshair-change="handleCrosshairChange"
  @chart-click="handleChartClick"
  @chart-double-click="handleChartDoubleClick"
  @chart-context-menu="handleChartContextMenu"
  @chart-zoom="handleChartZoom"
  @chart-move="handleChartMove"
  @data-range-change="handleDataRangeChange"
  @chart-ready="handleChartReady"
  @chart-destroy="handleChartDestroy"
/>
```

### 核心类事件

```typescript
chart.addEventListener('mousemove', (event, info) => {
  console.log('鼠标移动:', info);
});

chart.addEventListener('click', (event, info) => {
  console.log('图表点击:', event, info);
});

chart.addEventListener('wheel', (event) => {
  console.log('缩放事件:', event);
});
```

## 🔧 API方法

### Vue组件方法

```typescript
// 获取组件实例
const chartRef = ref();

// 设置数据
chartRef.value.setData(newData);

// 更新数据
chartRef.value.updateData(additionalData);

// 添加数据
chartRef.value.appendData(realtimeData);

// 缩放控制
chartRef.value.zoom(1.5);
chartRef.value.zoomIn();
chartRef.value.zoomOut();

// 移动控制
chartRef.value.move(10);
chartRef.value.resetView();

// 导出图片
const dataUrl = chartRef.value.exportImage({
  format: 'png',
  quality: 0.9
});

// 获取十字线信息
const crosshairInfo = chartRef.value.getCrosshairInfo();
```

### 核心类方法

```typescript
// 数据操作
chart.setData(data);
chart.updateData(data);
chart.appendData(data);

// 样式设置
chart.setStyles({ upColor: '#00BF63' });
chart.setConfig({ showGrid: false });

// 视图控制
chart.zoom(1.2);
chart.move(5);
chart.resetView();

// 导出和销毁
chart.exportImage({ format: 'png' });
chart.destroy();
```

## 🖱️ 交互操作

### 鼠标操作
- **鼠标移动** - 显示十字线和数据详情（垂直虚线自动吸附到蜡烛中心）
- **鼠标拖拽** - 左右平移图表查看历史数据
- **鼠标滚轮** - 放大缩小图表时间周期
- **双击图表** - 快速重置到默认视图
- **右键点击** - 显示上下文菜单

### 十字线功能
- **智能吸附** - 垂直虚线自动吸附到最近的蜡烛中心位置
- **精确对应** - 显示的数据始终对应吸附位置的K线数据
- **平滑体验** - 鼠标移动时十字线平滑吸附，提供更好的用户体验
- **灵活定位** - 水平虚线仍然跟随鼠标Y坐标，垂直虚线吸附到蜡烛中心

### 键盘快捷键
- **← →** - 左右移动图表
- **↑ ↓** - 放大缩小图表
- **Home** - 跳转到数据开始位置
- **End** - 跳转到数据最新位置

## 🏗️ 项目结构

```
src/components/klinechart/
├── types/              # 类型定义
│   └── index.ts       
├── themes/             # 主题样式
│   └── index.ts       
├── utils/              # 工具函数
│   └── index.ts       
├── core/               # 核心类
│   └── KLineChart.ts  
├── examples/           # 使用示例
│   └── KLineDemo.vue  
├── KLineChartVue.vue   # Vue组件
└── index.ts            # 入口文件
```

## 🎯 使用场景

- **金融交易系统** - 专业的K线图表显示
- **数据分析平台** - 时序数据可视化
- **投资理财应用** - 股票、期货、数字货币行情
- **量化分析工具** - 策略回测和分析
- **教育培训系统** - 金融知识学习

## 🚀 性能特性

- **Canvas渲染** - 支持大数据量（10K+数据点）流畅显示
- **虚拟化** - 只渲染可见区域，节省内存和计算资源
- **防抖优化** - 交互事件防抖，避免频繁重绘
- **RAF调度** - 使用requestAnimationFrame优化动画性能
- **内存管理** - 组件销毁时自动清理资源

## 🔮 扩展开发

### 添加技术指标

```typescript
// 继承核心类添加指标
class ExtendedKLineChart extends KLineChart {
  drawMA(period: number = 20) {
    // MA指标绘制逻辑
  }
  
  drawBOLL() {
    // 布林带指标绘制逻辑
  }
}
```

### 自定义主题

```typescript
const customTheme: ChartStyles = {
  backgroundColor: '#1a1a1a',
  gridColor: '#333333',
  textColor: '#ffffff',
  upColor: '#00ff00',
  downColor: '#ff0000',
  // ... 更多样式
};

chart.setStyles(customTheme);
```

## 📝 开发注意事项

1. **数据格式** - 确保K线数据按时间戳正序排列
2. **性能优化** - 大数据量时考虑数据分页和虚拟滚动
3. **内存管理** - 组件卸载时调用destroy()方法清理资源
4. **响应式** - 开启autoResize时会自动适配容器大小变化
5. **主题切换** - 动态切换主题时图表会自动重新渲染

## 🤝 贡献指南

1. Fork 项目
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 📄 许可证

MIT License - 详见 [LICENSE](LICENSE) 文件

## 🙏 致谢

- 参考了 [TradingView](https://www.tradingview.com/) 的交互设计
- 感谢 [klinecharts](https://github.com/liihuu/KLineChart) 的技术启发
- 使用了 [Vue 3](https://vuejs.org/) 和 [TypeScript](https://www.typescriptlang.org/) 构建