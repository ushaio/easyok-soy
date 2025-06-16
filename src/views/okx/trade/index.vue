<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { NCard, NGrid, NGridItem, NTabPane, NTabs, NButton, NCollapse, NCollapseItem } from 'naive-ui';
import { useTabStore } from '@/store/modules/tab';
import KLineChart from '@/components/KLineChart';
import { okxWebSocketManager, connectOkxWebSocket } from '@/utils/okxWebSocketManager';

// 获取路由参数
const route = useRoute();
const instrumentId = ref(route.query.instrumentId as string);
const instrumentType = ref((route.query.instrumentType as string) || 'SPOT');

// 获取tab store
const tabStore = useTabStore();

// 页面布局相关状态
const activeTab = ref('limit'); // 限价/市价切换
const chartHeight = ref('500px'); // K线图表高度

// WebSocket调试状态
const debugInfo = ref<any>({});
const showDebugPanel = ref(false);

// K线图组件引用
const klineChartRef = ref<any>(null);

// 获取交易类型标签
function getInstrumentTypeLabel(type: string) {
  const typeMap: Record<string, string> = {
    SPOT: '现货',
    FUTURES: '期货',
    OPTION: '期权'
  };
  return typeMap[type] || type;
}

// 设置tab标题
function setTabTitle() {
  if (instrumentId.value) {
    const typeLabel = getInstrumentTypeLabel(instrumentType.value);
    const title = `${instrumentId.value} ${typeLabel}`;
    tabStore.setTabLabel(title);
  }
}

// 组件加载完成后的初始化
onMounted(() => {
  // 订阅实时行情数据
  subscribeMarketData();
  // 加载交易对信息
  loadInstrumentInfo();
});

// 监听路由参数变化，更新tab标题
watch(
  () => route.query,
  () => {
    instrumentId.value = route.query.instrumentId as string;
    instrumentType.value = (route.query.instrumentType as string) || 'SPOT';
    setTabTitle();
  },
  { immediate: false }
);

// 订阅行情数据
function subscribeMarketData() {
  console.log('订阅行情数据');
}

// 加载交易对信息
function loadInstrumentInfo() {
  console.log('加载交易对信息');
}

// 调试相关函数
function updateDebugInfo() {
  debugInfo.value = {
    连接状态: okxWebSocketManager.getState(),
    订阅统计: okxWebSocketManager.getSubscriptionStats(),
    已订阅频道: okxWebSocketManager.getSubscribedChannels(),
    调试时间: new Date().toLocaleTimeString()
  };
}

function forceConnectWebSocket() {
  console.log('强制连接WebSocket...');
  connectOkxWebSocket().then(connected => {
    console.log('连接结果:', connected);
    updateDebugInfo();
  });
}

function toggleDebugPanel() {
  showDebugPanel.value = !showDebugPanel.value;
  if (showDebugPanel.value) {
    updateDebugInfo();
    // 每2秒更新一次调试信息
    const timer = setInterval(() => {
      if (showDebugPanel.value) {
        updateDebugInfo();
      } else {
        clearInterval(timer);
      }
    }, 2000);
  }
}

function getDebugInfo() {
  updateDebugInfo();
  console.log('=== 交易页面WebSocket调试信息 ===');
  console.log('交易对:', instrumentId.value);
  console.log('WebSocket管理器状态:', okxWebSocketManager.getState());
  console.log('订阅统计:', okxWebSocketManager.getSubscriptionStats());
  console.log('已订阅频道:', okxWebSocketManager.getSubscribedChannels());
}

function testKlineSubscription() {
  console.log('=== 测试K线订阅 ===');
  if (klineChartRef.value) {
    console.log('调用K线组件的强制订阅方法...');
    klineChartRef.value.forceSubscribeKlineData?.();
  } else {
    console.error('K线图组件引用不存在');
  }
}
</script>

