<!--
  K线图弹窗组件
  集成 LightweightChart 组件显示K线数据
-->
<template>
  <NModal
    v-model:show="visible"
    :mask-closable="true"
    preset="card"
    :title="`${instrument} K线图`"
    style="width: 90vw; height: 85vh"
    :segmented="false"
    @mask-click="handleClose"
    @close="handleClose"
  >
    <div class="kline-modal-container">
      <!-- 控制面板 -->
      <div class="control-panel">
        <div class="control-left">
          <NTag type="info" size="small">
            <template #icon>
              <icon-ic-round-show-chart />
            </template>
            {{ instrument }}
          </NTag>
          
          <NSpace size="small">
            <!-- 时间周期选择 -->
            <NSelect
              v-model:value="selectedPeriod"
              :options="periodOptions"
              size="small"
              style="width: 100px"
              @update:value="handlePeriodChange"
            />
            
            <!-- 图表类型选择 -->
            <NSelect
              v-model:value="chartType"
              :options="chartTypeOptions"
              size="small"
              style="width: 120px"
            />
            
            <!-- 主题切换 -->
            <NButton
              size="small"
              :type="theme === 'dark' ? 'primary' : 'default'"
              @click="toggleTheme"
            >
              <template #icon>
                <icon-material-symbols:dark-mode v-if="theme === 'light'" />
                <icon-material-symbols:light-mode v-if="theme === 'dark'" />
              </template>
              {{ theme === 'dark' ? '深色' : '浅色' }}
            </NButton>
          </NSpace>
        </div>
        
        <div class="control-right">
          <NSpace size="small">
            <!-- 刷新数据 -->
            <NButton 
              size="small" 
              :loading="isLoading"
              @click="refreshData"
            >
              <template #icon>
                <icon-ic-round-refresh />
              </template>
              刷新
            </NButton>
            
            <!-- 全屏切换 -->
            <NButton 
              size="small"
              @click="toggleFullscreen"
            >
              <template #icon>
                <icon-gridicons-fullscreen v-if="!isFullscreen" />
                <icon-gridicons-fullscreen-exit v-if="isFullscreen" />
              </template>
              {{ isFullscreen ? '退出全屏' : '全屏' }}
            </NButton>
          </NSpace>
        </div>
      </div>
      
      <!-- K线图表区域 -->
      <div class="chart-container" :class="{ 'fullscreen': isFullscreen }">
        <LightweightChart
          v-if="chartData.length > 0"
          ref="chartRef"
          :width="'100%'"
          :height="chartHeight"
          :data="chartData"
          :chart-type="chartType"
          :theme="theme"
          :options="chartOptions"
          @chart-ready="onChartReady"
          @chart-click="onChartClick"
          @crosshair-move="onCrosshairMove"
          @time-scale-visible-range-changed="onTimeRangeChanged"
        />
        
        <!-- 加载状态 -->
        <div v-else-if="isLoading" class="loading-container">
          <NSpin size="large" />
          <div class="loading-text">正在加载K线数据...</div>
        </div>
        
        <!-- 无数据状态 -->
        <div v-else class="empty-container">
          <div class="empty-content">
            <icon-ic-round-show-chart class="empty-icon" />
            <h3 class="empty-title">暂无K线数据</h3>
            <p class="empty-desc">{{ instrument }} 暂时没有可用的K线数据</p>
            <NButton type="primary" size="small" @click="refreshData">
              重新加载
            </NButton>
          </div>
        </div>
      </div>
      
      <!-- 状态信息栏 -->
      <div class="status-bar">
        <div class="status-left">
          <NSpace size="small">
            <NTag size="tiny" :type="connectionStatus === 'connected' ? 'success' : 'warning'">
              {{ connectionStatus === 'connected' ? '已连接' : '连接中' }}
            </NTag>
            <span class="text-sm text-gray-500">
              数据点: {{ chartData.length }}
            </span>
            <span class="text-sm text-gray-500">
              周期: {{ selectedPeriod }}
            </span>
          </NSpace>
        </div>
        
        <div class="status-right">
          <div v-if="currentPrice" class="price-info">
            <span class="text-sm text-gray-500">当前价格:</span>
            <span class="price-value" :class="priceChangeClass">
              {{ formatPrice(getCurrentPrice()) }}
            </span>
            <span v-if="priceChangePercent" class="price-change" :class="priceChangeClass">
              {{ priceChangePercent > 0 ? '+' : '' }}{{ priceChangePercent.toFixed(2) }}%
            </span>
          </div>
        </div>
      </div>
    </div>
  </NModal>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted, onUnmounted, nextTick } from 'vue';
