<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
import { debounce } from 'lodash-es';
import CountUp from 'vue-countup-v3';
import type { CountUpOptions } from 'vue-countup-v3';
import { ArrowDownOutlined, ArrowUpOutlined, EyeInvisibleOutlined, EyeOutlined, RetweetOutlined } from '@vicons/antd';
import { getExchangeAssetValuation } from '@/service/api/exchange/okxAsset';
// 导入划转对话框
import TransferDialog from '../exchange/modules/transfer-dialog.vue';
// 导入公告卡片组件
import NoticeCard from './modules/NoticeCard.vue';
// 导入图表组件
import TrendChart from './modules/TrendChart.vue';
import DistributionChart from './modules/DistributionChart.vue';
// 导入交易所卡片组件
import ExchangeCards from './modules/ExchangeCards.vue';
// 导入功能按钮组件
import FunctionButtons from './modules/FunctionButtons.vue';

// 使用Naive UI的消息组件
const message = useMessage();
const router = useRouter();
const route = useRoute();

// 资产数据状态
const loading = ref(true);
const refreshing = ref(false);
const isAssetVisible = ref(true); // 控制资产显示/隐藏
// 控制划转浮窗显示
const isTransferModalVisible = ref(false);
const ccy = ref('USDT');
const displayCcy = ref('USDT'); // 用于显示的货币符号
// 页面激活状态
const isPageActive = ref(false);
// 最近一次请求的时间戳
const lastRequestTime = ref(0);
// 最低请求间隔(毫秒)
const MIN_REQUEST_INTERVAL = 3000; // 至少3秒间隔

// 定义支持的货币计价单位
const supportedCurrencies = [
  { value: 'USDT', label: 'USDT', symbol: '$' },
  { value: 'USD', label: 'USD', symbol: '$' },
  { value: 'BTC', label: 'BTC', symbol: '₿' },
  { value: 'CNY', label: 'CNY', symbol: '¥' },
  { value: 'JPY', label: 'JPY', symbol: '¥' },
  { value: 'SGD', label: 'SGD', symbol: 'S$' }
];

// 货币选择下拉菜单选项
const ccyOptions = computed(() => {
  return supportedCurrencies.map(item => ({
    key: item.value,
    label: `${item.label} (${item.symbol})`
  }));
});

// 货币符号
const ccySymbol = computed(() => {
  const curr = supportedCurrencies.find(c => c.value === displayCcy.value);
  return curr?.symbol || '$';
});

const timeframe = ref('7d');
const portfolioType = ref('all');
const exchangeCode = ref('okx');

// 定义countup配置项
const countupOptions: CountUpOptions = {
  useEasing: false,
  useGrouping: true,
  separator: ',',
  decimal: '.',
  prefix: '',
  suffix: '',
  enableScrollSpy: false,
  scrollSpyDelay: 0,
  scrollSpyOnce: true
};

// 用于数字动画的数值
const totalAssetValue = ref(0);
const previousTotalAssetValue = ref(0);
const okxAssetValue = ref(0);
const previousOkxAssetValue = ref(0);
const binanceAssetValue = ref(0);
const previousBinanceAssetValue = ref(0);

// 轮询状态与配置
const VISIBLE_POLLING_INTERVAL = 5000; // 5秒
const HIDDEN_POLLING_INTERVAL = 30000; // 30秒
const currentPollingInterval = ref(VISIBLE_POLLING_INTERVAL);
let assetPollingTimer: number | null = null;
// 是否在轮询中
const isPolling = ref(false);
// 轮询状态变量，防止重复请求
let isRequestPending = false;

// 资产数据
const assetChange = ref(0);
const lastUpdateTime = ref('-');
const previousAsset = ref(0);

// 欧易资产数据
const okxAssetChange = ref(0);
const previousOkxAsset = ref(0);

// 币安资产数据
const binanceAssetChange = ref(0);
const previousBinanceAsset = ref(0);

// 欧易钱包详情数据
const fundingWallet = ref(0); // 资金钱包
const tradingWallet = ref(0); // 交易钱包
const classicWallet = ref(0); // 经典钱包
const earnWallet = ref(0); // 赚币钱包

