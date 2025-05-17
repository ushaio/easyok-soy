<script setup lang="ts">
import { computed, h, onMounted, onUnmounted, ref, watch } from "vue";
import {
  NButton,
  NCard,
  NDataTable,
  NGi,
  NGrid,
  NIcon,
  NInput,
  NSelect,
  NSpace,
  NStatistic,
  NTag,
  useMessage,
  NDropdown,
  NModal,
  NDivider,
  NRadioGroup,
  NRadioButton,
} from "naive-ui";
import type { DataTableColumns, DropdownOption } from "naive-ui";
// 使用Ant Design图标
import {
  ReloadOutlined,
  SearchOutlined,
  SwapOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
} from "@vicons/antd";
// 导入划转对话框组件
import TransferDialog from "../../exchange/modules/transfer-dialog.vue";
// 导入持仓详情对话框组件
import PositionDetailDialog from "../../exchange/modules/position-detail-dialog.vue";
// 导入资产API
import { getExchangeAssetValuation } from "@/service/api/exchanges/okxAsset";
import { debounce } from "lodash-es";
// 导入数字动画组件
import CountUp from "vue-countup-v3";
import type { CountUpOptions } from "vue-countup-v3";
// 导入路由相关
import { useRoute, useRouter } from "vue-router";

// 获取当前路由实例
const route = useRoute();
// 获取路由器实例
const router = useRouter();

// 消息提示
const message = useMessage();

// 货币单位设置
const currency = ref("USDT");
const displayCurrency = ref("USDT");
const supportedCurrencies = [
  { value: "USDT", label: "USDT", symbol: "$" },
  { value: "USD", label: "USD", symbol: "$" },
  { value: "BTC", label: "BTC", symbol: "₿" },
  { value: "CNY", label: "CNY", symbol: "¥" },
  { value: "JPY", label: "JPY", symbol: "¥" },
  { value: "SGD", label: "SGD", symbol: "S$" },
];

const currencyOptions = computed(() => {
  return supportedCurrencies.map((item) => {
    return {
      key: item.value,
      label: `${item.label} (${item.symbol})`,
    };
  });
});

// 货币符号
const currencySymbol = computed(() => {
  const curr = supportedCurrencies.find(
    (c) => c.value === displayCurrency.value
  );
  return curr?.symbol || "$";
});

// 资产显示控制
const isAssetVisible = ref(true);

// 最近一次请求的时间戳
const lastRequestTime = ref(0);
// 最低请求间隔(毫秒)
const MIN_REQUEST_INTERVAL = 3000; // 至少3秒间隔

// 定义countup配置项
const countupOptions: CountUpOptions = {
  useEasing: false,
  useGrouping: true,
  separator: ",",
  decimal: ".",
  prefix: "",
  suffix: "",
};

// 统一账户资产数据
const account = ref({
  totalAsset: 0,
  availableBalance: 0,
  positionAsset: 0,
  unrealizedPnl: 0,
  fundingBalance: 0, // 资金账户余额
  tradingBalance: 0, // 交易账户余额
});

// 上一次的资产值（用于动画效果）
const previousAccount = ref({
  totalAsset: 0,
  availableBalance: 0,
  positionAsset: 0,
  unrealizedPnl: 0,
});

// 24小时变化率
const assetChange = ref(0);

// 账户数据对象，传递给划转组件
const accountData = computed(() => ({
  trade: { balance: account.value.tradingBalance },
  funding: { balance: account.value.fundingBalance },
}));

// 轮询状态与配置
const VISIBLE_POLLING_INTERVAL = 5000; // 5秒
const HIDDEN_POLLING_INTERVAL = 30000; // 30秒
const currentPollingInterval = ref(VISIBLE_POLLING_INTERVAL);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let assetPollingTimer: any = null;
// 是否在轮询中
const isPolling = ref(false);

// 表格数据
const loading = ref(false);
const refreshing = ref(false);
const searchValue = ref("");
const isRequestPending = ref(false);
// 页面激活状态
const isPageActive = ref(false);

// 分页配置
const pagination = ref({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 30, 50],
  onChange: (page: number) => {
    pagination.value.page = page;
    fetchData();
  },
  onUpdatePageSize: (pageSize: number) => {
    pagination.value.pageSize = pageSize;
    pagination.value.page = 1;
    fetchData();
  },
});