import { NModal, NButton, NSelect, NSpace, NTag, NSpin, useMessage } from 'naive-ui';
import LightweightChart from '@/components/lightweight-charts/LightweightChart.vue';
import { CandlestickData, LineData, IChartApi } from 'lightweight-charts';
import { getKlineData } from '@/api/kline';

// 组件参数
interface Props {
  instrument: string;
  exchange?: string;
}

const props = withDefaults(defineProps<Props>(), {
  exchange: 'okx'
});

// 组件事件
const emit = defineEmits<{
  'update:show': [show: boolean];
  'close': [];
}>();

// 响应式数据
const visible = defineModel<boolean>('show', { default: false });
const message = useMessage();
const chartRef = ref();
const isLoading = ref(false);
const isFullscreen = ref(false);
const connectionStatus = ref<'connected' | 'connecting' | 'disconnected'>('connecting');

// 图表配置
const selectedPeriod = ref('1H');
const chartType = ref<'candlestick' | 'line' | 'area' | 'histogram'>('candlestick');
const theme = ref<'light' | 'dark'>('light');
const chartData = ref<CandlestickData[] | LineData[]>([]);
const currentPrice = ref<CandlestickData | LineData | null>(null);
const priceChangePercent = ref<number>(0);

// 配置选项
const periodOptions = [
  { label: '1分钟', value: '1m' },
  { label: '5分钟', value: '5m' },
  { label: '15分钟', value: '15m' },
  { label: '30分钟', value: '30m' },
  { label: '1小时', value: '1H' },
  { label: '4小时', value: '4H' },
  { label: '1天', value: '1D' },
  { label: '1周', value: '1W' }
];

const chartTypeOptions = [
  { label: 'K线图', value: 'candlestick' },
  { label: '线形图', value: 'line' },
  { label: '面积图', value: 'area' }
];

// 计算属性
const chartHeight = computed(() => isFullscreen.value ? '80vh' : '50vh');

