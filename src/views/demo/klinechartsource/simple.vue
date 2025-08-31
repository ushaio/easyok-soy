<template>
  <div class="kline-demo-page">
    <!-- K线图组件使用示例 -->
    <div class="demo-layout">
      <!-- K线图表组件 -->
      <div class="chart-section">
        <MyKLineCharts
          :symbol="demoData.symbol"
          :currency="demoData.currency"
          :contract-type="demoData.contractType"
          :current-price="demoData.currentPrice"
          :price-change="demoData.priceChange"
          :price-change-percent="demoData.priceChangePercent"
          :high24h="demoData.high24h"
          :low24h="demoData.low24h"
          :volume24h="demoData.volume24h"
          :initial-period="demoData.initialPeriod"
          :show-grid="demoData.showGrid"
          :show-crosshair="demoData.showCrosshair"
          :enable-persistence="true"
          :height="'100vh'"
          @period-change="handlePeriodChange"
          @indicator-toggle="handleIndicatorToggle"
          @chart-ready="handleChartReady"
          @data-load="handleDataLoad"
          @error="handleChartError"
        />
      </div>

      <!-- 控制面板 -->
      <div class="control-section">
        <n-card title="组件控制面板" class="control-panel">
          <n-space vertical>
            <!-- 交易对切换 -->
            <div class="control-group">
              <label>交易对:</label>
              <n-select
                v-model:value="demoData.symbol"
                :options="symbolOptions"
                placeholder="选择交易对"
              />
            </div>

            <!-- 价格模拟 -->
            <div class="control-group">
              <label>当前价格:</label>
              <n-input-number
                v-model:value="demoData.currentPrice"
                :step="0.01"
                placeholder="当前价格"
              />
            </div>

            <!-- 涨跌幅模拟 -->
            <div class="control-group">
              <label>24h涨跌幅(%):</label>
              <n-input-number
                v-model:value="demoData.priceChangePercent"
                :step="0.01"
                placeholder="涨跌幅"
                @update:value="(value: number | null) => updatePriceChange(value || 0)"
              />
            </div>

            <!-- 图表设置 -->
            <div class="control-group">
              <n-space vertical>
                <n-checkbox v-model:checked="demoData.showGrid">显示网格</n-checkbox>
                <n-checkbox v-model:checked="demoData.showCrosshair">显示十字线</n-checkbox>
              </n-space>
            </div>

            <!-- 状态显示 -->
            <div class="status-info">
              <h4>组件状态:</h4>
              <p>当前周期: {{ currentStatus.period }}</p>
              <p>图表状态: {{ currentStatus.chartReady ? '已就绪' : '初始化中' }}</p>
              <p>错误信息: {{ currentStatus.error || '无' }}</p>
            </div>
          </n-space>
        </n-card>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { NCard, NSpace, NSelect, NInputNumber, NCheckbox } from 'naive-ui';
import MyKLineCharts from '@/components/myklinecharts';

// 页面标题
defineOptions({
  name: 'KLineChartSourceDemo'
});

// Demo数据
const demoData = reactive({
  symbol: 'BTC-USDT',
  currency: 'USDT',
  contractType: '永续',
  currentPrice: 43250.50,
  priceChange: 1325.40,
  priceChangePercent: 3.17,
  high24h: 44180.00,
  low24h: 41900.25,
  volume24h: 125480000,
  initialPeriod: '1d',
  showGrid: true,
  showCrosshair: true
});

// 交易对选项
const symbolOptions = [
  { label: 'BTC-USDT', value: 'BTC-USDT' },
  { label: 'ETH-USDT', value: 'ETH-USDT' },
  { label: 'BNB-USDT', value: 'BNB-USDT' },
  { label: 'ADA-USDT', value: 'ADA-USDT' }
];

// 组件状态
const currentStatus = reactive({
  period: '1d',
  chartReady: false,
  error: ''
});

// 事件处理函数
const handlePeriodChange = (period: string) => {
  currentStatus.period = period;
  console.log('周期变更:', period);
};

const handleIndicatorToggle = (indicator: string, enabled: boolean) => {
  console.log('指标切换:', indicator, enabled);
};

const handleChartReady = (chart: any) => {
  currentStatus.chartReady = true;
  console.log('图表就绪:', chart);
};

const handleDataLoad = (data: any) => {
  console.log('数据加载:', data);
};

const handleChartError = (error: string) => {
  currentStatus.error = error;
  console.error('图表错误:', error);
};

// 更新价格变化
const updatePriceChange = (percent: number) => {
  demoData.priceChange = (demoData.currentPrice * percent) / 100;
};
</script>

<style scoped>
.kline-demo-page {
  height: 100vh;
  padding: 16px;
  background: var(--body-color, #f5f5f5);
}

.demo-layout {
  display: flex;
  gap: 16px;
  height: 100%;
}

.chart-section {
  flex: 1;
  min-width: 0;
}

.control-section {
  width: 320px;
  flex-shrink: 0;
}

.control-panel {
  height: fit-content;
}

.control-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.control-group label {
  font-weight: 500;
  color: var(--text-color-2);
}

.status-info {
  margin-top: 16px;
  padding: 12px;
  background: var(--card-color);
  border-radius: 6px;
  border: 1px solid var(--border-color);
}

.status-info h4 {
  margin: 0 0 8px 0;
  font-size: 14px;
  color: var(--text-color-1);
}

.status-info p {
  margin: 4px 0;
  font-size: 13px;
  color: var(--text-color-2);
}

@media (max-width: 1024px) {
  .demo-layout {
    flex-direction: column;
  }
  
  .control-section {
    width: 100%;
    order: -1;
  }
  
  .chart-section {
    height: 70vh;
  }
}
</style>