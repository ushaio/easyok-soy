<template>
  <div class="y-axis-adaptive-demo">
    <h2>Y轴自适应功能演示</h2>
    
    <div class="description">
      <h3>功能说明:</h3>
      <ul>
        <li><strong>实时自适应</strong>: 拖动图表时Y轴高度会实时根据可见数据范围调整</li>
        <li><strong>平滑过渡</strong>: 价格范围变化时Y轴刻度平滑更新</li>
        <li><strong>精确显示</strong>: 确保当前可见的K线数据在Y轴范围内完整显示</li>
        <li><strong>性能优化</strong>: 拖动过程中实时计算，松开鼠标后最终优化</li>
      </ul>
      
      <h3>测试方法:</h3>
      <ul>
        <li>左右拖动图表，观察Y轴刻度是否实时调整</li>
        <li>注意拖动过程中和松开鼠标后的Y轴变化</li>
        <li>查看不同数据区域的价格范围是否合理显示</li>
      </ul>
    </div>
    
    <!-- 控制面板 -->
    <div class="control-panel">
      <div class="control-group">
        <label>数据范围:</label>
        <select v-model="dataRange" @change="updateData">
          <option value="small">小范围 (50条)</option>
          <option value="medium">中等范围 (200条)</option>
          <option value="large">大范围 (500条)</option>
        </select>
      </div>
      
      <div class="control-group">
        <label>价格波动:</label>
        <select v-model="volatility" @change="updateData">
          <option value="low">低波动 (1%)</option>
          <option value="medium">中等波动 (2%)</option>
          <option value="high">高波动 (5%)</option>
        </select>
      </div>
      
      <div class="control-group">
        <button @click="resetView">重置视图</button>
      </div>
    </div>
    
    <!-- K线图表 -->
    <div class="chart-container">
      <KLineChartVue
        ref="chartRef"
        :data="klineData"
        :width="1000"
        :height="600"
        theme="professional"
        :crosshair-panel="{
          smartPositioning: true,
          displayMode: 'follow',
          style: {
            backgroundColor: 'rgba(30, 144, 255, 0.9)',
            textColor: 'white',
            fontSize: '12px',
            padding: '8px 12px',
            borderRadius: '6px'
          }
        }"
        @crosshair-change="handleCrosshairChange"
        @data-range-change="handleDataRangeChange"
      />
    </div>
    
    <!-- 当前数据范围信息 -->
    <div class="range-info" v-if="currentRangeInfo">
      <h3>当前数据范围信息:</h3>
      <div class="info-grid">
        <div class="info-item">
          <span class="label">起始索引:</span>
          <span class="value">{{ currentRangeInfo.startIndex }}</span>
        </div>
        <div class="info-item">
          <span class="label">结束索引:</span>
          <span class="value">{{ currentRangeInfo.endIndex }}</span>
        </div>
        <div class="info-item">
          <span class="label">可见数据量:</span>
          <span class="value">{{ currentRangeInfo.visibleCount }}</span>
        </div>
        <div class="info-item">
          <span class="label">最低价:</span>
          <span class="value down">{{ currentRangeInfo.minPrice.toFixed(2) }}</span>
        </div>
        <div class="info-item">
          <span class="label">最高价:</span>
          <span class="value up">{{ currentRangeInfo.maxPrice.toFixed(2) }}</span>
        </div>
        <div class="info-item">
          <span class="label">价格范围:</span>
          <span class="value">{{ currentRangeInfo.priceRange.toFixed(2) }}</span>
        </div>
        <div class="info-item">
          <span class="label">Y轴范围:</span>
          <span class="value">{{ currentRangeInfo.yAxisRange.toFixed(2) }}</span>
        </div>
        <div class="info-item">
          <span class="label">缓冲区:</span>
          <span class="value">{{ currentRangeInfo.buffer.toFixed(2) }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { KLineChartVue, type KLineData } from '@/components/klinechart';

const klineData = ref<KLineData[]>([]);
const chartRef = ref();

// 控制参数
const dataRange = ref('medium');
const volatility = ref('medium');

// 当前数据范围信息
const currentRangeInfo = ref<{
  startIndex: number;
  endIndex: number;
  visibleCount: number;
  minPrice: number;
  maxPrice: number;
  priceRange: number;
  yAxisRange: number;
  buffer: number;
} | null>(null);

// 生成示例数据
const generateSampleData = (count: number, volatilityLevel: string): KLineData[] => {
  const data: KLineData[] = [];
  const basePrice = 50000;
  const baseTimestamp = Date.now() - count * 60 * 1000;

  // 根据波动级别设置波动率
  let volatilityRate: number;
  switch (volatilityLevel) {
    case 'low':
      volatilityRate = 0.01; // 1%
      break;
    case 'high':
      volatilityRate = 0.05; // 5%
      break;
    default:
      volatilityRate = 0.02; // 2%
  }

  for (let i = 0; i < count; i++) {
    const timestamp = baseTimestamp + i * 60 * 1000;
    
    const prevClose = i === 0 ? basePrice : data[i - 1].close;
    const randomFactor = (Math.random() - 0.5) * volatilityRate;
    
    const open = prevClose * (1 + randomFactor);
    const close = open * (1 + (Math.random() - 0.5) * volatilityRate);
    
    const high = Math.max(open, close) * (1 + Math.random() * volatilityRate / 2);
    const low = Math.min(open, close) * (1 - Math.random() * volatilityRate / 2);
    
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

// 更新数据
const updateData = () => {
  let count: number;
  switch (dataRange.value) {
    case 'small':
      count = 50;
      break;
    case 'large':
      count = 500;
      break;
    default:
      count = 200;
  }
  
  klineData.value = generateSampleData(count, volatility.value);
};

// 重置视图
const resetView = () => {
  if (chartRef.value) {
    chartRef.value.resetView();
  }
};

// 十字线变化事件
const handleCrosshairChange = (info: any) => {
  // 可以在这里处理十字线变化
};

// 数据范围变化事件
const handleDataRangeChange = (startIndex: number, endIndex: number) => {
  if (startIndex >= 0 && endIndex >= 0 && klineData.value.length > 0) {
    let minPrice = Infinity;
    let maxPrice = -Infinity;
    
    // 计算当前可见数据的价格范围
    for (let i = startIndex; i <= endIndex; i++) {
      const item = klineData.value[i];
      if (item) {
        minPrice = Math.min(minPrice, item.low);
        maxPrice = Math.max(maxPrice, item.high);
      }
    }
    
    const priceRange = maxPrice - minPrice;
    const buffer = priceRange * 0.1; // 10% 缓冲区
    const yAxisRange = priceRange + buffer * 2;
    
    currentRangeInfo.value = {
      startIndex,
      endIndex,
      visibleCount: endIndex - startIndex + 1,
      minPrice,
      maxPrice,
      priceRange,
      yAxisRange,
      buffer
    };
  }
};

// 初始化
onMounted(() => {
  updateData();
});
</script>

<style scoped>
.y-axis-adaptive-demo {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.description {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid #007bff;
  margin-bottom: 20px;
}

.description h3 {
  margin-top: 0;
  color: #333;
}

.description ul {
  margin: 10px 0;
  padding-left: 20px;
}

.description li {
  margin-bottom: 8px;
  line-height: 1.5;
}

.description strong {
  color: #007bff;
}

.control-panel {
  display: flex;
  gap: 20px;
  margin-bottom: 20px;
  padding: 15px;
  background: #f5f5f5;
  border-radius: 8px;
  flex-wrap: wrap;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 8px;
}

.control-group label {
  font-weight: 500;
  min-width: 80px;
}

.control-group select {
  padding: 4px 8px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background: white;
}

.control-group button {
  padding: 6px 12px;
  background: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.control-group button:hover {
  background: #0056b3;
}

.chart-container {
  margin-bottom: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}

.range-info {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #dee2e6;
}

.range-info h3 {
  margin-top: 0;
  color: #333;
  margin-bottom: 15px;
}

.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 12px;
  background: white;
  border-radius: 4px;
  border: 1px solid #e9ecef;
}

.info-item .label {
  font-weight: 500;
  color: #495057;
}

.info-item .value {
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
  font-weight: 600;
  color: #212529;
}

.info-item .value.up {
  color: #00BF63;
}

.info-item .value.down {
  color: #FF4757;
}

@media (max-width: 768px) {
  .control-panel {
    flex-direction: column;
    gap: 10px;
  }
  
  .control-group {
    justify-content: space-between;
  }
  
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-container {
    overflow-x: auto;
  }
}
</style>
