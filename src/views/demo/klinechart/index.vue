<script setup lang="ts">
import { onMounted, reactive, ref } from "vue";
import {
  NAlert,
  NButton,
  NCard,
  NDivider,
  NPageHeader,
  NSelect,
  NSpace,
  NSwitch,
  NTabPane,
  NTabs,
} from "naive-ui";
import { useThemeStore } from "@/store/modules/theme";
import KLineChart from "@/components/KLineChart";
import generatedDataList from "./generatedDataList.js";

// 主题store
const themeStore = useThemeStore();

// 交易对配置
const tradingPairs = [
  { label: "BTC/USDT", value: "BTC-USDT" },
  { label: "ETH/USDT", value: "ETH-USDT" },
  { label: "BNB/USDT", value: "BNB-USDT" },
  { label: "ADA/USDT", value: "ADA-USDT" },
  { label: "SOL/USDT", value: "SOL-USDT" },
  { label: "DOT/USDT", value: "DOT-USDT" },
  { label: "LINK/USDT", value: "LINK-USDT" },
  { label: "MATIC/USDT", value: "MATIC-USDT" },
];

// 图表配置
const chartConfig = reactive({
  instId: "BTC-USDT",
  instType: "SPOT",
  exchangeCode: "okx",
  enableRealtime: true,
  realtimeDataType: "index" as "index" | "mark-price",
  autoRefresh: false,
  refreshInterval: 5000,
  defaultPeriod: "1h",
  chartType: "candle_solid" as string,
});

// 交易所选项
const exchangeOptions = [
  { label: "OKX", value: "okx" },
  { label: "币安 (Binance)", value: "binance" },
  { label: "火币 (Huobi)", value: "huobi" },
];

// 默认周期选项
const defaultPeriods = [
  { label: "1分钟", value: "1m" },
  { label: "5分钟", value: "5m" },
  { label: "15分钟", value: "15m" },
  { label: "30分钟", value: "30m" },
  { label: "1小时", value: "1h" },
  { label: "4小时", value: "4h" },
  { label: "1天", value: "1d" },
];

// 自动刷新间隔选项
const refreshIntervals = [
  { label: "不刷新", value: 0 },
  { label: "3秒", value: 3000 },
  { label: "5秒", value: 5000 },
  { label: "10秒", value: 10000 },
  { label: "30秒", value: 30000 },
  { label: "1分钟", value: 60000 },
];

// 图表高度选项
const chartHeights = [
  { label: "400px", value: "400px" },
  { label: "500px", value: "500px" },
  { label: "600px", value: "600px" },
  { label: "700px", value: "700px" },
  { label: "800px", value: "800px" },
];
const selectedHeight = ref("600px");

// 实时数据类型选项
const realtimeDataTypes = [
  { label: "指数K线", value: "index" },
  { label: "标记价格K线", value: "mark-price" },
];

// 图表类型选项
const chartTypes = [
  { label: "🕯️ 蜡烛实心", value: "candle_solid" },
  { label: "🕯️ 蜡烛空心", value: "candle_stroke" },
  { label: "📈 蜡烛涨空心", value: "candle_up_stroke" },
  { label: "📉 蜡烛跌空心", value: "candle_down_stroke" },
  { label: "📊 OHLC", value: "ohlc" },
  { label: "📈 面积图", value: "area" },
];

// K线图表组件引用
const klineChartRef = ref<any>();

// 组件状态管理
const componentState = reactive({
  isLoading: false,
  lastUpdateTime: null as Date | null,
  errorMessage: "",
  connectionStatus: "disconnected" as
    | "connected"
    | "disconnected"
    | "connecting"
    | "error",
  dataStats: {
    totalBars: 0,
    loadedBars: 0,
    hasMoreData: false,
  },
});

// 页面功能
const handlePairChange = (value: string) => {
  chartConfig.instId = value;
  componentState.lastUpdateTime = new Date();
  console.log("切换交易对:", value);
};

const handleExchangeChange = (value: string) => {
  chartConfig.exchangeCode = value;
  componentState.lastUpdateTime = new Date();
  console.log("切换交易所:", value);
};

const handleRealtimeToggle = (value: boolean) => {
  chartConfig.enableRealtime = value;
  componentState.lastUpdateTime = new Date();
  console.log("实时更新:", value ? "启用" : "禁用");
};

