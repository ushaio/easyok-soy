<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from 'vue';
import { KLineChart } from './core/KLineChart.ts';
import { getThemeStyles, THEME_PRESETS } from './themes/index.ts';
import type {
  KLineData,
  ChartConfig,
  ChartStyles,
  CrosshairInfo,
  ChartEventType,
  ChartEventHandler,
  ExportOptions,
  ThemeType,
  DragType,
  Point
} from './types/index.ts';

/**
 * Vue K线图组件属性
 */
interface Props {
  /** K线数据 */
  data?: KLineData[];
  /** 图表配置 */
  config?: Partial<ChartConfig>;
  /** 图表样式 */
  styles?: Partial<ChartStyles>;
  /** 主题名称 */
  theme?: string;
  /** 主题类型 */
  themeType?: ThemeType;
  /** 图表宽度 */
  width?: number;
  /** 图表高度 */
  height?: number;
  /** 是否自动调整大小 */
  autoResize?: boolean;
  /** 是否显示加载状态 */
  loading?: boolean;
  /** 错误信息 */
  error?: string;
}

/**
 * Vue K线图组件事件
 */
interface Emits {
  /** 十字线变化事件 */
  crosshairChange: [info: CrosshairInfo];
  /** 图表点击事件 */
  chartClick: [event: MouseEvent, info?: CrosshairInfo];
  /** 图表双击事件 */
  chartDoubleClick: [event: MouseEvent];
  /** 图表右键事件 */
  chartContextMenu: [event: MouseEvent, info?: CrosshairInfo];
  /** 图表缩放事件 */
  chartZoom: [scale: number];
  /** 图表移动事件 */
  chartMove: [offset: number];
  /** 数据范围变化事件 */
  dataRangeChange: [startIndex: number, endIndex: number];
  /** 图表初始化完成事件 */
  chartReady: [];
  /** 图表销毁事件 */
  chartDestroy: [];
  /** 拖动开始事件 */
  dragStart: [dragType: DragType, point: Point];
  /** 拖动进行事件 */
  dragging: [dragType: DragType, startPoint: Point, currentPoint: Point];
  /** 拖动结束事件 */
  dragEnd: [dragType: DragType];
}

// 定义组件属性和事件
const props = withDefaults(defineProps<Props>(), {
  data: () => [],
  config: () => ({}),
  styles: () => ({}),
  theme: 'light',
  themeType: 'light',
  width: 800,
  height: 600,
  autoResize: true,
  loading: false,
  error: ''
});

const emit = defineEmits<Emits>();

// 响应式变量
const canvasRef = ref<HTMLCanvasElement>();
const containerRef = ref<HTMLDivElement>();
const chartInstance = ref<KLineChart | null>(null);
const isInitialized = ref(false);
const currentCrosshairInfo = ref<CrosshairInfo | null>(null);

// 计算属性
const mergedConfig = computed<ChartConfig>(() => ({
  width: props.width,
  height: props.height,
  paddingLeft: 80,
  paddingRight: 80,
  paddingTop: 20,
  paddingBottom: 60,
  mainHeightRatio: 0.7,
  volumeHeightRatio: 0.25,
  showGrid: true,
  showCrosshair: true,
  showVolume: true,
  yAxisScaleCount: 8,
  xAxisScaleCount: 6,
  candleMinWidth: 3,
  candleMaxWidth: 20,
  candleSpacing: 2,
  ...props.config
}));

const mergedStyles = computed<ChartStyles>(() => {
  const themeStyles = props.theme ? getThemeStyles(props.theme) : getThemeStyles(props.themeType);
  return {
    ...themeStyles,
    ...props.styles
  };
});

// 监听属性变化
watch(
  () => props.data,
  (newData) => {
    if (chartInstance.value && newData) {
      chartInstance.value.setData([...newData]);
      emit('dataRangeChange', 0, newData.length - 1);
    }
  },
  { deep: true }
);

watch(
  () => mergedConfig.value,
  (newConfig) => {
    if (chartInstance.value) {
      chartInstance.value.setConfig(newConfig);
    }
  },
  { deep: true }
);

watch(
  () => mergedStyles.value,
  (newStyles) => {
    if (chartInstance.value) {
      chartInstance.value.setStyles(newStyles);
    }
  },
  { deep: true }
);

