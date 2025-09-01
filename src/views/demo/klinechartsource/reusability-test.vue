<template>
  <div class="simple-kline-demo">
    <h2>K线图组件复用性测试</h2>
    
    <!-- 示例1: 基础K线图 -->
    <div class="demo-section">
      <h3>示例1: 基础K线图 (BTC-USDT)</h3>
      <KLineChart
        :symbol="{ ticker: 'BTC-USDT', pricePrecision: 2 }"
        :initial-period="'1d'"
        :chart-options="{ height: 300 }"
        @ready="onChart1Ready"
      />
    </div>

    <!-- 示例2: 简化版K线图 (无控制面板) -->
    <div class="demo-section">
      <h3>示例2: 简化版K线图 (ETH-USDT，无控制)</h3>
      <KLineChart
        :symbol="{ ticker: 'ETH-USDT', pricePrecision: 2 }"
        :initial-period="'4h'"
        :chart-options="{ height: 250 }"
        :show-controls="false"
        @ready="onChart2Ready"
      />
    </div>

    <!-- 示例3: 自定义数据源 -->
    <div class="demo-section">
      <h3>示例3: 自定义数据源 (SOL-USDT)</h3>
      <KLineChart
        :symbol="{ ticker: 'SOL-USDT', pricePrecision: 3 }"
        :initial-period="'1h'"
        :chart-options="{ height: 350 }"
        :data-source="customDataSource"
        :show-chart-actions="false"
        @data-load="onCustomDataLoad"
        @ready="onChart3Ready"
      />
    </div>

    <!-- 状态信息 -->
    <div class="status-info">
      <h3>组件状态</h3>
      <div class="status-grid">
        <div class="status-item">
          <span class="status-label">图表1状态:</span>
          <span :class="chart1Ready ? 'status-ready' : 'status-loading'">
            {{ chart1Ready ? '已就绪' : '初始化中...' }}
          </span>
        </div>
        <div class="status-item">
          <span class="status-label">图表2状态:</span>
          <span :class="chart2Ready ? 'status-ready' : 'status-loading'">
            {{ chart2Ready ? '已就绪' : '初始化中...' }}
          </span>
        </div>
        <div class="status-item">
          <span class="status-label">图表3状态:</span>
          <span :class="chart3Ready ? 'status-ready' : 'status-loading'">
            {{ chart3Ready ? '已就绪' : '初始化中...' }}
          </span>
        </div>
        <div class="status-item">
          <span class="status-label">自定义数据:</span>
          <span class="status-info-text">{{ customDataStatus }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import KLineChart from '@/components/KLineChart/index.vue';

// 组件状态跟踪
const chart1Ready = ref(false);
const chart2Ready = ref(false);
const chart3Ready = ref(false);
const customDataStatus = ref('等待加载...');

// 自定义数据源配置
const customDataSource = {
  loadData: async (symbol: string, period: string) => {
    customDataStatus.value = '正在加载自定义数据...';
    
    // 模拟异步数据加载
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 生成自定义模拟数据 (SOL价格范围)
    const mockData = [];
    const basePrice = 100; // SOL基础价格
    let currentPrice = basePrice;
    const now = Date.now();
    const intervalMs = 60 * 60 * 1000; // 1小时
    
    for (let i = 0; i < 500; i++) {
      const timestamp = now - (500 - 1 - i) * intervalMs;
      const priceChange = (Math.random() - 0.5) * 2 * 0.03 * currentPrice;
      const open = currentPrice;
      const close = open + priceChange;
      const high = Math.max(open, close) + Math.random() * 0.02 * currentPrice;
      const low = Math.min(open, close) - Math.random() * 0.02 * currentPrice;
      const volume = Math.floor(Math.random() * 50000 + 5000);

      mockData.push({
        timestamp,
        open: Number(open.toFixed(3)),
        high: Number(high.toFixed(3)),
        low: Number(low.toFixed(3)),
        close: Number(close.toFixed(3)),
        volume
      });

      currentPrice = close;
    }
    
    customDataStatus.value = `已加载 ${mockData.length} 条数据`;
    return mockData;
  },
  enableRealtime: false
};

// 事件处理函数
const onChart1Ready = (chartInstance: any) => {
  console.log('图表1初始化完成:', chartInstance);
  chart1Ready.value = true;
};

const onChart2Ready = (chartInstance: any) => {
  console.log('图表2初始化完成:', chartInstance);
  chart2Ready.value = true;
};

const onChart3Ready = (chartInstance: any) => {
  console.log('图表3初始化完成:', chartInstance);
  chart3Ready.value = true;
};

const onCustomDataLoad = (data: any[]) => {
  console.log('自定义数据加载完成:', data.length, '条记录');
  customDataStatus.value = `数据加载完成: ${data.length} 条记录`;
};
</script>

<style scoped>
.simple-kline-demo {
  padding: 20px;
  max-width: 1200px;
  margin: 0 auto;
}

.demo-section {
  margin-bottom: 40px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
}

.demo-section h3 {
  margin: 0;
  padding: 16px 20px;
  background-color: #f9fafb;
  border-bottom: 1px solid #e5e7eb;
  font-size: 16px;
  font-weight: 600;
  color: #374151;
}

.status-info {
  background-color: #f8fafc;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 20px;
  margin-top: 30px;
}

.status-info h3 {
  margin: 0 0 16px 0;
  font-size: 16px;
  color: #1f2937;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 12px;
}

.status-item {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  background-color: white;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
}

.status-label {
  font-weight: 500;
  color: #6b7280;
}

.status-ready {
  color: #059669;
  font-weight: 600;
}

.status-loading {
  color: #d97706;
  font-weight: 500;
}

.status-info-text {
  color: #374151;
  font-size: 14px;
}

/* 深色主题支持 */
.dark .demo-section h3 {
  background-color: #1f2937;
  border-bottom-color: #374151;
  color: #f3f4f6;
}

.dark .status-info {
  background-color: #1e293b;
  border-color: #334155;
}

.dark .status-info h3 {
  color: #f1f5f9;
}

.dark .status-item {
  background-color: #0f172a;
  border-color: #334155;
}
</style>