// 获取总资产估值
const fetchAssetValuation = async (isManualRefresh = false) => {
  // 记录当前时间戳
  const now = Date.now();
  
  // 检查页面是否激活，若未激活则不请求
  if (!isPageActive.value) {
    console.log("[资产API] 页面未激活，跳过资产请求");
    return false; // 返回false表示请求未执行
  }
  
  // 如果已经有请求在进行中，则跳过
  if (isRequestPending.value) {
    console.log("[资产API] 跳过重复的资产请求，已有请求正在进行中");
    return false; // 返回false表示请求未执行
  }
  
  // 如果非手动刷新，检查是否满足最小请求间隔
  if (!isManualRefresh && now - lastRequestTime.value < MIN_REQUEST_INTERVAL) {
    console.log(`[资产API] 请求过于频繁，跳过本次请求，距上次请求仅${now - lastRequestTime.value}ms`);
    return false;
  }

  // 更新最后请求时间
  lastRequestTime.value = now;
  
  // 标记请求开始 - 使用原子操作避免竞态条件
  console.log(`[资产API] 开始请求资产数据 - 时间戳:${now}`);
  isRequestPending.value = true;

  try {
    // 仅在手动刷新时显示加载状态
    if (isManualRefresh) {
      loading.value = true;
    }

    // 调用API获取欧易资产
    const res = await getExchangeAssetValuation(currency.value, "okx");

    // 处理响应
    let assetData;
    let success = true;
    let walletDetails = null;

    if (typeof res === "object" && res !== null) {
      // 检查是否有data对象
      if (res.data && typeof res.data === "object") {
        const apiData = res.data;

        // 检查是否是新的欧易API结构
        if ("code" in apiData && typeof apiData.code === "string") {
          // API返回code为"0"表示成功
          success = apiData.code === "0";

          if (
            success &&
            Array.isArray(apiData.data) &&
            apiData.data.length > 0
          ) {
            // 从data[0].totalBal中获取总资产 - 直接使用接口返回的totalBal作为总资产
            const totalBalStr = apiData.data[0].totalBal;
            if (totalBalStr) {
              assetData = Number.parseFloat(totalBalStr);
              console.log("[资产API] 从API提取资产总额:", assetData);

              // 保存之前的值用于动画效果
              previousAccount.value.totalAsset = account.value.totalAsset;
              // 将totalBal设置为账户总资产
              account.value.totalAsset = assetData;
              // 计算变化率 - 改进计算逻辑
              if (previousAccount.value.totalAsset > 0) {
                assetChange.value =
                  (account.value.totalAsset / previousAccount.value.totalAsset -
                    1) *
                  100;
              } else if (account.value.totalAsset > 0) {
                assetChange.value = 100; // 从0到正值时显示100%增长
              } else {
                assetChange.value = 0; // 两者都为0时没有变化
              }
            }

            // 提取钱包详情数据
            walletDetails = apiData.data[0].details;
            if (walletDetails) {
              // 保存上一次值
              previousAccount.value.availableBalance =
                account.value.availableBalance;

              // 更新当前值
              account.value.fundingBalance = Number.parseFloat(
                walletDetails.funding || "0"
              );
              account.value.tradingBalance = Number.parseFloat(
                walletDetails.trading || "0"
              );

              // 计算总可用余额 = 资金账户 + 交易账户
              account.value.availableBalance =
                account.value.fundingBalance + account.value.tradingBalance;

              // 尝试从API获取未实现盈亏数据
              const unrealizedPnlStr = walletDetails.unrealPnl || "0";
              account.value.unrealizedPnl = Number.parseFloat(unrealizedPnlStr);
              previousAccount.value.unrealizedPnl = account.value.unrealizedPnl;

              console.log("[资产API] 更新账户余额:", {
                总资产: account.value.totalAsset,
                资金账户: account.value.fundingBalance,
                交易账户: account.value.tradingBalance,
                未实现盈亏: account.value.unrealizedPnl,
              });
            }
          }
        } else if ("code" in res && typeof res.code === "number") {
          // 兼容旧格式
          success = res.code === 200;
          assetData = (res.data as any)?.totalAsset || 0;

          // 保存上一次的值
          previousAccount.value.totalAsset = account.value.totalAsset;
          // 更新总资产
          account.value.totalAsset = assetData;

          // 计算变化率 - 改进计算逻辑
          if (previousAccount.value.totalAsset > 0) {
            assetChange.value =
              (account.value.totalAsset / previousAccount.value.totalAsset -
                1) *
              100;
          } else if (account.value.totalAsset > 0) {
            assetChange.value = 100; // 从0到正值时显示100%增长
          } else {
            assetChange.value = 0; // 两者都为0时没有变化
          }

          // 尝试获取未实现盈亏
          const unrealizedPnl = (res.data as any)?.unrealizedPnl || 0;
          previousAccount.value.unrealizedPnl = account.value.unrealizedPnl;
          account.value.unrealizedPnl = unrealizedPnl;

          // 尝试获取资金和交易账户余额
          account.value.fundingBalance = (res.data as any)?.fundingBalance || 0;
          account.value.tradingBalance = (res.data as any)?.tradingBalance || 0;
          // 更新可用余额
          account.value.availableBalance =
            account.value.fundingBalance + account.value.tradingBalance;
        }
      }
    }

    if (!success || assetData === undefined) {
      message.error("获取资产数据失败");
      isRequestPending.value = false;
      console.log(`[资产API] 请求失败 - 时间戳:${Date.now()}`);
      return false; // 返回false表示请求失败
    }

    // 请求成功，重置pending状态
    setTimeout(() => {
      isRequestPending.value = false;
      console.log(`[资产API] 请求状态重置完成 - 时间戳:${Date.now()}`);
    }, 100);
    
    console.log(`[资产API] 请求数据完成 - 耗时:${Date.now() - now}ms`);
    return true; // 返回true表示请求成功
  } catch (error) {
    console.error("[资产API] 获取资产估值失败:", error);
    message.error("数据获取失败，请稍后重试");
    isRequestPending.value = false;
    console.log(`[资产API] 请求异常 - 时间戳:${Date.now()}`);
    return false; // 返回false表示请求异常
  }
};

// 防抖处理的手动刷新函数
const handleManualRefresh = debounce(async () => {
  if (refreshing.value || isRequestPending.value) return;

  refreshing.value = true;
  loading.value = true; // 手动刷新时显示加载状态

  try {
    await fetchAssetValuation(true); // 传入true表明是手动刷新
    message.success("数据刷新成功");
  } catch (error) {
    console.error("手动刷新失败:", error);
    message.error("数据获取失败，请稍后重试");
  } finally {
    refreshing.value = false;
    loading.value = false; // 手动刷新完成后关闭加载状态
  }
}, 500);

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