// 币安钱包详情数据
const binanceFundingWallet = ref(0); // 币安现货钱包
const binanceTradingWallet = ref(0); // 币安合约钱包

// 存储各交易所的原始数据
const exchangeDataMap = ref<Record<string, any>>({});

// 检查请求是否应该执行
const shouldSkipRequest = (isManualRefresh: boolean, now: number): boolean => {
  if (!isPageActive.value) {
    console.log('[资产API] 页面未激活，跳过资产请求');
    return true;
  }

  if (isRequestPending) {
    console.log('[资产API] 跳过重复的资产请求，已有请求正在进行中');
    return true;
  }

  if (!isManualRefresh && now - lastRequestTime.value < MIN_REQUEST_INTERVAL) {
    console.log(`[资产API] 请求过于频繁，跳过本次请求，距上次请求仅${now - lastRequestTime.value}ms`);
    return true;
  }

  return false;
};

// 解析API响应数据 - 完全自包含版���
// 注意：只有后端返回成功状态的响应才会到达这里，错误响应会被axios拦截器抛出异常
const parseApiResponse = (res: any): { success: boolean; assetData?: number; errorMsg?: string; isNoData?: boolean } => {
  console.log('解析响应数据:', res);

  if (!res || typeof res !== 'object') {
    return { success: false, errorMsg: '无效的响应数据' };
  }

  // 内部更新钱包详情的函数
  const updateWalletDetailsInternal = (details: any) => {
    fundingWallet.value = Number.parseFloat(details.funding || '0');
    tradingWallet.value = Number.parseFloat(details.trading || '0');
    classicWallet.value = Number.parseFloat(details.classic || '0');
    earnWallet.value = Number.parseFloat(details.earn || '0');

    console.log('提取钱包详情数据:', {
      资金钱包: fundingWallet.value,
      交易钱包: tradingWallet.value,
      经典钱包: classicWallet.value,
      赚币钱包: earnWallet.value
    });
  };

  // 统一处理响应数据结构
  const extractAssetData = (): number | null => {
    // 处理axios包装的响应结构
    const responseData = res.data || res;

    // 情况1: 标准后端响应结构 {code: 200, data: {...}}
    if (responseData.code === 200 && responseData.data && typeof responseData.data === 'object') {
      return extractFromExchangeData(responseData.data);
    }

    // 情况2: 直接包含交易所数据 {okx: {...}, binance: {...}}
    if (responseData && typeof responseData === 'object') {
      return extractFromExchangeData(responseData);
    }

    return null;
  };

  // 从交易所数据中提取资产信息
  const extractFromExchangeData = (exchangesData: any): number | null => {
    if (!exchangesData || typeof exchangesData !== 'object') {
      return null;
    }

    let totalAssets = 0;
    let hasValidData = false;

    // 清空之前的交易所数据
    exchangeDataMap.value = {};

    // 遍历所有交易所数据
    for (const [exchangeKey, exchangeData] of Object.entries(exchangesData)) {
      if (exchangeData && typeof exchangeData === 'object') {
        const exchangeInfo = exchangeData as any;
        let exchangeAssetValue = 0;

        // 情况1: 有totalBal字段（如欧易）
        if ('totalBal' in exchangeInfo) {
          if (
            exchangeInfo.totalBal !== null &&
            exchangeInfo.totalBal !== undefined &&
            exchangeInfo.totalBal !== ''
          ) {
            exchangeAssetValue = Number.parseFloat(exchangeInfo.totalBal);
            hasValidData = true;
          }
        }
        // 情况2: 没有totalBal但有funding和trading字段（如币安）
        else if ('funding' in exchangeInfo || 'trading' in exchangeInfo) {
          const funding = Number.parseFloat(exchangeInfo.funding || '0');
          const trading = Number.parseFloat(exchangeInfo.trading || '0');
          const earn = Number.parseFloat(exchangeInfo.earn || '0');
          const classic = Number.parseFloat(exchangeInfo.classic || '0');

          exchangeAssetValue = funding + trading + earn + classic;
          hasValidData = true;

          // 为币安等交易所创建totalBal字段以便后续处理
          exchangeInfo.totalBal = exchangeAssetValue.toString();
        }

        // 存储各交易所的数据
        if (exchangeAssetValue >= 0) {
          exchangeDataMap.value[exchangeKey] = {
            ...exchangeInfo,
            assetValue: exchangeAssetValue
          };
          totalAssets += exchangeAssetValue;
          console.log(`解析${exchangeKey}资产: ${exchangeAssetValue}`);
        }
      }
    }

    // 更新各交易所的钱包数据
    updateExchangeWallets();

    return hasValidData ? totalAssets : null;
  };

  // 更新各交易所的钱包数据
  const updateExchangeWallets = () => {
    // 更新欧易钱包数据
    if (exchangeDataMap.value.okx) {
      const okxData = exchangeDataMap.value.okx;
      updateWalletDetailsInternal(okxData);
    }

    // 更新币安钱包数据
    if (exchangeDataMap.value.binance) {
      const binanceData = exchangeDataMap.value.binance;
      binanceFundingWallet.value = Number.parseFloat(binanceData.funding || '0');
      binanceTradingWallet.value = Number.parseFloat(binanceData.trading || '0');
    }
  };

  // 尝试提取资产数据
  const assetData = extractAssetData();
  if (assetData !== null) {
    console.log('最终解析的资产数据:', assetData);
    return { success: true, assetData, isNoData: assetData === 0 };
  }

  // 检查是否为数据为空的情况（有响应结构但data为null）
  const responseData = res.data || res;
  if (responseData.data === null || responseData.data === undefined) {
    console.log('响应data为null，暂无资产数据');
    return { success: true, assetData: 0, isNoData: true };
  }

  // 获取错误信息
  const errorMsg = responseData.msg || '资产数据获取失败';
  return { success: false, errorMsg };
};