const chartOptions = computed(() => ({
  watermark: {
    visible: true,
    fontSize: 18,
    horzAlign: 'center',
    vertAlign: 'center',
    color: theme.value === 'dark' ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)',
    text: `${props.instrument} - ${selectedPeriod.value}`,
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

const priceChangeClass = computed(() => {
  if (priceChangePercent.value > 0) return 'text-green-500';
  if (priceChangePercent.value < 0) return 'text-red-500';
  return '';
});

// 方法
const handleClose = () => {
  visible.value = false;
  emit('close');
};

const handlePeriodChange = () => {
  loadKlineData();
};

const toggleTheme = () => {
  theme.value = theme.value === 'light' ? 'dark' : 'light';
};

const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value;
  // 延迟调整图表大小
  nextTick(() => {
    if (chartRef.value) {
      chartRef.value.resizeChart();
    }
  });
};

const refreshData = () => {
  loadKlineData();
};

const getCurrentPrice = (): number => {
  if (!currentPrice.value) return 0;
  if ('close' in currentPrice.value) return currentPrice.value.close;
  if ('value' in currentPrice.value) return currentPrice.value.value;
  return 0;
};

const formatPrice = (price: number): string => {
  if (price === 0) return '--';
  return price.toFixed(6);
};

// 生成模拟K线数据
const generateMockData = (count: number = 100): CandlestickData[] => {
  const data: CandlestickData[] = [];
  const baseTime = Math.floor(Date.now() / 1000) - count * 3600; // 1小时间隔
  let lastClose = Math.random() * 50000 + 30000; // 基础价格

  for (let i = 0; i < count; i++) {
    const time = baseTime + i * 3600;
    const open = lastClose + (Math.random() - 0.5) * 1000;
    const volatility = Math.random() * 2000 + 500;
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

// 转换为线形数据
const convertToLineData = (candleData: CandlestickData[]): LineData[] => {
  return candleData.map(item => ({
    time: item.time,
    value: item.close
  }));
};

// 加载K线数据
const loadKlineData = async () => {
  if (!props.instrument) return;
  
  isLoading.value = true;
  connectionStatus.value = 'connecting';
  
  try {
    console.log(`📊 加载 ${props.instrument} K线数据, 周期: ${selectedPeriod.value}`);
    
    // 尝试从API加载真实数据
    try {
      const response = await getKlineData({
        exchange: props.exchange,
        symbol: props.instrument,
        timeframe: selectedPeriod.value,
        limit: 100
      });
      
      if (response.data && response.data.length > 0) {
        const apiData = response.data.map((item: any) => ({
          time: Math.floor(new Date(item.timestamp).getTime() / 1000),
          open: Number(item.open),
          high: Number(item.high),
          low: Number(item.low),
          close: Number(item.close)
        }));
        
        if (chartType.value === 'candlestick') {
          chartData.value = apiData;
        } else {
          chartData.value = convertToLineData(apiData);
        }
        
        connectionStatus.value = 'connected';
        message.success('K线数据加载成功');
        
        // 设置当前价格和变化
        if (apiData.length > 0) {
          const latest = apiData[apiData.length - 1];
          const previous = apiData[apiData.length - 2];
          currentPrice.value = latest;
          
          if (previous) {
            priceChangePercent.value = ((latest.close - previous.close) / previous.close) * 100;
          }
        }
        
        return;
      }
    } catch (error) {
      console.warn('API数据加载失败，使用模拟数据:', error);
    }
    
    // 使用模拟数据
    const mockData = generateMockData(100);
    
    if (chartType.value === 'candlestick') {
      chartData.value = mockData;
    } else {
      chartData.value = convertToLineData(mockData);
    }
    
    connectionStatus.value = 'connected';
    message.info('使用模拟K线数据');
    
    // 设置当前价格和变化
    if (mockData.length > 0) {
      const latest = mockData[mockData.length - 1];
      const previous = mockData[mockData.length - 2];
      currentPrice.value = latest;
      
      if (previous) {
        priceChangePercent.value = ((latest.close - previous.close) / previous.close) * 100;
      }
    }
    
  } catch (error) {
    console.error('加载K线数据失败:', error);
    message.error('K线数据加载失败');
    connectionStatus.value = 'disconnected';
  } finally {
    isLoading.value = false;
  }
};

// 图表事件处理
const onChartReady = (chart: IChartApi) => {
  console.log('🎯 K线图表就绪:', chart);
};

const onChartClick = (event: any) => {
  console.log('🖱️ K线图表点击:', event);
};

const onCrosshairMove = (event: any) => {
  if (event.seriesPrices && event.seriesPrices.size > 0) {
    const prices = Array.from(event.seriesPrices.values())[0];
    currentPrice.value = prices || null;
  }
};

const onTimeRangeChanged = (timeRange: any) => {
  console.log('📅 时间范围变化:', timeRange);
};

// 监听图表类型变化
watch(chartType, () => {
  if (chartData.value.length > 0) {
    loadKlineData();
  }
});

// 监听弹窗显示状态
watch(visible, (newVisible) => {
  if (newVisible && props.instrument) {
    nextTick(() => {
      loadKlineData();
    });
  }
});

// 组件挂载时
onMounted(() => {
  if (visible.value && props.instrument) {
    loadKlineData();
  }
});
</script>

<style scoped>
.kline-modal-container {
  display: flex;
  flex-direction: column;
  height: 70vh;
  gap: 12px;
}

.control-panel {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: var(--n-color-modal);
  border: 1px solid var(--n-border-color);
  border-radius: 8px;
  flex-shrink: 0;
}

.control-left,
.control-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.chart-container {
  flex: 1;
  border: 1px solid var(--n-border-color);
  border-radius: 8px;
  overflow: hidden;
  position: relative;
  min-height: 400px;
}

.chart-container.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 9999;
  border-radius: 0;
}

.loading-container,
.empty-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
}

.loading-text {
  color: var(--n-text-color-2);
  font-size: 14px;
}

.empty-content {
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.empty-icon {
  font-size: 64px;
  color: var(--n-text-color-3);
  margin-bottom: 8px;
}

.empty-title {
  color: var(--n-text-color-1);
  font-size: 18px;
  font-weight: 600;
  margin: 0;
}

.empty-desc {
  color: var(--n-text-color-2);
  font-size: 14px;
  margin: 0;
}

.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 16px;
  background: var(--n-color-modal);
  border: 1px solid var(--n-border-color);
  border-radius: 8px;
  flex-shrink: 0;
  font-size: 12px;
}

.status-left,
.status-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.price-info {
  display: flex;
  align-items: center;
  gap: 6px;
}

.price-value {
  font-weight: 600;
  font-family: monospace;
}

.price-change {
  font-size: 11px;
  font-weight: 500;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .kline-modal-container {
    height: 60vh;
  }
  
  .control-panel {
    flex-direction: column;
    gap: 8px;
    align-items: stretch;
  }
  
  .control-left,
  .control-right {
    justify-content: center;
  }
  
  .status-bar {
    flex-direction: column;
    gap: 6px;
    align-items: stretch;
  }
  
  .status-left,
  .status-right {
    justify-content: center;
  }
}
</style>