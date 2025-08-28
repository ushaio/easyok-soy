<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick, computed } from 'vue';
import { KLineChart } from './core/KLineChart.ts';
import { getThemeStyles, THEME_PRESETS } from './themes/index.ts';
import ContextMenu from './components/ContextMenu.vue';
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
  Point,
  ContextMenuItem,
  ContextMenuContext,
  ContextMenuConfig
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
  /** 右击菜单配置 */
  contextMenu?: ContextMenuConfig;
  /** 右击菜单项（简化配置） */
  contextMenuItems?: ContextMenuItem[];
  /** 十字线面板配置 */
  crosshairPanel?: {
    /** 是否启用智能定位 */
    smartPositioning?: boolean;
    /** 面板显示模式 */
    displayMode?: 'follow' | 'fixed' | 'corner';
    /** 固定位置（当displayMode为fixed时） */
    fixedPosition?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    /** 面板样式 */
    style?: {
      backgroundColor?: string;
      textColor?: string;
      fontSize?: string;
      padding?: string;
      borderRadius?: string;
    };
  };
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
  error: '',
  crosshairPanel: () => ({
    smartPositioning: true,
    displayMode: 'follow',
    fixedPosition: 'top-left',
    style: {
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      textColor: 'white',
      fontSize: '12px',
      padding: '8px 12px',
      borderRadius: '4px'
    }
  })
});

const emit = defineEmits<Emits>();

// 响应式变量
const canvasRef = ref<HTMLCanvasElement>();
const containerRef = ref<HTMLDivElement>();
const chartInstance = ref<KLineChart | null>(null);
const isInitialized = ref(false);
const currentCrosshairInfo = ref<CrosshairInfo | null>(null);

// 右击菜单状态
const contextMenuVisible = ref(false);
const contextMenuPosition = ref<Point>({ x: 0, y: 0 });
const contextMenuContext = ref<ContextMenuContext | null>(null);

// 十字线信息面板状态
const crosshairPanelPosition = ref<Point>({ x: 0, y: 0 });
const crosshairPanelVisible = ref(false);

// 计算属性
const baseConfig = computed(() => ({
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
  showLastPriceLine: true,
  yAxisScaleCount: 8,
  xAxisScaleCount: 6,
  candleMinWidth: 3,
  candleMaxWidth: 20,
  candleSpacing: 2,
  ...props.config
}));

// 右击菜单配置单独计算，不依赖于响应式状态
const staticContextMenuConfig = computed<ContextMenuConfig>(() => {
  if (props.contextMenu) {
    return props.contextMenu;
  }
  
  // 使用默认菜单项或用户提供的菜单项
  const items = props.contextMenuItems || [
    {
      id: 'reset-view',
      label: '重置视图',
      icon: '🔄',
      onClick: (context: any) => {
        if (chartInstance.value) {
          chartInstance.value.resetView();
        }
      }
    },
    {
      id: 'divider-1',
      label: '',
      divider: true
    },
    {
      id: 'export-image',
      label: '导出图片',
      icon: '📷',
      onClick: (context: any) => {
        if (chartInstance.value) {
          const dataUrl = chartInstance.value.exportImage({ format: 'png' });
          const link = document.createElement('a');
          link.download = 'kline-chart.png';
          link.href = dataUrl;
          link.click();
        }
      }
    },
    {
      id: 'copy-price',
      label: '复制当前价格',
      icon: '📋',
      onClick: (context: any) => {
        if (context.candleData) {
          navigator.clipboard.writeText(context.candleData.close.toString());
        }
      }
    },
    {
      id: 'divider-2',
      label: '',
      divider: true
    },
    {
      id: 'toggle-grid',
      label: '切换网格',
      icon: '⚙️',
      onClick: (context: any) => {
        if (chartInstance.value) {
          const currentConfig = chartInstance.value.getConfig();
          chartInstance.value.setConfig({ showGrid: !currentConfig.showGrid });
        }
      }
    }
  ];
  
  return {
    enabled: true,
    items
  };
});

