<script lang="ts" setup>
import { reactive, ref, nextTick } from 'vue'
import MyKLineChartV9 from '@/components/custom/myKLineChartV9'
import type { 
  MyKLineChartInstance, 
  MyKLineChartOptions, 
  IndicatorConfig, 
  OverlayConfig, 
  KLineDataItem 
} from '@/components/custom/myKLineChartV9.types'
import { COMMON_INDICATORS, OVERLAY_TYPES, DEFAULT_OPTIONS } from '@/components/custom/myKLineChartV9.types'

// 页面标题
defineOptions({
  name: 'KLineChartV9Test'
})

// 图表实例引用
const chartRef = ref<MyKLineChartInstance>()

// 演示数据 - 更真实的K线数据
const generateKLineData = (count: number = 100): KLineDataItem[] => {
  const data: KLineDataItem[] = []
  const basePrice = 4970
  let currentPrice = basePrice
  const baseTime = Date.now() - count * 60 * 1000 // 1分钟K线
  
  for (let i = 0; i < count; i++) {
    const timestamp = baseTime + i * 60 * 1000
    const volatility = 0.02 // 2% 波动率
    const change = (Math.random() - 0.5) * basePrice * volatility
    
    const open = Math.round(currentPrice * 100) / 100
    const close = Math.round((open + change) * 100) / 100
    const high = Math.round((Math.max(open, close) + Math.random() * Math.abs(change)) * 100) / 100
    const low = Math.round((Math.min(open, close) - Math.random() * Math.abs(change)) * 100) / 100
    const volume = Math.floor(Math.random() * 500) + 50
    
    data.push({
      timestamp,
      open,
      close, 
      high,
      low,
      volume,
      turnover: volume * ((open + close) / 2)
    })
    
    currentPrice = close
  }
  
  return data
}

// 状态管理
const state = reactive({
  // 图表数据
  klineData: generateKLineData(100),
  
  // 图表配置
  chartOptions: {
    ...DEFAULT_OPTIONS,
    theme: 'light',
    pricePrecision: 2,
    volumePrecision: 0,
    height: 600,
    zoomEnabled: true,
    scrollEnabled: true,
    crosshairEnabled: true
  } as MyKLineChartOptions,
  
  // 预设指标
  indicators: [
    { ...COMMON_INDICATORS.MA },
    { ...COMMON_INDICATORS.VOL, paneOptions: { height: 120, dragEnabled: true } }
  ] as IndicatorConfig[],
  
  // 覆盖物
  overlays: [] as OverlayConfig[],
  
  // UI状态
  selectedIndicator: 'MACD',
  selectedOverlay: 'segment',
  showAdvancedControls: false,
  chartReady: false
})

// 事件处理
const handleChartReady = (chart: any) => {
  console.log('🚀 MyKLineChartV9 ready, version:', chart)
  state.chartReady = true
}

const handleDataLoaded = (data: KLineDataItem[]) => {
  console.log('📊 Data loaded successfully, count:', data.length)
}

const handleLoadMoreData = (params: any) => {
  console.log('🔄 Loading more data:', params.type)
  
  // 模拟异步加载历史数据
  setTimeout(() => {
    const moreData = generateKLineData(50)
    params.callback(moreData, Math.random() > 0.8) // 20%概率还有更多数据
  }, 800)
}

// 指标管理
const addIndicator = () => {
  if (!chartRef.value) return
  
  const indicatorName = state.selectedIndicator
  const config = COMMON_INDICATORS[indicatorName as keyof typeof COMMON_INDICATORS]
  
  if (config) {
    const paneId = chartRef.value.createIndicator({
      ...config,
      paneOptions: {
        height: ['VOL', 'MACD', 'RSI', 'KDJ'].includes(indicatorName) ? 120 : 80,
        dragEnabled: true,
        gap: { top: 0.02, bottom: 0.02 }
      }
    })
    
    if (paneId) {
      console.log('✅ Added indicator:', indicatorName, 'in pane:', paneId)
    }
  }
}

const removeIndicator = () => {
  if (!chartRef.value) return
  
  const indicatorName = state.selectedIndicator
  chartRef.value.removeIndicator(indicatorName)
  console.log('❌ Removed indicator:', indicatorName)
}