// 更新资产数据和变化值
const updateAssetData = (totalAssets: number) => {
  console.log('更新总资产数据:', totalAssets);

  // 分别处理各交易所资产
  const okxAssets = exchangeDataMap.value.okx?.assetValue || 0;
  const binanceAssets = exchangeDataMap.value.binance?.assetValue || 0;

  // 更新欧易资产数据
  if (previousOkxAsset.value === 0) {
    previousOkxAsset.value = okxAssets;
  }
  okxAssetChange.value = previousOkxAsset.value > 0 ? (okxAssets / previousOkxAsset.value - 1) * 100 : 0;
  previousOkxAsset.value = okxAssets;

  // 更新欧易资产UI值
  previousOkxAssetValue.value = okxAssetValue.value || okxAssets;
  okxAssetValue.value = okxAssets;

  // 更新币安资产数据
  if (previousBinanceAsset.value === 0) {
    previousBinanceAsset.value = binanceAssets;
  }
  binanceAssetChange.value = previousBinanceAsset.value > 0 ? (binanceAssets / previousBinanceAsset.value - 1) * 100 : 0;
  previousBinanceAsset.value = binanceAssets;

  // 更新币安资产UI值
  previousBinanceAssetValue.value = binanceAssetValue.value || binanceAssets;
  binanceAssetValue.value = binanceAssets;

  // 更新总资产数据
  if (previousAsset.value === 0) {
    previousAsset.value = totalAssets;
  }
  assetChange.value = previousAsset.value > 0 ? (totalAssets / previousAsset.value - 1) * 100 : 0;
  previousAsset.value = totalAssets;

  // 更新总资产UI值
  previousTotalAssetValue.value = totalAssetValue.value || totalAssets;
  totalAssetValue.value = totalAssets;

  lastUpdateTime.value = new Date().toLocaleTimeString();
  console.log(`更新完成 - 欧易: ${okxAssets}, 币安: ${binanceAssets}, 总计: ${totalAssets}`);
};

// 重置请求状态
const resetRequestState = (loadingState = false) => {
  setTimeout(() => {
    loading.value = loadingState;
    isRequestPending = false;
    console.log(`[资产API] 请求状态重置完成 - 时间戳:${Date.now()}`);
  }, 100);
};

