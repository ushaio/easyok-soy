<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import {
  NButton,
  NCard,
  NCollapse,
  NCollapseItem,
  NDivider,
  NGrid,
  NGridItem,
  NIcon,
  NInput,
  NInputNumber,
  NProgress,
  NSelect,
  NSpace,
  NStatistic,
  NTabPane,
  NTabs,
  NTag,
  NTooltip,
  useMessage
} from 'naive-ui';
import {
  ArrowLeftOutlined,
  CloseOutlined,
  FallOutlined,
  InfoCircleOutlined,
  ReloadOutlined,
  RiseOutlined
} from '@vicons/antd';
import { useTabStore } from '@/store/modules/tab';
import { useRouterPush } from '@/hooks/common/router';
import { formatNumber, formatPercent, getPnlColor } from '@/utils/exchangeUtils';
import TradeKLine from './modules/trade-kline.vue';

defineOptions({
  name: 'OkxTrade'
});

// 基础服务
const message = useMessage();
const route = useRoute();
const router = useRouter();
const tabStore = useTabStore();
const { routerPushByKey } = useRouterPush();

// 使用 computed 获取路由参数
const routeQuery = computed(() => JSON.stringify(route.query));

// 从路由参数获取交易对配置
const instId = computed(() => (route.query.instId as string) || 'BTC-USDT-SWAP');
const exchangeCode = computed(() => (route.query.exchangeCode as string) || 'okx');
const instType = computed(() => (route.query.instType as string) || 'FUTURES');

// 页面标题和操作
const pageTitle = computed(() => {
  const exchangeName = exchangeCode.value.toUpperCase();
  const typeLabel = instType.value === 'SPOT' ? '现货' : '合约';
  return `${exchangeName} ${instId.value}-${typeLabel}`;
});

// Tab标签标题
const tabLabel = computed(() => pageTitle.value);

// 设置Tab标题
function setTabTitle() {
  // 确保标签页标题是唯一的
  const uniqueTitle = `${pageTitle.value}`;
  tabStore.setTabLabel(uniqueTitle);

  // 同时更新浏览器标题
  document.title = uniqueTitle;
}

// 关闭当前标签页
function handleCloseTab() {
  const currentTabId = tabStore.getTabIdByRoute(route);

  // 移除当前标签页
  tabStore.removeTab(currentTabId);

  // 注意：tabStore.removeTab 会自动处理标签页切换逻辑
  // 如果移除的是当前活跃标签页，会自动切换到下一个标签页
  // 如果没有其他标签页，会切换到首页

  console.log(`已关闭交易标签页: ${instId.value} (${instType.value})`);
}

// 返回持仓页面
function handleGoBack() {
  routerPushByKey('okx_position');
}

// 页面状态
const loading = ref(false);
const activeTab = ref('limit');

// 简化的路由参数监听
watch(
  routeQuery,
  () => {
    console.log('路由参数变化，重新加载数据');
    
    // 更新Tab标题
    setTabTitle();
    
    // 重新加载数据
    loadMarketData();
    loadPositions();
  },
  { immediate: true }
);

// 市场数据
const marketData = ref({
  lastPrice: 0,
  priceChange: 0,
  priceChangePercent: 0,
  high24h: 0,
  low24h: 0,
  volume24h: 0,
  turnover24h: 0,
  openInterest: 0,
  fundingRate: 0,
  nextFundingTime: '',
  markPrice: 0,
  indexPrice: 0
});

// 交易表单数据
const tradeForm = ref({
  side: 'buy', // buy | sell
  orderType: 'limit', // limit | market
  price: 0,
  size: 0,
  leverage: 10,
  marginMode: 'cross' // cross | isolated
});

// 持仓数据
const positions = ref([]);

// 实时行情深度数据
const buyOrders = ref([
  { price: 67890.12, size: 0.5432 },
  { price: 67888.5, size: 1.2345 },
  { price: 67887.2, size: 0.8765 },
  { price: 67885.8, size: 2.1098 },
  { price: 67884.3, size: 0.6543 }
]);