watch(
  [() => props.width, () => props.height],
  ([newWidth, newHeight]) => {
    if (chartInstance.value && newWidth && newHeight) {
      chartInstance.value.resize(newWidth, newHeight);
    }
  }
);

// 初始化图表
const initChart = async () => {
  if (!canvasRef.value) {
    console.error('Canvas元素未找到');
    return;
  }

  try {
    // 创建图表实例
    chartInstance.value = new KLineChart(
      canvasRef.value,
      mergedConfig.value,
      mergedStyles.value
    );

    // 绑定事件监听器
    bindChartEvents();

    // 设置数据
    if (props.data && props.data.length > 0) {
      chartInstance.value.setData([...props.data]);
    }

    isInitialized.value = true;
    emit('chartReady');

    console.log('K线图表初始化成功');
  } catch (error) {
    console.error('K线图表初始化失败:', error);
  }
};

// 绑定图表事件
const bindChartEvents = () => {
  if (!chartInstance.value) return;

  // 鼠标移动事件 - 用于十字线
  chartInstance.value.addEventListener('mousemove', (event: MouseEvent) => {
    const info = chartInstance.value!.getCrosshairInfo();
    currentCrosshairInfo.value = info;
    emit('crosshairChange', info);
  });

  // 点击事件
  chartInstance.value.addEventListener('click', (event: MouseEvent, info?: CrosshairInfo) => {
    emit('chartClick', event, info);
  });

  // 双击事件
  chartInstance.value.addEventListener('dblclick', (event: MouseEvent) => {
    emit('chartDoubleClick', event);
  });

  // 右键事件
  chartInstance.value.addEventListener('contextmenu', (event: MouseEvent, info?: CrosshairInfo) => {
    emit('chartContextMenu', event, info);
  });

  // 拖动事件
  chartInstance.value.addEventListener('dragstart', (dragType: DragType, point: Point) => {
    emit('dragStart', dragType, point);
  });

  chartInstance.value.addEventListener('dragging', (dragType: DragType, startPoint: Point, currentPoint: Point) => {
    emit('dragging', dragType, startPoint, currentPoint);
  });

  chartInstance.value.addEventListener('dragend', (dragType: DragType) => {
    emit('dragEnd', dragType);
  });

  // 滚轮事件 - 用于缩放
  chartInstance.value.addEventListener('wheel', (event: MouseEvent) => {
    const zoomState = (chartInstance.value as any).state?.zoomState;
    if (zoomState) {
      emit('chartZoom', zoomState.currentScale);
    }
  });
};

// 窗口大小调整处理
const handleResize = () => {
  if (!props.autoResize || !chartInstance.value || !containerRef.value) return;

  const rect = containerRef.value.getBoundingClientRect();
  chartInstance.value.resize(rect.width, rect.height);
};

// ResizeObserver监听容器大小变化
let resizeObserver: ResizeObserver | null = null;

const setupResizeObserver = () => {
  if (!props.autoResize || !containerRef.value) return;

  resizeObserver = new ResizeObserver((entries) => {
    for (const entry of entries) {
      const { width, height } = entry.contentRect;
      if (chartInstance.value && width > 0 && height > 0) {
        chartInstance.value.resize(width, height);
      }
    }
  });

  resizeObserver.observe(containerRef.value);
};

// 组件暴露的方法
const setData = (data: KLineData[]) => {
  if (chartInstance.value) {
    chartInstance.value.setData(data);
    emit('dataRangeChange', 0, data.length - 1);
  }
};

const updateData = (data: KLineData[]) => {
  if (chartInstance.value) {
    chartInstance.value.updateData(data);
  }
};

const appendData = (data: KLineData | KLineData[]) => {
  if (chartInstance.value) {
    chartInstance.value.appendData(data);
  }
};

const zoom = (scale: number) => {
  if (chartInstance.value) {
    chartInstance.value.zoom(scale);
    emit('chartZoom', scale);
  }
};

const move = (offset: number) => {
  if (chartInstance.value) {
    chartInstance.value.move(offset);
    emit('chartMove', offset);
  }
};

const resetView = () => {
  if (chartInstance.value) {
    chartInstance.value.resetView();
  }
};

const exportImage = (options?: ExportOptions): string | null => {
  if (chartInstance.value) {
    return chartInstance.value.exportImage(options);
  }
  return null;
};