// 单次请求并安排下一次请求（递归）
const fetchAndScheduleNext = async () => {
  if (!isPageActive.value || !isPolling.value) {
    // 如果页面不处于活跃状态或轮询已停止，则不再继续
    console.log("[资产轮询] 轮询停止: 页面未激活或轮询已手动停止");
    return;
  }
  
  // 清除任何可能存在的计时器，防止多个计时器同时运行
  if (assetPollingTimer !== null) {
    clearTimeout(assetPollingTimer);
    assetPollingTimer = null;
  }
  
  console.log(`[资产轮询] 执行资产查询... - 时间戳:${Date.now()}`);
  const success = await fetchAssetValuation();
  
  // 无论请求成功与否，都安排下一次请求，除非轮询已停止
  if (isPolling.value && isPageActive.value) {
    console.log(`[资产轮询] 安排下一次资产查询，间隔:${currentPollingInterval.value}ms - 时间戳:${Date.now()}`);
    assetPollingTimer = setTimeout(fetchAndScheduleNext, currentPollingInterval.value);
  }
};

// 启动轮询
const startAssetPolling = () => {
  // 如果页面不处于激活状态，则不启动轮询
  if (!isPageActive.value) {
    console.log("[资产轮询] 页面未激活，不启动轮询");
    return;
  }
  
  // 如果已在轮询中，则不重复启动
  if (isPolling.value) {
    console.log("[资产轮询] 轮询已在进行中，不重复启动");
    return;
  }

  console.log(`[资产轮询] 启动资产轮询 - 时间戳:${Date.now()}`);
  isPolling.value = true;
  
  // 立即执行第一次请求和调度
  fetchAndScheduleNext();
};