// 最终合并的配置
const mergedConfig = computed<ChartConfig>(() => ({
  ...baseConfig.value,
  contextMenu: staticContextMenuConfig.value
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

// 监听配置变化（排除contextMenu，避免循环更新）
watch(
  () => baseConfig.value,
  (newConfig) => {
    if (chartInstance.value) {
      // 只更新基础配置，不更新contextMenu
      const configToUpdate = { ...newConfig, contextMenu: staticContextMenuConfig.value };
      chartInstance.value.setConfig(configToUpdate);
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
    
    // 更新十字线面板位置
    if (info.visible && info.data) {
      updateCrosshairPanelPosition(event);
      crosshairPanelVisible.value = true;
    } else {
      crosshairPanelVisible.value = false;
    }
    
    emit('crosshairChange', info);
  });

  // 鼠标离开事件 - 隐藏十字线面板
  chartInstance.value.addEventListener('mouseleave', () => {
    crosshairPanelVisible.value = false;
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
  chartInstance.value.addEventListener('contextmenu', (event: MouseEvent, context?: ContextMenuContext) => {
    // 如果菜单配置存在且启用，显示右击菜单
    if (staticContextMenuConfig.value.enabled) {
      const rect = canvasRef.value!.getBoundingClientRect();
      contextMenuPosition.value = {
        x: event.clientX,
        y: event.clientY
      };
      contextMenuContext.value = context || null;
      contextMenuVisible.value = true;
    }
    
    // 继续发出原有的事件
    emit('chartContextMenu', event, context);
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

  // 不需要再次调用setContextMenu，因为mergedConfig中已经包含了
  // if (mergedContextMenuConfig.value) {
  //   chartInstance.value.setContextMenu(mergedContextMenuConfig.value);
  // }
};

// 右击菜单事件处理
const handleSimpleMenuClick = (item: ContextMenuItem) => {
  if (item.disabled || item.divider) return;
  
  // 执行菜单项的点击处理
  if (item.onClick) {
    item.onClick(contextMenuContext.value || {} as ContextMenuContext);
  }
  
  // 关闭菜单
  contextMenuVisible.value = false;
};

const handleContextMenuItemClick = (item: ContextMenuItem) => {
  contextMenuVisible.value = false;
  // 菜单项的onClick已经在定义时处理
};

const handleContextMenuClose = () => {
  contextMenuVisible.value = false;
  contextMenuContext.value = null;
};

// 智能定位十字线信息面板
const updateCrosshairPanelPosition = (event: MouseEvent) => {
  if (!containerRef.value) return;

  const containerRect = containerRef.value.getBoundingClientRect();
  const panelWidth = 220; // 面板宽度
  const panelHeight = 160; // 面板高度
  const margin = 10; // 边距

  // 鼠标相对于容器的位置
  const mouseX = event.clientX - containerRect.left;
  const mouseY = event.clientY - containerRect.top;

  // 容器尺寸
  const containerWidth = containerRect.width;
  const containerHeight = containerRect.height;

  let x = 0;
  let y = 0;

  // 根据显示模式确定位置
  switch (props.crosshairPanel?.displayMode) {
    case 'fixed':
      // 固定位置模式
      switch (props.crosshairPanel?.fixedPosition) {
        case 'top-right':
          x = containerWidth - panelWidth - margin;
          y = margin;
          break;
        case 'bottom-left':
          x = margin;
          y = containerHeight - panelHeight - margin;
          break;
        case 'bottom-right':
          x = containerWidth - panelWidth - margin;
          y = containerHeight - panelHeight - margin;
          break;
        default: // top-left
          x = margin;
          y = margin;
      }
      break;

    case 'corner':
      // 角落模式 - 根据鼠标位置选择最近的角落
      const isLeft = mouseX < containerWidth / 2;
      const isTop = mouseY < containerHeight / 2;
      
      if (isTop && isLeft) {
        x = margin;
        y = margin;
      } else if (isTop && !isLeft) {
        x = containerWidth - panelWidth - margin;
        y = margin;
      } else if (!isTop && isLeft) {
        x = margin;
        y = containerHeight - panelHeight - margin;
      } else {
        x = containerWidth - panelWidth - margin;
        y = containerHeight - panelHeight - margin;
      }
      break;

    case 'follow':
    default:
      // 跟随模式 - 智能定位
      if (props.crosshairPanel?.smartPositioning) {
        x = mouseX + margin;
        y = mouseY + margin;

        // 智能定位逻辑
        // 1. 如果面板会超出右边界，显示在鼠标左侧
        if (x + panelWidth > containerWidth - margin) {
          x = mouseX - panelWidth - margin;
        }

        // 2. 如果面板会超出下边界，显示在鼠标上方
        if (y + panelHeight > containerHeight - margin) {
          y = mouseY - panelHeight - margin;
        }

        // 3. 确保面板不会超出左边界
        if (x < margin) {
          x = margin;
        }

        // 4. 确保面板不会超出上边界
        if (y < margin) {
          y = margin;
        }

        // 5. 如果鼠标在左半部分，面板显示在右侧
        if (mouseX < containerWidth / 2 && x + panelWidth <= containerWidth - margin) {
          x = mouseX + margin;
        }

        // 6. 如果鼠标在右半部分，面板显示在左侧
        if (mouseX > containerWidth / 2 && x >= margin) {
          x = mouseX - panelWidth - margin;
        }
      } else {
        // 简单跟随模式
        x = mouseX + margin;
        y = mouseY + margin;
        
        // 确保不超出边界
        if (x + panelWidth > containerWidth - margin) {
          x = containerWidth - panelWidth - margin;
        }
        if (y + panelHeight > containerHeight - margin) {
          y = containerHeight - panelHeight - margin;
        }
        if (x < margin) x = margin;
        if (y < margin) y = margin;
      }
      break;
  }

  crosshairPanelPosition.value = { x, y };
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
  
  // 添加全局点击监听，用于关闭右击菜单
  document.addEventListener('click', () => {
    if (contextMenuVisible.value) {
      contextMenuVisible.value = false;
    }
  });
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

    <!-- 右击菜单（简化版本） -->
    <Teleport to="body">
      <div
        v-if="contextMenuVisible"
        :style="{
          position: 'fixed',
          left: contextMenuPosition.x + 'px',
          top: contextMenuPosition.y + 'px',
          background: mergedStyles.backgroundColor,
          border: `1px solid ${mergedStyles.borderColor}`,
          borderRadius: '6px',
          boxShadow: '0 4px 12px rgba(0, 0, 0, 0.15)',
          padding: '4px 0',
          minWidth: '160px',
          fontSize: '13px',
          zIndex: 10000,
          color: mergedStyles.textColor
        }"
        @click.stop
        @contextmenu.prevent
      >
        <div
          v-for="item in staticContextMenuConfig.items"
          :key="item.id"
          @click="() => handleSimpleMenuClick(item)"
        >
          <div
            v-if="!item.divider"
            :style="{
              display: 'flex',
              alignItems: 'center',
              padding: '8px 12px',
              cursor: item.disabled ? 'not-allowed' : 'pointer',
              color: item.disabled ? (mergedStyles.textColor + '80') : mergedStyles.textColor,
              transition: 'background-color 0.2s'
            }"
            @mouseenter="(e) => !item.disabled && (e.currentTarget.style.backgroundColor = mergedStyles.gridColor)"
            @mouseleave="(e) => e.currentTarget.style.backgroundColor = ''"
          >
            <span v-if="item.icon" style="margin-right: 8px">{{ item.icon }}</span>
            <span>{{ item.label }}</span>
          </div>
          <div
            v-else
            :style="{
              height: '1px',
              backgroundColor: mergedStyles.borderColor,
              margin: '4px 0'
            }"
          />
        </div>
      </div>
    </Teleport>

    <!-- 原来的右击菜单（暂时保留但注释掉） -->
    <!--
    <ContextMenu
      :visible="contextMenuVisible"
      :items="staticContextMenuConfig.items"
      :position="contextMenuPosition"
      :context="contextMenuContext"
      @item-click="handleContextMenuItemClick"
      @close="handleContextMenuClose"
    />
    -->

    <!-- 十字线信息面板 -->
    <div 
      v-if="crosshairPanelVisible && currentCrosshairInfo?.visible && currentCrosshairInfo.data"
      class="crosshair-info-panel"
      :style="{
        position: 'absolute',
        left: crosshairPanelPosition.x + 'px',
        top: crosshairPanelPosition.y + 'px',
        zIndex: 5,
        padding: props.crosshairPanel?.style?.padding || '8px 12px',
        backgroundColor: props.crosshairPanel?.style?.backgroundColor || 'rgba(0, 0, 0, 0.85)',
        color: props.crosshairPanel?.style?.textColor || 'white',
        borderRadius: props.crosshairPanel?.style?.borderRadius || '4px',
        fontSize: props.crosshairPanel?.style?.fontSize || '12px',
        lineHeight: '1.4',
        minWidth: '200px',
        pointerEvents: 'none',
        transition: 'opacity 0.2s ease-in-out',
        backdropFilter: 'blur(4px)',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.3)'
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