const getCrosshairInfo = (): CrosshairInfo | null => {
  if (chartInstance.value) {
    return chartInstance.value.getCrosshairInfo();
  }
  return null;
};

// 生命周期钩子
onMounted(async () => {
  await nextTick();
  await initChart();
  
  if (props.autoResize) {
    setupResizeObserver();
    window.addEventListener('resize', handleResize);
  }
});

onUnmounted(() => {
  if (chartInstance.value) {
    chartInstance.value.destroy();
    chartInstance.value = null;
  }

  if (resizeObserver) {
    resizeObserver.disconnect();
    resizeObserver = null;
  }

  if (props.autoResize) {
    window.removeEventListener('resize', handleResize);
  }

  emit('chartDestroy');
});

// 暴露给父组件的方法和属性
defineExpose({
  // 图表实例
  chart: chartInstance,
  
  // 方法
  setData,
  updateData,
  appendData,
  zoom,
  move,
  resetView,
  exportImage,
  getCrosshairInfo,
  
  // 状态
  isInitialized,
  currentCrosshairInfo
});
</script>

<template>
  <div 
    ref="containerRef" 
    class="k-line-chart-container"
    :style="{
      width: autoResize ? '100%' : `${width}px`,
      height: autoResize ? '100%' : `${height}px`,
      position: 'relative'
    }"
  >
    <!-- 加载状态 -->
    <div 
      v-if="loading" 
      class="chart-loading"
      :style="{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 10,
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 16px',
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        borderRadius: '6px',
        fontSize: '14px'
      }"
    >
      <div class="loading-spinner"></div>
      <span>加载中...</span>
    </div>

    <!-- 错误状态 -->
    <div 
      v-if="error" 
      class="chart-error"
      :style="{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        zIndex: 10,
        padding: '16px',
        backgroundColor: '#fee2e2',
        color: '#dc2626',
        border: '1px solid #fecaca',
        borderRadius: '6px',
        fontSize: '14px',
        textAlign: 'center'
      }"
    >
      <div style="margin-bottom: 8px; font-weight: 600;">图表加载失败</div>
      <div>{{ error }}</div>
    </div>

    <!-- Canvas画布 -->
    <canvas
      ref="canvasRef"
      class="k-line-canvas"
      :style="{
        display: loading || error ? 'none' : 'block',
        cursor: 'crosshair'
      }"
    />

    <!-- 十字线信息面板 -->
    <div 
      v-if="currentCrosshairInfo?.visible && currentCrosshairInfo.data"
      class="crosshair-info-panel"
      :style="{
        position: 'absolute',
        top: '10px',
        left: '10px',
        zIndex: 5,
        padding: '8px 12px',
        backgroundColor: 'rgba(0, 0, 0, 0.85)',
        color: 'white',
        borderRadius: '4px',
        fontSize: '12px',
        lineHeight: '1.4',
        minWidth: '200px'
      }"
    >
      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
        <span>时间:</span>
        <span>{{ new Date(currentCrosshairInfo.data.timestamp).toLocaleString() }}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
        <span>开盘:</span>
        <span>{{ currentCrosshairInfo.data.open.toFixed(2) }}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
        <span>最高:</span>
        <span style="color: #00BF63;">{{ currentCrosshairInfo.data.high.toFixed(2) }}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
        <span>最低:</span>
        <span style="color: #FF4757;">{{ currentCrosshairInfo.data.low.toFixed(2) }}</span>
      </div>
      <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
        <span>收盘:</span>
        <span>{{ currentCrosshairInfo.data.close.toFixed(2) }}</span>
      </div>
      <div style="display: flex; justify-content: space-between;">
        <span>成交量:</span>
        <span>{{ currentCrosshairInfo.data.volume.toLocaleString() }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.k-line-chart-container {
  overflow: hidden;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.k-line-canvas {
  width: 100%;
  height: 100%;
  display: block;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid transparent;
  border-top: 2px solid currentColor;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.crosshair-info-panel {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  backdrop-filter: blur(4px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .crosshair-info-panel {
    font-size: 11px !important;
    padding: 6px 10px !important;
    min-width: 160px !important;
  }
}

@media (max-width: 480px) {
  .crosshair-info-panel {
    font-size: 10px !important;
    padding: 4px 8px !important;
    min-width: 140px !important;
  }
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .k-line-chart-container {
    background-color: #1a1a1a;
  }
}
</style>