const sellOrders = ref([
  { price: 67895.4, size: 0.7654 },
  { price: 67896.8, size: 1.4321 },
  { price: 67898.2, size: 0.9876 },
  { price: 67900.5, size: 1.8765 },
  { price: 67902.1, size: 0.5432 }
]);

// AI交易建议数据
const aiSuggestion = ref({
  action: 'buy', // buy, sell, hold
  actionText: '建议买入',
  reason: '技术指标显示超卖区域，预期反弹',
  suggestedPrice: '67850.00',
  confidence: 78,
  riskLevel: '中',
  updateTime: '14:32:15'
});

// 计算属性
const instrumentInfo = computed(() => ({
  symbol: instId.value,
  type: getInstTypeLabel(instType.value),
  exchange: exchangeCode.value.toUpperCase()
}));

const priceChangeColor = computed(() => getPnlColor(marketData.value.priceChange));

const leverageOptions = computed(() => [
  { label: '1x', value: 1 },
  { label: '2x', value: 2 },
  { label: '5x', value: 5 },
  { label: '10x', value: 10 },
  { label: '20x', value: 20 },
  { label: '50x', value: 50 },
  { label: '100x', value: 100 }
]);

// 最大订单量用于显示比例条
const maxOrderSize = computed(() => {
  const allOrders = [...buyOrders.value, ...sellOrders.value];
  return Math.max(...allOrders.map(order => order.size));
});

// 最优买价和卖价
const bestBid = computed(() => buyOrders.value[0]?.price || 0);
const bestAsk = computed(() => sellOrders.value[0]?.price || 0);

// 市场情绪数据
const marketSentiment = computed(() => {
  const changePercent = marketData.value.priceChangePercent;
  if (changePercent > 2) {
    return { type: 'success', label: '强势看涨' };
  } else if (changePercent > 0) {
    return { type: 'info', label: '温和看涨' };
  } else if (changePercent > -2) {
    return { type: 'warning', label: '温和看跌' };
  }
  return { type: 'error', label: '强势看跌' };
});

// 获取交易类型标签
function getInstTypeLabel(type: string) {
  const typeMap: Record<string, string> = {
    SPOT: '现货',
    FUTURES: '永续合约',
    SWAP: '永续合约',
    OPTION: '期权'
  };
  return typeMap[type] || type;
}

// 生成标签页唯一标识
function generateTabKey(instId: string, instType: string, exchangeCode: string) {
  return `${exchangeCode}_${instId}_${instType}`;
}

// 检查是否存在相同的标签页
function findExistingTab(instId: string, instType: string, exchangeCode: string) {
  const targetKey = generateTabKey(instId, instType, exchangeCode);
  return tabStore.tabs.find(tab => {
    const tabRoute = new URL(tab.fullPath, window.location.origin);
    const tabInstId = tabRoute.searchParams.get('instId');
    const tabInstType = tabRoute.searchParams.get('instType');
    const tabExchangeCode = tabRoute.searchParams.get('exchangeCode');

    if (tabInstId && tabInstType && tabExchangeCode) {
      const tabKey = generateTabKey(tabInstId, tabInstType, tabExchangeCode);
      return tabKey === targetKey;
    }
    return false;
  });
}

// 组件加载完成后的初始化
onMounted(() => {
  // 设置Tab标题
  setTabTitle();
  loadMarketData();
  loadPositions();

  console.log(`交易页面已加载: ${instId.value} (${instType.value}) - ${exchangeCode.value}`);
});

// 组件卸载时的清理
onUnmounted(() => {
  console.log('交易页面组件卸载');
});

// 加载市场数据
async function loadMarketData() {
  loading.value = true;
  try {
    // 模拟加载市场数据
    await new Promise(resolve => setTimeout(resolve, 1000));

    // 这里应该调用实际的API获取市场数据
    marketData.value = {
      lastPrice: 45230.5,
      priceChange: 1250.3,
      priceChangePercent: 2.84,
      high24h: 46500.0,
      low24h: 43800.0,
      volume24h: 125430.5,
      turnover24h: 5678900000,
      openInterest: 234567.8,
      fundingRate: 0.0001,
      nextFundingTime: '2024-01-01 16:00:00',
      markPrice: 45235.2,
      indexPrice: 45228.9
    };

    // 更新交易表单的价格
    if (tradeForm.value.price === 0) {
      tradeForm.value.price = marketData.value.lastPrice;
    }
  } catch (error) {
    console.error('加载市场数据失败:', error);
    message.error('加载市场数据失败');
  } finally {
    loading.value = false;
  }
}