// 获取总资产估值
const fetchAssetValuation = async (isManualRefresh = false) => {
  const now = Date.now();

  // 检查是否应该跳过请求
  if (shouldSkipRequest(isManualRefresh, now)) {
    return false;
  }

  // 更新请求状态
  lastRequestTime.value = now;
  console.log(`[资产API] 开始请求资产数据 - 时间戳:${now}`);
  isRequestPending = true;

  if (isManualRefresh) {
    loading.value = true;
  }

  try {
    // 调用API获取资产数据
    const res = await getExchangeAssetValuation(ccy.value, exchangeCode.value);

    const { success, assetData, errorMsg, isNoData } = parseApiResponse(res);
    console.log('最终解析的资产数据:', assetData);

    if (success && assetData !== undefined) {
      // 更新资产数据
      updateAssetData(assetData);

      // 如果是无数据的情况，给用户友好提示（仅手动刷新时提示）
      if (isNoData && isManualRefresh) {
        message.warning('暂无资产数据');
      }

      resetRequestState(false);
      return true;
    }

    // 处理失败情况
    message.error(errorMsg || '资产数据获取失败');
    resetRequestState(false);
    console.log(`[资产API] 请求失败 - 时间戳:${Date.now()}`);
    return false;
  } catch (error: any) {
    console.error('[资产API] 获取资产估值失败:', error);

    // 处理后端错误（通过axios拦截器抛出的错误）
    if (error.code === 'BACKEND_ERROR' && error.response?.data) {
      const backendErrorMsg = error.response.data.msg || '后端服务异常';
      message.error(backendErrorMsg);
      console.log(`[资产API] 后端错误: ${backendErrorMsg} - 时间戳:${Date.now()}`);
    } else {
      // 处理网络错误或其他异常
      const networkErrorMsg = error.message || '数据获取失败，请稍后重试';
      message.error(networkErrorMsg);
    }

    resetRequestState(false);
    console.log(`[资产API] 请求异常 - 时间戳:${Date.now()}`);
    return false;
  }
};

// 防抖处理的手动刷新函数
const handleManualRefresh = debounce(async () => {
  if (refreshing.value || isRequestPending) return;

  refreshing.value = true;
  try {
    await fetchAssetValuation(true); // 传入true表明是手动刷新
    message.success('数据刷新成功');
  } catch (error) {
    console.error('手动刷新失败:', error);
    message.error('数据获取失败，请稍后重试');
  } finally {
    refreshing.value = false;
  }
}, 500);

// 单次请求并安排下一次请求（递归）
const fetchAndScheduleNext = async () => {
  if (!isPageActive.value || !isPolling.value) {
    // 如果页面不处于活跃状态或轮询已停止，则不再继续
    console.log('[资产轮询] 轮询停止: 页面未激活或轮询已手动停止');
    return;
  }

  // 清除任何可能存在的计时器，防止多个计时器同时运行
  if (assetPollingTimer !== null) {
    clearTimeout(assetPollingTimer);
    assetPollingTimer = null;
  }

  console.log(`[资产轮询] 执行资产查询... - 时间戳:${Date.now()}`);
  await fetchAssetValuation();

  // 无论请求成功与否，都安排下一次请求，除非轮询已停止
  if (isPolling.value && isPageActive.value) {
    console.log(`[资产轮询] 安排下一次资产查询，间隔:${currentPollingInterval.value}ms - 时间戳:${Date.now()}`);
    assetPollingTimer = window.setTimeout(fetchAndScheduleNext, currentPollingInterval.value);
  }
};

// 启动轮询
const startAssetPolling = () => {
  // 如果页面不处于激活状态，则不启动轮询
  if (!isPageActive.value) {
    console.log('[资产轮询] 页面未激活，不启动轮询');
    return;
  }

  // 如果已在轮询中，则不重复启动
  if (isPolling.value) {
    console.log('[资产轮询] 轮询已在进行中，不重复启动');
    return;
  }

  console.log(`[资产轮询] 启动资产轮询 - 时间戳:${Date.now()}`);
  isPolling.value = true;

  // 立即执行第一次请求和调度
  fetchAndScheduleNext();
};

// 停止轮询
const stopAssetPolling = () => {
  console.log(`[资产轮询] 停止资产轮询 - 时间戳:${Date.now()}`);
  isPolling.value = false;

  if (assetPollingTimer !== null) {
    clearTimeout(assetPollingTimer);
    assetPollingTimer = null;
  }
};

