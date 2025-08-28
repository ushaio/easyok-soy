<script setup lang="ts">
import { ref, reactive, onMounted, onBeforeUnmount, computed } from 'vue';
import { NCard, NSpace, NButton, NSelect, NDivider, NAlert, NSwitch } from 'naive-ui';
import { KLineChartVue, type KLineData, type ChartConfig, type CrosshairInfo, type DragType, type Point } from '@/components/klinechart';

// 页面标题
defineOptions({
  name: 'MyKLineChartDemo'
});

// 响应式数据
const klineData = ref<KLineData[]>([]);
const loading = ref(false);
const error = ref('');

// 图表配置
const chartConfig = reactive<Partial<ChartConfig>>({
  width: 1200,
  height: 600,
  showGrid: true,
  showCrosshair: true,
  showVolume: true,
  showLastPriceLine: true,
  paddingLeft: 80,
  paddingRight: 80,
  paddingTop: 20,
  paddingBottom: 60,
  candleMinWidth: 3,
  candleMaxWidth: 20,
  candleSpacing: 2
});

// 主题选择
const currentTheme = ref('professional');
const themeOptions = [
  { label: '🌞 浅色主题', value: 'light' },
  { label: '🌙 深色主题', value: 'dark' },
  { label: '📊 经典主题', value: 'classic' },
  { label: '💼 专业主题', value: 'professional' },
  { label: '✨ 简洁主题', value: 'minimal' }
];

// 图表实例引用
const chartRef = ref();

// 十字线信息
const crosshairInfo = ref<CrosshairInfo | null>(null);

// 实时数据定时器
let realtimeTimer: NodeJS.Timeout | null = null;
const isRealtime = ref(false);

// 生成模拟K线数据
const generateKLineData = (count: number = 300, basePrice: number = 45000): KLineData[] => {
  const data: KLineData[] = [];
  const startTime = Date.now() - count * 60 * 1000; // 从count分钟前开始
  
  let currentPrice = basePrice;
  
  for (let i = 0; i < count; i++) {
    const timestamp = startTime + i * 60 * 1000;
    
    // 模拟价格趋势和波动
    const trend = Math.sin(i / 50) * 0.001; // 长期趋势
    const volatility = (Math.random() - 0.5) * 0.02; // 随机波动
    const momentum = (Math.random() - 0.5) * 0.005; // 短期动量
    
    const priceChange = trend + volatility + momentum;
    const open = currentPrice;
    const close = open * (1 + priceChange);
    
    // 生成高低价
    const maxPrice = Math.max(open, close);
    const minPrice = Math.min(open, close);
    
    const high = maxPrice * (1 + Math.random() * 0.01);
    const low = minPrice * (1 - Math.random() * 0.01);
    
    // 生成成交量（与价格波动相关）
    const volumeBase = 500000;
    const volumeVariation = Math.abs(priceChange) * 10000000;
    const volume = Math.floor(volumeBase + volumeVariation + Math.random() * 200000);
    
    data.push({
      timestamp,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume
    });
    
    currentPrice = close;
  }
  
  return data;
};

// 加载示例数据
const loadSampleData = async (count: number = 300) => {
  loading.value = true;
  error.value = '';
  
  try {
    // 模拟API调用延迟
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const sampleData = generateKLineData(count, 45000 + Math.random() * 10000);
    klineData.value = sampleData;
    
    console.log(`加载了 ${sampleData.length} 条K线数据`);
  } catch (err: any) {
    console.error('加载数据失败:', err);
    error.value = err.message || '加载数据失败';
  } finally {
    loading.value = false;
  }
};

// 添加实时数据
const addRealtimeData = () => {
  if (klineData.value.length === 0) return;

  const lastData = klineData.value[klineData.value.length - 1];
  const newTimestamp = lastData.timestamp + 60 * 1000; // 下一分钟
  
  // 基于最后价格生成新数据
  const volatility = (Math.random() - 0.5) * 0.015;
  const open = lastData.close;
  const close = open * (1 + volatility);
  
  const high = Math.max(open, close) * (1 + Math.random() * 0.008);
  const low = Math.min(open, close) * (1 - Math.random() * 0.008);
  const volume = Math.floor(Math.random() * 800000 + 200000);

  const newData: KLineData = {
    timestamp: newTimestamp,
    open: Number(open.toFixed(2)),
    high: Number(high.toFixed(2)),
    low: Number(low.toFixed(2)),
    close: Number(close.toFixed(2)),
    volume
  };

  // 使用组件方法添加数据
  if (chartRef.value) {
    chartRef.value.appendData(newData);
  }
};