const handleDataTypeChange = (value: "index" | "mark-price") => {
  chartConfig.realtimeDataType = value;
  componentState.lastUpdateTime = new Date();
  console.log("数据类型:", value);
};

const handleAutoRefreshToggle = (value: boolean) => {
  chartConfig.autoRefresh = value;
  componentState.lastUpdateTime = new Date();
  console.log("自动刷新:", value ? "启用" : "禁用");
};

const handleRefreshIntervalChange = (value: number) => {
  chartConfig.refreshInterval = value;
  chartConfig.autoRefresh = value > 0;
  componentState.lastUpdateTime = new Date();
  console.log("刷新间隔:", `${value}ms`);
};

const handlePeriodChange = (value: string) => {
  chartConfig.defaultPeriod = value;
  componentState.lastUpdateTime = new Date();
  console.log("默认周期:", value);
};

// 图表类型切换处理
const handleChartTypeChange = (value: string) => {
  chartConfig.chartType = value;
  componentState.lastUpdateTime = new Date();
  console.log("图表类型:", value);

  // 调用K线图组件的样式设置方法
  if (klineChartRef.value && klineChartRef.value.setChartType) {
    klineChartRef.value.setChartType(value);
  }
};

// Demo页面的K线数据获取函数 - 生成虚拟数据
const fetchKlineData = async (instId: string, period: string) => {
  console.log("Demo页面获取K线数据:", instId, period);

  try {
    // 根据不同交易对设置不同的基础价格
    const basePrice =
      instId === "BTC-USDT"
        ? 50000
        : instId === "ETH-USDT"
        ? 3000
        : instId === "BNB-USDT"
        ? 300
        : instId === "ADA-USDT"
        ? 0.5
        : instId === "SOL-USDT"
        ? 100
        : instId === "DOT-USDT"
        ? 8
        : instId === "LINK-USDT"
        ? 15
        : instId === "MATIC-USDT"
        ? 1
        : 2000;

    // 根据周期调整数据量
    const dataSize =
      period === "1m"
        ? 500
        : period === "5m"
        ? 400
        : period === "15m"
        ? 350
        : period === "30m"
        ? 300
        : period === "1h"
        ? 250
        : period === "4h"
        ? 200
        : period === "1d"
        ? 150
        : 300;

    // 生成虚拟K线数据
    const mockData = generatedDataList(Date.now(), basePrice, dataSize);
    console.log(
      `生成虚拟K线数据: ${mockData.length} 条，基础价格: ${basePrice}，周期: ${period}`
    );

    // 模拟网络延迟
    await new Promise((resolve) =>
      setTimeout(resolve, Math.random() * 500 + 200)
    );

    return mockData;
  } catch (error) {
    console.error("生成虚拟数据失败:", error);
    return [];
  }
};

// 实时数据处理函数
const handleRealtimeData = (data: any) => {
  console.log("处理实时数据:", data);

  // 调用K线图组件的更新方法
  if (klineChartRef.value && klineChartRef.value.updateKlineChart) {
    klineChartRef.value.updateKlineChart(data);
  }
};

const handleRefresh = () => {
  if (klineChartRef.value) {
    componentState.isLoading = true;
    klineChartRef.value.refreshData();
    componentState.lastUpdateTime = new Date();
    console.log("手动刷新数据");
    setTimeout(() => {
      componentState.isLoading = false;
    }, 1000);
  }
};

const handleResync = () => {
  if (klineChartRef.value) {
    componentState.isLoading = true;
    klineChartRef.value.handleResyncData();
    componentState.lastUpdateTime = new Date();
    console.log("重新同步数据");
    setTimeout(() => {
      componentState.isLoading = false;
    }, 1500);
  }
};

// 获取图表状态信息
const getChartInfo = () => {
  if (klineChartRef.value) {
    const loadingState = klineChartRef.value.getLoadingState();
    const realtimeState = klineChartRef.value.getRealtimeState();

    componentState.connectionStatus = realtimeState.wsConnected
      ? "connected"
      : realtimeState.wsError
      ? "error"
      : "disconnected";

    componentState.dataStats = {
      totalBars: loadingState.hasMoreData ? "未知" : "已加载完成",
      loadedBars: "实时更新",
      hasMoreData: loadingState.hasMoreData,
    };

    console.log("图表状态信息:", { loadingState, realtimeState });
  }
};