// 页面可见性变化处理
const handleVisibilityChange = () => {
  if (document.hidden) {
    // 页面不可见时，设置为较长的轮询间隔
    currentPollingInterval.value = HIDDEN_POLLING_INTERVAL;
    // 不需要重启轮询，下一次轮询将使用新的间隔
  } else {
    // 页面可见时，设置为较短的轮询间隔并立即刷新一次
    currentPollingInterval.value = VISIBLE_POLLING_INTERVAL;
    if (isPageActive.value && isPolling.value) {
      // 如果处于活跃状态，则立即请求一次数据
      fetchAndScheduleNext();
    }
  }
};

// 切换货币单位
const handleCcyChange = (key: string) => {
  ccy.value = key;
  displayCcy.value = key;
  message.success(`已切换至${key}计价`);
  fetchAssetValuation();
};

// 处理划转成功
const handleTransferSuccess = (data: any) => {
  message.success(
    `成功从${data.from === 'trade' ? '交易账户' : '资金账户'}划转 ${
      data.amount
    } ${ccy.value} 到${data.to === 'trade' ? '交易账户' : '资金账户'}`
  );

  // 更新钱包余额
  if (data.from === 'funding') {
    fundingWallet.value = Math.max(0, fundingWallet.value - data.amount);
    tradingWallet.value += data.amount;
  } else {
    tradingWallet.value = Math.max(0, tradingWallet.value - data.amount);
    fundingWallet.value += data.amount;
  }

  // 刷新数据
  fetchAssetValuation();
};

// 监听路由变化
watch(
  () => route.path,
  newPath => {
    const isDashboardPath = newPath === '/dashboard';

    if (isDashboardPath && !isPageActive.value) {
      // 从其他页面切换到仪表盘页面
      console.log('进入仪表盘页面，立即刷新资产并启动轮询');
      isPageActive.value = true;
      // 获取一次最新数据
      fetchAssetValuation();
      // 启动轮询
      startAssetPolling();
    } else if (!isDashboardPath && isPageActive.value) {
      // 从仪表盘页面切换到其他页面
      console.log('离开仪表盘页面，停止资产轮询');
      isPageActive.value = false;
      // 停止轮询
      stopAssetPolling();
    }
  },
  { immediate: true } // 立即执行一次，初始化页面状态
);

// 跳转到欧易详情页面
const navigateToOkxDetail = () => {
  router.push('/okx/position');
};

// 划转相关参数
const transferSource = ref('funding');
const transferAmount = ref<number>(0);

// 显示划转浮窗
const showTransferModal = () => {
  isTransferModalVisible.value = true;
};

// 删除交易所API接口
const deleteExchangeAPI = (code: string) => {
  // 实现删除交易所API的逻辑
  console.log('删除交易所API', code);
  message.success(`删除${code}接口成功（模拟）`);
};

// 窗口调整大小处理
const handleResize = () => {
  // 空实现，图表的resize已经移到各个组件内部处理
};

// 组件挂载
onMounted(() => {
  // 设置当前页面为激活状态
  isPageActive.value = route.path === '/dashboard';

  if (isPageActive.value) {
    // 在页面挂载时检查是否在当前路由，如果是才启动轮询
    console.log('页面初始化 - 当前处于仪表盘页面，启动资产轮询');
    startAssetPolling();
  } else {
    console.log('页面初始化 - 当前不在仪表盘页面，不启动资产轮询');
  }

  // 添加页面可见性变化监听
  document.addEventListener('visibilitychange', handleVisibilityChange);
  // 添加窗口大小调整事件监听
  window.addEventListener('resize', handleResize);
});

// 组件卸载
onUnmounted(() => {
  stopAssetPolling();
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  window.removeEventListener('resize', handleResize);
});
</script>