// 加载持仓信息
async function loadPositions() {
  try {
    // 这里应该调用实际的API获取持仓数据
    positions.value = [];
  } catch (error) {
    console.error('加载持仓信息失败:', error);
  }
}

// 提交订单
async function submitOrder() {
  if (!tradeForm.value.size || tradeForm.value.size <= 0) {
    message.error('请输入有效的数量');
    return;
  }

  if (tradeForm.value.orderType === 'limit' && (!tradeForm.value.price || tradeForm.value.price <= 0)) {
    message.error('请输入有效的价格');
    return;
  }

  loading.value = true;
  try {
    // 这里应该调用实际的下单API
    await new Promise(resolve => setTimeout(resolve, 1000));

    message.success(`${tradeForm.value.side === 'buy' ? '买入' : '卖出'}订单提交成功`);

    // 重置表单
    tradeForm.value.size = 0;

    // 刷新持仓
    loadPositions();
  } catch (error) {
    console.error('下单失败:', error);
    message.error('下单失败，请重试');
  } finally {
    loading.value = false;
  }
}

// 快速设置价格
function setQuickPrice(type: 'market' | 'best_bid' | 'best_ask') {
  switch (type) {
    case 'market':
      tradeForm.value.price = marketData.value.lastPrice;
      break;
    case 'best_bid':
      tradeForm.value.price = marketData.value.lastPrice - 0.5;
      break;
    case 'best_ask':
      tradeForm.value.price = marketData.value.lastPrice + 0.5;
      break;
  }
}

// 快速设置数量百分比
function setQuickSize(percent: number) {
  // 这里应该根据账户余额计算
  const maxSize = 1000; // 示例最大数量
  tradeForm.value.size = (maxSize * percent) / 100;
}

// 刷新AI建议
function refreshAISuggestion() {
  // 模拟AI建议更新
  const suggestions = [
    {
      action: 'buy',
      actionText: '建议买入',
      reason: '技术指标显示超卖区域，预期反弹',
      suggestedPrice: formatNumber(marketData.value.lastPrice * 0.998, 2),
      confidence: Math.floor(Math.random() * 30) + 70,
      riskLevel: '中'
    },
    {
      action: 'sell',
      actionText: '建议卖出',
      reason: 'RSI指标超买，建议获利了结',
      suggestedPrice: formatNumber(marketData.value.lastPrice * 1.002, 2),
      confidence: Math.floor(Math.random() * 25) + 65,
      riskLevel: '低'
    },
    {
      action: 'hold',
      actionText: '建议持有',
      reason: '市场震荡整理中，等待明确信号',
      suggestedPrice: formatNumber(marketData.value.lastPrice, 2),
      confidence: Math.floor(Math.random() * 20) + 60,
      riskLevel: '低'
    }
  ];

  const randomSuggestion = suggestions[Math.floor(Math.random() * suggestions.length)];
  aiSuggestion.value = {
    ...randomSuggestion,
    updateTime: new Date().toLocaleTimeString()
  };

  message.success('AI建议已更新');
}
</script>

