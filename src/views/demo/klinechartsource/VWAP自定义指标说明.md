# VWAP 自定义指标实现说明

## 指标简介

VWAP (Volume Weighted Average Price) 成交量加权平均价是一个重要的交易指标，它结合了价格和成交量信息，提供了更准确的市场平均价格水平。

## 为什么选择VWAP

1. **KLineChart 默认不包含**：展示自定义指标的完整实现流程
2. **实用性强**：VWAP 是专业交易者常用的重要指标
3. **计算相对简单**：适合作为自定义指标的示例
4. **实时性好**：可以实时反映市场的真实平均成本

## 技术实现

### 0. 导入和引用

**位置**：`src/views/demo/klinechartsource/index.vue`

```typescript
// 导入 registerIndicator 全局函数
import { init, dispose, version, getSupportedIndicators, registerIndicator } from '@/components/klinechart-source';
// 导入自定义指标
import vwap from '@/components/klinechart-source/extension/indicator/vwap';
```

### 1. 指标定义文件

**位置**：`src/components/klinechart-source/extension/indicator/vwap.ts`

```typescript
const vwap: IndicatorTemplate<Vwap, number> = {
  name: 'VWAP',
  shortName: 'VWAP',
  series: 'price',          // 基于价格序列
  calcParams: [],           // 不需要参数
  precision: 2,             // 保留2位小数
  shouldOhlc: true,         // 显示在OHLC数据层
  figures: [{
    key: 'vwap',
    title: 'VWAP: ',
    type: 'line',           // 线型图表
    styles: {
      color: '#FF6B35',     // 橙红色
      style: 'solid',       // 实线
      size: 2               // 线宽2像素
    }
  }],
  calc: (dataList, indicator) => {
    // 核心计算逻辑
    let cumulativeTPV = 0;    // 累计典型价格*成交量
    let cumulativeVolume = 0; // 累计成交量
    
    return dataList.reduce((prev, kLineData, i) => {
      const { high, low, close, volume, timestamp } = kLineData;
      
      // 计算典型价格 (High + Low + Close) / 3
      const typicalPrice = (high + low + close) / 3;
      
      // 累计典型价格*成交量
      cumulativeTPV += typicalPrice * volume;
      
      // 累计成交量
      cumulativeVolume += volume;
      
      // 计算VWAP
      const vwapValue = cumulativeVolume > 0 ? cumulativeTPV / cumulativeVolume : close;
      
      prev[timestamp] = { high, low, close, volume, vwap: vwapValue };
      return prev;
    }, {});
  }
}
```

### 2. 注册自定义指标

**位置**：`src/views/demo/klinechartsource/index.vue` 的 `initChart` 函数

```typescript
// 注册自定义指标 VWAP
registerIndicator(vwap);
console.log('✅ 已注册自定义指标 VWAP');
```

### 3. 控制面板集成

**指标状态配置**：
```typescript
const indicators = ref({
  // ... 其他指标
  VWAP: false       // 成交量加权平均价（自定义）
});

const indicatorConfigs = ref({
  // ... 其他配置
  VWAP: {} // VWAP 不需要参数
});
```

**UI 控制开关**：
```vue
<div class="indicator-item">
  <n-switch v-model:value="indicators.VWAP" @update:value="(val) => toggleIndicator('VWAP', val)" size="small">
    <template #checked><span class="indicator-label">VWAP</span></template>
    <template #unchecked><span class="indicator-label">VWAP</span></template>
  </n-switch>
  <span class="indicator-desc">成交量加权平均价 📊</span>
</div>
```

**创建指标逻辑**：
```typescript
case 'VWAP':
  // 自定义主图指标：指定 id: 'candle_pane' 显示在主K线窗口
  chartInstance.value.createIndicator({
    name: 'VWAP'
    // VWAP 不需要 calcParams
  }, false, { id: 'candle_pane' });
  break;
```

## VWAP 计算公式

**典型价格**：`TP = (High + Low + Close) / 3`

**VWAP**：`VWAP = Σ(TP × Volume) / Σ(Volume)`

其中：
- `TP` = 典型价格（每根K线的平均价格）
- `Volume` = 成交量
- `Σ` = 从交易日开始到当前时间的累计和

## 指标特点

### 优势
1. **综合考虑价格和成交量**：比简单移动平均线更准确
2. **动态支撑阻力**：VWAP 线常作为重要的支撑阻力位
3. **机构交易基准**：很多大型机构用VWAP作为交易执行的基准
4. **趋势确认**：价格在VWAP上方通常表示强势，下方表示弱势

### 适用场景
- **日内交易**：判断当日价格相对于平均成本的位置
- **大额交易执行**：避免过度影响市场价格
- **趋势分析**：结合其他指标确认趋势方向
- **支撑阻力判断**：VWAP 线附近常有明显的价格反应

## 使用建议

1. **日内有效**：VWAP 通常每个交易日重新计算，适合日内分析
2. **配合成交量**：关注VWAP附近的成交量变化
3. **趋势确认**：价格突破VWAP后的持续性判断
4. **风险控制**：可作为止损或止盈的参考线

## 扩展可能

基于这个VWAP实现，可以进一步开发：

1. **锚定VWAP**：从特定时间点开始计算的VWAP
2. **分段VWAP**：分时间段的VWAP计算
3. **VWAP偏离度**：价格相对VWAP的偏离百分比
4. **VWAP带状**：VWAP上下的标准差带

这个自定义指标展示了KLineChart的强大扩展性，为实现更多专业交易工具提供了技术基础。