<template>
  <div>
    <NSpace vertical :size="16">
      <!-- 第一行：总资产卡片 -->
      <NCard class="total-asset-card" hoverable :bordered="false">
        <div class="asset-header">
          <div class="asset-title">总资产</div>

          <!-- 替换为NDropdown实现的货币选择器 -->
          <NDropdown trigger="hover" :options="ccyOptions" @select="handleCcyChange">
            <NButton text size="small" class="currency-selector-button">
              {{ displayCcy }}
              <NIcon><ArrowDownOutlined /></NIcon>
            </NButton>
          </NDropdown>

          <div class="asset-controls">
            <div class="asset-eye-icon" @click="isAssetVisible = !isAssetVisible">
              <NIcon size="18">
                <EyeOutlined v-if="isAssetVisible" />
                <EyeInvisibleOutlined v-else />
              </NIcon>
            </div>
            <NButton text type="primary" :loading="refreshing" class="refresh-button" @click="handleManualRefresh">
              <template #icon>
                <NIcon><RetweetOutlined /></NIcon>
              </template>
            </NButton>
          </div>
        </div>

        <div class="asset-amount-container">
          <div class="asset-amount">
            <span class="currency-symbol">{{ ccySymbol }}</span>
            <template v-if="isAssetVisible">
              <CountUp
                :key="`total-${totalAssetValue}-${Date.now()}`"
                :start-val="previousTotalAssetValue"
                :end-val="totalAssetValue"
                :decimal-places="2"
                :duration="1"
                :options="countupOptions"
              />
            </template>
            <template v-else>
              <span>******</span>
            </template>
          </div>
        </div>

        <div class="asset-trend-container">
          <div class="asset-trend" :class="[assetChange >= 0 ? 'positive' : 'negative']">
            <NIcon size="16">
              <ArrowUpOutlined v-if="assetChange >= 0" />
              <ArrowDownOutlined v-else />
            </NIcon>
            {{ Math.abs(assetChange).toFixed(2) }}% 24h涨跌
          </div>
        </div>

        <!-- 更紧凑的账户余额显示 -->
        <div class="account-balances">
          <div class="accounts-container">
            <div class="account-item">
              <span class="account-label">资金账户</span>
              <div class="account-value">
                <template v-if="isAssetVisible">
                  <span class="currency-symbol">{{ ccySymbol }}</span>
                  {{ fundingWallet.toFixed(2) }}
                </template>
                <template v-else>******</template>
              </div>
            </div>

            <div class="account-divider"></div>

            <div class="account-item">
              <span class="account-label">交易账户</span>
              <div class="account-value">
                <template v-if="isAssetVisible">
                  <span class="currency-symbol">{{ ccySymbol }}</span>
                  {{ tradingWallet.toFixed(2) }}
                </template>
                <template v-else>******</template>
              </div>
            </div>

            <!-- 其他账户（如果有余额） -->
            <template v-if="classicWallet > 0 || earnWallet > 0">
              <div class="account-divider"></div>

              <div v-if="classicWallet > 0" class="account-item">
                <span class="account-label">经典账户</span>
                <div class="account-value">
                  <template v-if="isAssetVisible">
                    <span class="currency-symbol">{{ ccySymbol }}</span>
                    {{ classicWallet.toFixed(2) }}
                  </template>
                  <template v-else>******</template>
                </div>
              </div>

              <div v-if="earnWallet > 0" class="account-item">
                <span class="account-label">赚币账户</span>
                <div class="account-value">
                  <template v-if="isAssetVisible">
                    <span class="currency-symbol">{{ ccySymbol }}</span>
                    {{ earnWallet.toFixed(2) }}
                  </template>
                  <template v-else>******</template>
                </div>
              </div>
            </template>
          </div>
        </div>
      </NCard>

      <!-- 第二行：功能按钮区 -->
      <FunctionButtons @navigate="router.push($event)" />

      <!-- 第三行：图表区域 -->
      <NGrid :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
        <NGi span="24 s:24 m:14">
          <!-- 收益趋势 -->
          <TrendChart v-model:timeframe="timeframe" />
        </NGi>
        <NGi span="24 s:24 m:10">
          <!-- 资产分布 -->
          <DistributionChart v-model:portfolio-type="portfolioType" />
        </NGi>
      </NGrid>

      <!-- 第四行：交易所资产卡片 -->
      <ExchangeCards
        :currency-symbol="ccySymbol"
        :is-asset-visible="isAssetVisible"
        :exchange-code="exchangeCode"
        :okx-asset-value="okxAssetValue"
        :okx-asset-change="okxAssetChange"
        :previous-okx-asset-value="previousOkxAssetValue"
        :binance-asset-value="binanceAssetValue"
        :binance-asset-change="binanceAssetChange"
        :previous-binance-asset-value="previousBinanceAssetValue"
        :funding-wallet="fundingWallet"
        :trading-wallet="tradingWallet"
        :binance-funding-wallet="binanceFundingWallet"
        :binance-trading-wallet="binanceTradingWallet"
        @delete-exchange="deleteExchangeAPI"
        @show-transfer="showTransferModal"
        @navigate-to-detail="navigateToOkxDetail"
      />

      <!-- 第五行：系统公告 - 使用NoticeCard组件 -->
      <NoticeCard />
    </NSpace>

    <!-- 划转弹窗 - 使用新的TransferDialog组件 -->
    <TransferDialog
      v-model:show="isTransferModalVisible"
      :exchange-code="exchangeCode"
      :account-data="{
        trade: { balance: tradingWallet },
        funding: { balance: fundingWallet }
      }"
      :hide-asset="!isAssetVisible"
      :currency-symbol="ccySymbol"
      :transfer-source="transferSource"
      :initial-amount="transferAmount"
      :initial-currency="ccy"
      @success="handleTransferSuccess"
    />
  </div>