// 切换实时数据更新
const toggleRealtime = (enabled: boolean) => {
  isRealtime.value = enabled;
  
  if (enabled) {
    // 每3秒添加一条新数据
    realtimeTimer = setInterval(() => {
      addRealtimeData();
    }, 3000);
  } else {
    if (realtimeTimer) {
      clearInterval(realtimeTimer);
      realtimeTimer = null;
    }
  }
};

// 控制方法
const zoomIn = () => {
  if (chartRef.value) {
    const currentScale = chartRef.value.chart?.state?.zoomState?.currentScale || 1;
    chartRef.value.zoom(currentScale + 0.2);
  }
};

const zoomOut = () => {
  if (chartRef.value) {
    const currentScale = chartRef.value.chart?.state?.zoomState?.currentScale || 1;
    chartRef.value.zoom(Math.max(0.1, currentScale - 0.2));
  }
};

const resetView = () => {
  if (chartRef.value) {
    chartRef.value.resetView();
  }
};

const exportChart = () => {
  if (chartRef.value) {
    const dataUrl = chartRef.value.exportImage({
      format: 'png',
      quality: 0.9
    });

    if (dataUrl) {
      const link = document.createElement('a');
      link.download = `专业K线图-${new Date().toLocaleDateString()}.png`;
      link.href = dataUrl;
      link.click();
    }
  }
};

// 事件处理
const handleCrosshairChange = (info: CrosshairInfo) => {
  crosshairInfo.value = info;
};

const handleChartClick = (event: MouseEvent, info?: CrosshairInfo) => {
  console.log('图表点击事件:', { event, info });
};

const handleChartDoubleClick = (event: MouseEvent) => {
  console.log('图表双击 - 重置视图');
  resetView();
};

// 拖动事件处理
const currentDragInfo = ref<{
  type: DragType;
  startPoint: Point;
  currentPoint: Point;
  startTime: number;
} | null>(null);

const handleDragStart = (dragType: DragType, point: Point) => {
  currentDragInfo.value = {
    type: dragType,
    startPoint: point,
    currentPoint: point,
    startTime: Date.now()
  };
  console.log('拖动开始:', { dragType, point });
};

const handleDragging = (dragType: DragType, startPoint: Point, currentPoint: Point) => {
  if (currentDragInfo.value) {
    currentDragInfo.value.currentPoint = currentPoint;
    currentDragInfo.value.type = dragType;
  }
  // 减少控制台输出频率
  if (Math.random() > 0.95) {
    console.log('拖动中:', { dragType, delta: { x: currentPoint.x - startPoint.x, y: currentPoint.y - startPoint.y } });
  }
};

const handleDragEnd = (dragType: DragType) => {
  if (currentDragInfo.value) {
    const duration = Date.now() - currentDragInfo.value.startTime;
    const deltaX = currentDragInfo.value.currentPoint.x - currentDragInfo.value.startPoint.x;
    const deltaY = currentDragInfo.value.currentPoint.y - currentDragInfo.value.startPoint.y;
    console.log('拖动结束:', { dragType, duration, delta: { x: deltaX, y: deltaY } });
  }
  currentDragInfo.value = null;
};

// 获取拖动类型文本
const getDragTypeText = (type: DragType): string => {
  switch (type) {
    case 'chart_area':
      return '图表区域（XY双轴）';
    case 'x_axis':
      return 'X轴（水平平移）';
    case 'y_axis':
      return 'Y轴（垂直平移）';
    default:
      return '未知';
  }
};

const handleChartContextMenu = (event: MouseEvent, info?: CrosshairInfo) => {
  console.log('图表右键菜单:', { event, info });
  // 这里可以显示自定义右键菜单
};

const handleChartZoom = (scale: number) => {
  console.log('图表缩放:', scale);
};

const handleChartMove = (offset: number) => {
  console.log('图表移动:', offset);
};

