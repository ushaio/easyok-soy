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
    @after-enter="onModalAfterEnter"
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
            <!-- 加载更多历史数据按钮 -->
            <NButton 
              size="small" 
              :loading="isLoadingHistory"
              :disabled="!hasMoreHistoryData"
              @click="loadMoreHistoryData"
              type="info"
            >
              <template #icon>
                <icon-ic-round-refresh />
              </template>
              {{ isLoadingHistory ? '加载中' : hasMoreHistoryData ? '加载更多' : '无更多数据' }}
            </NButton>
            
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
            <NTag v-if="isLoadingHistory" size="tiny" type="info">
              <template #icon>
                <icon-ic-round-refresh class="animate-spin" />
              </template>
              加载历史数据
            </NTag>
            <NTag v-if="!hasMoreHistoryData && chartData.length > 0" size="tiny" type="warning">
              已到达历史边界
            </NTag>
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
import { getKlineData, convertKlineDataToChartFormat } from '@/api/kline';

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
const selectedPeriod = ref('1h');
const chartType = ref<'candlestick' | 'line' | 'area' | 'histogram'>('candlestick');
const theme = ref<'light' | 'dark'>('light');
const chartData = ref<CandlestickData[] | LineData[]>([]);
const currentPrice = ref<CandlestickData | LineData | null>(null);
const priceChangePercent = ref<number>(0);

// 历史数据加载状态
const isLoadingHistory = ref(false);
const hasMoreHistoryData = ref(true);
const oldestTimestamp = ref<number>(0);
const isScrollLoading = ref(false);