// 重启轮询（用于改变间隔时）
const restartPolling = () => {
  stopAssetPolling();
  
  // 增加小延迟确保旧轮询已完全停止
  setTimeout(() => {
    startAssetPolling();
  }, 100);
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

// 切换货币单位
const handleCurrencyChange = (key: string) => {
  currency.value = key;
  displayCurrency.value = key;
  message.success(`已切换至${key}计价`);
  fetchAssetValuation();
};

// 持仓数据类型定义
interface Position {
  id: number;
  symbol: string;
  fullName: string;
  amount: number;
  availableAmount: number;
  averagePrice: number;
  currentPrice: number;
  value: number;
  pnl: number;
  pnlPercentage: number;
  leverage: number;
  // 添加逐笔盈亏相关字段
  tradeDetails: TradeDetail[];
  showTradeDetails?: boolean; // 控制每行的逐笔详情显示/隐藏
}

// 扩展逐笔交易详情类型定义
interface TradeDetail {
  id: string;
  time: string; // 交易时间
  type: "buy" | "sell"; // 买入或卖出
  price: number; // 成交价格
  amount: number; // 成交数量
  value: number; // 成交价值
  pnl: number; // 该笔交易的盈亏
  pnlPercentage: number; // 该笔交易的盈亏百分比
  fee: number; // 交易手续费
  feeSymbol: string; // 手续费币种
  orderType: "market" | "limit"; // 市价单或限价单
  tradeType: "spot" | "margin" | "futures"; // 交易类型：现货、杠杆、期货
}

// 持仓数据
const positions = ref<Position[]>([
  {
    id: 1,
    symbol: "BTC",
    fullName: "比特币",
    amount: 0.23,
    availableAmount: 0.23,
    averagePrice: 35420.5,
    currentPrice: 37280.8,
    value: 8574.58,
    pnl: 428.36,
    pnlPercentage: 5.26,
    leverage: 1,
    showTradeDetails: false,
    tradeDetails: [
      {
        id: "t1-btc-001",
        time: "2023-06-15 14:30:25",
        type: "buy",
        price: 35420.5,
        amount: 0.15,
        value: 5313.08,
        pnl: 279.05,
        pnlPercentage: 5.25,
        fee: 5.31,
        feeSymbol: "USDT",
        orderType: "limit",
        tradeType: "spot",
      },
      {
        id: "t2-btc-002",
        time: "2023-07-02 09:45:13",
        type: "buy",
        price: 35420.5,
        amount: 0.08,
        value: 2833.64,
        pnl: 149.31,
        pnlPercentage: 5.27,
        fee: 2.83,
        feeSymbol: "USDT",
        orderType: "market",
        tradeType: "spot",
      },
      {
        id: "t3-btc-003",
        time: "2023-07-25 16:22:05",
        type: "sell",
        price: 36800.0,
        amount: 0.05,
        value: 1840.0,
        pnl: 68.97,
        pnlPercentage: 3.9,
        fee: 1.84,
        feeSymbol: "USDT",
        orderType: "limit",
        tradeType: "spot",
      },
      {
        id: "t4-btc-004",
        time: "2023-08-10 10:15:42",
        type: "buy",
        price: 36250.0,
        amount: 0.05,
        value: 1812.5,
        pnl: 51.54,
        pnlPercentage: 2.84,
        fee: 1.81,
        feeSymbol: "USDT",
        orderType: "market",
        tradeType: "spot",
      },
    ],
  },
  {
    id: 2,
    symbol: "ETH",
    fullName: "以太坊",
    amount: 1.85,
    availableAmount: 1.85,
    averagePrice: 2245.6,
    currentPrice: 2280.3,
    value: 4218.56,
    pnl: 64.35,
    pnlPercentage: 1.55,
    leverage: 1,
    showTradeDetails: false,
    tradeDetails: [
      {
        id: "t5-eth-001",
        time: "2023-05-20 10:20:33",
        type: "buy",
        price: 2245.6,
        amount: 1.0,
        value: 2245.6,
        pnl: 34.7,
        pnlPercentage: 1.55,
        fee: 2.25,
        feeSymbol: "USDT",
        orderType: "limit",
        tradeType: "spot",
      },
      {
        id: "t6-eth-002",
        time: "2023-06-10 16:35:28",
        type: "buy",
        price: 2245.6,
        amount: 0.85,
        value: 1908.76,
        pnl: 29.45,
        pnlPercentage: 1.54,
        fee: 1.91,
        feeSymbol: "USDT",
        orderType: "market",
        tradeType: "spot",
      },
      {
        id: "t7-eth-003",
        time: "2023-07-05 11:45:12",
        type: "sell",
        price: 2260.0,
        amount: 0.25,
        value: 565.0,
        pnl: 3.6,
        pnlPercentage: 0.64,
        fee: 0.57,
        feeSymbol: "USDT",
        orderType: "limit",
        tradeType: "spot",
      },
      {
        id: "t8-eth-004",
        time: "2023-08-02 09:30:45",
        type: "buy",
        price: 2230.0,
        amount: 0.25,
        value: 557.5,
        pnl: 12.58,
        pnlPercentage: 2.26,
        fee: 0.56,
        feeSymbol: "USDT",
        orderType: "market",
        tradeType: "spot",
      },
    ],
  },
  {
    id: 3,
    symbol: "SOL",
    fullName: "索拉纳",
    amount: 16.5,
    availableAmount: 15.2,
    averagePrice: 32.7,
    currentPrice: 30.4,
    value: 501.6,
    pnl: -38.02,
    pnlPercentage: -7.05,
    leverage: 1,
    showTradeDetails: false,
    tradeDetails: [
      {
        id: "t9-sol-001",
        time: "2023-07-05 11:25:46",
        type: "buy",
        price: 32.7,
        amount: 10.5,
        value: 343.35,
        pnl: -24.15,
        pnlPercentage: -7.03,
        fee: 0.34,
        feeSymbol: "USDT",
        orderType: "limit",
        tradeType: "spot",
      },
      {
        id: "t10-sol-002",
        time: "2023-07-08 14:40:22",
        type: "buy",
        price: 32.7,
        amount: 6.0,
        value: 196.2,
        pnl: -13.8,
        pnlPercentage: -7.03,
        fee: 0.2,
        feeSymbol: "USDT",
        orderType: "market",
        tradeType: "spot",
      },
    ],
  },
  {
    id: 4,
    symbol: "DOGE",
    fullName: "狗狗币",
    amount: 2500,
    availableAmount: 2500,
    averagePrice: 0.0125,
    currentPrice: 0.0132,
    value: 33,
    pnl: 17.5,
    pnlPercentage: 5.6,
    leverage: 1,
    showTradeDetails: false,
    tradeDetails: [
      {
        id: "t11-doge-001",
        time: "2023-06-25 08:30:15",
        type: "buy",
        price: 0.0125,
        amount: 1500,
        value: 18.75,
        pnl: 10.5,
        pnlPercentage: 5.6,
        fee: 0.019,
        feeSymbol: "USDT",
        orderType: "limit",
        tradeType: "spot",
      },
      {
        id: "t12-doge-002",
        time: "2023-07-01 13:15:32",
        type: "buy",
        price: 0.0125,
        amount: 1000,
        value: 12.5,
        pnl: 7.0,
        pnlPercentage: 5.6,
        fee: 0.013,
        feeSymbol: "USDT",
        orderType: "market",
        tradeType: "spot",
      },
    ],
  },
  {
    id: 5,
    symbol: "ADA",
    fullName: "卡尔达诺",
    amount: 650,
    availableAmount: 650,
    averagePrice: 0.45,
    currentPrice: 0.48,
    value: 312,
    pnl: 19.5,
    pnlPercentage: 6.67,
    leverage: 1,
    showTradeDetails: false,
    tradeDetails: [
      {
        id: "t13-ada-001",
        time: "2023-05-15 09:20:45",
        type: "buy",
        price: 0.45,
        amount: 400,
        value: 180,
        pnl: 12,
        pnlPercentage: 6.67,
        fee: 0.18,
        feeSymbol: "USDT",
        orderType: "limit",
        tradeType: "spot",
      },
      {
        id: "t14-ada-002",
        time: "2023-06-20 15:40:12",
        type: "buy",
        price: 0.45,
        amount: 250,
        value: 112.5,
        pnl: 7.5,
        pnlPercentage: 6.67,
        fee: 0.11,
        feeSymbol: "USDT",
        orderType: "market",
        tradeType: "spot",
      },
    ],
  },
  {
    id: 6,
    symbol: "AVAX",
    fullName: "雪崩",
    amount: 20,
    availableAmount: 20,
    averagePrice: 22.5,
    currentPrice: 21.75,
    value: 435,
    pnl: -15,
    pnlPercentage: -3.33,
    leverage: 1,
    showTradeDetails: false,
    tradeDetails: [
      {
        id: "t15-avax-001",
        time: "2023-07-05 10:30:25",
        type: "buy",
        price: 22.5,
        amount: 15,
        value: 337.5,
        pnl: -11.25,
        pnlPercentage: -3.33,
        fee: 0.34,
        feeSymbol: "USDT",
        orderType: "limit",
        tradeType: "spot",
      },
      {
        id: "t16-avax-002",
        time: "2023-07-10 14:25:10",
        type: "buy",
        price: 22.5,
        amount: 5,
        value: 112.5,
        pnl: -3.75,
        pnlPercentage: -3.33,
        fee: 0.11,
        feeSymbol: "USDT",
        orderType: "market",
        tradeType: "spot",
      },
    ],
  },
]);

// 交易类型选择
const tradeType = ref<string>("spot"); // 默认显示现货持仓，可选："spot"(现货),"margin"(杠杆),"futures"(合约)

// 过滤后的持仓数据
const filteredPositions = computed(() => {
  // 先根据搜索词过滤
  let result = positions.value;

  if (searchValue.value) {
    result = result.filter(
      (item) =>
        item.symbol.toLowerCase().includes(searchValue.value.toLowerCase()) ||
        item.fullName.includes(searchValue.value)
    );
  }

  // 再根据交易类型过滤
  result = result.filter((item) => {
    if (tradeType.value === "all") return true;

    // 判断持仓的交易类型
    // 示例逻辑：根据交易细节中的tradeType判断，实际项目中可能需要调整
    const positionTradeType =
      item.tradeDetails && item.tradeDetails.length > 0
        ? item.tradeDetails[0].tradeType
        : "spot"; // 默认为现货

    return positionTradeType === tradeType.value;
  });

  return result;
});

// 监听交易类型变化
watch(tradeType, (newVal) => {
  console.log(`切换至${newVal}交易类型`);
  // 重新加载数据
  refreshData();
});

// 获取交易类型名称
const getTradeTypeName = (type: string) => {
  switch (type) {
    case "spot":
      return "现货";
    case "margin":
      return "杠杆";
    case "futures":
      return "合约";
    case "all":
      return "全部";
    default:
      return type;
  }
};

// 刷新数据时考虑交易类型
const refreshData = () => {
  loading.value = true;
  refreshing.value = true; // 设置刷新按钮加载状态
  
  setTimeout(() => {
    // 这里可以根据tradeType.value获取相应类型的持仓数据
    fetchData();
    message.success(`${getTradeTypeName(tradeType.value)}数据已刷新`);
    refreshing.value = false; // 重置刷新按钮加载状态
  }, 300);
};

// 逐笔盈亏弹窗控制
const showTradeDetailModal = ref(false);
const currentPositionDetails = ref<Position | null>(null);
const positionDetailLoading = ref(false);

// 打开交易明细弹窗
const openTradeDetailsModal = (position: Position) => {
  currentPositionDetails.value = position;
  showTradeDetailModal.value = true;
};

// 刷新持仓详情数据
const refreshPositionDetails = async () => {
  if (!currentPositionDetails.value) return;

  positionDetailLoading.value = true;
  try {
    // 这里可以添加刷新持仓数据的逻辑
    // 模拟异步请求 - 实际项目中应调用API
    await new Promise((resolve) => setTimeout(resolve, 1000));
    message.success("持仓数据刷新成功");
  } catch (error) {
    console.error("刷新持仓数据失败:", error);
    message.error("刷新数据失败，请稍后重试");
  } finally {
    positionDetailLoading.value = false;
  }
};

// 获取交易类型显示文本
const getTradeTypeText = (tradeType: string) => {
  switch (tradeType) {
    case "spot":
      return "现货";
    case "margin":
      return "杠杆";
    case "futures":
      return "期货";
    default:
      return tradeType;
  }
};

// 获取订单类型显示文本
const getOrderTypeText = (orderType: string) => {
  switch (orderType) {
    case "market":
      return "市价";
    case "limit":
      return "限价";
    default:
      return orderType;
  }
};

// 表格列定义
const columns = ref<DataTableColumns<Position>>([
  {
    title: "币种",
    key: "symbol",
    render(row) {
      return h("div", { style: "display: flex; align-items: center;" }, [
        h(
          "span",
          { style: "font-weight: bold; margin-right: 8px;" },
          row.symbol
        ),
        h("span", { style: "color: #999; font-size: 12px;" }, row.fullName),
      ]);
    },
  },
  {
    title: "数量",
    key: "amount",
    align: "right",
    render(row) {
      return h("span", {}, row.amount.toFixed(6));
    },
  },
  {
    title: "可用数量",
    key: "availableAmount",
    align: "right",
    render(row) {
      return h("span", {}, row.availableAmount.toFixed(6));
    },
  },
  {
    title: "开仓均价(USDT)",
    key: "averagePrice",
    align: "right",
    render(row) {
      return h("span", {}, row.averagePrice.toFixed(2));
    },
  },
  {
    title: "当前价格(USDT)",
    key: "currentPrice",
    align: "right",
    render(row) {
      return h("span", {}, row.currentPrice.toFixed(2));
    },
  },
  {
    title: "价值(USDT)",
    key: "value",
    align: "right",
    render(row) {
      return h("span", {}, row.value.toFixed(2));
    },
  },
  {
    title: "杠杆",
    key: "leverage",
    align: "right",
    render(row) {
      return h("span", {}, `${row.leverage}x`);
    },
  },
  {
    title: "未实现盈亏",
    key: "pnl",
    align: "right",
    render(row) {
      const color = row.pnl >= 0 ? "success" : "error";
      const prefix = row.pnl >= 0 ? "+" : "";
      return h(
        NTag,
        { type: color, bordered: false },
        {
          default: () =>
            `${prefix}${row.pnl.toFixed(
              2
            )} (${prefix}${row.pnlPercentage.toFixed(2)}%)`,
        }
      );
    },
  },
  {
    title: "逐笔盈亏",
    key: "tradeDetails",
    align: "center",
    render(row) {
      return h(
        NButton,
        {
          size: "small",
          type: "primary",
          ghost: true,
          onClick: () => openTradeDetailsModal(row),
        },
        {
          default: () => `查看明细 (${row.tradeDetails.length})`,
          icon: () =>
            h(NIcon, null, {
              default: () => h(EyeOutlined),
            }),
        }
      );
    },
  },
  {
    title: "操作",
    key: "actions",
    align: "center",
    render(row) {
      return h(
        NSpace,
        { justify: "center" },
        {
          default: () => [
            h(
              NButton,
              {
                size: "small",
                onClick: () => handleTransfer(row),
              },
              { default: () => "划转" }
            ),
            h(
              NButton,
              {
                size: "small",
                type: "warning",
                onClick: () => handleSell(row),
              },
              { default: () => "卖出" }
            ),
          ],
        }
      );
    },
  },
]);

// 获取数据
const fetchData = async () => {
  try {
    loading.value = true;

    // 计算持仓数据的分页
    const startIndex = (pagination.value.page - 1) * pagination.value.pageSize;
    const endIndex = startIndex + pagination.value.pageSize;

    // 更新持仓的未实现盈亏总和
    let totalPnl = 0;
    let positionValue = 0;
    positions.value.forEach((position) => {
      totalPnl += position.pnl;
      positionValue += position.value;
    });

    // 如果API未返回未实现盈亏，则使用持仓计算的总和
    if (account.value.unrealizedPnl === 0) {
      previousAccount.value.unrealizedPnl = account.value.unrealizedPnl;
      account.value.unrealizedPnl = totalPnl;
    }

    // 更新持仓资产总值
    account.value.positionAsset = positionValue;

    // 立即关闭加载状态
    loading.value = false;
  } catch (error) {
    loading.value = false;
    message.error("获取持仓数据失败");
    console.error(error);
  }
};

// 划转对话框状态
const showTransferModal = ref(false);
const transferCurrency = ref("USDT");
const transferAmount = ref(0);
const transferSource = ref("trade");

// 打开划转对话框
const openTransferModal = () => {
  // 从顶部按钮打开时，默认使用USDT币种，金额为0
  transferCurrency.value = "USDT";
  transferAmount.value = 0;
  // 默认设置从交易账户划转
  transferSource.value = "trade";
  showTransferModal.value = true;
};

// 处理划转成功
const handleTransferSuccess = (data: any) => {
  const fromAccount = data.from === "trade" ? "交易账户" : "资金账户";
  const toAccount = data.to === "trade" ? "交易账户" : "资金账户";
  message.success(
    `成功从${fromAccount}划转 ${data.amount} ${data.currency} 到${toAccount}`
  );

  try {
    // 更新账户余额
    if (data.from === "trade") {
      account.value.tradingBalance = Math.max(
        0,
        account.value.tradingBalance - data.amount
      );
      account.value.fundingBalance += data.amount;
    } else {
      account.value.fundingBalance = Math.max(
        0,
        account.value.fundingBalance - data.amount
      );
      account.value.tradingBalance += data.amount;
    }

    // 更新总可用余额
    account.value.availableBalance =
      account.value.tradingBalance + account.value.fundingBalance;
  } catch (error) {
    console.error("更新账户数据失败:", error);
    message.error("更新账户数据失败，请刷新页面");
  }
};

// 获取币种全名
const getCurrencyFullName = (symbol: string) => {
  const fullNames: Record<string, string> = {
    BTC: "比特币",
    ETH: "以太坊",
    SOL: "索拉纳",
    DOGE: "狗狗币",
    USDT: "Tether USD",
    USDC: "USD Coin",
  };
  return fullNames[symbol] || symbol;
};

// 划转操作 (从表格行点击)
const handleTransfer = (row: Position) => {
  // 从表格行点击时，使用当前币种和可用数量
  transferCurrency.value = row.symbol;
  transferAmount.value = row.availableAmount;
  transferSource.value = "trade"; // 默认从交易账户划转
  showTransferModal.value = true;
};

// 卖出操作
const handleSell = (row: Position) => {
  message.info(`卖出 ${row.symbol} 功能待实现`);
};

// 格式化数字为字符串，保留两位小数
const formatNumber = (num: number) => {
  return num.toFixed(2);
};

// 格式化资产变化百分比
const formatChangePercent = (percent: number) => {
  if (percent === 0) return "";
  const sign = percent >= 0 ? "+" : "";
  return `${sign}${percent.toFixed(2)}%`;
};

// 资产变化样式
const getChangeClass = (change: number) => {
  return change >= 0 ? "positive-change" : "negative-change";
};

// 监听路由变化
watch(
  () => route.path,
  (newPath) => {
    const isOkxPositionPath = newPath === '/okx/position';
    
    if (isOkxPositionPath && !isPageActive.value) {
      // 从其他页面切换到持仓页面
      console.log("[路由变化] 进入持仓页面，立即刷新资产并启动轮询");
      isPageActive.value = true;
      // 获取一次最新数据
      fetchAssetValuation(true);
      // 启动轮询
      startAssetPolling();
    } else if (!isOkxPositionPath && isPageActive.value) {
      // 从持仓页面切换到其他页面
      console.log("[路由变化] 离开持仓页面，停止资产轮询");
      isPageActive.value = false;
      // 停止轮询
      stopAssetPolling();
    }
  },
  { immediate: true } // 立即执行一次，初始化页面状态
);

// 初始化加载
onMounted(() => {
  // 设置当前页面为激活状态
  isPageActive.value = route.path === '/okx/position';
  
  if (isPageActive.value) {
    // 在页面挂载时检查是否在当前路由，如果是才启动轮询
    console.log("[生命周期] 页面初始化 - 当前处于持仓页面，启动资产轮询");
    startAssetPolling();
  } else {
    console.log("[生命周期] 页面初始化 - 当前不在持仓页面，不启动资产轮询");
  }
  
  // 添加页面可见性变化监听
  document.addEventListener("visibilitychange", handleVisibilityChange);
  // 获取持仓数据
  fetchData();
});

// 组件卸载时清理
onUnmounted(() => {
  stopAssetPolling();
  document.removeEventListener("visibilitychange", handleVisibilityChange);
});
</script>

<template>
  <div class="position-container">
    <!-- 资产总览卡片 - 参考dashboard样式重构 -->
    <NCard class="asset-card" hoverable :bordered="false">
      <div class="asset-header">
        <div class="asset-title">资产总览</div>

        <!-- 货币选择器 -->
        <NDropdown
          trigger="hover"
          :options="currencyOptions"
          @select="handleCurrencyChange"
        >
          <NButton text size="small" class="currency-selector-button">
            {{ displayCurrency }} <NIcon><ArrowDownOutlined /></NIcon>
          </NButton>
        </NDropdown>

        <div class="asset-controls">
          <!-- 显示/隐藏按钮 -->
          <div class="asset-eye-icon" @click="isAssetVisible = !isAssetVisible">
            <NIcon size="18">
              <EyeOutlined v-if="isAssetVisible" />
              <EyeInvisibleOutlined v-else />
            </NIcon>
          </div>

          <!-- 刷新按钮 -->
          <NButton
            text
            type="primary"
            :loading="refreshing"
            class="refresh-button"
            @click="handleManualRefresh"
          >
            <template #icon>
              <NIcon><ReloadOutlined /></NIcon>
            </template>
          </NButton>

          <!-- 划转按钮 -->
          <NButton
            type="primary"
            size="small"
            secondary
            @click="openTransferModal"
          >
            <template #icon>
              <NIcon><SwapOutlined /></NIcon>
            </template>
            划转
          </NButton>
        </div>
      </div>

      <div class="asset-amount-container">
        <div class="asset-amount">
          <span class="currency-symbol">{{ currencySymbol }}</span>
          <template v-if="isAssetVisible">
            <CountUp
              :key="`total-${account.totalAsset}`"
              :start-val="previousAccount.totalAsset"
              :end-val="account.totalAsset"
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
        <div
          class="asset-trend"
          :class="[assetChange >= 0 ? 'positive' : 'negative']"
          v-if="assetChange !== 0 && isAssetVisible"
        >
          <NIcon size="16">
            <ArrowUpOutlined v-if="assetChange >= 0" />
            <ArrowDownOutlined v-else />
          </NIcon>
          {{ Math.abs(assetChange).toFixed(2) }}% 24h涨跌
        </div>
      </div>

      <!-- 账户余额显示 -->
      <div class="account-balances">
        <div class="account-balance-item">
          <div class="account-label">可用余额</div>
          <div class="account-value" v-if="isAssetVisible">
            <span class="currency-symbol">{{ currencySymbol }}</span>
            <CountUp
              :key="`available-${account.availableBalance}`"
              :start-val="previousAccount.availableBalance"
              :end-val="account.availableBalance"
              :decimal-places="2"
              :duration="1"
              :options="countupOptions"
            />
          </div>
          <div class="account-value" v-else>******</div>
        </div>

        <div class="account-balance-item">
          <div class="account-label">交易账户</div>
          <div class="account-value" v-if="isAssetVisible">
            <span class="currency-symbol">{{ currencySymbol }}</span>
            {{ formatNumber(account.tradingBalance) }}
          </div>
          <div class="account-value" v-else>******</div>
        </div>

        <div class="account-balance-item">
          <div class="account-label">资金账户</div>
          <div class="account-value" v-if="isAssetVisible">
            <span class="currency-symbol">{{ currencySymbol }}</span>
            {{ formatNumber(account.fundingBalance) }}
          </div>
          <div class="account-value" v-else>******</div>
        </div>

        <div class="account-balance-item">
          <div class="account-label">持仓资产</div>
          <div class="account-value" v-if="isAssetVisible">
            <span class="currency-symbol">{{ currencySymbol }}</span>
            <CountUp
              :key="`position-${account.positionAsset}`"
              :start-val="previousAccount.positionAsset"
              :end-val="account.positionAsset"
              :decimal-places="2"
              :duration="1"
              :options="countupOptions"
            />
          </div>
          <div class="account-value" v-else>******</div>
        </div>

        <div class="account-balance-item">
          <div
            class="account-label"
            :class="{
              profit: account.unrealizedPnl > 0,
              loss: account.unrealizedPnl < 0,
            }"
          >
            未实现盈亏
          </div>
          <div
            class="account-value"
            v-if="isAssetVisible"
            :class="{
              profit: account.unrealizedPnl > 0,
              loss: account.unrealizedPnl < 0,
            }"
          >
            <span class="currency-symbol">{{ currencySymbol }}</span>
            <CountUp
              :key="`pnl-${account.unrealizedPnl}`"
              :start-val="previousAccount.unrealizedPnl"
              :end-val="account.unrealizedPnl"
              :decimal-places="2"
              :duration="1"
              :options="countupOptions"
            />
          </div>
          <div class="account-value" v-else>******</div>
        </div>
      </div>
    </NCard>

    <!-- 添加交易类型切换 -->
    <div class="trade-type-controls">
      <div class="trade-type-selector">
        <NRadioGroup v-model:value="tradeType" size="medium">
          <NRadioButton value="all">全部</NRadioButton>
          <NRadioButton value="spot">现货</NRadioButton>
          <NRadioButton value="margin">杠杆</NRadioButton>
          <NRadioButton value="futures">合约</NRadioButton>
        </NRadioGroup>
      </div>

      <div class="operation-controls">
        <NInput
          v-model:value="searchValue"
          placeholder="搜索币种"
          clearable
          style="width: 200px"
        >
          <template #prefix>
            <NIcon><SearchOutlined /></NIcon>
          </template>
        </NInput>
        <NButton type="primary" @click="refreshData" :loading="refreshing">
          <template #icon>
            <NIcon><ReloadOutlined /></NIcon>
          </template>
          刷新数据
        </NButton>
      </div>
    </div>

    <!-- 持仓列表 -->
    <NCard
      class="position-list"
    >
      <NDataTable
        :columns="columns"
        :data="filteredPositions"
        :loading="loading"
        :pagination="pagination"
        :row-key="(row) => row.id"
        striped
      />
    </NCard>

    <!-- 使用抽取的划转对话框组件 -->
    <TransferDialog
      v-model:show="showTransferModal"
      exchange-code="okx"
      :account-data="accountData"
      :initial-currency="transferCurrency"
      :initial-amount="transferAmount"
      :transfer-source="transferSource"
      :currency-symbol="currencySymbol"
      :hide-asset="!isAssetVisible"
      @success="handleTransferSuccess"
    />

    <!-- 使用提取的持仓详情对话框组件 -->
    <PositionDetailDialog
      v-model:show="showTradeDetailModal"
      :position="currentPositionDetails"
      :loading="positionDetailLoading"
      :currency="currency"
      @refresh="refreshPositionDetails"
    />
  </div>
