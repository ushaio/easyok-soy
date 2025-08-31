<template>
  <div class="p-4">
    <!-- 顶部两个卡片：K线图和控制面板 -->
    <div class="top-layout">
      <!-- K线图表卡片（左侧） -->
      <n-card class="kline-chart-card">
        <!-- 使用 MyKlineCharts 组件替换原有的K线图区域 -->
        <MyKlineCharts
          ref="klineChartRef"
          :symbol="currentSymbol"
          :period="selectedPeriod"
          :height="chartHeight"
          :data-source="'custom'"
          :custom-data="chartData"
          :theme="darkMode ? 'dark' : 'light'"
          @period-change="onPeriodChange"
          @symbol-change="onSymbolChange"
          @data-loaded="onDataLoaded"
        />
      </n-card>

      <!-- 控制面板卡片（右侧） -->
      <n-card title="控制面板" class="control-panel-card">
        <!-- 交易对选择 -->
        <div class="control-section">
          <div class="control-label">交易对</div>
          <n-select 
            v-model:value="currentSymbol" 
            :options="symbolOptions"
            @update:value="handleSymbolChange"
          />
        </div>

        <!-- 周期选择 -->
        <div class="control-section">
          <div class="control-label">时间周期</div>
          <n-radio-group 
            v-model:value="selectedPeriod"
            @update:value="handlePeriodChange"
          >
            <n-space vertical>
              <n-radio 
                v-for="period in periodOptions" 
                :key="period.value" 
                :value="period.value"
              >
                {{ period.label }}
              </n-radio>
            </n-space>
          </n-radio-group>
        </div>

        <!-- 操作按钮 -->
        <div class="control-section">
          <div class="control-label">操作</div>
          <n-space vertical>
            <n-button block @click="loadHistoryData">加载历史数据</n-button>
            <n-button block @click="clearChart">清空图表</n-button>
            <n-button block @click="exportChart">导出图片</n-button>
          </n-space>
        </div>

        <!-- 数据信息 -->
        <div class="control-section">
          <div class="control-label">数据信息</div>
          <div class="info-item">
            <span>数据点数：</span>
            <span>{{ chartData.length }}</span>
          </div>
          <div class="info-item">
            <span>最后更新：</span>
            <span>{{ lastUpdateTime }}</span>
          </div>
        </div>
      </n-card>
    </div>

    <!-- 底部信息卡片 -->
    <n-card title="事件日志" class="mt-4">
      <n-scrollbar style="max-height: 200px">
        <n-log :lines="logLines" />
      </n-scrollbar>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { NCard, NSelect, NButton, NSpace, NRadioGroup, NRadio, NScrollbar, NLog } from 'naive-ui';
import { useThemeStore } from '@/store/modules/theme';
import MyKlineCharts from '@/components/myklinecharts/index.vue';
import type { MyKlineChartsExposed, KLineData } from '@/components/myklinecharts/types';

// 组件引用
const klineChartRef = ref<MyKlineChartsExposed>();

// 主题
const themeStore = useThemeStore();
const { darkMode } = themeStore;

// 状态数据
const currentSymbol = ref('BTC-USDT');
const selectedPeriod = ref('1d');
const chartHeight = ref(500);
const chartData = ref<KLineData[]>([]);
const lastUpdateTime = ref('-');
const logLines = ref<string[]>([]);

// 选项配置
const symbolOptions = [
  { label: 'BTC-USDT', value: 'BTC-USDT' },
  { label: 'ETH-USDT', value: 'ETH-USDT' },
  { label: 'BNB-USDT', value: 'BNB-USDT' },
  { label: 'SOL-USDT', value: 'SOL-USDT' },
  { label: 'MATIC-USDT', value: 'MATIC-USDT' }
];

const periodOptions = [
  { label: '1分钟', value: '1m' },
  { label: '5分钟', value: '5m' },
  { label: '15分钟', value: '15m' },
  { label: '30分钟', value: '30m' },
  { label: '1小时', value: '1h' },
  { label: '4小时', value: '4h' },
  { label: '1天', value: '1d' },
  { label: '1周', value: '1w' },
  { label: '1月', value: '1M' }
];