// 计算当前数据统计
const currentStats = computed(() => {
  if (klineData.value.length === 0) return null;
  
  const latestData = klineData.value[klineData.value.length - 1];
  const previousData = klineData.value.length > 1 ? klineData.value[klineData.value.length - 2] : null;
  
  const change = previousData ? latestData.close - previousData.close : 0;
  const changePercent = previousData ? (change / previousData.close) * 100 : 0;
  
  return {
    latest: latestData,
    change,
    changePercent,
    isUp: change > 0,
    isDown: change < 0
  };
});

// 页面挂载后初始化
onMounted(() => {
  loadSampleData();
});

// 页面卸载前清理定时器
onBeforeUnmount(() => {
  if (realtimeTimer) {
    clearInterval(realtimeTimer);
    realtimeTimer = null;
  }
});
</script>

<template>
  <div class="my-kline-demo">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>🚀 专业K线图表组件</h1>
      <p>基于Canvas的高性能金融交易图表，支持实时数据、多主题、缩放拖拽等专业功能</p>
    </div>

    <!-- 控制面板 -->
    <NCard title="📊 图表控制台" class="control-card" :bordered="false">
      <template #header-extra>
        <NSpace>
          <span class="status-badge" :class="{ 'status-active': klineData.length > 0 }">
            {{ klineData.length > 0 ? '数据已加载' : '等待加载' }}
          </span>
        </NSpace>
      </template>

      <NSpace vertical size="large">
        <!-- 第一行：数据控制 -->
        <div class="control-section">
          <h4 class="section-title">📈 数据管理</h4>
          <NSpace wrap>
            <NButton 
              type="primary" 
              @click="loadSampleData(200)"
              :loading="loading"
              size="medium"
            >
              {{ loading ? '加载中...' : '加载示例数据 (200条)' }}
            </NButton>
            <NButton 
              @click="loadSampleData(500)"
              :loading="loading"
              size="medium"
            >
              加载大数据集 (500条)
            </NButton>
            <NButton 
              @click="addRealtimeData" 
              :disabled="klineData.length === 0"
              size="medium"
            >
              添加实时数据
            </NButton>
            <div class="realtime-control">
              <NSwitch 
                v-model:value="isRealtime" 
                @update:value="toggleRealtime"
                :disabled="klineData.length === 0"
              />
              <span>实时更新</span>
            </div>
          </NSpace>
        </div>

        <!-- 第二行：外观控制 -->
        <div class="control-section">
          <h4 class="section-title">🎨 外观设置</h4>
          <NSpace wrap align="center">
            <div class="control-item">
              <span class="control-label">主题:</span>
              <NSelect
                v-model:value="currentTheme"
                :options="themeOptions"
                style="width: 140px"
                size="medium"
              />
            </div>
            
            <div class="control-item">
              <span class="control-label">显示网格:</span>
              <NSwitch v-model:value="chartConfig.showGrid" />
            </div>
            
            <div class="control-item">
              <span class="control-label">显示十字线:</span>
              <NSwitch v-model:value="chartConfig.showCrosshair" />
            </div>
            
            <div class="control-item">
              <span class="control-label">显示成交量:</span>
              <NSwitch v-model:value="chartConfig.showVolume" />
            </div>
            
            <div class="control-item">
              <span class="control-label">显示最新价线:</span>
              <NSwitch v-model:value="chartConfig.showLastPriceLine" />
            </div>
          </NSpace>
        </div>

        <!-- 第三行：视图控制 -->
        <div class="control-section">
          <h4 class="section-title">🔧 视图操作</h4>
          <NSpace wrap>
            <NButton @click="zoomIn" :disabled="!klineData.length" size="medium">
              🔍 放大
            </NButton>
            <NButton @click="zoomOut" :disabled="!klineData.length" size="medium">
              🔎 缩小
            </NButton>
            <NButton @click="resetView" :disabled="!klineData.length" size="medium">
              🎯 重置视图
            </NButton>
            <NDivider vertical />
            <NButton @click="exportChart" :disabled="!klineData.length" size="medium" type="success">
              💾 导出图片
            </NButton>
            <NButton 
              @click="klineData = []" 
              :disabled="!klineData.length" 
              size="medium" 
              type="error"
            >
              🗑️ 清空数据
            </NButton>
          </NSpace>
        </div>
      </NSpace>
    </NCard>

    <!-- 实时数据面板 -->
    <NCard 
      v-if="currentStats" 
      title="💹 实时行情" 
      class="realtime-card"
      :bordered="false"
    >
      <div class="realtime-info">
        <div class="price-main">
          <div class="symbol-name">BTC/USDT</div>
          <div class="current-price" :class="{
            'price-up': currentStats.isUp,
            'price-down': currentStats.isDown
          }">
            {{ currentStats.latest.close.toFixed(2) }}
          </div>
          <div class="price-change" :class="{
            'change-up': currentStats.isUp,
            'change-down': currentStats.isDown
          }">
            {{ currentStats.change >= 0 ? '+' : '' }}{{ currentStats.change.toFixed(2) }}
            ({{ currentStats.changePercent >= 0 ? '+' : '' }}{{ currentStats.changePercent.toFixed(2) }}%)
          </div>
        </div>
        
        <div class="ohlc-data">
          <div class="ohlc-item">
            <span class="label">开盘</span>
            <span class="value">{{ currentStats.latest.open.toFixed(2) }}</span>
          </div>
          <div class="ohlc-item">
            <span class="label">最高</span>
            <span class="value price-high">{{ currentStats.latest.high.toFixed(2) }}</span>
          </div>
          <div class="ohlc-item">
            <span class="label">最低</span>
            <span class="value price-low">{{ currentStats.latest.low.toFixed(2) }}</span>
          </div>
          <div class="ohlc-item">
            <span class="label">成交量</span>
            <span class="value">{{ (currentStats.latest.volume / 1000).toFixed(1) }}K</span>
          </div>
        </div>

        <div class="data-stats">
          <div class="stat-item">
            <span class="stat-label">数据总数:</span>
            <span class="stat-value">{{ klineData.length }} 条</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">更新时间:</span>
            <span class="stat-value">{{ new Date(currentStats.latest.timestamp).toLocaleTimeString() }}</span>
          </div>
          <div class="stat-item" v-if="isRealtime">
            <span class="live-indicator">● LIVE</span>
          </div>
        </div>
      </div>
    </NCard>

    <!-- K线图表主体 -->
    <NCard title="📈 K线图表" class="chart-card" :bordered="false">
      <template #header-extra>
        <NSpace v-if="crosshairInfo?.visible && crosshairInfo.data">
          <span class="crosshair-tip">
            {{ new Date(crosshairInfo.data.timestamp).toLocaleString() }} - 
            {{ crosshairInfo.data.close.toFixed(2) }}
          </span>
        </NSpace>
      </template>

      <!-- 拖动操作说明 -->
      <NAlert 
        v-if="klineData.length > 0" 
        type="info" 
        style="margin-bottom: 16px;" 
        :show-icon="false"
      >
        <div style="font-size: 13px; line-height: 1.6;">
          <strong>🚀 专业拖动体验 + 右击菜单：</strong>
          <br />• <strong>右击菜单</strong>：在图表上右击打开功能菜单（重置视图、导出图片、复制价格、切换显示选项）
          <span style="margin-left: 8px;">
            在图表区域任意拖动 | 
            向右拖动 → 查看新数据，向左拖动 ← 查看历史数据 | 
            向下拖动 ↓ 查看高价格，向上拖动 ↑ 查看低价格 | 
            支持惯性滑动和边界弹性，类似TradingView体验
          </span>
        </div>
      </NAlert>

      <div class="chart-container">
        <KLineChartVue
          ref="chartRef"
          :data="klineData"
          :config="chartConfig"
          :theme="currentTheme"
          :loading="loading"
          :error="error"
          :auto-resize="true"
          @crosshair-change="handleCrosshairChange"
          @chart-click="handleChartClick"
          @chart-double-click="handleChartDoubleClick"
          @chart-context-menu="handleChartContextMenu"
          @drag-start="handleDragStart"
          @dragging="handleDragging"
          @drag-end="handleDragEnd"
          @chart-zoom="handleChartZoom"
          @chart-move="handleChartMove"
          class="kline-chart"
        />
      </div>
    </NCard>

    <!-- 拖动状态信息 -->
    <NCard v-if="currentDragInfo" title="🔄 拖动状态" class="drag-info-card" :bordered="false">
      <div class="drag-info">
        <NSpace>
          <span class="drag-type">
            类型: {{ getDragTypeText(currentDragInfo.type) }}
          </span>
          <span class="drag-delta">
            偏移: X={{ (currentDragInfo.currentPoint.x - currentDragInfo.startPoint.x).toFixed(0) }}px, 
            Y={{ (currentDragInfo.currentPoint.y - currentDragInfo.startPoint.y).toFixed(0) }}px
          </span>
          <span class="drag-duration">
            持续: {{ ((Date.now() - currentDragInfo.startTime) / 1000).toFixed(1) }}s
          </span>
        </NSpace>
      </div>
    </NCard>

    <!-- 功能说明 -->
    <NCard title="📖 使用说明" class="info-card" :bordered="false">
      <div class="info-content">
        <div class="info-section">
          <h4>🖱️ 交互操作</h4>
          <ul>
            <li><strong>鼠标移动</strong> - 显示十字线和数据详情</li>
            <li><strong>图表区域拖拽</strong> - 同时支持水平和垂直平移（grab光标）</li>
            <li><strong>X轴区域拖拽</strong> - 水平平移查看历史数据（ew-resize光标）</li>
            <li><strong>Y轴区域拖拽</strong> - 垂直平移调整价格显示范围（ns-resize光标）</li>
            <li><strong>鼠标滚轮</strong> - 放大缩小图表时间周期</li>
            <li><strong>双击图表</strong> - 快速重置到默认视图</li>
            <li><strong>右键点击</strong> - 显示上下文菜单（开发中）</li>
          </ul>
        </div>

        <div class="info-section">
          <h4>⌨️ 键盘快捷键</h4>
          <ul>
            <li><strong>← →</strong> - 左右移动图表</li>
            <li><strong>↑ ↓</strong> - 放大缩小图表</li>
            <li><strong>Home</strong> - 跳转到数据开始位置</li>
            <li><strong>End</strong> - 跳转到数据最新位置</li>
          </ul>
        </div>

        <div class="info-section">
          <h4>🎯 专业特性</h4>
          <ul>
            <li><strong>高性能渲染</strong> - 基于Canvas，支持大数据量流畅显示</li>
            <li><strong>多主题支持</strong> - 5种内置专业主题，适配各种使用场景</li>
            <li><strong>实时数据</strong> - 支持动态数据更新和实时行情显示</li>
            <li><strong>完整功能</strong> - 包含K线、成交量、十字线等专业功能</li>
            <li><strong>响应式设计</strong> - 自适应容器大小，支持移动端</li>
          </ul>
        </div>
      </div>
    </NCard>

    <!-- 错误提示 -->
    <NAlert v-if="error" type="error" :title="error" style="margin-top: 16px;" closable />
  </div>