// 重置配置到默认值
const resetConfig = () => {
  Object.assign(chartConfig, {
    instId: "BTC-USDT",
    instType: "SPOT",
    exchangeCode: "okx",
    enableRealtime: true,
    realtimeDataType: "index",
    autoRefresh: false,
    refreshInterval: 5000,
    defaultPeriod: "1h",
    chartType: "candle_solid",
  });
  selectedHeight.value = "600px";
  componentState.lastUpdateTime = new Date();
  console.log("配置已重置为默认值");
};

// 获取当前主题
const currentTheme = ref<"light" | "dark">("light");

onMounted(() => {
  // 根据系统主题设置
  const isDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  currentTheme.value = isDark ? "dark" : "light";

  // 监听主题变化
  window
    .matchMedia("(prefers-color-scheme: dark)")
    .addEventListener("change", (e) => {
      currentTheme.value = e.matches ? "dark" : "light";
    });
});
</script>

<template>
  <div class="kline-demo-container">
    <!-- 页面标题 -->
    <NPageHeader
      title="K线图表示例"
      subtitle="基于KLineChart组件的完整K线图表演示"
    >
      <template #extra>
        <NSpace>
          <NButton size="small" quaternary @click="getChartInfo"
            >📊 获取状态</NButton
          >
          <NButton size="small" secondary @click="resetConfig"
            >🔄 重置配置</NButton
          >
          <NButton
            size="small"
            secondary
            :loading="componentState.isLoading"
            @click="handleRefresh"
          >
            🔁 刷新数据
          </NButton>
          <NButton
            size="small"
            type="warning"
            :loading="componentState.isLoading"
            @click="handleResync"
          >
            ⚡ 重新同步
          </NButton>
        </NSpace>
      </template>
    </NPageHeader>

    <NDivider />

    <!-- 配置面板 -->
    <NCard
      title="📋 图表配置"
      size="small"
      :bordered="false"
      class="config-panel"
    >
      <NSpace vertical size="medium">
        <!-- 基础配置行1 -->
        <NSpace align="center" size="large" wrap>
          <div class="config-item">
            <label>🏢 交易所：</label>
            <NSelect
              v-model:value="chartConfig.exchangeCode"
              :options="exchangeOptions"
              style="width: 140px"
              size="small"
              @update:value="handleExchangeChange"
            />
          </div>

          <div class="config-item">
            <label>💰 交易对：</label>
            <NSelect
              v-model:value="chartConfig.instId"
              :options="tradingPairs"
              style="width: 140px"
              size="small"
              @update:value="handlePairChange"
            />
          </div>

          <div class="config-item">
            <label>📏 图表高度：</label>
            <NSelect
              v-model:value="selectedHeight"
              :options="chartHeights"
              style="width: 100px"
              size="small"
            />
          </div>
        </NSpace>

        <!-- 基础配置行2 -->
        <NSpace align="center" size="large" wrap>
          <div class="config-item">
            <label>⏱️ 默认周期：</label>
            <NSelect
              v-model:value="chartConfig.defaultPeriod"
              :options="defaultPeriods"
              style="width: 100px"
              size="small"
              @update:value="handlePeriodChange"
            />
          </div>

          <div class="config-item">
            <label>🔄 自动刷新：</label>
            <NSelect
              v-model:value="chartConfig.refreshInterval"
              :options="refreshIntervals"
              style="width: 100px"
              size="small"
              @update:value="handleRefreshIntervalChange"
            />
          </div>

          <div class="config-item">
            <label>📡 实时更新：</label>
            <NSwitch
              v-model:value="chartConfig.enableRealtime"
              size="small"
              @update:value="handleRealtimeToggle"
            />
          </div>

          <div v-if="chartConfig.enableRealtime" class="config-item">
            <label>📊 数据类型：</label>
            <NSelect
              v-model:value="chartConfig.realtimeDataType"
              :options="realtimeDataTypes"
              style="width: 120px"
              size="small"
              @update:value="handleDataTypeChange"
            />
          </div>
        </NSpace>

        <!-- 图表类型配置行 -->
        <NSpace align="center" size="large" wrap>
          <div class="config-item">
            <label>📈 图表类型：</label>
            <NSelect
              v-model:value="chartConfig.chartType"
              :options="chartTypes"
              style="width: 140px"
              size="small"
              @update:value="handleChartTypeChange"
            />
          </div>
        </NSpace>

        <!-- 状态信息 -->
        <div v-if="componentState.lastUpdateTime" class="status-info">
          <NAlert type="info" size="small">
            <template #header>
              <NSpace align="center" size="small">
                <span>📊 运行状态</span>
                <div
                  class="status-indicator"
                  :class="componentState.connectionStatus"
                ></div>
                <span class="status-text">
                  {{
                    componentState.connectionStatus === "connected"
                      ? "实时连接"
                      : componentState.connectionStatus === "error"
                      ? "连接错误"
                      : componentState.connectionStatus === "connecting"
                      ? "连接中"
                      : "离线状态"
                  }}
                </span>
              </NSpace>
            </template>

            <NSpace align="center" size="medium">
              <span
                >⏰ 最后更新:
                {{ componentState.lastUpdateTime?.toLocaleTimeString() }}</span
              >
              <span v-if="componentState.isLoading" class="loading-text"
                >⏳ 加载中...</span
              >
            </NSpace>
          </NAlert>
        </div>

        <!-- 功能说明 -->
        <NAlert type="info" size="small">
          <template #header>💡 功能说明</template>

          支持多交易所、多周期切换、实时WebSocket更新、历史数据加载、主题适配等完整功能。
          可通过配置面板调整交易对、数据源等参数。点击图表周期按钮可快速切换不同时间周期。
        </NAlert>
      </NSpace>
    </NCard>

    <!-- K线图表 -->
    <NCard
      title="K线图表"
      size="small"
      :bordered="false"
      class="chart-container"
    >
      <KLineChart
        ref="klineChartRef"
        :inst-id="chartConfig.instId"
        :inst-type="chartConfig.instType"
        :exchange-code="chartConfig.exchangeCode"
        :height="selectedHeight"
        :theme="currentTheme"
        :default-period="chartConfig.defaultPeriod"
        :fetch-data="fetchKlineData"
        :on-realtime-data="handleRealtimeData"
      />
    </NCard>

    <!-- 示例标签页 -->
    <NTabs type="card" class="demo-tabs">
      <NTabPane name="features" tab="功能特性">
        <NSpace vertical size="medium">
          <div class="feature-list">
            <h4>📊 核心功能</h4>
            <ul>
              <li>✅ 多周期支持：1分钟到1个月的完整周期选择</li>
              <li>✅ 实时数据：WebSocket实时K线数据更新</li>
              <li>✅ 历史加载：向前滚动自动加载历史数据</li>
              <li>✅ 图表类型：支持蜡烛图、OHLC、面积图等多种显示样式</li>
              <li>✅ 主题适配：支持明暗主题切换</li>
              <li>✅ 响应式设计：适配移动端和桌面端</li>
              <li>✅ 错误处理：完整的加载状态和错误处理</li>
            </ul>
          </div>

          <div class="feature-list">
            <h4>⚡ 性能优化</h4>
            <ul>
              <li>✅ 懒加载：按需加载历史数据，减少初始加载时间</li>
              <li>✅ WebSocket连接管理：智能连接复用和断线重连</li>
              <li>✅ 数据缓存：避免重复请求相同数据</li>
              <li>✅ 内存管理：组件卸载时自动清理资源</li>
            </ul>
          </div>
        </NSpace>
      </NTabPane>

      <NTabPane name="api" tab="API说明">
        <div class="api-docs">
          <h4>Props 参数</h4>
          <table class="api-table">
            <thead>
              <tr>
                <th>参数</th>
                <th>类型</th>
                <th>默认值</th>
                <th>说明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>instId</td>
                <td>string</td>
                <td>''</td>
                <td>交易对ID，如 'BTC-USDT'</td>
              </tr>
              <tr>
                <td>enableRealtime</td>
                <td>boolean</td>
                <td>false</td>
                <td>是否启用实时WebSocket更新</td>
              </tr>
              <tr>
                <td>realtimeDataType</td>
                <td>'index' | 'mark-price'</td>
                <td>'index'</td>
                <td>实时数据类型：指数K线或标记价格K线</td>
              </tr>
              <tr>
                <td>height</td>
                <td>string</td>
                <td>'500px'</td>
                <td>图表高度</td>
              </tr>
              <tr>
                <td>theme</td>
                <td>'light' | 'dark'</td>
                <td>'light'</td>
                <td>主题模式</td>
              </tr>
              <tr>
                <td>chartType</td>
                <td>string</td>
                <td>'candle_solid'</td>
                <td>图表类型：蜡烛实心、空心、OHLC、面积图等</td>
              </tr>
            </tbody>
          </table>
        </div>
      </NTabPane>
    </NTabs>
  </div>
