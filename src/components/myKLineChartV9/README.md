# KLineChartV9 组件使用说明

## API数据接入功能

### 基本用法

```vue
<template>
  <KLineChartV9
    :req-api="fetchKLineData"
    :req-param="apiParams"
    :options="chartOptions"
    :height="500"
    @dataLoaded="onDataLoaded"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { fetchKLineData } from '@/service/api/exchange/kline';
import KLineChartV9 from '@/components/myKLineChartV9/KLineChartV9.vue';

// API参数
const apiParams = ref({
  symbol: 'BTC-USDT',
  timeframe: '1h',
  limit: 500
});

// 图表配置
const chartOptions = ref({
  pricePrecision: 2,
  volumePrecision: 4
});

// 数据加载完成回调
function onDataLoaded(data) {
  console.log('K线数据加载完成:', data.length, '条');
}

// 更换交易对
function changeSymbol(newSymbol: string) {
  apiParams.value = {
    ...apiParams.value,
    symbol: newSymbol
  };
}
</script>
```

### Props参数说明

| 参数名 | 类型 | 默认值 | 描述 |
|--------|------|--------|------|
| reqApi | Function | undefined | API请求函数，应返回Promise |
| reqParam | any | undefined | API请求参数 |
| data | KLineDataItem[] | [] | 直接传入的K线数据（当未提供API时使用） |

### API数据格式支持

组件支持多种API响应格式：

#### 1. 直接数组格式
```json
[
  [1640995200000, 46800, 47200, 46500, 47000, 12.5],
  [1640998800000, 47000, 47500, 46800, 47300, 15.2]
]
```

#### 2. 对象包装格式
```json
{
  "code": "0",
  "msg": "success",
  "data": [
    {
      "timestamp": 1640995200000,
      "open": 46800,
      "high": 47200,
      "low": 46500,
      "close": 47000,
      "volume": 12.5
    }
  ]
}
```

#### 3. 其他常见字段名
支持以下字段名的自动映射：
- 时间戳: `timestamp`, `time`, `ts`, `t`
- 开盘价: `open`, `o`
- 最高价: `high`, `h`
- 最低价: `low`, `l`
- 收盘价: `close`, `c`
- 成交量: `volume`, `vol`, `v`

### 实际使用示例

```vue
<template>
  <div class="kline-page">
    <div class="controls">
      <select v-model="selectedSymbol" @change="updateChart">
        <option value="BTC-USDT">BTC/USDT</option>
        <option value="ETH-USDT">ETH/USDT</option>
      </select>
      
      <select v-model="selectedTimeframe" @change="updateChart">
        <option value="1m">1分钟</option>
        <option value="5m">5分钟</option>
        <option value="1h">1小时</option>
        <option value="1d">1天</option>
      </select>
    </div>

    <KLineChartV9
      ref="chartRef"
      :req-api="getKLineData"
      :req-param="chartParams"
      :options="chartOptions"
      :height="600"
      @dataLoaded="handleDataLoaded"
      @chartReady="handleChartReady"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import KLineChartV9 from '@/components/myKLineChartV9/KLineChartV9.vue';
import { fetchHistoryCandles } from '@/service/api/exchange/kline';

const selectedSymbol = ref('BTC-USDT');
const selectedTimeframe = ref('1h');
const chartRef = ref();

// 计算API参数
const chartParams = computed(() => ({
  symbol: selectedSymbol.value,
  timeframe: selectedTimeframe.value,
  limit: 500
}));

// 图表配置
const chartOptions = ref({
  pricePrecision: 2,
  volumePrecision: 4,
  timezone: 'Asia/Shanghai'
});

// API请求函数
async function getKLineData(params: any) {
  return await fetchHistoryCandles('okx', params);
}

// 事件处理
function handleDataLoaded(data: any[]) {
  console.log(`${selectedSymbol.value} K线数据加载完成:`, data.length);
}

function handleChartReady(chart: any) {
  console.log('图表初始化完成');
}

function updateChart() {
  // 参数变化会自动触发数据重新加载
  console.log('切换到:', selectedSymbol.value, selectedTimeframe.value);
}

// 手动刷新数据
async function refreshData() {
  if (chartRef.value) {
    try {
      await chartRef.value.fetchApiData();
    } catch (error) {
      console.error('刷新失败:', error);
    }
  }
}
</script>
```

### 错误处理

组件内置了完善的错误处理机制：

1. **API请求失败**: 会回退到使用直接传入的`data`参数
2. **数据格式错误**: 会过滤无效数据并输出警告
3. **参数缺失**: 会输出警告信息但不会报错

### 性能优化

- 支持数据懒加载
- 自动过滤重复和无效数据
- 内置数据缓存机制
- 支持增量更新

### 注意事项

1. `reqApi`函数必须返回Promise
2. 当同时提供`reqApi`和`data`时，优先使用API数据
3. API参数变化会自动触发数据重新加载
4. 建议在API函数中处理错误，避免组件报错