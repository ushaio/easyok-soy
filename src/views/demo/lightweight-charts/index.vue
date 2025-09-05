<!--
  Lightweight Charts Demo 页面
  测试封装的 LightweightChart 组件功能
-->
<template>
  <div class="p-4">
    <!-- 页面标题 -->
    <div class="mb-6">
      <h1 class="text-2xl font-bold mb-2">Lightweight Charts 演示</h1>
      <p class="text-gray-600 dark:text-gray-400">
        基于 TradingView Lightweight Charts 的高性能金融图表组件测试
      </p>
    </div>

    <!-- 控制面板 -->
    <div class="bg-white dark:bg-gray-800 rounded-lg p-4 mb-6 shadow">
      <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
        <!-- 图表类型选择 -->
        <div>
          <label class="block text-sm font-medium mb-2">图表类型</label>
          <NSelect 
            v-model:value="chartConfig.chartType" 
            :options="chartTypeOptions"
            @update:value="onChartTypeChange"
          />
        </div>

        <!-- 主题选择 -->
        <div>
          <label class="block text-sm font-medium mb-2">主题</label>
          <NSelect 
            v-model:value="chartConfig.theme" 
            :options="themeOptions"
          />
        </div>

        <!-- 图表尺寸 -->
        <div>
          <label class="block text-sm font-medium mb-2">图表高度</label>
          <NInputNumber
            v-model:value="chartConfig.height"
            :min="300"
            :max="800"
            :step="50"
            suffix="px"
          />
        </div>

        <!-- 数据操作 -->
        <div>
          <label class="block text-sm font-medium mb-2">数据操作</label>
          <div class="flex gap-2">
            <NButton size="small" @click="generateRandomData">随机数据</NButton>
            <NButton size="small" @click="loadRealTimeData" :loading="isLoading">实时数据</NButton>
          </div>
        </div>
      </div>
    </div>

    <!-- 图表容器 -->
    <div class="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
      <LightweightChart
        ref="chartRef"
        :width="'100%'"
        :height="chartConfig.height"
        :data="chartData"
        :chart-type="chartConfig.chartType"
        :theme="chartConfig.theme"
        :options="chartOptions"
        @chart-ready="onChartReady"
        @chart-click="onChartClick"
        @crosshair-move="onCrosshairMove"
        @time-scale-visible-range-changed="onTimeRangeChanged"
      />
    </div>

    <!-- 状态信息 -->
    <div class="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
      <!-- 图表状态 -->
      <NCard title="图表状态" size="small">
        <div class="space-y-2 text-sm">
          <div>数据点数: {{ chartData.length }}</div>
          <div>图表类型: {{ chartConfig.chartType }}</div>
          <div>主题: {{ chartConfig.theme }}</div>
          <div>就绪状态: {{ isChartReady ? '已就绪' : '加载中' }}</div>
        </div>
      </NCard>

      <!-- 当前价格信息 -->
      <NCard title="价格信息" size="small">
        <div class="space-y-2 text-sm">
          <div v-if="currentPrice">
            <div>时间: {{ formatTime(currentPrice.time) }}</div>
            <div v-if="chartConfig.chartType === 'candlestick' && 'open' in currentPrice">
              <div>开盘: {{ currentPrice.open }}</div>
              <div>最高: {{ currentPrice.high }}</div>
              <div>最低: {{ currentPrice.low }}</div>
              <div>收盘: {{ currentPrice.close }}</div>
            </div>
            <div v-else-if="'value' in currentPrice">
              价格: {{ currentPrice.value }}
            </div>
          </div>
          <div v-else class="text-gray-500">暂无数据</div>
        </div>
      </NCard>

      <!-- 可见时间范围 -->
      <NCard title="时间范围" size="small">
        <div class="space-y-2 text-sm">
          <div v-if="visibleTimeRange">
            <div>开始: {{ formatTime(visibleTimeRange.from) }}</div>
            <div>结束: {{ formatTime(visibleTimeRange.to) }}</div>
          </div>
          <div v-else class="text-gray-500">暂无数据</div>
        </div>
      </NCard>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick } from 'vue';
import { NSelect, NInputNumber, NButton, NCard, useMessage } from 'naive-ui';
import LightweightChart from '@/components/lightweight-charts/LightweightChart.vue';
import { CandlestickData, LineData, IChartApi } from 'lightweight-charts';

// 页面配置
defineOptions({
  name: 'LightweightChartsDemo'
});

const message = useMessage();

// 响应式数据
const chartRef = ref();
const isChartReady = ref(false);
const isLoading = ref(false);
const chartData = ref<CandlestickData[] | LineData[]>([]);
const currentPrice = ref<CandlestickData | LineData | null>(null);
const visibleTimeRange = ref<any>(null);

// 图表配置
const chartConfig = reactive({
  chartType: 'candlestick' as 'candlestick' | 'line' | 'area' | 'histogram',
  theme: 'light' as 'light' | 'dark',
  height: 500
});

// 选项配置
const chartTypeOptions = [
  { label: 'K线图', value: 'candlestick' },
  { label: '线形图', value: 'line' },
  { label: '面积图', value: 'area' },
  { label: '柱状图', value: 'histogram' }
];

const themeOptions = [
  { label: '浅色主题', value: 'light' },
  { label: '深色主题', value: 'dark' }
];

