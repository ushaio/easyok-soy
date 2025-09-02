<template>
  <!-- K线图表组件 -->
  <div class="kline-chart-wrapper">
    <div 
      :id="containerId" 
      class="kline-chart-container" 
      :class="{ 'chart-loading': loading }"
    ></div>
    
    <!-- 加载状态 -->
    <div v-if="loading" class="chart-loading-overlay">
      <div class="loading-spinner"></div>
      <div class="loading-text">{{ loadingText }}</div>
    </div>
    
    <!-- 错误状态 -->
    <div v-if="error" class="chart-error-overlay">
      <div class="error-icon">⚠️</div>
      <div class="error-text">{{ error }}</div>
      <button v-if="showRetry" @click="retry" class="retry-button">重试</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { init, dispose, registerIndicator } from '@/components/klinechart-source';
import { getStyles } from '@/components/klinechart-source/extension/styles';
import vwap from '@/components/klinechart-source/extension/indicator/vwap';
import { saveToStorage, loadFromStorage } from '@/utils/myKLineChartsUtil';

// 定义组件名
defineOptions({
  name: 'KLineChart'
});

// 持久化存储键
const STYLE_STORAGE_KEYS = {
  CHART_TYPE: 'kline_chartType',
  SHOW_GRID: 'kline_showGrid',
  SHOW_CROSSHAIR: 'kline_showCrosshair'
};

// 定义Props接口
interface Props {
  // 基础配置
  width?: string | number;
  height?: string | number;
  containerId?: string;
  
  // 交易对信息
  symbol?: string;
  pricePrecision?: number;
  volumePrecision?: number;
  
  // 时间周期
  period?: {
    type: string;
    span: number;
  };
  
  // 图表样式配置
  chartType?: string;
  showGrid?: boolean;
  showCrosshair?: boolean;
  
  // 数据加载器
  dataLoader?: any;
  
  // 主题配置
  theme?: 'light' | 'dark';
  
  // 状态
  loading?: boolean;
  loadingText?: string;
  error?: string;
  showRetry?: boolean;
  
  // 图表配置
  chartOptions?: any;
  
  // 持久化配置
  enableStylePersistence?: boolean; // 是否启用样式持久化
}