</template>

<style scoped>
.kline-demo-container {
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  min-height: 100vh;
}

.config-panel {
  margin-bottom: 20px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border-radius: 12px;
  overflow: hidden;
  backdrop-filter: blur(10px);
  background: rgba(255, 255, 255, 0.9);
}

.config-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(255, 255, 255, 0.7);
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.3);
  transition: all 0.3s ease;
  backdrop-filter: blur(5px);
}

.config-item:hover {
  background: rgba(255, 255, 255, 0.9);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
}

.config-item label {
  font-size: 14px;
  color: #374151;
  white-space: nowrap;
  min-width: 80px;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 4px;
}

.chart-container {
  margin-bottom: 24px;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1),
    0 4px 6px -2px rgba(0, 0, 0, 0.05);
  border-radius: 12px;
  overflow: hidden;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
}

.demo-tabs {
  margin-top: 20px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  overflow: hidden;
}

.feature-list {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 20px;
  border-radius: 12px;
  border: none;
  box-shadow: 0 8px 16px rgba(102, 126, 234, 0.3);
  transition: transform 0.3s ease;
}

.feature-list:hover {
  transform: translateY(-2px);
  box-shadow: 0 12px 24px rgba(102, 126, 234, 0.4);
}

.feature-list h4 {
  margin: 0 0 16px 0;
  color: #fff;
  font-size: 18px;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
}

