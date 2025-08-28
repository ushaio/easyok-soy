<template>
  <div class="crosshair-panel-demo">
    <h2>十字线信息面板演示</h2>
    
    <!-- 控制面板 -->
    <div class="control-panel">
      <div class="control-group">
        <label>显示模式:</label>
        <select v-model="displayMode" @change="updatePanelConfig">
          <option value="follow">跟随模式 (智能定位)</option>
          <option value="fixed">固定位置</option>
          <option value="corner">角落模式</option>
        </select>
      </div>
      
      <div class="control-group" v-if="displayMode === 'fixed'">
        <label>固定位置:</label>
        <select v-model="fixedPosition" @change="updatePanelConfig">
          <option value="top-left">左上角</option>
          <option value="top-right">右上角</option>
          <option value="bottom-left">左下角</option>
          <option value="bottom-right">右下角</option>
        </select>
      </div>
      
      <div class="control-group" v-if="displayMode === 'follow'">
        <label>
          <input type="checkbox" v-model="smartPositioning" @change="updatePanelConfig">
          智能定位
        </label>
      </div>
      
      <div class="control-group">
        <label>面板样式:</label>
        <select v-model="panelStyle" @change="updatePanelConfig">
          <option value="default">默认样式</option>
          <option value="light">浅色样式</option>
          <option value="dark">深色样式</option>
          <option value="blue">蓝色样式</option>
        </select>
      </div>
    </div>
    
    <!-- K线图表 -->
    <div class="chart-container">
      <KLineChartVue
        ref="chartRef"
        :data="klineData"
        :crosshair-panel="crosshairPanelConfig"
        :width="1000"
        :height="600"
        theme="professional"
        @crosshair-change="handleCrosshairChange"
      />
    </div>
    
    <!-- 说明文字 -->
    <div class="description">
      <h3>功能说明:</h3>
      <ul>
        <li><strong>跟随模式</strong>: 面板跟随鼠标移动，智能避免超出边界</li>
        <li><strong>固定位置</strong>: 面板固定在指定角落，不随鼠标移动</li>
        <li><strong>角落模式</strong>: 根据鼠标位置自动选择最近的角落显示</li>
        <li><strong>智能定位</strong>: 在跟随模式下，自动调整面板位置避免遮挡</li>
      </ul>
      
      <h3>使用提示:</h3>
      <ul>
        <li>在图表上移动鼠标查看十字线信息面板</li>
        <li>尝试不同的显示模式和样式</li>
        <li>观察面板如何智能避免超出边界</li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { KLineChartVue, type KLineData } from '@/components/klinechart';

// 响应式数据
const displayMode = ref<'follow' | 'fixed' | 'corner'>('follow');
const fixedPosition = ref<'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'>('top-left');
const smartPositioning = ref(true);
const panelStyle = ref('default');

const klineData = ref<KLineData[]>([]);
const chartRef = ref();

// 面板配置
const crosshairPanelConfig = reactive({
  smartPositioning: true,
  displayMode: 'follow' as const,
  fixedPosition: 'top-left' as const,
  style: {
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    textColor: 'white',
    fontSize: '12px',
    padding: '8px 12px',
    borderRadius: '4px'
  }
});

// 样式预设
const stylePresets = {
  default: {
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    textColor: 'white',
    fontSize: '12px',
    padding: '8px 12px',
    borderRadius: '4px'
  },
  light: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    textColor: '#333333',
    fontSize: '12px',
    padding: '8px 12px',
    borderRadius: '6px'
  },
  dark: {
    backgroundColor: 'rgba(20, 20, 20, 0.95)',
    textColor: '#ffffff',
    fontSize: '12px',
    padding: '8px 12px',
    borderRadius: '4px'
  },
  blue: {
    backgroundColor: 'rgba(30, 144, 255, 0.9)',
    textColor: 'white',
    fontSize: '12px',
    padding: '8px 12px',
    borderRadius: '6px'
  }
};

// 更新面板配置
const updatePanelConfig = () => {
  crosshairPanelConfig.displayMode = displayMode.value;
  crosshairPanelConfig.fixedPosition = fixedPosition.value;
  crosshairPanelConfig.smartPositioning = smartPositioning.value;
  crosshairPanelConfig.style = { ...stylePresets[panelStyle.value] };
};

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

// 十字线变化事件
const handleCrosshairChange = (info: any) => {
  console.log('十字线信息:', info);
};

// 初始化
onMounted(() => {
  klineData.value = generateSampleData(300);
});
</script>

<style scoped>
.crosshair-panel-demo {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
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

.control-group input[type="checkbox"] {
  margin-right: 4px;
}

.chart-container {
  margin-bottom: 20px;
  border: 1px solid #ddd;
  border-radius: 8px;
  overflow: hidden;
}

.description {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 8px;
  border-left: 4px solid #007bff;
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

@media (max-width: 768px) {
  .control-panel {
    flex-direction: column;
    gap: 10px;
  }
  
  .control-group {
    justify-content: space-between;
  }
  
  .chart-container {
    overflow-x: auto;
  }
}
</style>