// 图表选项
const chartOptions = computed(() => ({
  watermark: {
    visible: true,
    fontSize: 24,
    horzAlign: 'center',
    vertAlign: 'center',
    color: 'rgba(171, 71, 188, 0.3)',
    text: 'Lightweight Charts Demo',
  },
  handleScroll: {
    mouseWheel: true,
    pressedMouseMove: true,
    horzTouchDrag: true,
    vertTouchDrag: true,
  },
  handleScale: {
    axisPressedMouseMove: {
      time: true,
      price: true,
    },
    axisDoubleClickReset: {
      time: true,
      price: true,
    },
    mouseWheel: true,
    pinch: true,
  },
}));

// 生成随机K线数据
const generateCandlestickData = (count: number = 100): CandlestickData[] => {
  const data: CandlestickData[] = [];
  const baseTime = Math.floor(Date.now() / 1000) - count * 24 * 3600;
  let lastClose = 100;

  for (let i = 0; i < count; i++) {
    const time = baseTime + i * 24 * 3600;
    const open = lastClose + (Math.random() - 0.5) * 2;
    const volatility = Math.random() * 10 + 1;
    const high = open + Math.random() * volatility;
    const low = open - Math.random() * volatility;
    const close = low + Math.random() * (high - low);
    
    data.push({
      time,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2))
    });
    
    lastClose = close;
  }
  
  return data;
};

// 生成随机线形数据
const generateLineData = (count: number = 100): LineData[] => {
  const data: LineData[] = [];
  const baseTime = Math.floor(Date.now() / 1000) - count * 24 * 3600;
  let lastValue = 100;

  for (let i = 0; i < count; i++) {
    const time = baseTime + i * 24 * 3600;
    const value = lastValue + (Math.random() - 0.5) * 5;
    
    data.push({
      time,
      value: Number(value.toFixed(2))
    });
    
    lastValue = value;
  }
  
  return data;
};

// 生成随机数据
const generateRandomData = () => {
  try {
    let newData;
    
    if (chartConfig.chartType === 'candlestick') {
      newData = generateCandlestickData(50);
    } else {
      newData = generateLineData(50);
    }
    
    chartData.value = newData;
    message.success(`生成了 ${newData.length} 条随机数据`);
    
  } catch (error) {
    console.error('生成随机数据失败:', error);
    message.error('生成随机数据失败');
  }
};

// 加载实时数据 (模拟)
const loadRealTimeData = async () => {
  isLoading.value = true;
  
  try {
    // 模拟API请求延迟
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    let newData;
    if (chartConfig.chartType === 'candlestick') {
      newData = generateCandlestickData(30);
    } else {
      newData = generateLineData(30);
    }
    
    chartData.value = newData;
    message.success('实时数据加载成功');
    
  } catch (error) {
    console.error('加载实时数据失败:', error);
    message.error('加载实时数据失败');
  } finally {
    isLoading.value = false;
  }
};

// 图表类型变化处理
const onChartTypeChange = () => {
  // 根据新的图表类型生成对应数据
  generateRandomData();
};

// 时间格式化
const formatTime = (time: any) => {
  if (!time) return '';
  const date = new Date(time * 1000);
  return date.toLocaleString('zh-CN');
};

// 事件处理
const onChartReady = (chart: IChartApi) => {
  isChartReady.value = true;
  message.success('图表初始化完成');
  console.log('📊 Lightweight Chart 就绪:', chart);
};

const onChartClick = (event: any) => {
  console.log('🖱️ 图表点击事件:', event);
  if (event.point && event.time) {
    const timeStr = formatTime(event.time);
    message.info(`点击时间: ${timeStr}`);
  }
};

const onCrosshairMove = (event: any) => {
  if (event.seriesPrices && event.seriesPrices.size > 0) {
    const prices = Array.from(event.seriesPrices.values())[0];
    currentPrice.value = prices || null;
  } else {
    currentPrice.value = null;
  }
};

const onTimeRangeChanged = (timeRange: any) => {
  visibleTimeRange.value = timeRange;
};

// 初始化
nextTick(() => {
  generateRandomData();
});
</script>

<style scoped>
.p-4 {
  padding: 1rem;
}

.mb-6 {
  margin-bottom: 1.5rem;
}

.mb-2 {
  margin-bottom: 0.5rem;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mt-6 {
  margin-top: 1.5rem;
}

.text-2xl {
  font-size: 1.5rem;
  line-height: 2rem;
}

.font-bold {
  font-weight: 700;
}

.text-gray-600 {
  color: #6b7280;
}

.dark .text-gray-400 {
  color: #9ca3af;
}

.bg-white {
  background-color: white;
}

.dark .bg-gray-800 {
  background-color: #1f2937;
}

.rounded-lg {
  border-radius: 0.5rem;
}

.shadow {
  box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06);
}

.grid {
  display: grid;
}

.grid-cols-1 {
  grid-template-columns: repeat(1, minmax(0, 1fr));
}

.gap-4 {
  gap: 1rem;
}

.gap-2 {
  gap: 0.5rem;
}

.block {
  display: block;
}

.text-sm {
  font-size: 0.875rem;
  line-height: 1.25rem;
}

.font-medium {
  font-weight: 500;
}

.flex {
  display: flex;
}

.overflow-hidden {
  overflow: hidden;
}

.space-y-2 > * + * {
  margin-top: 0.5rem;
}

.text-gray-500 {
  color: #6b7280;
}

@media (min-width: 768px) {
  .md\:grid-cols-4 {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
  
  .md\:grid-cols-3 {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}
</style>