// 添加日志
const addLog = (message: string) => {
  const timestamp = new Date().toLocaleTimeString();
  logLines.value.unshift(`[${timestamp}] ${message}`);
  if (logLines.value.length > 50) {
    logLines.value = logLines.value.slice(0, 50);
  }
};

// 生成模拟K线数据
const generateMockData = (symbol: string, period: string, count: number = 100): KLineData[] => {
  addLog(`生成模拟数据：${symbol} - ${period} - ${count}条`);
  
  const data: KLineData[] = [];
  const now = Date.now();
  
  // 根据周期计算时间间隔（毫秒）
  const intervalMap: Record<string, number> = {
    '1m': 60 * 1000,
    '5m': 5 * 60 * 1000,
    '15m': 15 * 60 * 1000,
    '30m': 30 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '4h': 4 * 60 * 60 * 1000,
    '1d': 24 * 60 * 60 * 1000,
    '1w': 7 * 24 * 60 * 60 * 1000,
    '1M': 30 * 24 * 60 * 60 * 1000
  };
  
  const interval = intervalMap[period] || intervalMap['1d'];
  
  // 根据交易对设置基础价格
  const basePriceMap: Record<string, number> = {
    'BTC-USDT': 40000,
    'ETH-USDT': 2500,
    'BNB-USDT': 300,
    'SOL-USDT': 100,
    'MATIC-USDT': 1
  };
  
  let lastClose = basePriceMap[symbol] || 100;
  
  for (let i = count - 1; i >= 0; i--) {
    const timestamp = now - (i * interval);
    const volatility = 0.02; // 2% 波动率
    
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
  
  lastUpdateTime.value = new Date().toLocaleTimeString();
  return data;
};

// 加载历史数据
const loadHistoryData = () => {
  const data = generateMockData(currentSymbol.value, selectedPeriod.value, 200);
  chartData.value = data;
  addLog(`加载历史数据成功：${data.length}条`);
};

// 清空图表
const clearChart = () => {
  if (klineChartRef.value) {
    klineChartRef.value.clearChart();
    chartData.value = [];
    addLog('图表已清空');
  }
};

// 导出图表
const exportChart = async () => {
  if (!klineChartRef.value) return;
  
  try {
    const blob = await klineChartRef.value.exportImage();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kline-${currentSymbol.value}-${Date.now()}.png`;
    a.click();
    URL.revokeObjectURL(url);
    addLog('图表导出成功');
  } catch (error) {
    addLog(`图表导出失败：${error}`);
  }
};

// 处理交易对变更
const handleSymbolChange = (value: string) => {
  addLog(`切换交易对：${value}`);
  loadHistoryData();
};

// 处理周期变更
const handlePeriodChange = (value: string) => {
  addLog(`切换周期：${value}`);
  loadHistoryData();
};

// 组件事件处理
const onPeriodChange = (period: string) => {
  addLog(`[事件] 周期变更：${period}`);
};

const onSymbolChange = (symbol: string) => {
  addLog(`[事件] 交易对变更：${symbol}`);
};

const onDataLoaded = (data: KLineData[]) => {
  addLog(`[事件] 数据加载完成：${data.length}条`);
};

// 生命周期
onMounted(() => {
  addLog('页面初始化');
  // 加载初始数据
  loadHistoryData();
});

onUnmounted(() => {
  addLog('页面销毁');
});
</script>

<style scoped>
/* 布局样式 */
.top-layout {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.kline-chart-card {
  flex: 1;
  min-width: 0;
}

.control-panel-card {
  width: 300px;
  flex-shrink: 0;
}

/* 控制面板样式 */
.control-section {
  margin-bottom: 24px;
}

.control-section:last-child {
  margin-bottom: 0;
}

.control-label {
  font-weight: 500;
  margin-bottom: 8px;
  color: var(--n-text-color-2);
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  color: var(--n-text-color-3);
}

.mt-4 {
  margin-top: 16px;
}

/* 响应式布局 */
@media (max-width: 1024px) {
  .top-layout {
    flex-direction: column;
  }
  
  .control-panel-card {
    width: 100%;
  }
}
</style>