<template>
  <div class="test-page">
    <n-card title="MyKlineCharts 基础功能测试">
      <n-space vertical>
        <!-- 控制按钮 -->
        <n-space>
          <n-button @click="handleUpdateData">更新数据</n-button>
          <n-button @click="handleAppendData">追加数据</n-button>
          <n-button @click="handleClearChart">清空图表</n-button>
          <n-button @click="handleExportImage">导出图片</n-button>
        </n-space>
        
        <!-- 配置选项 -->
        <n-space>
          <n-select 
            v-model:value="currentSymbol" 
            :options="symbolOptions"
            style="width: 150px"
            @update:value="handleSymbolChange"
          />
          <n-select 
            v-model:value="currentPeriod" 
            :options="periodOptions"
            style="width: 100px"
            @update:value="handlePeriodChange"
          />
        </n-space>
      </n-space>
    </n-card>
    
    <!-- K线图组件 -->
    <n-card class="mt-4">
      <MyKlineCharts
        ref="klineChartRef"
        :symbol="currentSymbol"
        :period="currentPeriod"
        :height="500"
        :data-source="'custom'"
        :custom-data="chartData"
        @period-change="onPeriodChange"
        @symbol-change="onSymbolChange"
        @data-loaded="onDataLoaded"
      />
    </n-card>
    
    <!-- 日志输出 -->
    <n-card title="事件日志" class="mt-4">
      <n-scrollbar style="max-height: 200px">
        <n-log :lines="logLines" />
      </n-scrollbar>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { NCard, NButton, NSpace, NSelect, NScrollbar, NLog } from 'naive-ui';
import MyKlineCharts from './index.vue';
import type { MyKlineChartsExposed, KLineData } from './types';
import { PERIOD_OPTIONS } from './constants';

// 组件引用
const klineChartRef = ref<MyKlineChartsExposed>();

// 状态
const currentSymbol = ref('BTC-USDT');
const currentPeriod = ref('1d');
const chartData = ref<KLineData[]>([]);
const logLines = ref<string[]>([]);

// 选项
const symbolOptions = [
  { label: 'BTC-USDT', value: 'BTC-USDT' },
  { label: 'ETH-USDT', value: 'ETH-USDT' },
  { label: 'BNB-USDT', value: 'BNB-USDT' }
];

const periodOptions = PERIOD_OPTIONS.map(p => ({
  label: p.label,
  value: p.value
}));

// 添加日志
const addLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString();
  logLines.value.unshift(`[${timestamp}] ${message}`);
  if (logLines.value.length > 100) {
    logLines.value = logLines.value.slice(0, 100);
  }
};

// 生成测试数据
const generateTestData = (count: number = 100): KLineData[] => {
  const data: KLineData[] = [];
  const now = Date.now();
  const interval = 24 * 60 * 60 * 1000; // 1天
  
  let lastClose = 40000;
  
  for (let i = count - 1; i >= 0; i--) {
    const timestamp = now - (i * interval);
    const volatility = 0.02;
    
    const open = lastClose * (1 + (Math.random() - 0.5) * volatility);
    const highLowRange = open * (Math.random() * 0.03 + 0.01);
    const high = open + highLowRange * Math.random();
    const low = open - highLowRange * Math.random();
    const close = low + (high - low) * Math.random();
    const volume = 1000000 + (Math.random() - 0.5) * 500000;
    
    data.push({
      timestamp,
      open,
      high,
      low,
      close,
      volume,
      turnover: volume * close
    });
    
    lastClose = close;
  }
  
  return data;
};

// 事件处理
const handleUpdateData = () => {
  const newData = generateTestData(50);
  chartData.value = newData;
  addLog('更新数据：生成50条新数据');
};

const handleAppendData = () => {
  if (!klineChartRef.value) return;
  
  const lastData = chartData.value[chartData.value.length - 1];
  const newTimestamp = lastData ? lastData.timestamp + 24 * 60 * 60 * 1000 : Date.now();
  const lastClose = lastData ? lastData.close : 40000;
  
  const newData: KLineData = {
    timestamp: newTimestamp,
    open: lastClose,
    high: lastClose * 1.01,
    low: lastClose * 0.99,
    close: lastClose * (1 + (Math.random() - 0.5) * 0.02),
    volume: 1000000,
    turnover: 0
  };
  
  klineChartRef.value.appendData(newData);
  chartData.value.push(newData);
  addLog('追加数据：添加1条新数据');
};

const handleClearChart = () => {
  if (!klineChartRef.value) return;
  klineChartRef.value.clearChart();
  chartData.value = [];
  addLog('清空图表');
};

const handleExportImage = async () => {
  if (!klineChartRef.value) return;
  
  try {
    const blob = await klineChartRef.value.exportImage();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kline-chart-${Date.now()}.png`;
    a.click();
    URL.revokeObjectURL(url);
    addLog('导出图片成功');
  } catch (error) {
    addLog(`导出图片失败：${error}`);
  }
};

const handleSymbolChange = (value: string) => {
  addLog(`切换交易对：${value}`);
  // 重新生成数据
  chartData.value = generateTestData();
};

const handlePeriodChange = (value: string) => {
  addLog(`切换周期：${value}`);
  // 重新生成数据
  chartData.value = generateTestData();
};

// 事件监听
const onPeriodChange = (period: string) => {
  addLog(`组件事件 - 周期变更：${period}`);
};

const onSymbolChange = (symbol: string) => {
  addLog(`组件事件 - 交易对变更：${symbol}`);
};

const onDataLoaded = (data: KLineData[]) => {
  addLog(`组件事件 - 数据加载完成：${data.length}条`);
};

// 初始化
onMounted(() => {
  chartData.value = generateTestData();
  addLog('页面初始化，生成100条测试数据');
});
</script>

<style scoped>
.test-page {
  padding: 20px;
}

.mt-4 {
  margin-top: 16px;
}
</style>