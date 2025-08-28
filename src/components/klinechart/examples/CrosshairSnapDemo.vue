<template>
  <div class="crosshair-snap-demo">
    <h2>十字线吸附功能演示</h2>
    
    <div class="description">
      <h3>功能说明:</h3>
      <ul>
        <li><strong>垂直虚线吸附</strong>: 垂直虚线会自动吸附到最近的蜡烛中心位置</li>
        <li><strong>水平虚线跟随</strong>: 水平虚线仍然跟随鼠标Y坐标移动</li>
        <li><strong>数据精确对应</strong>: 显示的数据始终对应吸附位置的K线数据</li>
        <li><strong>平滑体验</strong>: 鼠标移动时十字线平滑吸附，提供更好的用户体验</li>
      </ul>
      
      <h3>使用提示:</h3>
      <ul>
        <li>在图表上移动鼠标，观察垂直虚线如何吸附到蜡烛中心</li>
        <li>注意水平虚线仍然跟随鼠标Y坐标</li>
        <li>查看信息面板显示的数据是否与吸附位置对应</li>
      </ul>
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
      />
    </div>
    
    <!-- 当前吸附信息 -->
    <div class="snap-info" v-if="currentSnapInfo">
      <h3>当前吸附信息:</h3>
      <div class="info-grid">
        <div class="info-item">
          <span class="label">数据索引:</span>
          <span class="value">{{ currentSnapInfo.dataIndex }}</span>
        </div>
        <div class="info-item">
          <span class="label">时间:</span>
          <span class="value">{{ formatTime(currentSnapInfo.timestamp) }}</span>
        </div>
        <div class="info-item">
          <span class="label">开盘价:</span>
          <span class="value">{{ currentSnapInfo.open }}</span>
        </div>
        <div class="info-item">
          <span class="label">最高价:</span>
          <span class="value up">{{ currentSnapInfo.high }}</span>
        </div>
        <div class="info-item">
          <span class="label">最低价:</span>
          <span class="value down">{{ currentSnapInfo.low }}</span>
        </div>
        <div class="info-item">
          <span class="label">收盘价:</span>
          <span class="value">{{ currentSnapInfo.close }}</span>
        </div>
        <div class="info-item">
          <span class="label">成交量:</span>
          <span class="value">{{ formatVolume(currentSnapInfo.volume) }}</span>
        </div>
        <div class="info-item">
          <span class="label">鼠标Y坐标:</span>
          <span class="value">{{ currentSnapInfo.mouseY }}</span>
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

// 当前吸附信息
const currentSnapInfo = ref<{
  dataIndex: number;
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  mouseY: number;
} | null>(null);

// 生成示例数据
const generateSampleData = (count: number = 200): KLineData[] => {
  const data: KLineData[] = [];
  const basePrice = 50000;
  const baseTimestamp = Date.now() - count * 60 * 1000;

  for (let i = 0; i < count; i++) {
    const timestamp = baseTimestamp + i * 60 * 1000;
    
    const prevClose = i === 0 ? basePrice : data[i - 1].close;
    const volatility = 0.02;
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

// 格式化时间
const formatTime = (timestamp: number): string => {
  return new Date(timestamp).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

// 格式化成交量
const formatVolume = (volume: number): string => {
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(2)}M`;
  } else if (volume >= 1000) {
    return `${(volume / 1000).toFixed(2)}K`;
  }
  return volume.toString();
};

// 十字线变化事件
const handleCrosshairChange = (info: any) => {
  if (info.visible && info.data) {
    currentSnapInfo.value = {
      dataIndex: info.dataIndex,
      timestamp: info.data.timestamp,
      open: info.data.open,
      high: info.data.high,
      low: info.data.low,
      close: info.data.close,
      volume: info.data.volume,
      mouseY: Math.round(info.mousePosition.y)
    };
  } else {
    currentSnapInfo.value = null;
  }
};

// 初始化
onMounted(() => {
  klineData.value = generateSampleData(300);
});
</script>

<style scoped>
.crosshair-snap-demo {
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

.chart-container {
  margin-bottom: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}

.snap-info {
  background: #f8f9fa;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #dee2e6;
}

.snap-info h3 {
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
  .info-grid {
    grid-template-columns: 1fr;
  }
  
  .chart-container {
    overflow-x: auto;
  }
}
</style>
