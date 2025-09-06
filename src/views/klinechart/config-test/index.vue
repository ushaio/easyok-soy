<script lang="ts" setup>
import { ref } from 'vue';
import MyKLineChartV9 from '@/components/myKLineChartV9/index.vue';
import type { KLineDataItem, MyKLineChartOptions, MyKLineChartInstance } from '@/components/myKLineChartV9/types';

// 页面标题
defineOptions({
  name: 'MyKLineChartConfigTest'
});

// 图表实例引用
const chartRef1 = ref<MyKLineChartInstance>();
const chartRef2 = ref<MyKLineChartInstance>();
const chartRef3 = ref<MyKLineChartInstance>();

// 生成模拟数据
const generateKLineData = (): KLineDataItem[] => {
  const data: KLineDataItem[] = [];
  const basePrice = 50000;
  let currentPrice = basePrice;
  const baseTime = Date.now() - 50 * 60 * 1000;

  for (let i = 0; i < 50; i++) {
    const timestamp = baseTime + i * 60 * 1000;
    const change = (Math.random() - 0.5) * basePrice * 0.015;
    const open = Math.round(currentPrice * 100) / 100;
    const close = Math.round((open + change) * 100) / 100;
    const high = Math.round((Math.max(open, close) + Math.random() * Math.abs(change)) * 100) / 100;
    const low = Math.round((Math.min(open, close) - Math.random() * Math.abs(change)) * 100) / 100;
    const volume = Math.floor(Math.random() * 1000) + 100;

    data.push({
      timestamp,
      open,
      close,
      high,
      low,
      volume,
      turnover: volume * ((open + close) / 2)
    });

    currentPrice = close;
  }

  return data;
};

// 共享数据
const klineData = generateKLineData();

// 测试配置1: 使用默认配置 (不传任何配置)
const config1: MyKLineChartOptions = {};

// 测试配置2: 部分覆盖配置
const config2: MyKLineChartOptions = {
  theme: 'dark',
  pricePrecision: 4,
  barSpace: 12,
  offsetRightDistance: 80,
  zoomEnabled: false
};

// 测试配置3: 完整自定义配置  
const config3: MyKLineChartOptions = {
  locale: 'en-US',
  theme: 'light',
  zoomEnabled: true,
  scrollEnabled: true,
  crosshairEnabled: false,
  pricePrecision: 6,
  volumePrecision: 2,
  offsetRightDistance: 120,
  barSpace: 15,
  leftMinVisibleBarCount: 10,
  rightMinVisibleBarCount: 10,
  thousandsSeparator: ' ',
  decimalFoldThreshold: 5
};
</script>

