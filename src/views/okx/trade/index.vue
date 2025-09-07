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
import { type SubscriptionCallback, okxWebSocketManager } from '@/utils/okxWebSocketManager';
import { formatNumber, formatPercent, getPnlColor } from '@/utils/exchangeUtils';
import KLineChart from '@/components/myKLineChartProV0/index.vue';

defineOptions({
  name: 'OkxTrade'
});

// 基础服务
const message = useMessage();
const route = useRoute();
const router = useRouter();
const tabStore = useTabStore();
const { routerPushByKey } = useRouterPush();

// WebSocket管理
const componentName = 'OkxTrade';
const subscriptionIds = ref<string[]>([]);
const isComponentActive = ref(true);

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
const chartHeight = ref('500px');

// 优化后的路由参数变化监听
watch(
  routeQuery,
  () => {
    console.log('路由参数变化，重新加载数据和订阅');

    // 先清理之前的订阅
    if (subscriptionIds.value.length > 0) {
      try {
        const wsManager = okxWebSocketManager.getInstance();
        subscriptionIds.value.forEach(id => {
          wsManager.unsubscribe(id, componentName);
        });
        subscriptionIds.value = [];
        console.log('已清理之前的订阅');
      } catch (error) {
        console.error('清理之前的订阅失败:', error);
      }
    }

    // 更新Tab标题
    setTabTitle();

    // 重新加载数据
    loadMarketData();

    // 延迟订阅，确保数据加载完成
    setTimeout(() => {
      subscribeMarketData();
    }, 500);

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

// WebSocket调试状态
const debugInfo = ref<any>({});
const showDebugPanel = ref(false);

// K线图组件引用
const klineChartRef = ref<any>(null);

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
  subscribeMarketData();
  loadPositions();

  console.log(`交易页面已加载: ${instId.value} (${instType.value}) - ${exchangeCode.value}`);
});

