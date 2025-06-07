<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute } from 'vue-router';
import { NCard, NDivider, NGrid, NGridItem, NTabPane, NTabs } from 'naive-ui';

// 获取路由参数
const route = useRoute();
const instrumentId = ref(route.query.instrumentId as string);

// 页面布局相关状态
const activeTab = ref('limit'); // 限价/市价切换
const chartHeight = ref('500px'); // K线图表高度

// 组件加载完成后的初始化
onMounted(() => {
  // 初始化K线图表
  initChart();
  // 订阅实时行情数据
  subscribeMarketData();
  // 加载交易对信息
  loadInstrumentInfo();
});

// 初始化图表
function initChart() {
  // TODO: 实现K线图表初始化
}

// 订阅行情数据
function subscribeMarketData() {
  // TODO: 实现行情数据订阅
}

// 加载交易对信息
function loadInstrumentInfo() {
  // TODO: 实现交易对信息加载
}
</script>

<template>
  <div class="trade-page-container">
    <!-- 页面头部 -->
    <div class="trade-header">
      <h2 class="instrument-title">{{ instrumentId }}</h2>
      <div class="market-info">
        <!-- 这里将显示实时价格、24h涨跌幅等信息 -->
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="trade-content">
      <!-- 左侧：K线图和交易面板 -->
      <div class="trade-left-panel">
        <!-- K线图表区域 -->
        <NCard title="K线图表" class="chart-card">
          <div class="chart-container" :style="{ height: chartHeight }">
            <!-- K线图将在这里渲染 -->
          </div>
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

.instrument-title {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a1a;
  margin: 0;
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
  background-color: #fff;
  border-radius: 4px;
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