// 定义Props默认值
const props = withDefaults(defineProps<Props>(), {
  width: '100%',
  height: '100%',
  containerId: () => `kline-chart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
  symbol: 'BTC-USDT',
  pricePrecision: 2,
  volumePrecision: 0,
  period: () => ({ type: 'day', span: 1 }),
  chartType: 'candle_solid',
  showGrid: true,
  showCrosshair: true,
  theme: 'light',
  loading: false,
  loadingText: '加载中...',
  error: '',
  showRetry: true,
  chartOptions: () => ({}),
  enableStylePersistence: true
});

// 定义Events
const emit = defineEmits<{
  'chart-ready': [chartInstance: any];
  'chart-error': [error: string];
  'chart-destroyed': [];
  'data-loaded': [data: any[]];
  'period-changed': [period: { type: string; span: number }];
  'symbol-changed': [symbol: string];
  'retry': [];
}>();

//  ===== 样式持久化功能 =====

// 保存图表样式到持久化存储
const saveStyleToStorage = (key: string, value: any) => {
  if (props.enableStylePersistence) {
    saveToStorage(key, value);
  }
};

// 从持久化存储加载图表样式
const loadStyleFromStorage = <T>(key: string, defaultValue: T): T => {
  return props.enableStylePersistence ? loadFromStorage(key, defaultValue) : defaultValue;
};

// 加载所有持久化的样式设置
const loadPersistedStyles = () => {
  if (!props.enableStylePersistence) return null;
  
  return {
    chartType: loadStyleFromStorage(STYLE_STORAGE_KEYS.CHART_TYPE, props.chartType),
    showGrid: loadStyleFromStorage(STYLE_STORAGE_KEYS.SHOW_GRID, props.showGrid),
    showCrosshair: loadStyleFromStorage(STYLE_STORAGE_KEYS.SHOW_CROSSHAIR, props.showCrosshair)
  };
};

// 清除样式持久化数据
const clearStylePersistence = () => {
  if (props.enableStylePersistence) {
    Object.values(STYLE_STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }
};

//  ===== 原有功能继续 =====

// 响应式数据
const chartInstance = ref<any>(null);
const containerRef = ref<HTMLElement>();

// 初始化图表
const initChart = async () => {
  try {
    // 先注册自定义指标
    registerIndicator(vwap);
    
    const container = document.getElementById(props.containerId);
    if (!container) {
      throw new Error('找不到图表容器');
    }

    // 清理旧图表
    if (chartInstance.value) {
      dispose(container);
    }

    // 设置容器尺寸
    container.style.width = typeof props.width === 'number' ? `${props.width}px` : props.width;
    container.style.height = typeof props.height === 'number' ? `${props.height}px` : props.height;

    // 合并图表配置
    const defaultOptions = {
      locale: 'zh-CN',
      timezone: 'Asia/Shanghai',
      styles: {
        grid: {
          show: props.showGrid,
          horizontal: {
            show: props.showGrid,
            size: 1,
            color: props.theme === 'dark' ? '#3a3a3a' : '#e5e5e5',
            style: 'dashed'
          },
          vertical: {
            show: props.showGrid,
            size: 1,
            color: props.theme === 'dark' ? '#3a3a3a' : '#e5e5e5',
            style: 'dashed'
          }
        },
        crosshair: {
          show: props.showCrosshair,
          horizontal: { show: props.showCrosshair },
          vertical: { show: props.showCrosshair }
        }
        // 注意：不在初始化时设置candle配置，让库使用默认值
      }
    };

    const finalOptions = { ...defaultOptions, ...props.chartOptions };
    const chart = init(container, finalOptions);

    if (!chart) {
      throw new Error('图表初始化失败');
    }

    // 设置交易对信息
    chart.setSymbol({
      ticker: props.symbol,
      pricePrecision: props.pricePrecision,
      volumePrecision: props.volumePrecision
    });

    // 设置时间周期
    chart.setPeriod(props.period);

    // 设置数据加载器
    if (props.dataLoader) {
      chart.setDataLoader(props.dataLoader);
    }

    chartInstance.value = chart;
    
    // 设置初始主题背景颜色
    const backgroundColor = props.theme === 'dark' ? '#1a1a1a' : '#ffffff';
    container.style.backgroundColor = backgroundColor;
    console.log(`🎨 初始化时设置容器背景色: ${backgroundColor}`);
    
    // 图表初始化完成后，如果用户指定了非默认的图表类型，则设置它
    if (props.chartType && props.chartType !== 'candle_solid') {
      setTimeout(() => {
        updateChartType(props.chartType);
      }, 100);
    }
    
    emit('chart-ready', chart);

    console.log('✅ K线图表初始化成功');

  } catch (error) {
    const errorMsg = `图表初始化失败: ${error}`;
    console.error(errorMsg, error);
    emit('chart-error', errorMsg);
  }
};

// 重试功能
const retry = () => {
  emit('retry');
  initChart();
};

// 销毁图表
const destroyChart = () => {
  if (chartInstance.value) {
    const container = document.getElementById(props.containerId);
    if (container) {
      dispose(container);
    }
    chartInstance.value = null;
    emit('chart-destroyed');
  }
};

// 更新图表类型
const updateChartType = (type: string) => {
  if (chartInstance.value) {
    chartInstance.value.setStyles({
      candle: { type }
    });
    
    // 保存到持久化存储
    saveStyleToStorage(STYLE_STORAGE_KEYS.CHART_TYPE, type);
  }
};

// 更新网格显示
const updateGrid = (show: boolean) => {
  if (chartInstance.value) {
    chartInstance.value.setStyles({
      grid: {
        show,
        horizontal: { show },
        vertical: { show }
      }
    });
    
    // 保存到持久化存储
    saveStyleToStorage(STYLE_STORAGE_KEYS.SHOW_GRID, show);
  }
};

// 更新十字线显示
const updateCrosshair = (show: boolean) => {
  if (chartInstance.value) {
    chartInstance.value.setStyles({
      crosshair: {
        show,
        horizontal: { show },
        vertical: { show }
      }
    });
    
    // 保存到持久化存储
    saveStyleToStorage(STYLE_STORAGE_KEYS.SHOW_CROSSHAIR, show);
  }
};

// 更新主题
const updateTheme = (theme: 'light' | 'dark') => {
  console.log(`🎨 KLineChart.updateTheme 被调用: ${theme}`);
  if (chartInstance.value) {
    // 获取源码内置的主题样式
    const themeStyles = getStyles(theme);
    console.log(`🎨 获取到主题样式:`, themeStyles);
    if (themeStyles) {
      chartInstance.value.setStyles(themeStyles);
      console.log(`✅ K线图主题已切换为: ${theme}`);
    } else {
      console.warn(`⚠️ 未找到主题: ${theme}`);
    }
  } else {
    console.warn(`⚠️ chartInstance不存在`);
  }
  
  // 更新容器背景颜色
  const container = document.getElementById(props.containerId);
  if (container) {
    const backgroundColor = theme === 'dark' ? '#1a1a1a' : '#ffffff';
    container.style.backgroundColor = backgroundColor;
    console.log(`🎨 容器背景色已设置为: ${backgroundColor}`);
  }
};

// 创建指标
const createIndicator = (name: string, params?: any, isSubChart?: boolean) => {
  if (chartInstance.value) {
    return chartInstance.value.createIndicator({ name, ...params }, isSubChart);
  }
};

// 移除指标
const removeIndicator = (indicatorId: string) => {
  if (chartInstance.value) {
    return chartInstance.value.removeIndicator(indicatorId);
  }
};

// 调整图表大小
const resize = () => {
  if (chartInstance.value) {
    chartInstance.value.resize();
  }
};

// 获取图表截图
const getChartImage = (type?: string, backgroundColor?: string) => {
  if (chartInstance.value) {
    return chartInstance.value.getChartImage(type, backgroundColor);
  }
};

// 监听属性变化
watch(() => props.chartType, (newType) => {
  updateChartType(newType);
});

watch(() => props.showGrid, (newShow) => {
  updateGrid(newShow);
});

watch(() => props.showCrosshair, (newShow) => {
  updateCrosshair(newShow);
});

watch(() => props.period, (newPeriod) => {
  if (chartInstance.value) {
    chartInstance.value.setPeriod(newPeriod);
    emit('period-changed', newPeriod);
  }
}, { deep: true });

watch(() => props.symbol, (newSymbol) => {
  if (chartInstance.value) {
    chartInstance.value.setSymbol({
      ticker: newSymbol,
      pricePrecision: props.pricePrecision,
      volumePrecision: props.volumePrecision
    });
    emit('symbol-changed', newSymbol);
  }
});

watch(() => props.dataLoader, (newDataLoader) => {
  if (chartInstance.value && newDataLoader) {
    chartInstance.value.setDataLoader(newDataLoader);
  }
});

// 暴露方法给父组件
defineExpose({
  chartInstance: () => chartInstance.value,
  initChart,
  destroyChart,
  updateChartType,
  updateGrid,
  updateCrosshair,
  updateTheme,
  createIndicator,
  removeIndicator,
  resize,
  getChartImage,
  // 样式持久化相关方法
  loadPersistedStyles,
  clearStylePersistence,
  saveStyleToStorage,
  loadStyleFromStorage
});

// 生命周期
onMounted(async () => {
  console.log('🚀 K线图组件开始初始化...');
  
  // 使用nextTick确保DOM完全渲染
  await nextTick();
  
  // 在初始化图表之前，先加载持久化的样式设置
  const persistedStyles = loadPersistedStyles();
  if (persistedStyles) {
    console.log('🎨 加载持久化样式设置:', persistedStyles);
  }
  
  // 额外等待确保CSS布局完成
  setTimeout(async () => {
    await initChart();
    
    // 图表初始化完成后，应用持久化的样式设置
    if (persistedStyles && chartInstance.value) {
      setTimeout(() => {
        if (persistedStyles.chartType !== props.chartType) {
          updateChartType(persistedStyles.chartType);
        }
        if (persistedStyles.showGrid !== props.showGrid) {
          updateGrid(persistedStyles.showGrid);
        }
        if (persistedStyles.showCrosshair !== props.showCrosshair) {
          updateCrosshair(persistedStyles.showCrosshair);
        }
      }, 100);
    }
    
    // 初始化完成后立即进行一次resize确保布局正确
    setTimeout(() => {
      if (chartInstance.value) {
        const container = document.getElementById(props.containerId);
        if (container && container.clientWidth > 0 && container.clientHeight > 0) {
          console.log(`🔧 K线图初始化后调整尺寸: ${container.clientWidth}x${container.clientHeight}`);
          chartInstance.value.resize();
        }
      }
    }, 200);
  }, 100);
});

// 监听主题变化
watch(() => props.theme, (newTheme) => {
  if (newTheme) {
    updateTheme(newTheme);
  }
});

onUnmounted(() => {
  destroyChart();
});
</script>

<style scoped>
.kline-chart-wrapper {
  position: relative;
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: transparent; /* 让K线图内部主题生效 */
  border: 1px solid var(--border-color, #e0e0e0);
  border-radius: 6px;
  overflow: hidden;
}

.kline-chart-container {
  flex: 1;
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 400px;
}

.chart-loading {
  opacity: 0.6;
}

/* 加载状态覆盖层 */
.chart-loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.8);
  z-index: 100;
}

.loading-spinner {
  width: 32px;
  height: 32px;
  border: 3px solid #f3f3f3;
  border-top: 3px solid #1890ff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 12px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.loading-text {
  color: #666;
  font-size: 14px;
}

/* 错误状态覆盖层 */
.chart-error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.9);
  z-index: 100;
}

.error-icon {
  font-size: 32px;
  margin-bottom: 12px;
}

.error-text {
  color: #f5222d;
  font-size: 14px;
  margin-bottom: 16px;
  text-align: center;
  max-width: 300px;
}

.retry-button {
  padding: 8px 16px;
  background: #1890ff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: background-color 0.2s;
}

.retry-button:hover {
  background: #40a9ff;
}

/* 暗色主题 */
:global(.dark) .kline-chart-wrapper {
  background: #1a1a1a;
  border-color: #3a3a3a;
}

:global(.dark) .chart-loading-overlay {
  background: rgba(26, 26, 26, 0.8);
}

:global(.dark) .chart-error-overlay {
  background: rgba(26, 26, 26, 0.9);
}

:global(.dark) .loading-text {
  color: #d9d9d9;
}

:global(.dark) .error-text {
  color: #ff7875;
}

/* 亮色主题 */
:global(.light) .kline-chart-wrapper {
  background: #fafafa;
  border-color: #e0e0e0;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .kline-chart-container {
    min-height: 300px;
  }
  
  .loading-spinner {
    width: 24px;
    height: 24px;
    border-width: 2px;
  }
  
  .error-text {
    font-size: 13px;
    max-width: 250px;
  }
}</style>