</template>

<style scoped>
.position-container {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 资产卡片样式 - 参考dashboard样式 */
.asset-card {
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

/* 货币选择器样式 */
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
  width: 100%;
  font-family: "Roboto Mono", monospace;
}

.currency-symbol {
  display: inline-block;
  margin-right: 2px;
  white-space: nowrap;
}

/* 添加账户余额列表样式 */
.account-balances {
  display: flex;
  flex-wrap: wrap;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px dashed var(--divider-color);
  gap: 16px;
}

.account-balance-item {
  flex: 1;
  min-width: 120px;
}

.account-label {
  font-size: 13px;
  color: var(--text-color-3);
  margin-bottom: 4px;
}

.account-value {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-color);
  font-family: "Roboto Mono", monospace;
  display: flex;
  align-items: center;
  white-space: nowrap;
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

/* 盈亏颜色 */
.profit {
  color: var(--success-color, #18a058);
}

.loss {
  color: var(--error-color, #d03050);
}

.position-list {
  flex: 1;
}

/* 响应式调整 - 768px */

/* 逐笔盈亏弹窗样式 */
.trade-modal-content {
  padding: 0 4px;
}

.position-summary {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 16px;
  background-color: var(--card-color);
  padding: 16px;
  border-radius: 8px;
}

.position-summary-item {
  flex: 1;
  min-width: 120px;
}

.summary-label {
  font-size: 13px;
  color: var(--text-color-3);
  margin-bottom: 4px;
}

.summary-value {
  font-size: 16px;
  font-weight: 500;
  font-family: "Roboto Mono", monospace;
}

.trade-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 400px;
  overflow-y: auto;
  padding: 4px;
}

.trade-item {
  background-color: var(--card-color);
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.2s ease;
}

.trade-item:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.08);
}