<template>
  <div class="config-test-page">
    <div class="page-header">
      <h1>MyKLineChartV9 配置测试</h1>
      <p>验证组件的默认配置和业务页面配置覆盖功能</p>
    </div>

    <div class="test-sections">
      <!-- 测试1: 默认配置 -->
      <div class="test-section">
        <div class="section-header">
          <h2>🔹 测试1: 默认配置</h2>
          <p>不传入任何配置参数，使用组件内置的默认配置</p>
        </div>
        
        <div class="config-display">
          <h4>传入配置:</h4>
          <pre><code>{}</code></pre>
          <h4>预期行为:</h4>
          <ul>
            <li>语言: zh-CN</li>
            <li>主题: light</li>
            <li>价格精度: 2</li>
            <li>成交量精度: 0</li>
            <li>蜡烛宽度: 8px</li>
            <li>右侧边距: 50px</li>
            <li>支持缩放和滚动</li>
          </ul>
        </div>

        <div class="chart-wrapper">
          <MyKLineChartV9
            ref="chartRef1"
            :data="klineData"
            :options="config1"
            height="300px"
            width="100%"
          />
        </div>
      </div>

      <!-- 测试2: 部分配置覆盖 -->
      <div class="test-section">
        <div class="section-header">
          <h2>🔸 测试2: 部分配置覆盖</h2>
          <p>传入部分配置参数，覆盖默认值，其余使用默认值</p>
        </div>
        
        <div class="config-display">
          <h4>传入配置:</h4>
          <pre><code>{{ JSON.stringify(config2, null, 2) }}</code></pre>
          <h4>预期行为:</h4>
          <ul>
            <li>主题: dark (覆盖)</li>
            <li>价格精度: 4 (覆盖)</li>
            <li>蜡烛宽度: 12px (覆盖)</li>
            <li>右侧边距: 80px (覆盖)</li>
            <li>禁用缩放 (覆盖)</li>
            <li>其他保持默认值</li>
          </ul>
        </div>

        <div class="chart-wrapper">
          <MyKLineChartV9
            ref="chartRef2"
            :data="klineData"
            :options="config2"
            height="300px"
            width="100%"
          />
        </div>
      </div>

      <!-- 测试3: 完整自定义配置 -->
      <div class="test-section">
        <div class="section-header">
          <h2>🔺 测试3: 完整自定义配置</h2>
          <p>传入所有配置参数，完全覆盖默认配置</p>
        </div>
        
        <div class="config-display">
          <h4>传入配置:</h4>
          <pre><code>{{ JSON.stringify(config3, null, 2) }}</code></pre>
          <h4>预期行为:</h4>
          <ul>
            <li>语言: en-US (覆盖)</li>
            <li>主题: light</li>
            <li>价格精度: 6 (覆盖)</li>
            <li>成交量精度: 2 (覆盖)</li>
            <li>蜡烛宽度: 15px (覆盖)</li>
            <li>右侧边距: 120px (覆盖)</li>
            <li>最小可见数: 10条 (覆盖)</li>
            <li>禁用十字光标 (覆盖)</li>
            <li>千分位符号: 空格 (覆盖)</li>
          </ul>
        </div>

        <div class="chart-wrapper">
          <MyKLineChartV9
            ref="chartRef3"
            :data="klineData"
            :options="config3"
            height="300px"
            width="100%"
          />
        </div>
      </div>
    </div>

    <!-- 验证结果展示 -->
    <div class="verification-section">
      <h2>📋 配置验证结果</h2>
      <div class="verification-grid">
        <div class="verification-item">
          <h4>图表1 (默认配置)</h4>
          <div class="status">
            <span class="label">初始化状态:</span>
            <span class="value" :class="{ success: chartRef1?.state?.isInitialized }">
              {{ chartRef1?.state?.isInitialized ? '✅ 成功' : '⏳ 等待中' }}
            </span>
          </div>
        </div>

        <div class="verification-item">
          <h4>图表2 (部分覆盖)</h4>
          <div class="status">
            <span class="label">初始化状态:</span>
            <span class="value" :class="{ success: chartRef2?.state?.isInitialized }">
              {{ chartRef2?.state?.isInitialized ? '✅ 成功' : '⏳ 等待中' }}
            </span>
          </div>
        </div>

        <div class="verification-item">
          <h4>图表3 (完整自定义)</h4>
          <div class="status">
            <span class="label">初始化状态:</span>
            <span class="value" :class="{ success: chartRef3?.state?.isInitialized }">
              {{ chartRef3?.state?.isInitialized ? '✅ 成功' : '⏳ 等待中' }}
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.config-test-page {
  padding: 20px;
  max-width: 1400px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
}

.page-header {
  text-align: center;
  margin-bottom: 40px;
}

.page-header h1 {
  color: #2c3e50;
  font-size: 32px;
  margin-bottom: 10px;
}

.page-header p {
  color: #7f8c8d;
  font-size: 16px;
}

.test-sections {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.test-section {
  border: 2px solid #e9ecef;
  border-radius: 12px;
  padding: 20px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
}

.section-header h2 {
  color: #495057;
  font-size: 24px;
  margin-bottom: 8px;
}

.section-header p {
  color: #6c757d;
  font-size: 14px;
  margin-bottom: 20px;
}

.config-display {
  background: white;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 20px;
  border-left: 4px solid #007bff;
}

.config-display h4 {
  color: #343a40;
  font-size: 16px;
  margin-bottom: 10px;
}

.config-display pre {
  background: #f8f9fa;
  border-radius: 4px;
  padding: 10px;
  font-family: 'Courier New', monospace;
  font-size: 12px;
  overflow-x: auto;
  border: 1px solid #dee2e6;
}

.config-display ul {
  margin: 10px 0;
  padding-left: 20px;
}

.config-display li {
  color: #6c757d;
  font-size: 13px;
  margin: 4px 0;
}

.chart-wrapper {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.verification-section {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border-radius: 12px;
  padding: 25px;
  margin-top: 40px;
}

.verification-section h2 {
  margin-bottom: 20px;
  font-size: 24px;
}

.verification-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 15px;
}

.verification-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  backdrop-filter: blur(10px);
}

.verification-item h4 {
  margin-bottom: 10px;
  font-size: 16px;
}

.status {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.status .label {
  font-size: 14px;
  opacity: 0.9;
}

.status .value {
  font-family: 'Courier New', monospace;
  font-weight: bold;
}

.status .value.success {
  color: #4ade80;
}

/* 暗色主题适配 */
:global(.dark) .test-section {
  background: linear-gradient(135deg, #2d3748 0%, #1a202c 100%);
  border-color: #4a5568;
}

:global(.dark) .config-display {
  background: #2d3748;
  color: #e2e8f0;
  border-left-color: #4299e1;
}

:global(.dark) .config-display pre {
  background: #1a202c;
  color: #e2e8f0;
  border-color: #4a5568;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .config-test-page {
    padding: 15px;
  }
  
  .verification-grid {
    grid-template-columns: 1fr;
  }
}
</style>