</template>

<style scoped>
.my-kline-demo {
  padding: 24px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}

.page-header {
  text-align: center;
  margin-bottom: 32px;
  color: white;
}

.page-header h1 {
  font-size: 32px;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.page-header p {
  font-size: 16px;
  opacity: 0.9;
  max-width: 600px;
  margin: 0 auto;
  line-height: 1.6;
}

/* 卡片样式 */
.control-card,
.realtime-card,
.chart-card,
.info-card,
.drag-info-card {
  margin-bottom: 24px;
  border-radius: 16px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.95);
}

.control-card :deep(.n-card-header),
.realtime-card :deep(.n-card-header),
.chart-card :deep(.n-card-header),
.info-card :deep(.n-card-header),
.drag-info-card :deep(.n-card-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
  border-bottom: 1px solid rgba(226, 232, 240, 0.5);
  font-weight: 600;
  padding: 20px 24px;
}

/* 拖动信息样式 */
.drag-info-card {
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1) 0%, rgba(118, 75, 162, 0.1) 100%);
  border: 2px solid rgba(102, 126, 234, 0.3);
}

.drag-info {
  padding: 8px;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 14px;
}

.drag-type {
  color: #667eea;
  font-weight: 600;
}

.drag-delta {
  color: #764ba2;
  font-weight: 500;
}

