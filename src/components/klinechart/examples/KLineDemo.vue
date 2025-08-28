<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { NCard, NSpace, NButton, NSelect, NDivider, NAlert } from 'naive-ui';
import { KLineChartVue, type KLineData, type ChartConfig, type ChartStyles } from '@/components/klinechart';

// 示例数据生成
const generateSampleData = (count: number = 200): KLineData[] => {
  const data: KLineData[] = [];
  const basePrice = 50000;
  const baseTimestamp = Date.now() - count * 60 * 1000; // 每分钟一个数据点

  for (let i = 0; i < count; i++) {
    const timestamp = baseTimestamp + i * 60 * 1000;
    
    // 模拟价格波动
    const prevClose = i === 0 ? basePrice : data[i - 1].close;
    const volatility = 0.02; // 2% 波动率
    const randomFactor = (Math.random() - 0.5) * volatility;
    
    const open = prevClose * (1 + randomFactor);
    const close = open * (1 + (Math.random() - 0.5) * volatility);
    
    const high = Math.max(open, close) * (1 + Math.random() * volatility / 2);
    const low = Math.min(open, close) * (1 - Math.random() * volatility / 2);
    
    const volume = Math.floor(Math.random() * 1000000 + 100000);

    data.push({
      timestamp,
      open: Number(open.toFixed(2)),
      high: Number(high.toFixed(2)),
      low: Number(low.toFixed(2)),
      close: Number(close.toFixed(2)),
      volume
    });
  }

  return data;
};

// 响应式数据
const klineData = ref<KLineData[]>([]);
const loading = ref(false);
const error = ref('');

// 图表配置
const chartConfig = reactive<Partial<ChartConfig>>({
  width: 1000,
  height: 600,
  showGrid: true,
  showCrosshair: true,
  showVolume: true,
  paddingLeft: 80,
  paddingRight: 80,
  paddingTop: 20,
  paddingBottom: 60
});

// 图表样式（主题）
const currentTheme = ref('light');
const themeOptions = [
  { label: '浅色主题', value: 'light' },
  { label: '深色主题', value: 'dark' },
  { label: '经典主题', value: 'classic' },
  { label: '专业主题', value: 'professional' },
  { label: '简洁主题', value: 'minimal' }
];

// 图表实例引用
const chartRef = ref();

// 十字线信息
const crosshairInfo = ref(null);

// 加载示例数据
const loadSampleData = async () => {
  loading.value = true;
  error.value = '';

  try {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, 500));
    
    const sampleData = generateSampleData(300);
    klineData.value = sampleData;
    
    console.log('加载示例数据完成:', sampleData.length, '条');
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
  const newTimestamp = lastData.timestamp + 60 * 1000;
  
  // 生成新的K线数据
  const volatility = 0.02;
  const randomFactor = (Math.random() - 0.5) * volatility;
  
  const open = lastData.close;
  const close = open * (1 + randomFactor);
  const high = Math.max(open, close) * (1 + Math.random() * volatility / 2);
  const low = Math.min(open, close) * (1 - Math.random() * volatility / 2);
  const volume = Math.floor(Math.random() * 1000000 + 100000);

  const newData: KLineData = {
    timestamp: newTimestamp,
    open: Number(open.toFixed(2)),
    high: Number(high.toFixed(2)),
    low: Number(low.toFixed(2)),
    close: Number(close.toFixed(2)),
    volume
  };

  // 使用组件的方法添加数据
  if (chartRef.value) {
    chartRef.value.appendData(newData);
  }
};

// 缩放控制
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