.trade-item-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.trade-item-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.trade-item-time {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
}

.trade-item-id {
  font-size: 12px;
  color: var(--text-color-3);
}

.trade-item-tags {
  display: flex;
  gap: 6px;
  align-items: center;
}

.trade-type-tag,
.trade-tag {
  font-size: 12px;
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.trade-type-tag.buy-tag {
  background-color: rgba(24, 160, 88, 0.1);
  color: var(--success-color);
}

.trade-type-tag.sell-tag {
  background-color: rgba(208, 48, 80, 0.1);
  color: var(--error-color);
}

.trade-tag {
  background-color: rgba(51, 136, 255, 0.08);
  color: var(--text-color-2);
}

.trade-item-body {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.trade-details-left {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.trade-amount-line {
  display: flex;
  align-items: center;
  gap: 4px;
}

.trade-amount {
  font-weight: 600;
  font-size: 15px;
  font-family: "Roboto Mono", monospace;
}

.trade-at {
  font-size: 14px;
  color: var(--text-color-3);
  margin: 0 4px;
}

.trade-price {
  font-weight: 600;
  font-size: 15px;
  font-family: "Roboto Mono", monospace;
}

.trade-value-line {
  font-size: 13px;
  color: var(--text-color-2);
}

.trade-value-label {
  margin-right: 4px;
}

.trade-value {
  font-weight: 500;
}

.trade-fee {
  margin-left: 8px;
  font-size: 12px;
  color: var(--text-color-3);
}

.trade-pnl-container {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.trade-pnl {
  font-size: 16px;
  font-weight: 600;
  padding: 4px 8px;
  border-radius: 4px;
  font-family: "Roboto Mono", monospace;
}

.trade-pnl-percentage {
  font-size: 13px;
  font-weight: 500;
  margin-left: 2px;
}

.profit {
  color: var(--success-color, #18a058);
}

.loss {
  color: var(--error-color, #d03050);
}

@media (max-width: 600px) {
  .trade-item-header {
    flex-direction: column;
    gap: 8px;
  }

  .trade-item-tags {
    justify-content: flex-start;
  }

  .trade-item-body {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .trade-pnl-container {
    align-items: flex-start;
    width: 100%;
    margin-top: 4px;
  }
}

/* 交易类型选择器样式 */
.trade-type-selector {
  margin-bottom: 8px;
  display: flex;
  justify-content: flex-start;
}

/* 无数据提示 */
.no-data-tip {
  text-align: center;
  padding: 40px 0;
  color: var(--text-color-3);
  font-size: 14px;
  font-style: italic;
}

/* 添加新的交易类型控制容器样式 */
.trade-type-controls {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom:5px;
}

.operation-controls {
  display: flex;
  gap: 12px;
  align-items: center;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .trade-type-controls {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  
  .operation-controls {
    width: 100%;
    justify-content: space-between;
  }
  
  .account-balances {
    grid-template-columns: 1fr;
    gap: 16px;
  }

  .asset-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .asset-amount-container {
    margin-left: 0;
  }

  .asset-controls {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