// 组件卸载时清理WebSocket订阅
onUnmounted(() => {
  console.log('交易页面组件卸载，清理WebSocket订阅');

  isComponentActive.value = false;

  // 清理所有订阅
  if (subscriptionIds.value.length > 0) {
    try {
      const wsManager = okxWebSocketManager.getInstance();
      subscriptionIds.value.forEach(id => {
        wsManager.unsubscribe(id, componentName);
      });
      subscriptionIds.value = [];
      console.log('已清理所有WebSocket订阅');
    } catch (error) {
      console.error('清理WebSocket订阅失败:', error);
    }
  }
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

// 优化后的订阅实时行情数据函数
function subscribeMarketData() {
  console.log('订阅实时行情数据:', instId.value);

  if (!isComponentActive.value) {
    console.log('组件未激活，跳过订阅');
    return;
  }

  try {
    const wsManager = okxWebSocketManager.getInstance();

    // 清理之前的订阅
    if (subscriptionIds.value.length > 0) {
      subscriptionIds.value.forEach(id => {
        wsManager.unsubscribe(id, componentName);
      });
      subscriptionIds.value = [];
    }

    // 订阅ticker数据
    const tickerCallback: SubscriptionCallback = (data: any) => {
      if (data && data.instId === instId.value) {
        updateMarketData(data);
      }
    };

    const tickerSubscriptionId = wsManager.subscribe(
      {
        channel: 'tickers',
        instId: instId.value
      },
      tickerCallback,
      componentName
    );

    subscriptionIds.value.push(tickerSubscriptionId);

    // 如果是合约，还需要订阅资金费率
    if (instType.value === 'FUTURES' || instType.value === 'SWAP') {
      const fundingRateCallback: SubscriptionCallback = (data: any) => {
        if (data && data.instId === instId.value) {
          updateFundingRateData(data);
        }
      };

      const fundingSubscriptionId = wsManager.subscribe(
        {
          channel: 'funding-rate',
          instId: instId.value
        },
        fundingRateCallback,
        componentName
      );

      subscriptionIds.value.push(fundingSubscriptionId);
    }

    console.log(`已订阅 ${subscriptionIds.value.length} 个频道`);
  } catch (error) {
    console.error('订阅实时行情数据失败:', error);
  }
}

// 更新市场数据
function updateMarketData(data: any) {
  try {
    marketData.value = {
      ...marketData.value,
      lastPrice: Number.parseFloat(data.last || data.lastPx || '0'),
      priceChange: Number.parseFloat(data.change || '0'),
      priceChangePercent: Number.parseFloat(data.changePercent || '0'),
      high24h: Number.parseFloat(data.high24h || '0'),
      low24h: Number.parseFloat(data.low24h || '0'),
      volume24h: Number.parseFloat(data.vol24h || '0'),
      turnover24h: Number.parseFloat(data.volCcy24h || '0'),
      openInterest: Number.parseFloat(data.oi || '0'),
      markPrice: Number.parseFloat(data.markPx || '0'),
      indexPrice: Number.parseFloat(data.idxPx || '0')
    };

    // 更新交易表单的价格（如果用户没有手动设置）
    if (tradeForm.value.orderType === 'market' || tradeForm.value.price === 0) {
      tradeForm.value.price = marketData.value.lastPrice;
    }

    console.log(`更新市场数据: ${instId.value} 价格: ${marketData.value.lastPrice}`);
  } catch (error) {
    console.error('更新市场数据失败:', error);
  }
}

// 更新资金费率数据
function updateFundingRateData(data: any) {
  try {
    marketData.value = {
      ...marketData.value,
      fundingRate: Number.parseFloat(data.fundingRate || '0'),
      nextFundingTime: data.nextFundingTime || ''
    };

    console.log(`更新资金费率: ${instId.value} 费率: ${marketData.value.fundingRate}`);
  } catch (error) {
    console.error('更新资金费率数据失败:', error);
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

// 优化后的WebSocket调试相关函数
function updateDebugInfo() {
  try {
    const wsManager = okxWebSocketManager.getInstance();
    debugInfo.value = {
      连接状态: wsManager.isConnected() ? '已连接' : '未连接',
      当前订阅数量: subscriptionIds.value.length,
      订阅ID列表: subscriptionIds.value,
      交易对: instId.value,
      组件状态: isComponentActive.value ? '激活' : '未激活',
      调试时间: new Date().toLocaleTimeString()
    };
  } catch (error) {
    debugInfo.value = {
      错误: error.message,
      调试时间: new Date().toLocaleTimeString()
    };
  }
}

function toggleDebugPanel() {
  showDebugPanel.value = !showDebugPanel.value;
  if (showDebugPanel.value) {
    updateDebugInfo();
    const timer = setInterval(() => {
      if (showDebugPanel.value) {
        updateDebugInfo();
      } else {
        clearInterval(timer);
      }
    }, 2000);
  }
}

function forceConnectWebSocket() {
  console.log('强制连接WebSocket...');
  try {
    const wsManager = okxWebSocketManager.getInstance();
    wsManager.initialize();

    // 重新订阅市场数据
    setTimeout(() => {
      subscribeMarketData();
      updateDebugInfo();
    }, 1000);

    console.log('WebSocket重新初始化完成');
  } catch (error) {
    console.error('强制连接WebSocket失败:', error);
    updateDebugInfo();
  }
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
        <NButton size="small" quaternary @click="toggleDebugPanel">
          {{ showDebugPanel ? '隐藏调试' : 'WebSocket调试' }}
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

    <!-- 实时行情和智能建议卡片 - 放在基础信息下方 -->
    <div class="market-insights-section">
      <NGrid :x-gap="16" :y-gap="16" :cols="1" responsive="screen" item-responsive>
        <NGridItem span="1 s:1 m:2">
          <!-- 实时行情卡片 -->
          <NCard title="实时行情深度" size="small" class="market-depth-card">
            <div class="depth-container">
              <div class="depth-section sell-orders">
                <div class="section-title">卖盘</div>
                <div class="order-list">
                  <div v-for="(order, index) in sellOrders.slice(0, 5)" :key="`sell-${index}`" class="depth-row sell">
                    <span class="price">{{ formatNumber(order.price, 2) }}</span>
                    <span class="size">{{ formatNumber(order.size, 4) }}</span>
                    <div class="size-bar" :style="{ width: `${(order.size / maxOrderSize) * 100}%` }"></div>
                  </div>
                </div>
              </div>

              <div class="current-price-section">
                <div class="current-price-label">当前价格</div>
                <div class="current-price-value" :style="{ color: priceChangeColor }">
                  {{ formatNumber(marketData.lastPrice, 2) }}
                </div>
                <div class="price-spread">价差: {{ formatNumber(Math.abs(bestAsk - bestBid), 2) }}</div>
              </div>

              <div class="depth-section buy-orders">
                <div class="section-title">买盘</div>
                <div class="order-list">
                  <div v-for="(order, index) in buyOrders.slice(0, 5)" :key="`buy-${index}`" class="depth-row buy">
                    <span class="price">{{ formatNumber(order.price, 2) }}</span>
                    <span class="size">{{ formatNumber(order.size, 4) }}</span>
                    <div class="size-bar" :style="{ width: `${(order.size / maxOrderSize) * 100}%` }"></div>
                  </div>
                </div>
              </div>
            </div>
          </NCard>
        </NGridItem>

        <NGridItem span="1 s:1 m:1">
          <!-- 智能建议卡片 -->
          <NCard title="AI交易建议" size="small" class="ai-suggestion-card">
            <div class="suggestion-container">
              <div class="suggestion-header">
                <div class="market-sentiment">
                  <span class="sentiment-label">市场情绪</span>
                  <NTag :type="marketSentiment.type" size="small">
                    {{ marketSentiment.label }}
                  </NTag>
                </div>
                <div class="confidence-score">
                  <span class="score-label">置信度</span>
                  <NProgress
                    type="line"
                    :percentage="aiSuggestion.confidence"
                    :show-indicator="true"
                    :height="6"
                    border-radius="3px"
                  />
                </div>
              </div>

              <div class="suggestion-content">
                <div class="main-suggestion">
                  <div class="suggestion-action" :class="aiSuggestion.action">
                    <NIcon
                      :component="
                        aiSuggestion.action === 'buy'
                          ? RiseOutlined
                          : aiSuggestion.action === 'sell'
                            ? FallOutlined
                            : InfoCircleOutlined
                      "
                    />
                    <span class="action-text">{{ aiSuggestion.actionText }}</span>
                  </div>
                  <div class="suggestion-reason">{{ aiSuggestion.reason }}</div>
                </div>

                <div class="suggestion-details">
                  <div class="detail-item">
                    <span class="detail-label">建议价格</span>
                    <span class="detail-value">{{ aiSuggestion.suggestedPrice }}</span>
                  </div>
                  <div class="detail-item">
                    <span class="detail-label">风险等级</span>
                    <NTag
                      :type="
                        aiSuggestion.riskLevel === '低'
                          ? 'success'
                          : aiSuggestion.riskLevel === '中'
                            ? 'warning'
                            : 'error'
                      "
                      size="small"
                    >
                      {{ aiSuggestion.riskLevel }}
                    </NTag>
                  </div>
                </div>
              </div>

              <div class="suggestion-footer">
                <div class="update-time">
                  <span class="time-label">更新时间: {{ aiSuggestion.updateTime }}</span>
                </div>
                <NButton size="small" text @click="refreshAISuggestion">
                  <template #icon>
                    <NIcon :component="ReloadOutlined" />
                  </template>
                  刷新建议
                </NButton>
              </div>
            </div>
          </NCard>
        </NGridItem>
      </NGrid>
    </div>

    <!-- 主要内容区域 -->
    <div class="trade-content">
      <!-- 左侧：K线图 -->
      <div class="chart-section">
        <NCard title="K线图表" class="chart-card">
          <KLineChart
            ref="klineChartRef"
            :instrument-id="instId"
            :instrument-type="instType"
            :height="chartHeight"
            theme="light"
            :exchange-code="exchangeCode"
            :enable-realtime="true"
            realtime-data-type="index"
            default-period="1m"
          />
        </NCard>
      </div>

      <!-- 右侧：交易面板 -->
      <div class="trade-panel">
        <!-- 交易表单 -->
        <NCard title="交易" class="trade-form-card">
          <div class="trade-form">
            <!-- 买卖方向 -->
            <div class="trade-direction">
              <NButton
                :type="tradeForm.side === 'buy' ? 'success' : 'default'"
                :ghost="tradeForm.side !== 'buy'"
                block
                @click="tradeForm.side = 'buy'"
              >
                买入 / 做多
              </NButton>
              <NButton
                :type="tradeForm.side === 'sell' ? 'error' : 'default'"
                :ghost="tradeForm.side !== 'sell'"
                block
                @click="tradeForm.side = 'sell'"
              >
                卖出 / 做空
              </NButton>
            </div>

            <!-- 订单类型 -->
            <div class="form-item">
              <label class="form-label">订单类型</label>
              <NSelect
                v-model:value="tradeForm.orderType"
                :options="[
                  { label: '限价单', value: 'limit' },
                  { label: '市价单', value: 'market' }
                ]"
              />
            </div>

            <!-- 杠杆倍数 -->
            <div v-if="instType === 'FUTURES'" class="form-item">
              <label class="form-label">杠杆倍数</label>
              <NSelect v-model:value="tradeForm.leverage" :options="leverageOptions" />
            </div>

            <!-- 价格 -->
            <div v-if="tradeForm.orderType === 'limit'" class="form-item">
              <label class="form-label">
                价格
                <span class="form-unit">USDT</span>
              </label>
              <NInputNumber
                v-model:value="tradeForm.price"
                :precision="2"
                :min="0"
                placeholder="请输入价格"
                style="width: 100%"
              />
              <div class="quick-price-buttons">
                <NButton size="tiny" @click="setQuickPrice('best_bid')">买一</NButton>
                <NButton size="tiny" @click="setQuickPrice('market')">市价</NButton>
                <NButton size="tiny" @click="setQuickPrice('best_ask')">卖一</NButton>
              </div>
            </div>

            <!-- 数量 -->
            <div class="form-item">
              <label class="form-label">
                数量
                <span class="form-unit">{{ instId.split('-')[0] }}</span>
              </label>
              <NInputNumber
                v-model:value="tradeForm.size"
                :precision="6"
                :min="0"
                placeholder="请输入数量"
                style="width: 100%"
              />
              <div class="quick-size-buttons">
                <NButton size="tiny" @click="setQuickSize(25)">25%</NButton>
                <NButton size="tiny" @click="setQuickSize(50)">50%</NButton>
                <NButton size="tiny" @click="setQuickSize(75)">75%</NButton>
                <NButton size="tiny" @click="setQuickSize(100)">100%</NButton>
              </div>
            </div>

            <!-- 预估成交金额 -->
            <div class="form-item">
              <div class="estimated-amount">
                <span class="label">预估成交金额</span>
                <span class="value">
                  {{ formatNumber((tradeForm.price || marketData.lastPrice) * tradeForm.size, 2) }} USDT
                </span>
              </div>
            </div>

            <!-- 提交按钮 -->
            <NButton
              :type="tradeForm.side === 'buy' ? 'success' : 'error'"
              size="large"
              block
              :loading="loading"
              @click="submitOrder"
            >
              {{ tradeForm.side === 'buy' ? '买入' : '卖出' }} {{ instId.split('-')[0] }}
            </NButton>
          </div>
        </NCard>

        <!-- 持仓信息 -->
        <NCard title="当前持仓" class="positions-card">
          <div v-if="positions.length === 0" class="no-positions">
            <div class="empty-icon">📊</div>
            <div class="empty-text">暂无持仓</div>
            <div class="empty-tip">下单后持仓信息将在此显示</div>
          </div>
          <div v-else class="positions-list">
            <!-- 持仓列表内容 -->
          </div>
        </NCard>

        <!-- 账户信息 -->
        <NCard title="账户信息" class="account-card">
          <div class="account-info">
            <div class="info-item">
              <span class="label">可用余额</span>
              <span class="value">-- USDT</span>
            </div>
            <div class="info-item">
              <span class="label">冻结余额</span>
              <span class="value">-- USDT</span>
            </div>
            <div class="info-item">
              <span class="label">总权益</span>
              <span class="value">-- USDT</span>
            </div>
          </div>
        </NCard>
      </div>
    </div>
  </div>
</template>

<style scoped>
.trade-page {
  @apply h-full flex flex-col gap-3 p-3 bg-gray-50 overflow-hidden;
}

/* 页面头部 - 紧凑布局 */
.trade-header {
  @apply bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center justify-between;
}

.header-main {
  @apply flex items-center gap-8 flex-1;
}

.instrument-section {
  @apply flex items-center gap-6;
}

.instrument-main {
  @apply flex items-center gap-3;
}

.instrument-title {
  @apply text-xl font-bold text-gray-900 m-0;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.price-info {
  @apply flex flex-col gap-1;
}

.current-price {
  @apply flex items-baseline gap-2;
}

.price-value {
  @apply text-2xl font-bold;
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

/* 市场数据统计 - 紧凑布局 */
.market-stats {
  @apply flex items-center gap-6 flex-1;
}

.stat-item {
  @apply flex flex-col items-center min-w-20;
}

.stat-label {
  @apply text-xs text-gray-500 mb-1;
}

.stat-value {
  @apply text-sm font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.header-actions {
  @apply flex items-center gap-2;
}

/* 调试面板 */
.debug-panel {
  @apply bg-white rounded-xl shadow-sm border border-gray-200;
}

.debug-content {
  @apply max-h-80 overflow-y-auto;
}

.debug-content pre {
  @apply bg-gray-50 p-3 rounded text-xs font-mono;
}

.debug-actions {
  @apply flex gap-2 mt-3;
}

/* 主要内容区域 */
.trade-content {
  @apply flex-1 grid grid-cols-1 lg:grid-cols-3 gap-4 overflow-hidden;
}

.chart-section {
  @apply lg:col-span-2 flex flex-col;
}

.chart-card {
  @apply flex-1;
}

.trade-panel {
  @apply flex flex-col gap-4 overflow-y-auto;
}

/* 交易表单 */
.trade-form-card {
  @apply bg-white;
}

.trade-form {
  @apply space-y-4;
}

.trade-direction {
  @apply grid grid-cols-2 gap-2;
}

.form-item {
  @apply space-y-2;
}

.form-label {
  @apply flex items-center justify-between text-sm font-medium text-gray-700;
}

.form-unit {
  @apply text-xs text-gray-500;
}

.quick-price-buttons,
.quick-size-buttons {
  @apply flex gap-1 mt-2;
}

.estimated-amount {
  @apply flex items-center justify-between p-3 bg-gray-50 rounded-lg;
}

.estimated-amount .label {
  @apply text-sm text-gray-600;
}

.estimated-amount .value {
  @apply font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

/* 持仓信息 */
.positions-card,
.account-card {
  @apply bg-white;
}

.no-positions {
  @apply text-center py-8;
}

.empty-icon {
  @apply text-4xl mb-2;
}

.empty-text {
  @apply text-lg font-medium text-gray-600 mb-1;
}

.empty-tip {
  @apply text-sm text-gray-400;
}

/* 账户信息 */
.account-info {
  @apply space-y-3;
}

.info-item {
  @apply flex items-center justify-between;
}

.info-item .label {
  @apply text-sm text-gray-600;
}

.info-item .value {
  @apply font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

/* 统计组件样式 */
:deep(.n-statistic .n-statistic-value) {
  @apply text-lg font-bold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

:deep(.n-statistic .n-statistic-label) {
  @apply text-sm text-gray-600 font-medium;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .trade-content {
    @apply grid-cols-1;
  }

  .chart-section {
    @apply order-2;
  }

  .trade-panel {
    @apply order-1;
  }

  .market-stats {
    @apply gap-4;
  }
}

@media (max-width: 768px) {
  .trade-header {
    @apply flex-col items-start gap-3 p-3;
  }

  .header-main {
    @apply flex-col items-start gap-4 w-full;
  }

  .instrument-section {
    @apply flex-col items-start gap-3;
  }

  .market-stats {
    @apply grid grid-cols-3 gap-3 w-full;
  }

  .stat-item {
    @apply min-w-0;
  }
}

@media (max-width: 480px) {
  .trade-page {
    @apply p-2 gap-2;
  }

  .trade-header {
    @apply p-2;
  }

  .market-stats {
    @apply grid-cols-2;
  }

  .trade-direction {
    @apply grid-cols-1;
  }

  .price-value {
    @apply text-xl;
  }

  .instrument-title {
    @apply text-lg;
  }
}

/* 实时行情和智能建议卡片样式 */
.market-insights-section {
  @apply bg-transparent;
}

/* 实时行情深度卡片 */
.market-depth-card {
  @apply bg-white;
}

.depth-container {
  @apply space-y-3;
}

.depth-section {
  @apply space-y-2;
}

.section-title {
  @apply text-sm font-semibold text-gray-700 text-center;
}

.order-list {
  @apply space-y-1;
}

.depth-row {
  @apply relative flex items-center justify-between p-2 rounded text-sm;
}

.depth-row.buy {
  @apply bg-green-50 hover:bg-green-100 transition-colors;
}

.depth-row.sell {
  @apply bg-red-50 hover:bg-red-100 transition-colors;
}

.depth-row .price {
  @apply font-semibold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.depth-row.buy .price {
  @apply text-green-600;
}

.depth-row.sell .price {
  @apply text-red-600;
}

.depth-row .size {
  @apply text-gray-600;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.size-bar {
  @apply absolute right-0 top-0 h-full rounded opacity-30 transition-all;
}

.depth-row.buy .size-bar {
  @apply bg-green-300;
}

.depth-row.sell .size-bar {
  @apply bg-red-300;
}

.current-price-section {
  @apply text-center py-3 border-t border-b border-gray-200;
}

.current-price-label {
  @apply text-xs text-gray-500 mb-1;
}

.current-price-value {
  @apply text-lg font-bold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.price-spread {
  @apply text-xs text-gray-500 mt-1;
}

/* AI交易建议卡片 */
.ai-suggestion-card {
  @apply bg-white;
}

.suggestion-container {
  @apply space-y-4;
}

.suggestion-header {
  @apply space-y-3;
}

.market-sentiment {
  @apply flex items-center justify-between;
}

.sentiment-label {
  @apply text-sm font-medium text-gray-700;
}

.confidence-score {
  @apply space-y-2;
}

.score-label {
  @apply text-sm font-medium text-gray-700;
}

.suggestion-content {
  @apply space-y-3;
}

.main-suggestion {
  @apply space-y-2;
}

.suggestion-action {
  @apply flex items-center gap-2 font-semibold;
}

.suggestion-action.buy {
  @apply text-green-600;
}

.suggestion-action.sell {
  @apply text-red-600;
}

.suggestion-action.hold {
  @apply text-blue-600;
}

.action-text {
  @apply text-base;
}

.suggestion-reason {
  @apply text-sm text-gray-600 leading-relaxed;
}

.suggestion-details {
  @apply grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-lg;
}

.detail-item {
  @apply space-y-1;
}

.detail-label {
  @apply text-xs text-gray-500;
}

.detail-value {
  @apply font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.suggestion-footer {
  @apply flex items-center justify-between pt-3 border-t border-gray-200;
}

.update-time {
  @apply text-xs text-gray-500;
}

.time-label {
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}
</style>