<template>
  <div class="trade-page-container">
    <!-- 页面头部 -->
    <div class="trade-header">
      <div class="instrument-info">
        <h2 class="instrument-title">{{ instrumentId }}</h2>
        <span class="instrument-type">{{ getInstrumentTypeLabel(instrumentType) }}</span>
      </div>
      <div class="market-info">
        <!-- 这里将显示实时价格、24h涨跌幅等信息 -->
        <NButton size="small" @click="toggleDebugPanel" quaternary>
          {{ showDebugPanel ? '隐藏调试' : 'WebSocket调试' }}
        </NButton>
        <NButton size="small" @click="getDebugInfo" quaternary>
          控制台调试
        </NButton>
        <NButton size="small" @click="testKlineSubscription" type="primary">
          测试K线订阅
        </NButton>
      </div>
    </div>

    <!-- WebSocket调试面板 -->
    <NCollapse v-if="showDebugPanel" class="debug-panel">
      <NCollapseItem title="WebSocket连接状态" name="debug">
        <div class="debug-content">
          <pre>{{ JSON.stringify(debugInfo, null, 2) }}</pre>
          <div class="debug-actions">
            <NButton size="small" @click="forceConnectWebSocket">强制连接</NButton>
            <NButton size="small" @click="updateDebugInfo">刷新状态</NButton>
          </div>
        </div>
      </NCollapseItem>
    </NCollapse>

    <!-- 主要内容区域 -->
    <div class="trade-content">
      <!-- 左侧：K线图和交易面板 -->
      <div class="trade-left-panel">
        <!-- K线图表区域 -->
        <NCard title="K线图表" class="chart-card">
          <KLineChart 
            ref="klineChartRef"
            :instrument-id="instrumentId" 
            :instrument-type="instrumentType" 
            :height="chartHeight"
            theme="light"
            exchange-code="okx"
            :enable-realtime="true"
            :realtime-data-type="'index'"
            :default-period="'1m'"
          />
        </NCard>

        <!-- 交易面板 -->
        <NCard title="交易" class="trade-card">
          <NTabs v-model:value="activeTab" type="segment" class="trade-tabs">
            <NTabPane name="limit" tab="限价交易">
              <!-- 限价交易表单 -->
              <div class="trade-form">
                <!-- 交易表单内容 -->
              </div>
            </NTabPane>
            <NTabPane name="market" tab="市价交易">
              <!-- 市价交易表单 -->
              <div class="trade-form">
                <!-- 交易表单内容 -->
              </div>
            </NTabPane>
          </NTabs>
        </NCard>
      </div>

      <!-- 右侧：数据面板和持仓信息 -->
      <div class="trade-right-panel">
        <!-- 数据面板 -->
        <NCard title="市场数据" class="market-data-card">
          <NGrid :cols="2" :x-gap="12">
            <NGridItem>
              <div class="data-item">
                <span class="label">24h最高</span>
                <span class="value">--</span>
              </div>
            </NGridItem>
            <NGridItem>
              <div class="data-item">
                <span class="label">24h最低</span>
                <span class="value">--</span>
              </div>
            </NGridItem>
            <NGridItem>
              <div class="data-item">
                <span class="label">24h成交量</span>
                <span class="value">--</span>
              </div>
            </NGridItem>
            <NGridItem>
              <div class="data-item">
                <span class="label">24h成交额</span>
                <span class="value">--</span>
              </div>
            </NGridItem>
          </NGrid>
        </NCard>

        <!-- 持仓面板 -->
        <NCard title="当前持仓" class="positions-card">
          <div class="no-positions">暂无持仓</div>
        </NCard>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trade-page-container {
  padding: 16px;
  height: 100%;
  background-color: #f8f9fa;
}

.trade-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.instrument-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.instrument-title {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
}

.instrument-type {
  padding: 4px 8px;
  background-color: #f0b90b;
  color: white;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 500;
}

.trade-content {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 16px;
  height: calc(100vh - 120px);
}

.trade-left-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.chart-card {
  flex: 1;
}

.chart-container {
  width: 100%;
  height: 100%;
  background-color: #fff;
  border-radius: 4px;
  position: relative;
}

.trade-card {
  height: 320px;
}

.trade-tabs {
  margin-top: -8px;
}

.trade-form {
  padding: 16px 0;
}

.trade-right-panel {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.market-data-card,
.positions-card {
  background-color: #fff;
}

.data-item {
  display: flex;
  flex-direction: column;
  padding: 8px;
}

.data-item .label {
  font-size: 12px;
  color: #666;
}

.data-item .value {
  font-size: 14px;
  font-weight: 500;
  color: #1a1a1a;
  margin-top: 4px;
}

.no-positions {
  text-align: center;
  padding: 32px 0;
  color: #999;
}

.market-info {
  display: flex;
  gap: 8px;
  align-items: center;
}

.debug-panel {
  margin-bottom: 16px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

.debug-content {
  max-height: 300px;
  overflow-y: auto;
}

.debug-content pre {
  background-color: #f5f5f5;
  padding: 12px;
  border-radius: 4px;
  font-size: 12px;
  margin: 0 0 12px 0;
}

.debug-actions {
  display: flex;
  gap: 8px;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .trade-page-container {
    background-color: #141414;
  }

  .instrument-title {
    color: #fff;
  }

  .data-item .label {
    color: #999;
  }

  .data-item .value {
    color: #fff;
  }

  .no-positions {
    color: #666;
  }
}
</style>
