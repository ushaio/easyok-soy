<!--
  MyKLineChart 统一组件使用示例
  展示如何在业务页面中简单使用K线图组件
-->
<template>
  <div class="kline-demo-page">
    <!-- 最简单的使用方式 -->
    <MyKLineChart
      v-if="!showAdvanced"
      @chart-ready="onChartReady"
      @error="onError"
      @success="onSuccess"
    />

    <!-- 高级配置使用方式 -->
    <MyKLineChart
      v-else
      :symbol="tradingSymbol"
      :current-price="marketData.price"
      :price-change="marketData.change"
      :price-change-percent="marketData.changePercent"
      :high24h="marketData.high"
      :low24h="marketData.low"
      :volume24h="marketData.volume"
      :initial-period="selectedPeriod"
      :initial-chart-type="chartType"
      :theme="isDark ? 'dark' : 'light'"
      :width="chartWidth"
      :height="chartHeight"
      :show-status-panel="showStatus"
      :enabled-indicators="presetIndicators"
      :enable-persistence="true"
      @chart-ready="onChartReady"
      @period-changed="onPeriodChanged"
      @chart-type-changed="onChartTypeChanged"
      @indicator-toggled="onIndicatorToggled"
      @error="onError"
      @success="onSuccess"
    />

    <!-- 控制面板 -->
    <div class="demo-controls">
      <n-space>
        <n-button @click="showAdvanced = !showAdvanced">
          {{ showAdvanced ? '简单模式' : '高级模式' }}
        </n-button>
        <n-button @click="isDark = !isDark">
          {{ isDark ? '亮色主题' : '暗色主题' }}
        </n-button>
        <n-button @click="showStatus = !showStatus">
          {{ showStatus ? '隐藏状态' : '显示状态' }}
        </n-button>
        <n-button @click="changeSymbol">
          切换交易对: {{ tradingSymbol }}
        </n-button>
      </n-space>
    </div>

    <!-- 状态显示 -->
    <div class="demo-status">
      <n-alert v-if="lastMessage" :type="messageType" closable @close="clearMessage">
        {{ lastMessage }}
      </n-alert>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { NButton, NSpace, NAlert } from 'naive-ui';
import MyKLineChart from '@/components/myklinecharts/index.vue';

// 定义页面名称
defineOptions({
  name: 'MyKLineChartDemo'
});

// ===== 响应式数据 =====
const showAdvanced = ref(false);
const isDark = ref(false);
const showStatus = ref(false);
const lastMessage = ref('');
const messageType = ref<'success' | 'error' | 'info'>('info');

// 交易对配置
const symbols = ['BTC-USDT', 'ETH-USDT', 'BNB-USDT', 'ADA-USDT'];
const currentSymbolIndex = ref(0);
const tradingSymbol = computed(() => symbols[currentSymbolIndex.value]);

// 市场数据模拟
const marketData = ref({
  price: 43250.50,
  change: 1325.40,
  changePercent: 3.17,
  high: 44180.00,
  low: 41900.25,
  volume: 125480000
});

// 图表配置
const selectedPeriod = ref('1d');
const chartType = ref('candle_solid');
const chartWidth = ref('100%');
const chartHeight = ref('600px');

// 预设指标
const presetIndicators = ref({
  MA: true,
  VOL: true,
  MACD: false
});

// ===== 事件处理函数 =====
const onChartReady = (chartInstance: any) => {
  console.log('📈 业务页面接收到图表就绪事件', chartInstance);
  showMessage('K线图初始化成功！', 'success');
};

const onPeriodChanged = (period: string) => {
  console.log('📅 时间周期变化:', period);
  selectedPeriod.value = period;
  showMessage(`时间周期已切换为: ${period}`, 'info');
};

const onChartTypeChanged = (type: string) => {
  console.log('🎨 图表类型变化:', type);
  chartType.value = type;
  showMessage(`图表类型已切换为: ${type}`, 'info');
};

const onIndicatorToggled = (indicatorName: string, enabled: boolean) => {
  console.log('📊 指标切换:', indicatorName, enabled);
  showMessage(`${indicatorName}指标已${enabled ? '开启' : '关闭'}`, 'info');
};

const onSuccess = (message: string) => {
  showMessage(message, 'success');
};

const onError = (error: string) => {
  console.error('❌ K线图错误:', error);
  showMessage(error, 'error');
};

// ===== 工具函数 =====
const showMessage = (message: string, type: 'success' | 'error' | 'info') => {
  lastMessage.value = message;
  messageType.value = type;

  // 自动清除成功和信息消息
  if (type !== 'error') {
    setTimeout(() => {
      clearMessage();
    }, 3000);
  }
};

const clearMessage = () => {
  lastMessage.value = '';
};

const changeSymbol = () => {
  currentSymbolIndex.value = (currentSymbolIndex.value + 1) % symbols.length;

  // 模拟更新市场数据
  const basePrice = Math.random() * 50000 + 20000;
  const change = (Math.random() - 0.5) * 2000;
  const changePercent = (change / basePrice) * 100;

  marketData.value = {
    price: Number(basePrice.toFixed(2)),
    change: Number(change.toFixed(2)),
    changePercent: Number(changePercent.toFixed(2)),
    high: Number((basePrice + Math.abs(change) * 0.5).toFixed(2)),
    low: Number((basePrice - Math.abs(change) * 0.5).toFixed(2)),
    volume: Math.floor(Math.random() * 100000000) + 50000000
  };

  showMessage(`已切换到交易对: ${tradingSymbol.value}`, 'info');
};
</script>

<style scoped>
.kline-demo-page {
  padding: 20px;
  height: 100vh;
  display: flex;
  flex-direction: column;
  gap: 16px;
  background: var(--bg-color, #f5f5f5);
}

.demo-controls {
  flex-shrink: 0;
  padding: 16px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.demo-status {
  flex-shrink: 0;
  min-height: 20px;
}

/* 暗色主题适配 */
:global(.dark) .kline-demo-page {
  background: #1a1a1a;
}

:global(.dark) .demo-controls {
  background: #2d2d2d;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .kline-demo-page {
    padding: 10px;
    gap: 10px;
  }

  .demo-controls {
    padding: 12px;
  }
}
</style>