<template>
  <div class="trade-page">
    <!-- 页面头部 - 合并市场数据 -->
    <div class="trade-header">
      <div class="header-main">
        <!-- 交易对信息 -->
        <div class="instrument-section">
          <div class="instrument-main">
            <h2 class="instrument-title">{{ instrumentInfo.symbol }}</h2>
            <NTag :type="instType === 'FUTURES' ? 'warning' : 'info'" size="small">
              {{ instrumentInfo.type }}
            </NTag>
            <NTag type="default" size="small">{{ instrumentInfo.exchange }}</NTag>
          </div>

          <div class="price-info">
            <div class="current-price">
              <span class="price-value" :style="{ color: priceChangeColor }">
                {{ formatNumber(marketData.lastPrice, 2) }}
              </span>
              <span class="price-currency">USDT</span>
            </div>
            <div class="price-change">
              <span class="change-value" :style="{ color: priceChangeColor }">
                {{ marketData.priceChange >= 0 ? '+' : '' }}{{ formatNumber(marketData.priceChange, 2) }}
              </span>
              <span class="change-percent" :style="{ color: priceChangeColor }">
                {{ formatPercent(marketData.priceChangePercent / 100) }}
              </span>
              <NIcon :component="marketData.priceChange >= 0 ? RiseOutlined : FallOutlined" :color="priceChangeColor" />
            </div>
          </div>
        </div>

        <!-- 市场数据统计 -->
        <div class="market-stats">
          <div class="stat-item">
            <span class="stat-label">24h最高</span>
            <span class="stat-value">{{ formatNumber(marketData.high24h, 2) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">24h最低</span>
            <span class="stat-value">{{ formatNumber(marketData.low24h, 2) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">24h成交量</span>
            <span class="stat-value">{{ formatNumber(marketData.volume24h, 2) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">24h成交额</span>
            <span class="stat-value">{{ formatNumber(marketData.turnover24h / 1000000, 2) }}M</span>
          </div>
          <div v-if="instType === 'FUTURES'" class="stat-item">
            <span class="stat-label">持仓量</span>
            <span class="stat-value">{{ formatNumber(marketData.openInterest, 2) }}</span>
          </div>
          <div v-if="instType === 'FUTURES'" class="stat-item">
            <span class="stat-label">资金费率</span>
            <span class="stat-value">{{ formatPercent(marketData.fundingRate) }}</span>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="header-actions">
        <NButton size="small" :loading="loading" @click="loadMarketData">
          <template #icon>
            <NIcon :component="ReloadOutlined" />
          </template>
          刷新
        </NButton>
        <NDivider vertical />
        <NTooltip trigger="hover">
          <template #trigger>
            <NButton size="small" quaternary @click="handleGoBack">
              <template #icon>
                <NIcon :component="ArrowLeftOutlined" />
              </template>
              返回
            </NButton>
          </template>
          返回持仓页面
        </NTooltip>
        <NTooltip trigger="hover">
          <template #trigger>
            <NButton size="small" quaternary type="error" @click="handleCloseTab">
              <template #icon>
                <NIcon :component="CloseOutlined" />
              </template>
              关闭
            </NButton>
          </template>
          关闭当前标签页
        </NTooltip>
      </div>
    </div>


    <!-- 主要内容区域 -->
    <div class="trade-content">
      <!-- 左侧：图表和行情深度 -->
      <div class="chart-section">
        <!-- K线图表 -->
        <div class="kline-chart">
          <TradeKLine
            :inst-id="instId"
            :inst-type="instType"
            :exchange-code="exchangeCode"
            height="450px"
            theme="light"
            default-period="1m"
          />
        </div>
        
        <!-- 行情深度 - 移到K线图下方 -->
        <div class="depth-panel">
          <NCard title="实时深度" size="small" class="depth-card">
            <div class="depth-grid">
              <!-- 买盘 -->
              <div class="buy-side">
                <div class="depth-header">买盘</div>
                <div class="depth-orders">
                  <div v-for="(order, index) in buyOrders.slice(0, 3)" :key="`buy-${index}`" class="depth-item buy">
                    <span class="price">{{ formatNumber(order.price, 2) }}</span>
                    <span class="size">{{ formatNumber(order.size, 4) }}</span>
                    <div class="size-bar" :style="{ width: `${(order.size / maxOrderSize) * 100}%` }"></div>
                  </div>
                </div>
              </div>
              
              <!-- 当前价格 -->
              <div class="current-price">
                <div class="price-label">当前价</div>
                <div class="price-value" :style="{ color: priceChangeColor }">
                  {{ formatNumber(marketData.lastPrice, 2) }}
                </div>
                <div class="price-change-mini">
                  <span :style="{ color: priceChangeColor }">
                    {{ marketData.priceChange >= 0 ? '+' : '' }}{{ formatPercent(marketData.priceChangePercent / 100) }}
                  </span>
                </div>
              </div>
              
              <!-- 卖盘 -->
              <div class="sell-side">
                <div class="depth-header">卖盘</div>
                <div class="depth-orders">
                  <div v-for="(order, index) in sellOrders.slice(0, 3)" :key="`sell-${index}`" class="depth-item sell">
                    <span class="price">{{ formatNumber(order.price, 2) }}</span>
                    <span class="size">{{ formatNumber(order.size, 4) }}</span>
                    <div class="size-bar" :style="{ width: `${(order.size / maxOrderSize) * 100}%` }"></div>
                  </div>
                </div>
              </div>
            </div>
          </NCard>
        </div>
      </div>

      <!-- 右侧：交易面板 -->
      <div class="trade-panel">
        <!-- AI建议 - 紧凑版 -->
        <NCard title="交易建议" size="small" class="ai-card">
          <div class="ai-content">
            <div class="ai-main">
              <div class="ai-action" :class="aiSuggestion.action">
                <NIcon
                  :component="
                    aiSuggestion.action === 'buy'
                      ? RiseOutlined
                      : aiSuggestion.action === 'sell'
                        ? FallOutlined
                        : InfoCircleOutlined
                  "
                />
                <span>{{ aiSuggestion.actionText }}</span>
              </div>
              <div class="ai-confidence">
                <span class="confidence-label">置信度</span>
                <NProgress
                  type="line"
                  :percentage="aiSuggestion.confidence"
                  :show-indicator="true"
                  :height="4"
                />
              </div>
            </div>
            <div class="ai-details">
              <div class="ai-price">建议价格: {{ aiSuggestion.suggestedPrice }}</div>
              <NButton size="tiny" text @click="refreshAISuggestion">
                <template #icon>
                  <NIcon :component="ReloadOutlined" />
                </template>
                刷新
              </NButton>
            </div>
          </div>
        </NCard>
        <!-- 交易表单 - 优化版 -->
        <NCard title="交易" class="trade-form-card">
          <div class="trade-form">
            <!-- 买卖方向 -->
            <div class="trade-direction">
              <NButton
                :type="tradeForm.side === 'buy' ? 'success' : 'default'"
                :ghost="tradeForm.side !== 'buy'"
                size="small"
                block
                @click="tradeForm.side = 'buy'"
              >
                买入
              </NButton>
              <NButton
                :type="tradeForm.side === 'sell' ? 'error' : 'default'"
                :ghost="tradeForm.side !== 'sell'"
                size="small"
                block
                @click="tradeForm.side = 'sell'"
              >
                卖出
              </NButton>
            </div>

            <!-- 订单类型和杠杆 -->
            <div class="form-row">
              <div class="form-item">
                <label class="form-label">类型</label>
                <NSelect
                  v-model:value="tradeForm.orderType"
                  size="small"
                  :options="[
                    { label: '限价', value: 'limit' },
                    { label: '市价', value: 'market' }
                  ]"
                />
              </div>
              <div v-if="instType === 'FUTURES'" class="form-item">
                <label class="form-label">杠杆</label>
                <NSelect 
                  v-model:value="tradeForm.leverage" 
                  size="small"
                  :options="leverageOptions.slice(0, 6)" 
                />
              </div>
            </div>

            <!-- 价格 -->
            <div v-if="tradeForm.orderType === 'limit'" class="form-item">
              <label class="form-label">
                价格 <span class="form-unit">USDT</span>
              </label>
              <NInputNumber
                v-model:value="tradeForm.price"
                :precision="2"
                :min="0"
                size="small"
                placeholder="输入价格"
                style="width: 100%"
              />
              <div class="quick-buttons">
                <NButton size="tiny" @click="setQuickPrice('best_bid')">买一</NButton>
                <NButton size="tiny" @click="setQuickPrice('market')">市价</NButton>
                <NButton size="tiny" @click="setQuickPrice('best_ask')">卖一</NButton>
              </div>
            </div>

            <!-- 数量 -->
            <div class="form-item">
              <label class="form-label">
                数量 <span class="form-unit">{{ instId.split('-')[0] }}</span>
              </label>
              <NInputNumber
                v-model:value="tradeForm.size"
                :precision="6"
                :min="0"
                size="small"
                placeholder="输入数量"
                style="width: 100%"
              />
              <div class="quick-buttons">
                <NButton size="tiny" @click="setQuickSize(25)">25%</NButton>
                <NButton size="tiny" @click="setQuickSize(50)">50%</NButton>
                <NButton size="tiny" @click="setQuickSize(75)">75%</NButton>
                <NButton size="tiny" @click="setQuickSize(100)">全部</NButton>
              </div>
            </div>

            <!-- 预估金额 -->
            <div class="form-item">
              <div class="estimated-amount">
                <span class="label">预估金额</span>
                <span class="value">
                  {{ formatNumber((tradeForm.price || marketData.lastPrice) * tradeForm.size, 2) }} USDT
                </span>
              </div>
            </div>

            <!-- 提交按钮 -->
            <NButton
              :type="tradeForm.side === 'buy' ? 'success' : 'error'"
              size="medium"
              block
              :loading="loading"
              @click="submitOrder"
            >
              {{ tradeForm.side === 'buy' ? '买入' : '卖出' }} {{ instId.split('-')[0] }}
            </NButton>
          </div>
        </NCard>

        <!-- 简化的账户信息 -->
        <NCard title="账户" size="small" class="account-card">
          <div class="account-simple">
            <div class="account-item">
              <span class="label">可用</span>
              <span class="value">-- USDT</span>
            </div>
            <div class="account-item">
              <span class="label">冻结</span>
              <span class="value">-- USDT</span>
            </div>
          </div>
        </NCard>

        <!-- 简化的持仓信息 -->
        <NCard title="持仓" size="small" class="positions-card">
          <div v-if="positions.length === 0" class="no-positions">
            <div class="empty-text">暂无持仓</div>
          </div>
          <div v-else class="positions-list">
            <!-- 持仓列表 -->
          </div>
        </NCard>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trade-page {
  @apply h-full flex flex-col gap-4 p-4 bg-gray-50 overflow-hidden;
}

/* 页面头部 - 优化紧凑布局 */
.trade-header {
  @apply bg-white rounded-lg shadow-sm border border-gray-100 p-4 flex items-center justify-between;
}

.header-main {
  @apply flex items-center gap-6 flex-1;
}

.instrument-section {
  @apply flex items-center gap-4;
}

.instrument-main {
  @apply flex items-center gap-2;
}

.instrument-title {
  @apply text-lg font-bold text-gray-900 m-0;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.price-info {
  @apply flex flex-col gap-1;
}

.current-price {
  @apply flex items-baseline gap-2;
}

.price-value {
  @apply text-xl font-bold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.price-currency {
  @apply text-sm text-gray-500;
}

.price-change {
  @apply flex items-center gap-2 text-sm;
}

.change-value,
.change-percent {
  @apply font-semibold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

/* 市场数据统计 - 更紧凑 */
.market-stats {
  @apply flex items-center gap-4 flex-1 overflow-x-auto;
}

.stat-item {
  @apply flex flex-col items-center min-w-16 flex-shrink-0;
}

.stat-label {
  @apply text-xs text-gray-500 mb-1 whitespace-nowrap;
}

.stat-value {
  @apply text-sm font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.header-actions {
  @apply flex items-center gap-2;
}

/* 主要内容区域 - 优化布局 */
.trade-content {
  @apply flex-1 grid grid-cols-1 xl:grid-cols-4 gap-4 overflow-hidden;
}

.chart-section {
  @apply xl:col-span-3 flex flex-col gap-4;
}

.kline-chart {
  @apply flex-1 min-h-0;
}

.depth-panel {
  @apply flex-shrink-0;
}

.trade-panel {
  @apply flex flex-col gap-3 overflow-y-auto;
  max-height: calc(100vh - 200px);
}

/* 深度面板样式 */
.depth-card {
  @apply bg-white;
}

.depth-grid {
  @apply grid grid-cols-3 gap-4 text-sm;
}

.buy-side,
.sell-side {
  @apply space-y-2;
}

.depth-header {
  @apply text-center text-xs font-semibold text-gray-600 pb-1 border-b;
}

.depth-orders {
  @apply space-y-1;
}

.depth-item {
  @apply relative flex items-center justify-between p-1 rounded text-xs;
}

.depth-item.buy {
  @apply bg-green-50;
}

.depth-item.sell {
  @apply bg-red-50;
}

.depth-item .price {
  @apply font-semibold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.depth-item.buy .price {
  @apply text-green-600;
}

.depth-item.sell .price {
  @apply text-red-600;
}

.depth-item .size {
  @apply text-gray-600;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.size-bar {
  @apply absolute right-0 top-0 h-full rounded opacity-20 transition-all;
}

.depth-item.buy .size-bar {
  @apply bg-green-400;
}

.depth-item.sell .size-bar {
  @apply bg-red-400;
}

.current-price {
  @apply text-center py-2 border-l border-r border-gray-200;
}

.price-label {
  @apply text-xs text-gray-500;
}

.price-value {
  @apply text-lg font-bold mt-1;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.price-change-mini {
  @apply text-xs mt-1;
}

/* AI建议卡片 - 紧凑版 */
.ai-card {
  @apply bg-white;
}

.ai-content {
  @apply space-y-3;
}

.ai-main {
  @apply space-y-2;
}

.ai-action {
  @apply flex items-center gap-2 font-semibold text-sm;
}

.ai-action.buy {
  @apply text-green-600;
}

.ai-action.sell {
  @apply text-red-600;
}

.ai-action.hold {
  @apply text-blue-600;
}

.ai-confidence {
  @apply space-y-1;
}

.confidence-label {
  @apply text-xs text-gray-500;
}

.ai-details {
  @apply flex items-center justify-between;
}

.ai-price {
  @apply text-xs text-gray-600;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

/* 交易表单 - 优化版 */
.trade-form-card {
  @apply bg-white;
}

.trade-form {
  @apply space-y-3;
}

.trade-direction {
  @apply grid grid-cols-2 gap-2;
}

.form-row {
  @apply grid grid-cols-2 gap-2;
}

.form-item {
  @apply space-y-1;
}

.form-label {
  @apply flex items-center justify-between text-xs font-medium text-gray-700;
}

.form-unit {
  @apply text-xs text-gray-500;
}

.quick-buttons {
  @apply flex gap-1 mt-1;
}

.estimated-amount {
  @apply flex items-center justify-between p-2 bg-gray-50 rounded text-sm;
}

.estimated-amount .label {
  @apply text-gray-600;
}

.estimated-amount .value {
  @apply font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

/* 账户和持仓卡片 - 简化版 */
.account-card,
.positions-card {
  @apply bg-white;
}

.account-simple {
  @apply space-y-2;
}

.account-item {
  @apply flex items-center justify-between text-sm;
}

.account-item .label {
  @apply text-gray-600;
}

.account-item .value {
  @apply font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.no-positions {
  @apply text-center py-4;
}

.empty-text {
  @apply text-sm text-gray-500;
}

/* 响应式设计优化 */
@media (max-width: 1280px) {
  .trade-content {
    @apply grid-cols-1;
  }

  .chart-section {
    @apply order-1;
  }

  .trade-panel {
    @apply order-2;
    max-height: none;
  }

  .depth-grid {
    @apply grid-cols-1 gap-2;
  }

  .current-price {
    @apply border-t border-b border-l-0 border-r-0 py-3;
  }
}

@media (max-width: 768px) {
  .trade-page {
    @apply p-2 gap-2;
  }

  .trade-header {
    @apply flex-col items-start gap-3 p-3;
  }

  .header-main {
    @apply flex-col items-start gap-3 w-full;
  }

  .instrument-section {
    @apply flex-col items-start gap-2;
  }

  .market-stats {
    @apply grid grid-cols-3 gap-2 w-full;
  }

  .form-row {
    @apply grid-cols-1 gap-2;
  }

  .depth-grid {
    @apply gap-3;
  }

  .ai-details {
    @apply flex-col items-start gap-2;
  }
}

@media (max-width: 480px) {
  .trade-header {
    @apply p-2;
  }

  .market-stats {
    @apply grid-cols-2;
  }

  .price-value {
    @apply text-lg;
  }

  .instrument-title {
    @apply text-base;
  }
}
</style>