</template>

<style scoped>
/* 总资产卡片样式 */
.total-asset-card {
  border-radius: 8px;
  min-height: 120px;
}

.asset-header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 8px;
  position: relative;
}

.asset-title {
  font-size: 14px;
  color: var(--text-color-2);
  margin-right: 8px;
}

/* 新的NDropdown货币选择器样式 */
.currency-selector-button {
  padding: 2px 8px;
  border-radius: 4px;
  background-color: rgba(51, 136, 255, 0.08);
  transition: all 0.3s;
  display: flex;
  align-items: center;
  font-size: 14px;
  color: var(--primary-color);
  font-weight: 500;
}

.currency-selector-button:hover {
  background-color: rgba(51, 136, 255, 0.15);
}

.asset-controls {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

.asset-eye-icon {
  cursor: pointer;
  display: flex;
  align-items: center;
}

.refresh-button {
  padding: 0;
  height: 26px;
}

.asset-amount-container {
  height: 36px;
  margin-bottom: 8px;
}

.asset-amount {
  font-size: 30px;
  font-weight: bold;
  margin: 6px 0;
  display: flex;
  align-items: center;
  white-space: nowrap;
  min-height: 36px;
  width: 200px;
  font-family: 'Roboto Mono', monospace;
}

.currency-symbol {
  display: inline-block;
  margin-right: 2px;
}

/* 紧凑的账户余额列表样式 */
.account-balances {
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px solid var(--divider-color);
}

.accounts-container {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0;
}

.account-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 0 16px 0 0;
  min-width: 100px;
}

.account-item:first-child {
  padding-left: 0;
}

.account-item:last-child {
  padding-right: 0;
}

.account-divider {
  width: 1px;
  height: 40px;
  background-color: var(--border-color);
  margin: 0 16px;
  flex-shrink: 0;
}

.account-label {
  font-size: 12px;
  color: var(--text-color-3);
  margin-bottom: 4px;
  font-weight: 500;
  white-space: nowrap;
}

.account-value {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color);
  font-family: 'Roboto Mono', monospace;
  white-space: nowrap;
}

/* 响应式处理：小屏幕时换行显示 */
@media (max-width: 768px) {
  .accounts-container {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .account-divider {
    width: 100%;
    height: 1px;
    margin: 0;
  }

  .account-item {
    padding: 8px 12px;
    background-color: var(--base-color);
    border-radius: 6px;
    border: 1px solid var(--border-color);
  }
}

.asset-trend-container {
  height: 20px;
  margin-top: -2px;
}

.asset-trend {
  display: inline-flex;
  align-items: center;
  font-size: 14px;
  line-height: 1;
  min-height: 18px;
  padding: 2px 6px;
  border-radius: 12px;
  background-color: rgba(0, 0, 0, 0.02);
}

.positive {
  color: var(--success-color);
}

.negative {
  color: var(--error-color);
}

.asset-trend .n-icon {
  margin-right: 4px;
}
</style>