.feature-list ul {
  margin: 0;
  padding-left: 20px;
  color: rgba(255, 255, 255, 0.9);
}

.feature-list li {
  margin-bottom: 10px;
  line-height: 1.6;
  transition: color 0.2s ease;
}

.feature-list li:hover {
  color: #fff;
}

.api-docs {
  padding: 20px;
  background: rgba(249, 250, 251, 0.8);
  border-radius: 12px;
}

.api-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 16px;
  background: rgba(255, 255, 255, 0.9);
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

.api-table th,
.api-table td {
  padding: 16px;
  text-align: left;
  border-bottom: 1px solid rgba(229, 231, 235, 0.5);
}

.api-table th {
  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);
  color: white;
  font-weight: 600;
  font-size: 14px;
}

.api-table td {
  color: #6b7280;
  font-size: 14px;
}

.api-table tr:hover td {
  background: rgba(79, 70, 229, 0.05);
  color: #374151;
}

.api-table code {
  background: linear-gradient(135deg, #f3e8ff 0%, #e0e7ff 100%);
  padding: 4px 8px;
  border-radius: 6px;
  font-family: "Fira Code", monospace;
  font-size: 13px;
  color: #7c3aed;
  font-weight: 500;
}

/* 状态指示器样式 */
.status-info {
  margin: 16px 0;
}

.status-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background-color: #9ca3af;
  transition: all 0.3s ease;
  position: relative;
}

.status-indicator::after {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.8);
}

.status-indicator.connected {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  box-shadow: 0 0 20px rgba(16, 185, 129, 0.6);
  animation: pulse-green 2s infinite;
}

.status-indicator.error {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  box-shadow: 0 0 20px rgba(239, 68, 68, 0.6);
  animation: pulse-red 2s infinite;
}

.status-indicator.connecting {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  box-shadow: 0 0 20px rgba(245, 158, 11, 0.6);
  animation: pulse-yellow 1s infinite;
}

@keyframes pulse-green {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.1);
  }
}

@keyframes pulse-red {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.1);
  }
}

@keyframes pulse-yellow {
  0%,
  100% {
    opacity: 1;
    transform: scale(1);
  }
  50% {
    opacity: 0.7;
    transform: scale(1.1);
  }
}