.drag-duration {
  color: #48bb78;
  font-weight: 500;
}

/* 控制区域样式 */
.control-section {
  padding: 16px 0;
  border-bottom: 1px solid #f1f5f9;
}

.control-section:last-child {
  border-bottom: none;
}

.section-title {
  margin: 0 0 12px 0;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
  display: flex;
  align-items: center;
  gap: 8px;
}

.control-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 8px;
  border: 1px solid #e2e8f0;
}

.control-label {
  font-size: 14px;
  color: #6b7280;
  font-weight: 500;
  white-space: nowrap;
}

.realtime-control {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(16, 185, 129, 0.1);
  border: 1px solid rgba(16, 185, 129, 0.2);
  border-radius: 8px;
  font-size: 14px;
  color: #059669;
  font-weight: 500;
}

.status-badge {
  padding: 4px 12px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  background: #f3f4f6;
  color: #6b7280;
  transition: all 0.3s ease;
}

.status-badge.status-active {
  background: #d1fae5;
  color: #059669;
}

/* 实时数据面板样式 */
.realtime-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 24px;
}

.price-main {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.symbol-name {
  font-size: 18px;
  font-weight: 700;
  color: #374151;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.current-price {
  font-size: 28px;
  font-weight: 800;
  font-family: 'Monaco', 'Menlo', monospace;
  transition: all 0.3s ease;
}

.price-change {
  font-size: 16px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 6px;
  font-family: 'Monaco', 'Menlo', monospace;
}

.price-up, .change-up {
  color: #059669;
  background: rgba(5, 150, 105, 0.1);
}

.price-down, .change-down {
  color: #dc2626;
  background: rgba(220, 38, 38, 0.1);
}

.ohlc-data {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.ohlc-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 8px 12px;
  background: rgba(248, 250, 252, 0.8);
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}

.ohlc-item .label {
  font-size: 12px;
  color: #6b7280;
  font-weight: 500;
}

.ohlc-item .value {
  font-size: 14px;
  font-weight: 600;
  color: #374151;
  font-family: 'Monaco', 'Menlo', monospace;
}

.price-high {
  color: #059669 !important;
}

.price-low {
  color: #dc2626 !important;
}

.data-stats {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
}

.stat-item {
  display: flex;
  gap: 8px;
  font-size: 14px;
}

.stat-label {
  color: #6b7280;
  font-weight: 500;
}

.stat-value {
  color: #374151;
  font-weight: 600;
  font-family: 'Monaco', 'Menlo', monospace;
}

.live-indicator {
  color: #ef4444;
  font-weight: 700;
  font-size: 12px;
  animation: pulse 2s infinite;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

/* 图表容器样式 */
.chart-container {
  width: 100%;
  height: 600px;
  border-radius: 12px;
  overflow: hidden;
  border: 1px solid #e5e7eb;
  background: #ffffff;
}

.kline-chart {
  width: 100%;
  height: 100%;
}

.crosshair-tip {
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 12px;
  color: #6b7280;
  background: rgba(107, 114, 128, 0.1);
  padding: 4px 8px;
  border-radius: 4px;
}

/* 信息区域样式 */
.info-content {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 32px;
}

.info-section h4 {
  margin: 0 0 16px 0;
  color: #374151;
  font-size: 16px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.info-section ul {
  margin: 0;
  padding-left: 0;
  list-style: none;
}

.info-section li {
  padding: 8px 0;
  border-bottom: 1px solid #f3f4f6;
  color: #4b5563;
  line-height: 1.5;
}

.info-section li:last-child {
  border-bottom: none;
}

.info-section li strong {
  color: #1f2937;
  font-weight: 600;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .my-kline-demo {
    padding: 16px;
  }

  .page-header h1 {
    font-size: 24px;
  }

  .realtime-info {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .ohlc-data {
    gap: 12px;
  }

  .chart-container {
    height: 400px;
  }

  .info-content {
    grid-template-columns: 1fr;
    gap: 20px;
  }
}

@media (max-width: 480px) {
  .control-section {
    padding: 12px 0;
  }
  
  .ohlc-data {
    justify-content: center;
  }
  
  .chart-container {
    height: 350px;
  }
}
</style>