// 覆盖物管理
const addRandomOverlay = () => {
  if (!chartRef.value) return
  
  const dataList = chartRef.value.getDataList()
  if (dataList.length < 10) return
  
  // 随机选择两个点创建线段
  const startIdx = Math.floor(Math.random() * (dataList.length - 20))
  const endIdx = startIdx + 10 + Math.floor(Math.random() * 10)
  
  const overlay: OverlayConfig = {
    name: state.selectedOverlay,
    points: [
      { timestamp: dataList[startIdx].timestamp, value: dataList[startIdx].high },
      { timestamp: dataList[endIdx].timestamp, value: dataList[endIdx].low }
    ],
    styles: {
      line: {
        color: ['#ff6b6b', '#4ecdc4', '#45b7d1', '#f39c12', '#e74c3c'][Math.floor(Math.random() * 5)],
        size: 2,
        style: 'solid'
      }
    },
    mode: 'normal'
  }
  
  const overlayId = chartRef.value.createOverlay(overlay)
  if (overlayId) {
    console.log('✅ Added overlay:', state.selectedOverlay, 'id:', overlayId)
  }
}

// 数据操作
const refreshData = () => {
  state.klineData = generateKLineData(120)
  console.log('🔄 Data refreshed')
}

const simulateRealTimeUpdate = () => {
  if (!chartRef.value || state.klineData.length === 0) return
  
  const lastData = state.klineData[state.klineData.length - 1]
  const change = (Math.random() - 0.5) * 20
  
  const newData: KLineDataItem = {
    timestamp: lastData.timestamp + 60 * 1000,
    open: lastData.close,
    close: Math.round((lastData.close + change) * 100) / 100,
    high: 0,
    low: 0,
    volume: Math.floor(Math.random() * 200) + 50,
    turnover: 0
  }
  
  newData.high = Math.max(newData.open, newData.close) + Math.random() * 5
  newData.low = Math.min(newData.open, newData.close) - Math.random() * 5
  newData.turnover = newData.volume * ((newData.open + newData.close) / 2)
  
  chartRef.value.updateData(newData)
  console.log('📈 Real-time data updated')
}

// 图表导航
const chartNavigation = {
  scrollToStart: () => chartRef.value?.scrollToDataIndex(0, 1000),
  scrollToEnd: () => chartRef.value?.scrollToRealTime(1000),
  zoomIn: () => chartRef.value?.zoomAtCoordinate(1.3, undefined, 300),
  zoomOut: () => chartRef.value?.zoomAtCoordinate(0.7, undefined, 300)
}

// 主题切换
const toggleTheme = () => {
  state.chartOptions.theme = state.chartOptions.theme === 'light' ? 'dark' : 'light'
  console.log('🎨 Theme switched to:', state.chartOptions.theme)
}

// 导出图表
const exportChart = () => {
  if (!chartRef.value) return
  
  const imageUrl = chartRef.value.getConvertPictureUrl(true, 'png', '#ffffff')
  
  const link = document.createElement('a')
  link.href = imageUrl
  link.download = `klinechart_${new Date().toISOString().split('T')[0]}.png`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  
  console.log('📸 Chart exported')
}

// 启动实时数据模拟
let realTimeInterval: number | null = null

const startRealTimeSimulation = () => {
  if (realTimeInterval) return
  
  realTimeInterval = window.setInterval(simulateRealTimeUpdate, 3000)
  console.log('🔄 Real-time simulation started')
}

const stopRealTimeSimulation = () => {
  if (realTimeInterval) {
    clearInterval(realTimeInterval)
    realTimeInterval = null
    console.log('⏹️ Real-time simulation stopped')
  }
}

// 组件卸载时清理
import { onUnmounted } from 'vue'
onUnmounted(() => {
  stopRealTimeSimulation()
})
</script>