// 导出图片
const exportChart = () => {
  if (chartRef.value) {
    const dataUrl = chartRef.value.exportImage({
      format: 'png',
      quality: 0.9
    });

    if (dataUrl) {
      // 创建下载链接
      const link = document.createElement('a');
      link.download = `kline-chart-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
    }
  }
};

// 事件处理
const handleCrosshairChange = (info: any) => {
  crosshairInfo.value = info;
};

const handleChartClick = (event: MouseEvent, info?: any) => {
  console.log('图表点击:', event, info);
};

const handleChartDoubleClick = (event: MouseEvent) => {
  console.log('图表双击:', event);
  resetView();
};

const handleChartContextMenu = (event: MouseEvent, info?: any) => {
  console.log('图表右键:', event, info);
};

// 页面挂载后加载数据
onMounted(() => {
  loadSampleData();
});
</script>

<template>
  <div class="kline-demo-page">
    <div class="demo-header">
      <h1>专业K线图表组件示例</h1>
      <p>基于Canvas的高性能K线图表，支持缩放、拖拽、十字线等专业功能</p>
    </div>

    <!-- 控制面板 -->
    <NCard title="控制面板" class="control-panel">
      <NSpace vertical size="large">
        <!-- 数据控制 -->
        <NSpace align="center" wrap>
          <span class="control-label">数据操作：</span>
          <NButton @click="loadSampleData" :loading="loading">加载示例数据</NButton>
          <NButton @click="addRealtimeData" :disabled="klineData.length === 0">添加实时数据</NButton>
          <NButton @click="klineData = []" :disabled="klineData.length === 0">清空数据</NButton>
        </NSpace>

        <!-- 主题控制 -->
        <NSpace align="center" wrap>
          <span class="control-label">主题设置：</span>
          <NSelect
            v-model:value="currentTheme"
            :options="themeOptions"
            style="width: 120px"
            size="small"
          />
        </NSpace>

        <!-- 视图控制 -->
        <NSpace align="center" wrap>
          <span class="control-label">视图控制：</span>
          <NButton @click="zoomIn" :disabled="!klineData.length">放大</NButton>
          <NButton @click="zoomOut" :disabled="!klineData.length">缩小</NButton>
          <NButton @click="resetView" :disabled="!klineData.length">重置视图</NButton>
          <NButton @click="exportChart" :disabled="!klineData.length">导出图片</NButton>
        </NSpace>
      </NSpace>
    </NCard>

    <!-- K线图表 -->
    <NCard title="K线图表" class="chart-panel">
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
        style="width: 100%; height: 600px;"
      />
    </NCard>

    <!-- 信息面板 -->
    <NCard title="实时信息" class="info-panel" v-if="klineData.length > 0">
      <div class="info-grid">
        <!-- 数据统计 -->
        <div class="info-item">
          <h4>数据统计</h4>
          <div class="stats">
            <div>数据总数: {{ klineData.length }} 条</div>
            <div v-if="klineData.length > 0">
              最新价格: {{ klineData[klineData.length - 1].close.toFixed(2) }}
            </div>
            <div v-if="klineData.length > 1">
              涨跌幅: 
              <span :class="{
                'price-up': klineData[klineData.length - 1].close > klineData[klineData.length - 2].close,
                'price-down': klineData[klineData.length - 1].close < klineData[klineData.length - 2].close
              }">
                {{ 
                  ((klineData[klineData.length - 1].close - klineData[klineData.length - 2].close) / 
                   klineData[klineData.length - 2].close * 100).toFixed(2) 
                }}%
              </span>
            </div>
          </div>
        </div>

        <!-- 十字线信息 -->
        <div class="info-item" v-if="crosshairInfo?.visible && crosshairInfo.data">
          <h4>十字线信息</h4>
          <div class="crosshair-details">
            <div>时间: {{ new Date(crosshairInfo.data.timestamp).toLocaleString() }}</div>
            <div>开盘: {{ crosshairInfo.data.open.toFixed(2) }}</div>
            <div>最高: {{ crosshairInfo.data.high.toFixed(2) }}</div>
            <div>最低: {{ crosshairInfo.data.low.toFixed(2) }}</div>
            <div>收盘: {{ crosshairInfo.data.close.toFixed(2) }}</div>
            <div>成交量: {{ crosshairInfo.data.volume.toLocaleString() }}</div>
          </div>
        </div>

        <!-- 操作提示 -->
        <div class="info-item">
          <h4>操作提示</h4>
          <div class="tips">
            <div>• 鼠标移动显示十字线</div>
            <div>• 鼠标拖拽平移图表</div>
            <div>• 鼠标滚轮缩放图表</div>
            <div>• 双击重置视图</div>
            <div>• 右键查看菜单</div>
            <div>• 键盘箭头键微调</div>
          </div>
        </div>
      </div>
    </NCard>

    <!-- 功能特性 -->
    <NCard title="功能特性" class="features-panel">
      <div class="features-grid">
        <div class="feature-item">
          <h4>🚀 高性能</h4>
          <p>基于Canvas渲染，支持大数据量流畅显示</p>
        </div>
        <div class="feature-item">
          <h4>🎨 多主题</h4>
          <p>内置5种专业主题，支持自定义样式</p>
        </div>
        <div class="feature-item">
          <h4>📱 响应式</h4>
          <p>自适应容器大小，完美支持移动端</p>
        </div>
        <div class="feature-item">
          <h4>🔧 易扩展</h4>
          <p>模块化设计，易于添加技术指标和功能</p>
        </div>
        <div class="feature-item">
          <h4>💡 专业级</h4>
          <p>符合金融交易界面标准，功能完善</p>
        </div>
        <div class="feature-item">
          <h4>🛡️ 类型安全</h4>
          <p>完整的TypeScript支持，开发体验更好</p>
        </div>
      </div>
    </NCard>

    <!-- 错误提示 -->
    <NAlert v-if="error" type="error" :title="error" style="margin-top: 16px;" />
  </div>
</template>

<style scoped>
.kline-demo-page {
  padding: 24px;
  background: #f5f7fa;
  min-height: 100vh;
}

.demo-header {
  text-align: center;
  margin-bottom: 32px;
}

.demo-header h1 {
  font-size: 28px;
  color: #1f2937;
  margin-bottom: 8px;
}

.demo-header p {
  font-size: 16px;
  color: #6b7280;
}

.control-panel,
.chart-panel,
.info-panel,
.features-panel {
  margin-bottom: 24px;
}

.control-label {
  font-weight: 600;
  color: #374151;
  min-width: 80px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}

.info-item h4 {
  margin: 0 0 12px 0;
  color: #1f2937;
  font-size: 16px;
  font-weight: 600;
}

.stats div,
.crosshair-details div,
.tips div {
  padding: 4px 0;
  border-bottom: 1px solid #f3f4f6;
  color: #4b5563;
}

.price-up {
  color: #00BF63;
  font-weight: 600;
}

.price-down {
  color: #FF4757;
  font-weight: 600;
}

.features-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}

.feature-item {
  padding: 20px;
  background: white;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
  transition: transform 0.2s, box-shadow 0.2s;
}

.feature-item:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.feature-item h4 {
  margin: 0 0 8px 0;
  font-size: 16px;
  color: #1f2937;
}

.feature-item p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
  line-height: 1.5;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .kline-demo-page {
    padding: 16px;
  }

  .demo-header h1 {
    font-size: 24px;
  }

  .info-grid {
    grid-template-columns: 1fr;
  }

  .features-grid {
    grid-template-columns: 1fr;
  }
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .kline-demo-page {
    background: #111827;
  }

  .demo-header h1 {
    color: #f9fafb;
  }

  .demo-header p {
    color: #9ca3af;
  }

  .control-label {
    color: #d1d5db;
  }

  .info-item h4 {
    color: #f9fafb;
  }

  .stats div,
  .crosshair-details div,
  .tips div {
    border-bottom-color: #374151;
    color: #9ca3af;
  }

  .feature-item {
    background: #1f2937;
    border-color: #374151;
  }

  .feature-item h4 {
    color: #f9fafb;
  }

  .feature-item p {
    color: #9ca3af;
  }
}
</style>