.status-text {
  font-size: 12px;
  color: #374151;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.loading-text {
  color: #f59e0b;
  font-weight: 600;
  animation: loading-pulse 1.5s infinite;
}

@keyframes loading-pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.5;
  }
}

/* 按钮样式增强 */
:deep(.n-button) {
  border-radius: 8px !important;
  transition: all 0.3s ease !important;
  font-weight: 500 !important;
}

:deep(.n-button:hover) {
  transform: translateY(-1px) !important;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1) !important;
}

/* 卡片样式增强 */
:deep(.n-card) {
  border-radius: 12px !important;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1) !important;
}

:deep(.n-card-header) {
  background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%) !important;
  border-bottom: 1px solid rgba(226, 232, 240, 0.5) !important;
  font-weight: 600 !important;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .kline-demo-container {
    background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
  }

  .config-panel {
    background: rgba(31, 41, 55, 0.9);
  }

  .config-item {
    background: rgba(55, 65, 81, 0.7);
    border-color: rgba(75, 85, 99, 0.3);
  }

  .config-item:hover {
    background: rgba(55, 65, 81, 0.9);
  }

  .config-item label {
    color: #d1d5db;
  }

  .chart-container {
    background: rgba(31, 41, 55, 0.95);
  }

  .demo-tabs {
    background: rgba(31, 41, 55, 0.9);
  }

  .feature-list {
    background: linear-gradient(135deg, #4338ca 0%, #5b21b6 100%);
  }

  .api-table {
    background: rgba(31, 41, 55, 0.9);
  }

  .api-table th {
    background: linear-gradient(135deg, #3730a3 0%, #6b21a8 100%);
  }

  .api-table td {
    color: #9ca3af;
    border-bottom-color: rgba(75, 85, 99, 0.3);
  }

  .api-table tr:hover td {
    background: rgba(67, 56, 202, 0.1);
    color: #d1d5db;
  }

  .status-text {
    color: #d1d5db;
  }

  :deep(.n-card-header) {
    background: linear-gradient(135deg, #374151 0%, #1f2937 100%) !important;
    border-bottom-color: rgba(75, 85, 99, 0.3) !important;
    color: #f3f4f6 !important;
  }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .kline-demo-container {
    padding: 16px;
  }
}

@media (max-width: 768px) {
  .kline-demo-container {
    padding: 12px;
  }

  .config-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 6px;
  }

  .config-item label {
    font-size: 13px;
    min-width: auto;
  }

  .feature-list {
    padding: 16px;
  }

  .feature-list h4 {
    font-size: 16px;
  }

  .api-table {
    font-size: 12px;
  }

  .api-table th,
  .api-table td {
    padding: 12px 8px;
  }
}

@media (max-width: 480px) {
  .kline-demo-container {
    padding: 8px;
  }

  .config-panel,
  .chart-container,
  .demo-tabs {
    border-radius: 8px;
  }

  .feature-list {
    padding: 12px;
  }

  .api-table th,
  .api-table td {
    padding: 8px 4px;
  }
}

/* 动画效果 */
.kline-demo-container > * {
  animation: slideInUp 0.6s ease-out;
}

.kline-demo-container > *:nth-child(1) {
  animation-delay: 0.1s;
}
.kline-demo-container > *:nth-child(2) {
  animation-delay: 0.2s;
}
.kline-demo-container > *:nth-child(3) {
  animation-delay: 0.3s;
}
.kline-demo-container > *:nth-child(4) {
  animation-delay: 0.4s;
}
.kline-demo-container > *:nth-child(5) {
  animation-delay: 0.5s;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* 滚动条样式 */
::-webkit-scrollbar {
  width: 8px;
}

::-webkit-scrollbar-track {
  background: rgba(243, 244, 246, 0.5);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb {
  background: linear-gradient(135deg, #9ca3af 0%, #6b7280 100%);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
}

@media (prefers-color-scheme: dark) {
  ::-webkit-scrollbar-track {
    background: rgba(55, 65, 81, 0.5);
  }

  ::-webkit-scrollbar-thumb {
    background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
  }

  ::-webkit-scrollbar-thumb:hover {
    background: linear-gradient(135deg, #9ca3af 0%, #6b7280 100%);
  }
}
</style>