<template>
  <div class="klinechart-v9-test">
    <div class="test-header">
      <h2>KLineChart v9.8.10 封装组件测试</h2>
      <p>基于官方源码构建的 MyKLineChartV9 组件演示</p>
    </div>

    <!-- 基础控制面板 -->
    <div class="control-panel">
      <div class="control-row">
        <div class="control-group">
          <label>数据操作:</label>
          <button @click="refreshData" class="btn btn-primary">刷新数据</button>
          <button @click="simulateRealTimeUpdate" class="btn btn-info">模拟新数据</button>
          <button @click="toggleTheme" class="btn btn-secondary">
            切换主题 ({{ state.chartOptions.theme }})
          </button>
        </div>

        <div class="control-group">
          <label>图表导航:</label>
          <button @click="chartNavigation.scrollToStart" class="btn btn-outline">回到开始</button>
          <button @click="chartNavigation.scrollToEnd" class="btn btn-outline">回到最新</button>
          <button @click="chartNavigation.zoomIn" class="btn btn-success">放大</button>
          <button @click="chartNavigation.zoomOut" class="btn btn-warning">缩小</button>
        </div>
      </div>

      <div class="control-row">
        <div class="control-group">
          <label>指标管理:</label>
          <select v-model="state.selectedIndicator" class="select-input">
            <option v-for="(indicator, key) in COMMON_INDICATORS" :key="key" :value="key">
              {{ indicator.shortName || indicator.name }}
            </option>
          </select>
          <button @click="addIndicator" class="btn btn-primary">添加指标</button>
          <button @click="removeIndicator" class="btn btn-danger">移除指标</button>
        </div>

        <div class="control-group">
          <label>覆盖物:</label>
          <select v-model="state.selectedOverlay" class="select-input">
            <option value="segment">线段</option>
            <option value="ray">射线</option>
            <option value="line">直线</option>
            <option value="rect">矩形</option>
          </select>
          <button @click="addRandomOverlay" class="btn btn-primary">随机添加</button>
        </div>

        <div class="control-group">
          <label>实时数据:</label>
          <button @click="startRealTimeSimulation" class="btn btn-success">开始模拟</button>
          <button @click="stopRealTimeSimulation" class="btn btn-danger">停止模拟</button>
        </div>
      </div>

      <div class="control-row">
        <div class="control-group">
          <label>高级操作:</label>
          <button @click="exportChart" class="btn btn-info" :disabled="!state.chartReady">
            导出图片
          </button>
          <button @click="state.showAdvancedControls = !state.showAdvancedControls" class="btn btn-outline">
            {{ state.showAdvancedControls ? '隐藏高级' : '显示高级' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 高级控制面板 -->
    <div v-show="state.showAdvancedControls" class="advanced-panel">
      <h3>高级配置</h3>
      <div class="config-grid">
        <div class="config-item">
          <label>价格精度:</label>
          <input 
            v-model.number="state.chartOptions.pricePrecision" 
            type="number" 
            min="0" 
            max="8"
            class="number-input"
          />
        </div>
        <div class="config-item">
          <label>成交量精度:</label>
          <input 
            v-model.number="state.chartOptions.volumePrecision" 
            type="number" 
            min="0" 
            max="4"
            class="number-input"
          />
        </div>
        <div class="config-item">
          <label>蜡烛宽度:</label>
          <input 
            v-model.number="state.chartOptions.barSpace" 
            type="number" 
            min="1" 
            max="50"
            class="number-input"
          />
        </div>
        <div class="config-item">
          <label>右侧边距:</label>
          <input 
            v-model.number="state.chartOptions.offsetRightDistance" 
            type="number" 
            min="0" 
            max="200"
            class="number-input"
          />
        </div>
      </div>
    </div>

    <!-- 图表容器 -->
    <div class="chart-container">
      <MyKLineChartV9
        ref="chartRef"
        :data="state.klineData"
        :options="state.chartOptions"
        :indicators="state.indicators"
        :overlays="state.overlays"
        :load-more="true"
        :auto-resize="true"
        height="600px"
        width="100%"
        @chart-ready="handleChartReady"
        @data-loaded="handleDataLoaded"
        @load-more-data="handleLoadMoreData"
        @zoom="(data) => console.log('🔍 Zoom event:', data)"
        @scroll="(data) => console.log('📜 Scroll event:', data)"
        @crosshair-change="(data) => console.log('✛ Crosshair:', data)"
        @candle-click="(data) => console.log('🕯️ Candle click:', data)"
      />
    </div>

    <!-- 状态信息面板 -->
    <div class="status-panel" v-if="state.chartReady && chartRef">
      <h3>📊 图表状态信息</h3>
      <div class="status-grid">
        <div class="status-item">
          <span class="label">图表状态:</span>
          <span class="value success">{{ chartRef.state.isInitialized ? '✅ 已初始化' : '⏳ 初始化中' }}</span>
        </div>
        <div class="status-item">
          <span class="label">数据状态:</span>
          <span class="value success">{{ chartRef.state.isDataLoaded ? '✅ 数据已加载' : '⏳ 数据加载中' }}</span>
        </div>
        <div class="status-item">
          <span class="label">K线数量:</span>
          <span class="value">{{ state.klineData.length }} 条</span>
        </div>
        <div class="status-item">
          <span class="label">当前指标:</span>
          <span class="value">{{ Array.from(chartRef.state.currentIndicators.keys()).join(', ') || '无' }}</span>
        </div>
        <div class="status-item">
          <span class="label">覆盖物数:</span>
          <span class="value">{{ chartRef.state.currentOverlays.size }} 个</span>
        </div>
        <div class="status-item">
          <span class="label">主题模式:</span>
          <span class="value">{{ state.chartOptions.theme === 'light' ? '🌞 浅色' : '🌙 深色' }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.klinechart-v9-test {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

.test-header {
  text-align: center;
  margin-bottom: 30px;
}

.test-header h2 {
  color: #2c3e50;
  font-size: 28px;
  margin-bottom: 8px;
}

.test-header p {
  color: #7f8c8d;
  font-size: 16px;
  margin: 0;
}

.control-panel {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.07);
}

.control-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 15px;
}

.control-row:last-child {
  margin-bottom: 0;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  flex: 1;
}

.control-group label {
  font-weight: 600;
  color: #34495e;
  white-space: nowrap;
  font-size: 14px;
}

.btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 500;
  transition: all 0.2s ease;
  white-space: nowrap;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-primary {
  background: linear-gradient(45deg, #007bff, #0056b3);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 123, 255, 0.3);
}

.btn-secondary {
  background: linear-gradient(45deg, #6c757d, #545b62);
  color: white;
}

.btn-info {
  background: linear-gradient(45deg, #17a2b8, #117a8b);
  color: white;
}

.btn-success {
  background: linear-gradient(45deg, #28a745, #1e7e34);
  color: white;
}

.btn-danger {
  background: linear-gradient(45deg, #dc3545, #c82333);
  color: white;
}

.btn-warning {
  background: linear-gradient(45deg, #ffc107, #e0a800);
  color: #212529;
}

.btn-outline {
  background: transparent;
  color: #6c757d;
  border: 2px solid #6c757d;
}

.btn-outline:hover {
  background: #6c757d;
  color: white;
}

.select-input {
  padding: 8px 12px;
  border: 2px solid #e9ecef;
  border-radius: 6px;
  font-size: 13px;
  background: white;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.select-input:focus {
  border-color: #007bff;
  outline: none;
}

.advanced-panel {
  background: #f8f9fa;
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 20px;
  border: 2px dashed #dee2e6;
}

.advanced-panel h3 {
  margin: 0 0 15px 0;
  color: #495057;
  font-size: 18px;
}

.config-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 15px;
}

.config-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}

.config-item label {
  font-weight: 600;
  color: #6c757d;
  font-size: 14px;
}

.number-input {
  padding: 6px 10px;
  border: 2px solid #e9ecef;
  border-radius: 4px;
  font-size: 13px;
  width: 80px;
  text-align: center;
}

.number-input:focus {
  border-color: #007bff;
  outline: none;
}

.chart-container {
  background: white;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.status-panel {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.status-panel h3 {
  margin: 0 0 15px 0;
  font-size: 18px;
  font-weight: 600;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 12px;
}

.status-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: rgba(255, 255, 255, 0.1);
  padding: 10px 15px;
  border-radius: 8px;
  backdrop-filter: blur(10px);
}

.status-item .label {
  font-weight: 500;
  opacity: 0.9;
}

.status-item .value {
  font-family: 'Courier New', monospace;
  font-weight: 600;
}

.status-item .value.success {
  color: #4ade80;
}

/* 暗色主题适配 */
:global(.dark) .control-panel {
  background: linear-gradient(135deg, #2d3748 0%, #1a202c 100%);
  color: #e2e8f0;
}

:global(.dark) .advanced-panel {
  background: #2d3748;
  border-color: #4a5568;
  color: #e2e8f0;
}

:global(.dark) .select-input,
:global(.dark) .number-input {
  background: #4a5568;
  color: #e2e8f0;
  border-color: #718096;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .klinechart-v9-test {
    padding: 15px;
  }
  
  .control-row {
    flex-direction: column;
    gap: 15px;
  }
  
  .control-group {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  
  .config-grid {
    grid-template-columns: 1fr;
  }
  
  .status-grid {
    grid-template-columns: 1fr;
  }
}
</style>