// 配置选项
const periodOptions = [
  { label: '1分钟', value: '1m' },
  { label: '3分钟', value: '3m' },
  { label: '5分钟', value: '5m' },
  { label: '15分钟', value: '15m' },
  { label: '30分钟', value: '30m' },
  { label: '1小时', value: '1h' },
  { label: '2小时', value: '2h' },
  { label: '4小时', value: '4h' },
  { label: '6小时', value: '6h' },
  { label: '8小时', value: '8h' },
  { label: '12小时', value: '12h' },
  { label: '1天', value: '1d' },
  { label: '3天', value: '3d' },
  { label: '1周', value: '1w' },
  { label: '1月', value: '1M' }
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

// 模态框完全显示后的回调
const onModalAfterEnter = () => {
  console.log('🎭 模态框显示完成');
  // 延迟调整图表尺寸，确保DOM完全渲染
  setTimeout(() => {
    if (chartRef.value && chartRef.value.resizeChart) {
      chartRef.value.resizeChart();
      console.log('🔄 模态框显示后调整图表尺寸');
    }
  }, 200);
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

// 标准化时间戳为秒级时间戳
const normalizeTimestamp = (timestamp: number): number => {
  // 如果是毫秒时间戳（13位数字），转换为秒级
  if (timestamp > 9999999999) { // 大于10位数字，认为是毫秒时间戳
    return Math.floor(timestamp / 1000);
  }
  return timestamp;
};

// 加载K线数据
const loadKlineData = async (isLoadMore = false) => {
  if (!props.instrument) return;
  
  if (!isLoadMore) {
    isLoading.value = true;
    connectionStatus.value = 'connecting';
    // 重置历史数据状态
    hasMoreHistoryData.value = true;
    oldestTimestamp.value = 0;
  } else {
    isLoadingHistory.value = true;
    isScrollLoading.value = true;
  }
  
  try {
    console.log(`📊 ${isLoadMore ? '加载更多' : '初始加载'} ${props.instrument} K线数据, 周期: ${selectedPeriod.value}`);
    
    // 构建请求参数
    const requestParams: any = {
      exchange: props.exchange,
      symbol: props.instrument,
      timeframe: selectedPeriod.value,
      limit: 300
    };
    
    // 如果是加载更多历史数据，添加 after 参数
    if (isLoadMore && oldestTimestamp.value > 0) {
      // OKX: after 参数表示获取此时间戳之前（更旧的数据）
      requestParams.after = String(oldestTimestamp.value);
      console.log('🔄 请求更早数据，after参数:', oldestTimestamp.value);
    }
    
    // 调用真实API
    const response = await getKlineData(requestParams);
    
    if (response.data && Array.isArray(response.data) && response.data.length > 0) {
      console.log(`📈 API返回${isLoadMore ? '历史' : ''}数据:`, response.data.length, '条');
      
      // 转换K线数据格式
      const convertedData = convertKlineDataToChartFormat(response.data);
      console.log('🔄 转换后的数据:', convertedData.length, '条');
      
      if (convertedData.length > 0) {
        // 根据图表类型设置数据
        const newChartData = convertedData.map(item => {
          const normalizedTime = normalizeTimestamp(item.timestamp);
          return chartType.value === 'candlestick' 
            ? {
                time: normalizedTime,
                open: item.open,
                high: item.high,
                low: item.low,
                close: item.close
              }
            : {
                time: normalizedTime,
                value: item.close
              };
        });
        
        if (isLoadMore) {
          // 合并历史数据（添加到前面）
          const existingData = [...chartData.value];
          const mergedData = [...newChartData, ...existingData]
            .filter((item, index, array) => 
              // 去重：确保同一时间戳只有一个数据点
              array.findIndex(x => x.time === item.time) === index
            )
            .sort((a, b) => a.time - b.time); // 确保时间升序
          
          chartData.value = mergedData;
          console.log(`📈 历史数据已合并，总数据: ${mergedData.length} 条`);
        } else {
          // 初次加载，直接设置数据
          chartData.value = newChartData;
        }
        
        // 更新最早时间戳
        const timestamps = newChartData.map(item => item.time);
        const earliestTime = Math.min(...timestamps);
        if (!isLoadMore || earliestTime < oldestTimestamp.value || oldestTimestamp.value === 0) {
          oldestTimestamp.value = earliestTime;
          console.log('📅 更新最早时间戳:', oldestTimestamp.value);
        }
        
        // 检查是否还有更多历史数据
        if (response.data.length < requestParams.limit) {
          hasMoreHistoryData.value = false;
          console.log('📋 已到达历史数据边界');
        }
        
        connectionStatus.value = 'connected';
        
        if (!isLoadMore) {
          message.success(`成功加载 ${convertedData.length} 条K线数据`);
          
          // 设置当前价格和变化（仅初次加载时）
          if (convertedData.length > 0) {
            const latest = convertedData[convertedData.length - 1];
            const previous = convertedData[convertedData.length - 2];
            
            if (chartType.value === 'candlestick') {
              currentPrice.value = {
                time: normalizeTimestamp(latest.timestamp),
                open: latest.open,
                high: latest.high,
                low: latest.low,
                close: latest.close
              };
            } else {
              currentPrice.value = {
                time: normalizeTimestamp(latest.timestamp),
                value: latest.close
              };
            }
            
            if (previous) {
              priceChangePercent.value = ((latest.close - previous.close) / previous.close) * 100;
            }
          }
        } else {
          message.info(`加载了 ${newChartData.length} 条历史数据`);
        }
        
        return;
      }
    }
    
    // 如果没有数据
    if (isLoadMore) {
      hasMoreHistoryData.value = false;
      message.info('没有更多历史数据');
    } else {
      console.warn('⚠️ API未返回有效数据，原始响应:', response);
      message.warning('暂无K线数据');
      connectionStatus.value = 'disconnected';
    }
    
  } catch (error) {
    console.error(`❌ ${isLoadMore ? '加载历史' : '加载'}K线数据失败:`, error);
    const errorMessage = `${isLoadMore ? '历史数据' : 'K线数据'}加载失败: ${error instanceof Error ? error.message : '未知错误'}`;
    message.error(errorMessage);
    
    if (isLoadMore) {
      hasMoreHistoryData.value = false;
    } else {
      connectionStatus.value = 'disconnected';
    }
  } finally {
    if (!isLoadMore) {
      isLoading.value = false;
    } else {
      isLoadingHistory.value = false;
      isScrollLoading.value = false;
    }
  }
};

// 图表事件处理
const onChartReady = (chart: IChartApi) => {
  console.log('🎯 K线图表就绪:', chart);
  // 图表就绪后，确保尺寸正确
  setTimeout(() => {
    if (chartRef.value && chartRef.value.resizeChart) {
      chartRef.value.resizeChart();
      console.log('📏 图表就绪后调整尺寸');
    }
  }, 50);
};

const onChartClick = (event: any) => {
  console.log('🖱️ K线图表点击:', event);
};

const onCrosshairMove = (event: any) => {
  if (event.seriesData && event.seriesData.size > 0) {
    const prices = Array.from(event.seriesData.values())[0];
    currentPrice.value = prices || null;
  }
};

// 加载更多历史数据
const loadMoreHistoryData = async () => {
  if (!hasMoreHistoryData.value || isLoadingHistory.value || oldestTimestamp.value === 0) {
    return;
  }
  
  console.log('⏳ 开始加载更多历史数据...');
  await loadKlineData(true);
};

const onTimeRangeChanged = (timeRange: any) => {
  console.log('📅 时间范围变化:', timeRange);
  
  if (!timeRange || !hasMoreHistoryData.value || isLoadingHistory.value) {
    return;
  }
  
  // 检查用户是否滚动到了接近数据的左边界（历史数据边界）
  if (timeRange.from && oldestTimestamp.value > 0) {
    const fromTime = typeof timeRange.from === 'number' ? timeRange.from : new Date(timeRange.from).getTime() / 1000;
    const threshold = oldestTimestamp.value + (oldestTimestamp.value * 0.1); // 10%的阈值
    
    console.log('🔍 边界检测:', {
      fromTime,
      oldestTimestamp: oldestTimestamp.value,
      threshold,
      shouldLoad: fromTime <= threshold
    });
    
    if (fromTime <= threshold) {
      console.log('🔄 触发历史数据加载条件');
      // 防抖：避免频繁触发
      if (!isScrollLoading.value) {
        loadMoreHistoryData();
      }
    }
  }
};

// 转换图表数据格式
const convertChartData = () => {
  if (!chartData.value || chartData.value.length === 0) return;

  const currentData = [...chartData.value];
  
  if (chartType.value === 'candlestick') {
    // 如果当前数据不是K线格式，需要重新加载数据
    if (!('open' in currentData[0])) {
      console.log('🔄 切换到K线图，需要重新加载数据');
      loadKlineData();
      return;
    }
  } else {
    // 转换为线形/面积图数据格式
    const lineData = currentData.map(item => {
      if ('close' in item) {
        // 从K线数据转换
        return {
          time: item.time,
          value: item.close
        };
      } else if ('value' in item) {
        // 已经是线形数据格式
        return item;
      }
      return item;
    });
    
    chartData.value = lineData;
    console.log(`📊 已转换为${chartType.value}格式数据:`, lineData.length, '条');
  }
};

// 监听图表类型变化
watch(chartType, () => {
  console.log('📊 图表类型切换到:', chartType.value);
  convertChartData();
});

// 监听弹窗显示状态
watch(visible, (newVisible) => {
  if (newVisible && props.instrument) {
    nextTick(() => {
      loadKlineData();
      // 确保图表尺寸正确
      setTimeout(() => {
        if (chartRef.value && chartRef.value.resizeChart) {
          chartRef.value.resizeChart();
          console.log('🔄 重新调整图表尺寸');
        }
      }, 100);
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

.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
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