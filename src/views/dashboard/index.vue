<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch, computed } from "vue";
import * as echarts from "echarts";
import { debounce } from "lodash-es";
import CountUp from "vue-countup-v3";
import type { CountUpOptions } from "vue-countup-v3";
import { useRouter } from "vue-router";
import { useMessage } from "naive-ui";
import { useAppStore } from "@/store/modules/app";
import {
  EyeOutlined,
  EyeInvisibleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  FileTextOutlined,
  CiOutlined,
  SwapOutlined,
  RetweetOutlined,
  PlusOutlined,
  SafetyOutlined,
  DeleteOutlined,
  ArrowRightOutlined,
  ArrowLeftOutlined,
  InfoOutlined,
} from "@vicons/antd";
import { getExchangeAssetValuation } from "@/service/api/exchanges/okxAsset";

// 使用Naive UI的消息组件
const message = useMessage();
const appStore = useAppStore();

// 资产数据状态
const loading = ref(true);
const refreshing = ref(false);
const isAssetVisible = ref(true); // 控制资产显示/隐藏
const isOkxCardFlipped = ref(false); // 控制欧易卡片翻转
const showCurrencySelector = ref(false); // 控制货币选择下拉菜单显示
// 自动翻转回去的定时器
let flipBackTimer: number | null = null;
// 控制划转浮窗显示
const isTransferModalVisible = ref(false);
const currency = ref("USDT");
const displayCurrency = ref("USDT"); // 用于显示的货币符号

// 定义支持的货币计价单位
const supportedCurrencies = [
  { value: "USDT", label: "USDT", symbol: "$" },
  { value: "USD", label: "USD", symbol: "$" },
  { value: "BTC", label: "BTC", symbol: "₿" },
  { value: "CNY", label: "CNY", symbol: "¥" },
  { value: "JPY", label: "JPY", symbol: "¥" },
  { value: "SGD", label: "SGD", symbol: "S$" },
];
const timeframe = ref("7d");
const portfolioType = ref("all");
const language = ref("zh");
const exchangeCode = ref("okx");

// 获取路由实例
const router = useRouter();

// 定义countup配置项
const countupOptions: CountUpOptions = {
  useEasing: false,
  useGrouping: true,
  separator: ",",
  decimal: ".",
  prefix: "",
  suffix: "",
  enableScrollSpy: false,
  scrollSpyDelay: 0,
  scrollSpyOnce: true,
};

// 用于数字动画的数值
const totalAssetValue = ref(0);
const previousTotalAssetValue = ref(0);
const okxAssetValue = ref(0);
const previousOkxAssetValue = ref(0);

// 轮询状态与配置
const VISIBLE_POLLING_INTERVAL = 5000; // 5秒
const HIDDEN_POLLING_INTERVAL = 30000; // 30秒
const currentPollingInterval = ref(VISIBLE_POLLING_INTERVAL);
let assetPollingTimer: number | null = null;

// 公告数据
const notices = ref([
  {
    title: "多币种计价功能上线",
    content:
      "新增多币种计价功能，现在可以支持BTC、USDT、USD、CNY、JPY和SGD六种货币计价查看资产，方便您进行资产管理。",
    time: "2023-07-15 14:30",
    tag: "新增",
    type: "success",
  },
  {
    title: "系统升级通知",
    content:
      "为提供更好的服务体验，系统将于2023年6月15日凌晨2:00-4:00进行维护升级，期间部分功能可能暂时无法使用。",
    time: "2023-06-10 10:30",
    tag: "维护",
    type: "warning",
  },
  {
    title: "欧易WebSocket功能上线",
    content:
      "欧易WebSocket连接功能已上线，现在您可以实时监控您的API连接状态和接收市场数据了。",
    time: "2023-06-08 14:20",
    tag: "新增",
    type: "success",
  },
  {
    title: "安全提醒",
    content:
      "近期有不法分子冒充平台客服进行诈骗，请广大用户提高警惕，保护好个人账户信息和资产安全。",
    time: "2023-06-05 09:15",
    tag: "安全",
    type: "danger",
  },
]);

// 资产数据
const assetChange = ref(0);
const lastUpdateTime = ref("-");
const previousAsset = ref(0);

// 欧易资产数据
const okxAssetChange = ref(0);
const previousOkxAsset = ref(0);

// 欧易钱包详情数据
const fundingWallet = ref(0); // 资金钱包
const tradingWallet = ref(0); // 交易钱包
const classicWallet = ref(0); // 经典钱包
const earnWallet = ref(0); // 赚币钱包

// 图表实例引用
let lineChart: echarts.ECharts | null = null;
let pieChart: echarts.ECharts | null = null;

// 轮询状态变量，防止重复请求
let isRequestPending = false;

// 防抖处理的手动刷新函数
const handleManualRefresh = debounce(async () => {
  if (refreshing.value || isRequestPending) return;

  refreshing.value = true;
  try {
    await fetchAssetValuation();
    message.success("数据刷新成功");
  } catch (error) {
    console.error("手动刷新失败:", error);
    message.error("数据获取失败，请稍后重试");
  } finally {
    refreshing.value = false;
  }
}, 500);

// 获取总资产估值
const fetchAssetValuation = async () => {
  // 如果已经有请求在进行中，则跳过
  if (isRequestPending) {
    console.log("跳过重复的资产请求");
    return;
  }

  // 标记请求开始
  isRequestPending = true;

  try {
    // 设置加载状态但不重新渲染整个结构
    loading.value = true;

    // 调用真实API获取欧易资产
    const res = await getExchangeAssetValuation(
      currency.value,
      exchangeCode.value
    );

    // 在此处统一处理响应，兼容不同的API响应格式
    let assetData;
    let success = true;

    if (typeof res === "object" && res !== null) {
      // 检查是否有data对象，适配实际API返回的嵌套结构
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
            // 从data[0].totalBal中获取总资产
            const totalBalStr = apiData.data[0].totalBal;
            if (totalBalStr) {
              assetData = parseFloat(totalBalStr);
              console.log(
                "从apiData.data[0].totalBal中提取资产总额:",
                assetData
              );
            }

            // 提取钱包详情数据
            const details = apiData.data[0].details;
            if (details) {
              fundingWallet.value = parseFloat(details.funding || "0");
              tradingWallet.value = parseFloat(details.trading || "0");
              classicWallet.value = parseFloat(details.classic || "0");
              earnWallet.value = parseFloat(details.earn || "0");

              console.log("提取钱包详情数据:", {
                资金钱包: fundingWallet.value,
                交易钱包: tradingWallet.value,
                经典钱包: classicWallet.value,
                赚币钱包: earnWallet.value,
              });
            }
          }
        } else if ("code" in res && typeof res.code === "number") {
          // 兼容旧格式
          success = res.code === 200;
          assetData = (res.data as any)?.totalAsset || 0;
          console.log("从res.data中提取totalAsset:", assetData);
        } else {
          // 直接作为数据处理
          assetData = (res as any)?.totalAsset || 0;
          console.log("直接从res中提取totalAsset:", assetData);
        }
      }
    }

    console.log("最终解析的资产数据:", assetData);

    if (success && assetData !== undefined) {
      const currentOkxAsset = assetData;

      console.log("处理前 previousOkxAsset.value:", previousOkxAsset.value);
      console.log("当前资产 currentOkxAsset:", currentOkxAsset);

      // 保存当前值以计算变化
      if (previousOkxAsset.value === 0) {
        previousOkxAsset.value = currentOkxAsset;
      }

      // 计算变化值
      okxAssetChange.value =
        (currentOkxAsset / previousOkxAsset.value - 1) * 100;
      previousOkxAsset.value = currentOkxAsset;

      // 更新数值用于动画 - 先保存上一次的值
      previousOkxAssetValue.value = okxAssetValue.value || currentOkxAsset;
      okxAssetValue.value = currentOkxAsset;

      console.log("更新后 okxAssetValue.value:", okxAssetValue.value);

      // 总资产就是欧易资产（目前只有欧易）
      const currentAsset = currentOkxAsset;

      // 保存总资产当前值以计算变化
      if (previousAsset.value === 0) {
        previousAsset.value = currentAsset;
      }

      // 计算总资产变化值
      assetChange.value = (currentAsset / previousAsset.value - 1) * 100;
      previousAsset.value = currentAsset;

      // 更新总资产UI - 先保存上一次的值用于动画起点
      previousTotalAssetValue.value = totalAssetValue.value || currentAsset;
      totalAssetValue.value = currentAsset;

      console.log("更新后 totalAssetValue.value:", totalAssetValue.value);

      lastUpdateTime.value = new Date().toLocaleTimeString();

      // 延迟100ms关闭loading状态，避免闪烁
      setTimeout(() => {
        loading.value = false;
        // 请求完成，重置标记
        isRequestPending = false;
      }, 100);
    } else {
      const errorMsg =
        typeof res === "object" && res !== null && "msg" in res
          ? (res as any).msg
          : "资产数据获取失败";
      message.error(errorMsg);
      loading.value = false;
      isRequestPending = false;
    }
  } catch (error) {
    console.error("获取资产估值失败:", error);
    message.error("数据获取失败，请稍后重试");
    loading.value = false;
    isRequestPending = false;
  }
};

// 页面可见性变化处理
const handleVisibilityChange = () => {
  if (document.hidden) {
    // 页面不可见时，设置为较长的轮询间隔
    currentPollingInterval.value = HIDDEN_POLLING_INTERVAL;
    restartPolling();
  } else {
    // 页面可见时，设置为较短的轮询间隔并立即刷新一次
    currentPollingInterval.value = VISIBLE_POLLING_INTERVAL;
    restartPolling();
  }
};

// 启动轮询
const startAssetPolling = () => {
  // 先获取一次数据
  fetchAssetValuation();

  // 然后按当前间隔轮询
  assetPollingTimer = window.setInterval(() => {
    // 如果之前的请求还未完成，则跳过本次请求
    if (!isRequestPending) {
      fetchAssetValuation();
    } else {
      console.log("跳过请求：上一个请求尚未完成");
    }
  }, currentPollingInterval.value);
};

// 重启轮询（用于改变间隔时）
const restartPolling = () => {
  stopAssetPolling();
  startAssetPolling();
};

// 停止轮询
const stopAssetPolling = () => {
  if (assetPollingTimer !== null) {
    clearInterval(assetPollingTimer);
    assetPollingTimer = null;
  }
};

// 模拟数据 - 资产走势数据
const getLineChartData = (period: string) => {
  // 生成不同周期的数据...
  const data: any = {
    "7d": {
      xAxis: ["周一", "周二", "周三", "周四", "周五", "周六", "周日"],
      series: [150, 160, 155, 170, 165, 180, 190],
    },
    "30d": {
      xAxis: Array.from({ length: 30 }, (_, i) => `${i + 1}日`),
      series: Array.from(
        { length: 30 },
        (_, i) => 200 + i * 2 + (Math.random() * 60 - 30)
      ),
    },
  };

  return data[period as keyof typeof data];
};

// 模拟数据 - 资产分布数据
const getPieChartData = (type: string) => {
  const data: any = {
    all: [
      { value: 40, name: "BTC" },
      { value: 30, name: "ETH" },
      { value: 20, name: "USDT" },
      { value: 10, name: "USDC" },
    ],
  };
  return data[type as keyof typeof data];
};

// 初始化折线图
const initLineChart = () => {
  const chartDom = document.getElementById("line-chart");
  if (!chartDom) return;

  if (lineChart) lineChart.dispose();

  lineChart = echarts.init(chartDom);
  const data = getLineChartData(timeframe.value);

  // 设置图表选项...
  lineChart.setOption({
    tooltip: {
      trigger: "axis",
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: "3%",
      containLabel: true,
    },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: data.xAxis,
      axisLine: {
        lineStyle: {
          color: "#ddd",
        },
      },
    },
    yAxis: {
      type: "value",
      axisLine: {
        lineStyle: {
          color: "#ddd",
        },
      },
    },
    series: [
      {
        data: data.series,
        type: "line",
        smooth: true,
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              {
                offset: 0,
                color: "rgba(51, 136, 255, 0.5)",
              },
              {
                offset: 1,
                color: "rgba(51, 136, 255, 0.1)",
              },
            ],
          },
        },
        itemStyle: {
          color: "#3388ff",
        },
        lineStyle: {
          color: "#3388ff",
          width: 2,
        },
      },
    ],
  });
};

// 初始化饼图
const initPieChart = () => {
  const chartDom = document.getElementById("pie-chart");
  if (!chartDom) return;

  if (pieChart) pieChart.dispose();

  pieChart = echarts.init(chartDom);
  const data = getPieChartData(portfolioType.value);

  // 设置图表选项...
  pieChart.setOption({
    tooltip: {
      trigger: "item",
      formatter: "{a} <br/>{b}: {c} ({d}%)",
    },
    legend: {
      orient: "vertical",
      right: 10,
      top: "center",
      data: data.map((item: any) => item.name),
    },
    color: ["#3388ff", "#36c", "#47c", "#59f", "#8af"],
    series: [
      {
        name: "资产分布",
        type: "pie",
        radius: ["50%", "70%"],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: "center",
        },
        emphasis: {
          label: {
            show: true,
            fontSize: "16",
            fontWeight: "bold",
          },
        },
        labelLine: {
          show: false,
        },
        data: data,
      },
    ],
  });
};

// 处理对话框点击
const handleDialogClick = (event: Event) => {
  event.stopPropagation();
};

// 跳转到欧易详情页面
const navigateToOkxDetail = () => {
  // TODO: 实现跳转到欧易详情页面的逻辑
  console.log("跳转到欧易详情页面");
};

// 划转相关参数
const transferSource = ref('funding');
const transferTarget = ref('trading');
const transferAmount = ref<number | null>(null);
const transferLoading = ref(false);

// 启动自动翻转定时器
const startFlipBackTimer = () => {
  // 先清除之前的定时器
  if (flipBackTimer) {
    clearTimeout(flipBackTimer);
    flipBackTimer = null;
  }
  
  // 设置新定时器，5秒后自动翻转回去
  flipBackTimer = window.setTimeout(() => {
    isOkxCardFlipped.value = false;
    flipBackTimer = null;
  }, 5000);
};

// 清除自动翻转定时器
const clearFlipBackTimer = () => {
  if (flipBackTimer) {
    clearTimeout(flipBackTimer);
    flipBackTimer = null;
  }
};

// 显示划转浮窗
const showTransferModal = (event: Event) => {
  event.stopPropagation();
  isTransferModalVisible.value = true;
  // 显示浮窗时重置并暂停自动翻转
  clearFlipBackTimer();
  // 重置翻转状态并暂停计时
  if (!isOkxCardFlipped.value) {
    isOkxCardFlipped.value = true;
  }
};

// 执行资金划转
const transferFunds = () => {
  transferLoading.value = true;
  
  // 模拟API调用延迟
  setTimeout(() => {
    transferLoading.value = false;
    message.success("划转成功");
    isTransferModalVisible.value = false;
    // 关闭浮窗后重新启动自动翻转（重新开始5秒计时）
    startFlipBackTimer();
  }, 1000);
};

// 删除交易所API接口
const deleteExchangeAPI = (exchangeCode: string) => {
  // TODO: 实现删除交易所API的逻辑
  console.log("删除交易所API", exchangeCode);
  message.success(`删除${exchangeCode}接口成功（模拟）`);
};

// 打开添加交易所弹窗
const navigateToAddExchange = () => {
  // 重置表单
  exchangeForm.value = {
    exchangeType: null,
    label: '',
    apiKey: '',
    secretKey: '',
    passphrase: '',
    isTestnet: false
  };
  // 显示弹窗
  addExchangeVisible.value = true;
};

// 公告弹窗相关状态
const noticeDialogVisible = ref(false);
const currentNotice = ref({
  title: "",
  content: "",
  time: "",
  tag: "",
  type: "info",
});

// 添加交易所弹窗相关状态
const addExchangeVisible = ref(false);
const formRef = ref(null);
const exchangeForm = ref({
  exchangeType: null,
  label: '',
  apiKey: '',
  secretKey: '',
  passphrase: '',
  isTestnet: false
});

// 交易所类型选项
const exchangeOptions = [
  { label: '欧易 OKX', value: 'okx' },
  { label: '币安 Binance', value: 'binance' },
  { label: 'Coinbase', value: 'coinbase' },
  { label: '火币 Huobi', value: 'huobi' },
  { label: 'Gate.io', value: 'gate' },
];

// 提交添加交易所表单
const submitExchangeForm = () => {
  if (!formRef.value) return;
  
  // 模拟表单提交
  console.log('表单提交成功:', exchangeForm.value);
  // TODO: 调用API添加交易所
  message.success('添加交易所成功（模拟）');
  addExchangeVisible.value = false;
};

// 表单验证规则
const formRules = {
  exchangeType: {
    required: true,
    message: '请选择交易所',
    trigger: 'blur'
  },
  apiKey: {
    required: true,
    message: 'API Key不能为空',
    trigger: 'blur'
  },
  secretKey: {
    required: true,
    message: 'Secret Key不能为空',
    trigger: 'blur'
  }
};

// 显示公告详情
const showNoticeDetail = (notice: any) => {
  currentNotice.value = notice;
  noticeDialogVisible.value = true;
};

// 窗口调整大小处理
const handleResize = () => {
  if (lineChart) lineChart.resize();
  if (pieChart) pieChart.resize();
};

// 切换货币单位
const changeCurrency = (newCurrency: string) => {
  displayCurrency.value = newCurrency;
  currency.value = newCurrency;
  showCurrencySelector.value = false;
  
  // 通知用户已切换货币
  message.success(`已切换至${newCurrency}计价`);
  
  // 调用API重新获取资产估值
  fetchAssetValuation();
};

// 处理点击外部关闭货币选择器
const handleOutsideClick = (event: MouseEvent) => {
  if (showCurrencySelector.value) {
    const currencySelector = document.querySelector('.currency-selector');
    if (currencySelector && !currencySelector.contains(event.target as Node)) {
      showCurrencySelector.value = false;
    }
  }
};

// 组件挂载
onMounted(() => {
  // 开始资产轮询
  startAssetPolling();
  // 添加页面可见性变化监听
  document.addEventListener("visibilitychange", handleVisibilityChange);
  // 添加点击监听，点击外部区域关闭货币选择器
  document.addEventListener("click", handleOutsideClick);
  // 延迟初始化图表
  setTimeout(() => {
    nextTick(() => {
      initLineChart();
      initPieChart();
      window.addEventListener("resize", handleResize);
    });
  }, 500);
});

// 组件卸载
onUnmounted(() => {
  stopAssetPolling();
  document.removeEventListener("visibilitychange", handleVisibilityChange);
  document.removeEventListener("click", handleOutsideClick);
  window.removeEventListener("resize", handleResize);
  if (lineChart) {
    lineChart.dispose();
    lineChart = null;
  }
  if (pieChart) {
    pieChart.dispose();
    pieChart = null;
  }
});

// 监听时间段变化
watch(timeframe, () => {
  if (lineChart) {
    const data = getLineChartData(timeframe.value);
    lineChart.setOption({
      xAxis: { data: data.xAxis },
      series: [{ data: data.series }],
    });
  }
});
</script>

<template>
  <div>
    <n-space vertical :size="16">
      <!-- 第一行：总资产卡片 -->
      <n-card class="total-asset-card" hoverable :bordered="false">
        <div class="asset-header">
                      <div class="asset-title">总资产</div>
            <div class="currency-selector" @click="showCurrencySelector = !showCurrencySelector">
              <span class="current-currency">{{ displayCurrency }}</span>
              <n-icon size="12" class="selector-icon">
                <ArrowDownOutlined />
              </n-icon>
              
              <!-- 货币选择下拉菜单 -->
              <div class="currency-dropdown" v-if="showCurrencySelector">
                <div
                  v-for="curr in supportedCurrencies"
                  :key="curr.value"
                  class="currency-option"
                  :class="{ 'active-currency': displayCurrency === curr.value }"
                  @click.stop="changeCurrency(curr.value)"
                  :data-symbol="curr.symbol"
                >
                  {{ curr.label }}
                </div>
              </div>
            </div>
            <div class="asset-controls">
              <div
                class="asset-eye-icon"
                @click="isAssetVisible = !isAssetVisible"
              >
                <n-icon size="18">
                  <EyeOutlined v-if="isAssetVisible" />
                  <EyeInvisibleOutlined v-else />
                </n-icon>
              </div>
              <n-button
                text
                type="primary"
                :loading="refreshing"
                @click="handleManualRefresh"
                class="refresh-button"
              >
                <template #icon>
                  <n-icon><RetweetOutlined /></n-icon>
                </template>
              </n-button>
            </div>
        </div>
        <div class="asset-amount-container">
          <div class="asset-amount">
                          <span class="currency-symbol">{{
                supportedCurrencies.find(c => c.value === displayCurrency)?.symbol || "$"
              }}</span>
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
          <div
            :class="[
              'asset-trend',
              assetChange >= 0 ? 'positive' : 'negative',
            ]"
          >
            <n-icon size="16">
              <ArrowUpOutlined v-if="assetChange >= 0" />
              <ArrowDownOutlined v-else />
            </n-icon>
            {{ Math.abs(assetChange).toFixed(2) }}% 24h涨跌
          </div>
        </div>
      </n-card>

      <!-- 第二行：功能按钮区 -->
      <n-card class="function-buttons" :bordered="false">
        <div style="display: flex; width: 100%">
          <div class="function-button" @click="router.push('/okx/position')">
            <n-icon>
              <CiOutlined />
            </n-icon>
            <span>持仓</span>
          </div>
          <div class="function-button">
            <n-icon>
              <FileTextOutlined />
            </n-icon>
            <span>挂单</span>
          </div>
          <div class="function-button">
            <n-icon>
              <SwapOutlined />
            </n-icon>
            <span>划转</span>
          </div>
          <div class="function-button">
            <n-icon>
              <RetweetOutlined />
            </n-icon>
            <span>交易</span>
          </div>
        </div>
      </n-card>

      <!-- 第三行：图表区域 -->
      <n-grid :x-gap="16" :y-gap="16" responsive="screen" item-responsive>
        <n-gi span="24 s:24 m:14">
          <!-- 收益趋势 -->
          <n-card class="chart-card income-trend-card" hoverable :bordered="false">
            <template #header>
              <div class="card-header">
                <span>收益趋势</span>
                <div class="time-filters">
                  <span
                    :class="{ 'active-filter': timeframe === '7d' }"
                    @click="timeframe = '7d'"
                    >7天</span
                  >
                  <span
                    :class="{ 'active-filter': timeframe === '30d' }"
                    @click="timeframe = '30d'"
                    >30天</span
                  >
                </div>
              </div>
            </template>
            <div id="line-chart" class="chart"></div>
          </n-card>
        </n-gi>
        <n-gi span="24 s:24 m:10">
          <!-- 资产分布 -->
          <n-card class="chart-card asset-distribution-card" hoverable :bordered="false">
            <template #header>
              <div class="card-header">
                <span>资产分布</span>
              </div>
            </template>
            <div id="pie-chart" class="chart"></div>
          </n-card>
        </n-gi>
      </n-grid>

      <!-- 第四行：交易所资产卡片 -->
      <n-card :bordered="false" class="exchanges-container">
        <div class="exchange-assets">
          <div
            class="card-flip-container"
            :class="{ 'is-flipped': isOkxCardFlipped }"
          >
            <div class="card-flipper" @mouseenter="clearFlipBackTimer" @mouseleave="startFlipBackTimer">
              <!-- 卡片正面 -->
              <n-card
                class="exchange-card card-front"
                hoverable
                @click="navigateToOkxDetail"
              >
                <div class="exchange-icon">
                  <n-icon size="24">
                    <CiOutlined />
                  </n-icon>
                </div>
                <div class="exchange-info">
                  <div class="exchange-name">欧易</div>
                  <div class="exchange-amount-container">
                    <div class="exchange-amount">
                      <span class="currency-symbol">{{
                        supportedCurrencies.find(c => c.value === displayCurrency)?.symbol || "$"
                      }}</span>
                      <template v-if="isAssetVisible">
                        <CountUp
                          :key="`okx-${okxAssetValue}-${Date.now()}`"
                          :start-val="previousOkxAssetValue"
                          :end-val="okxAssetValue"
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
                  <div class="exchange-trend-container">
                    <div
                      :class="[
                        'exchange-trend',
                        okxAssetChange >= 0 ? 'positive' : 'negative',
                      ]"
                    >
                      <n-icon size="14">
                        <ArrowUpOutlined v-if="okxAssetChange >= 0" />
                        <ArrowDownOutlined v-else />
                      </n-icon>
                      {{ Math.abs(okxAssetChange).toFixed(1) }}%
                    </div>
                  </div>
                </div>
                <div
                  class="flip-button"
                  @click.stop="isOkxCardFlipped = !isOkxCardFlipped; startFlipBackTimer()"
                  @mouseenter.stop
                  @mouseleave.stop
                >
                  <n-tooltip trigger="hover" placement="top">
                    <template #trigger>
                      <n-icon size="16"><RetweetOutlined /></n-icon>
                    </template>
                    查看钱包详情
                  </n-tooltip>
                </div>
              </n-card>

              <!-- 卡片背面 -->
              <n-card class="exchange-card card-back" hoverable>
                <div class="card-back-header">
                  <div class="exchange-name">钱包详情</div>
                  <div class="card-actions">
                    <!-- 删除按钮 -->
                    <n-popconfirm
                      @positive-click="deleteExchangeAPI('okx')"
                      negative-text="取消"
                      positive-text="确认"
                    >
                      <template #trigger>
                        <n-button
                          class="delete-button"
                          text
                          type="error"
                          size="small"
                          @click.stop
                        >
                          <template #icon>
                            <n-icon><DeleteOutlined /></n-icon>
                          </template>
                          删除
                        </n-button>
                      </template>
                      确定要删除欧易交易所接口吗？此操作不可恢复。
                    </n-popconfirm>
                    
                    <!-- 翻转按钮 -->
                    <div
                      class="flip-button"
                      @click.stop="isOkxCardFlipped = !isOkxCardFlipped; clearFlipBackTimer()"
                      @mouseenter.stop
                      @mouseleave.stop
                    >
                      <n-tooltip trigger="hover" placement="top">
                        <template #trigger>
                          <n-icon size="16"><RetweetOutlined /></n-icon>
                        </template>
                        返回
                      </n-tooltip>
                    </div>
                  </div>
                </div>

                <div class="wallet-details-compact">
                  <!-- 资金账户 -->
                  <div class="wallet-row">
                    <div class="wallet-label">资金账户：</div>
                    <div class="wallet-value" v-if="isAssetVisible">
                      {{ supportedCurrencies.find(c => c.value === displayCurrency)?.symbol || "$" }}{{ fundingWallet.toFixed(2) }}
                    </div>
                    <div class="wallet-value" v-else>******</div>
                  </div>
                  
                  <!-- 划转按钮 -->
                  <div class="transfer-row">
                    <n-tooltip trigger="hover" placement="right">
                      <template #trigger>
                        <div class="transfer-icon-wrapper" @click.stop="showTransferModal">
                          <n-icon size="16" class="transfer-icon-small">
                            <SwapOutlined />
                          </n-icon>
                        </div>
                      </template>
                      划转
                    </n-tooltip>
                  </div>
                  
                  <!-- 交易账户 -->
                  <div class="wallet-row">
                    <div class="wallet-label">交易账户：</div>
                    <div class="wallet-value" v-if="isAssetVisible">
                      {{ supportedCurrencies.find(c => c.value === displayCurrency)?.symbol || "$" }}{{ tradingWallet.toFixed(2) }}
                    </div>
                    <div class="wallet-value" v-else>******</div>
                  </div>
                </div>
              </n-card>
            </div>
          </div>

          <div class="card-flip-container">
            <div class="card-flipper">
              <n-card class="exchange-card coming-soon-card card-front" hoverable>
                <div class="exchange-icon binance-icon">
                  <n-icon size="24">
                    <CiOutlined />
                  </n-icon>
                </div>
                <div class="exchange-info">
                  <div class="exchange-name">币安</div>
                  <div class="exchange-status">
                    <n-tag type="info" size="small">开发中</n-tag>
                  </div>
                  <div class="coming-soon">敬请期待</div>
                </div>
              </n-card>
            </div>
          </div>

          <div class="card-flip-container">
            <div class="card-flipper">
              <n-card class="exchange-card coming-soon-card card-front" hoverable>
                <div class="exchange-icon coinbase-icon">
                  <span class="coinbase-logo">C</span>
                </div>
                <div class="exchange-info">
                  <div class="exchange-name">Coinbase</div>
                  <div class="exchange-status">
                    <n-tag type="info" size="small">开发中</n-tag>
                  </div>
                  <div class="coming-soon">敬请期待</div>
                </div>
              </n-card>
            </div>
          </div>
          
          <!-- 添加交易所卡片 -->
          <div class="card-flip-container">
            <div class="card-flipper">
              <n-card class="exchange-card add-exchange-card card-front" hoverable @click="navigateToAddExchange">
                <div class="add-exchange-content">
                  <div class="add-exchange-icon">
                    <n-icon size="28">
                      <PlusOutlined />
                    </n-icon>
                  </div>
                  <div class="add-exchange-text">添加交易所</div>
                </div>
              </n-card>
            </div>
          </div>
        </div>
      </n-card>

      <!-- 第五行：系统公告 -->
      <n-card class="notice-card" hoverable :bordered="false">
        <template #header>
          <div class="card-header">
            <span>系统公告</span>
            <span class="view-more">查看更多</span>
          </div>
        </template>
        <div class="notice-list">
          <div
            v-for="(notice, index) in notices"
            :key="index"
            class="notice-item"
            @click="showNoticeDetail(notice)"
          >
            <div class="notice-content">{{ notice.title }}</div>
            <div class="notice-date">{{ notice.time }}</div>
          </div>
        </div>
      </n-card>
    </n-space>

    <!-- 添加公告详情弹窗 -->
    <n-modal
      v-model:show="noticeDialogVisible"
      :title="currentNotice.title"
      preset="card"
      style="width: 500px"
      :mask-closable="true"
    >
      <div class="notice-info">
        <div class="notice-tag" :class="'tag-' + currentNotice.type">
          {{ currentNotice.tag }}
        </div>
        <div class="notice-time">{{ currentNotice.time }}</div>
      </div>
      <div class="notice-detail-content">
        {{ currentNotice.content }}
      </div>
    </n-modal>
    
    <!-- 添加交易所弹窗 -->
    <n-modal
      v-model:show="addExchangeVisible"
      title="添加交易所"
      preset="card"
      style="width: 600px"
      :mask-closable="false"
    >
      <n-form
        ref="formRef"
        :model="exchangeForm"
        :rules="formRules"
        label-placement="left"
        label-width="100px"
        require-mark-placement="right-hanging"
      >
        <n-form-item label="交易所" path="exchangeType">
          <n-select
            v-model:value="exchangeForm.exchangeType"
            placeholder="请选择交易所"
            :options="exchangeOptions"
          />
        </n-form-item>
        
        <n-form-item label="备注名称" path="label">
          <n-input
            v-model:value="exchangeForm.label"
            placeholder="输入备注名称，方便您区分多个账户"
          />
        </n-form-item>
        
        <n-form-item label="API Key" path="apiKey">
          <n-input
            v-model:value="exchangeForm.apiKey"
            placeholder="请输入API Key"
            type="password"
            show-password-on="click"
          />
        </n-form-item>
        
        <n-form-item label="Secret Key" path="secretKey">
          <n-input
            v-model:value="exchangeForm.secretKey"
            placeholder="请输入Secret Key"
            type="password"
            show-password-on="click"
          />
        </n-form-item>
        
        <n-form-item label="Passphrase" path="passphrase">
          <n-input
            v-model:value="exchangeForm.passphrase"
            placeholder="仅欧易(OKX)需要输入"
            type="password"
            show-password-on="click"
          />
          <template #help>
            <span class="form-help-text">仅欧易(OKX)交易所需要填写此项</span>
          </template>
        </n-form-item>
        
        <n-form-item path="isTestnet">
          <n-checkbox v-model:checked="exchangeForm.isTestnet">
            使用测试网络
          </n-checkbox>
          <template #help>
            <span class="form-help-text">勾选此项将使用测试网络，适用于API调试</span>
          </template>
        </n-form-item>
        
        <n-space justify="end" class="form-buttons">
          <n-button @click="addExchangeVisible = false">取消</n-button>
          <n-button type="primary" @click="submitExchangeForm" :loading="false">
            添加
          </n-button>
        </n-space>
      </n-form>
      
      <template #footer>
        <div class="form-footer-tips">
          <n-icon class="security-icon"><SafetyOutlined /></n-icon>
          您的API密钥在本地安全加密存储，如您不使用交易功能，请使用只读权限API
        </div>
      </template>
    </n-modal>
    
    <!-- 划转浮窗 -->
    <n-modal
      v-model:show="isTransferModalVisible"
      title="资金划转"
      preset="card"
      style="width: 400px"
      :mask-closable="false"
      @close="startFlipBackTimer()"
    >
              <div class="transfer-direction-container">
          <div class="account-block" :class="{ 'active-account': transferSource === 'funding' }">
            <div class="account-name">资金账户</div>
            <div class="account-balance" v-if="isAssetVisible">{{ supportedCurrencies.find(c => c.value === displayCurrency)?.symbol || "$" }}{{ fundingWallet.toFixed(2) }}</div>
            <div class="account-balance" v-else>******</div>
          </div>
          
          <div class="direction-arrow-container">
            <n-button 
              quaternary 
              class="direction-toggle" 
              @click="[transferSource, transferTarget] = [transferTarget, transferSource]"
            >
              <n-icon size="24" class="direction-icon">
                <ArrowRightOutlined v-if="transferSource === 'funding'" />
                <ArrowLeftOutlined v-else />
              </n-icon>
            </n-button>
            <div class="direction-label">{{ transferSource === 'funding' ? '转出' : '转入' }}</div>
          </div>
          
          <div class="account-block" :class="{ 'active-account': transferSource === 'trading' }">
            <div class="account-name">交易账户</div>
            <div class="account-balance" v-if="isAssetVisible">{{ supportedCurrencies.find(c => c.value === displayCurrency)?.symbol || "$" }}{{ tradingWallet.toFixed(2) }}</div>
            <div class="account-balance" v-else>******</div>
          </div>
        </div>
        
        <div class="amount-input-container">
          <div class="amount-label">划转金额</div>
          <div class="amount-input-group">
            <n-input-number
              v-model:value="transferAmount"
              placeholder="请输入划转金额"
              :min="0"
              style="width: 100%"
            >
              <template #prefix>{{ supportedCurrencies.find(c => c.value === displayCurrency)?.symbol || "$" }}</template>
            </n-input-number>
            
            <div class="amount-actions">
              <n-button text type="primary" size="small" @click="transferAmount = transferSource === 'funding' ? Number(fundingWallet) : Number(tradingWallet)">全部</n-button>
            </div>
          </div>
          
          <div class="amount-hint">
            <n-icon size="14" color="#2080f0"><InfoOutlined /></n-icon>
            <span>可用额度: {{ supportedCurrencies.find(c => c.value === displayCurrency)?.symbol || "$" }}{{ (transferSource === 'funding' ? fundingWallet : tradingWallet).toFixed(2) }}</span>
          </div>
        </div>
      
      <div class="transfer-button-group">
        <n-button @click="isTransferModalVisible = false; startFlipBackTimer()">取消</n-button>
        <n-button
          type="primary"
          @click="transferFunds"
          :loading="transferLoading"
          :disabled="!transferAmount || transferAmount <= 0 || transferSource === transferTarget"
        >
          确认划转
        </n-button>
      </div>
    </n-modal>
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

.currency-selector {
  position: relative;
  cursor: pointer;
  padding: 2px 8px;
  border-radius: 4px;
  background-color: rgba(51, 136, 255, 0.08);
  transition: all 0.3s;
  display: flex;
  align-items: center;
  min-width: 60px;
  justify-content: space-between;
}

.currency-selector:hover {
  background-color: rgba(51, 136, 255, 0.15);
}

.current-currency {
  font-size: 14px;
  color: var(--primary-color);
  font-weight: 500;
  margin-right: 3px;
}

.selector-icon {
  color: var(--primary-color);
  transition: transform 0.3s;
}

.currency-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 5px;
  background-color: white;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 100;
  min-width: 100px;
  max-height: 200px;
  overflow-y: auto;
  animation: dropdownFadeIn 0.2s ease;
}

/* 美化滚动条 */
.currency-dropdown::-webkit-scrollbar {
  width: 4px;
}

.currency-dropdown::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.02);
  border-radius: 4px;
}

.currency-dropdown::-webkit-scrollbar-thumb {
  background: rgba(0, 0, 0, 0.15);
  border-radius: 4px;
}

.currency-dropdown::-webkit-scrollbar-thumb:hover {
  background: rgba(0, 0, 0, 0.25);
}

@keyframes dropdownFadeIn {
  from {
    opacity: 0;
    transform: translateY(-5px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.currency-option {
  padding: 8px 12px;
  font-size: 14px;
  transition: all 0.2s;
  color: var(--text-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(0, 0, 0, 0.03);
}

.currency-option:last-child {
  border-bottom: none;
}

.currency-option::after {
  content: attr(data-symbol);
  color: var(--text-color-3);
  font-size: 12px;
}

.currency-option:hover {
  background-color: rgba(51, 136, 255, 0.1);
}

.active-currency {
  color: var(--primary-color);
  background-color: rgba(51, 136, 255, 0.08);
  font-weight: 500;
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
  font-family: "Roboto Mono", monospace;
}

.currency-symbol {
  display: inline-block;
  margin-right: 2px;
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

/* 功能按钮样式 - 完全重写为横向布局 */
.function-buttons {
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
}

.function-buttons .n-card__content {
  padding: 0 !important;
  display: flex !important;
  flex-direction: row !important;
}

.function-button {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
  border-right: 1px solid var(--divider-color);
}

.function-button:last-child {
  border-right: none;
}

.function-button:hover {
  background-color: var(--card-color);
}

.function-button .n-icon {
  margin-right: 8px;
  font-size: 18px;
  color: var(--primary-color);
}

.function-button span {
  font-size: 14px;
  white-space: nowrap;
}

/* 图表区域样式 */
.chart-card {
  height: 280px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-filters {
  display: flex;
  gap: 8px;
}

.time-filters span {
  padding: 2px 8px;
  font-size: 12px;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
}

.active-filter {
  background-color: rgba(51, 136, 255, 0.1);
  color: var(--primary-color);
}

.chart {
  height: 220px;
}

/* 交易所资产卡片样式 */
.exchanges-container {
  padding: 0;
}

.exchanges-container .n-card__content {
  padding: 16px;
}

.exchange-assets {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.exchange-card {
  flex: 1;
  position: relative;
  padding: 16px;
  height: 100%;
  display: flex;
  flex-direction: column;
  cursor: pointer; /* 添加指针样式表明可点击 */
  transition: box-shadow 0.2s;
}

.card-front:hover, .card-back:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

/* 确保卡片翻转时不应用hover效果 */
.card-flip-container.is-flipped .card-front:hover,
.card-flip-container:not(.is-flipped) .card-back:hover {
  box-shadow: none;
}

.exchange-icon {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(51, 136, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 12px;
}

.binance-icon {
  background-color: rgba(247, 181, 0, 0.1);
}

.coinbase-icon {
  background-color: rgba(0, 179, 123, 0.1);
}

.coinbase-logo {
  font-weight: bold;
  color: #00b37b;
}

.exchange-info {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.exchange-name {
  font-size: 15px;
  font-weight: bold;
  margin-bottom: 6px;
}

.exchange-amount-container {
  height: 26px;
}

.exchange-amount {
  font-size: 20px;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  white-space: nowrap;
  min-height: 26px;
  width: 140px;
  font-family: "Roboto Mono", monospace;
}

.exchange-trend-container {
  height: 20px;
}

.exchange-trend {
  display: flex;
  align-items: center;
  font-size: 14px;
}

/* 系统公告样式 */
.notice-card {
}

.view-more {
  font-size: 12px;
  color: var(--primary-color);
  cursor: pointer;
}

.notice-list {
  padding: 0;
}

.notice-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--divider-color);
  cursor: pointer;
  transition: all 0.3s;
}

.notice-item:hover {
  background-color: var(--card-color);
}

.notice-item:last-child {
  border-bottom: none;
}

.notice-content {
  font-size: 14px;
  color: var(--text-color);
}

.notice-date {
  font-size: 12px;
  color: var(--text-color-3);
}

/* 公告详情弹窗样式 */
.notice-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.notice-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.tag-success {
  background-color: rgba(0, 179, 123, 0.1);
  color: var(--success-color);
}

.tag-warning {
  background-color: rgba(247, 181, 0, 0.1);
  color: var(--warning-color);
}

.tag-danger {
  background-color: rgba(245, 63, 63, 0.1);
  color: var(--error-color);
}

.tag-info {
  background-color: rgba(51, 136, 255, 0.1);
  color: var(--info-color);
}

.notice-time {
  font-size: 12px;
  color: var(--text-color-3);
}

.notice-detail-content {
  padding: 16px;
  background-color: var(--card-color);
  border-radius: 4px;
  font-size: 14px;
  line-height: 1.6;
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
  .function-button .n-icon {
    font-size: 20px;
  }

  .function-button span {
    font-size: 12px;
  }
  
  .exchange-assets {
    grid-template-columns: repeat(auto-fill, minmax(100%, 1fr));
  }
}

/* 钱包详情样式 */
.wallet-details {
  display: flex;
  flex-wrap: wrap;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid var(--divider-color);
}

.wallet-detail-item {
  flex: 1;
  min-width: 120px;
  padding: 8px 12px;
}

.wallet-name {
  font-size: 13px;
  color: var(--text-color-3);
  margin-bottom: 4px;
}

.wallet-amount {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-color);
  font-family: "Roboto Mono", monospace;
}

/* 卡片翻转效果 */
.card-flip-container {
  perspective: 1000px;
  margin-bottom: 16px;
  height: 220px; /* 确保容器高度固定，防止翻转时高度变化 */
}

.card-flipper {
  position: relative;
  width: 100%;
  height: 100%;
  transition: transform 0.8s;
  transform-style: preserve-3d;
  transform-origin: center center;
}

.card-flip-container.is-flipped .card-flipper {
  transform: rotateY(180deg);
}

.card-front,
.card-back {
  width: 100%;
  height: 100%;
  backface-visibility: hidden;
  position: absolute;
  top: 0;
  left: 0;
  box-sizing: border-box;
}

.card-front {
  z-index: 2;
  transform: rotateY(0deg);
}

.card-back {
  transform: rotateY(180deg);
  min-height: 220px;
  max-height: 220px;
  overflow: hidden;
}

.flip-button {
  position: absolute;
  top: 16px;
  right: 16px;
  cursor: pointer;
  z-index: 10;
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.05);
  transition: background-color 0.3s;
}

.flip-button:hover {
  background-color: rgba(0, 0, 0, 0.1);
}

.card-back-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 6px;
  padding-top: 4px;
  border-bottom: 1px solid var(--divider-color);
  margin-bottom: 8px;
}

.card-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.delete-button {
  margin-right: 5px;
  border-radius: 4px;
  padding: 0 4px;
  height: 22px;
  font-size: 12px;
}

.delete-button:hover {
  background-color: rgba(245, 63, 63, 0.1);
}

.card-back-content {
  margin-top: 0;
  padding-top: 0;
  border-top: none;
}

.wallet-summary {
  text-align: center;
  margin-bottom: 20px;
  padding: 16px;
  background-color: rgba(51, 136, 255, 0.05);
  border-radius: 8px;
}

.wallet-summary-title {
  font-size: 14px;
  color: var(--text-color-3);
  margin-bottom: 8px;
}

.wallet-summary-amount {
  font-size: 24px;
  font-weight: bold;
  color: var(--text-color);
  font-family: "Roboto Mono", monospace;
}

.wallet-details-compact {
  padding: 8px 12px;
  font-family: "Roboto Mono", monospace;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 8px;
  text-align: left;
  margin-left: 10px;
}

.wallet-row {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 4px;
}

.wallet-label {
  font-size: 13px;
  color: var(--text-color-2);
  font-weight: 500;
}

.wallet-value {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-color);
  text-align: left;
}

.transfer-row {
  display: flex;
  justify-content: center;
  margin: 4px 0;
}

.transfer-icon-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background-color: rgba(51, 136, 255, 0.1);
  cursor: pointer;
  transition: all 0.3s;
  border: 1px solid transparent;
}

.transfer-icon-wrapper:hover {
  background-color: rgba(51, 136, 255, 0.2);
  border: 1px solid rgba(51, 136, 255, 0.3);
  transform: scale(1.05);
}

.transfer-icon-small {
  color: var(--primary-color);
  transition: transform 0.3s;
}

.transfer-icon-wrapper:hover .transfer-icon-small {
  transform: rotate(180deg);
}

/* 开发中卡片样式 */
.coming-soon-card {
  background-color: rgba(245, 245, 245, 0.5);
  min-height: 180px; /* 确保与欧易卡片高度一致 */
}

.exchange-status {
  margin: 6px 0;
}

.coming-soon {
  font-size: 16px;
  color: var(--text-color-3);
  margin-top: 20px;
  margin-bottom: 10px;
  font-style: italic;
}

/* 添加交易所卡片样式 */
.add-exchange-card {
  background-color: rgba(240, 240, 240, 0.4);
  border: 1px dashed #ccc;
  min-height: 180px;
  display: flex;
  justify-content: center;
  align-items: center;
  transition: all 0.3s;
}

.add-exchange-card:hover {
  background-color: rgba(230, 230, 230, 0.6);
  border-color: #aaa;
}

.add-exchange-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.add-exchange-icon {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: rgba(51, 136, 255, 0.1);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16px;
  color: var(--primary-color);
}

.add-exchange-text {
  font-size: 16px;
  color: var(--text-color-2);
  font-weight: 500;
}

/* 添加交易所表单样式 */
.form-help-text {
  font-size: 12px;
  color: var(--text-color-3);
}

.form-buttons {
  margin-top: 20px;
}

.form-footer-tips {
  display: flex;
  align-items: center;
  font-size: 13px;
  color: var(--text-color-3);
  padding: 12px 24px;
  background-color: rgba(240, 240, 240, 0.5);
  border-radius: 4px;
}

.security-icon {
  color: var(--success-color);
  margin-right: 8px;
  font-size: 16px;
}

/* 划转浮窗样式 */
.transfer-direction-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  gap: 5px;
}

.account-block {
  flex: 1;
  padding: 12px;
  background-color: rgba(245, 245, 245, 0.5);
  border-radius: 6px;
  text-align: center;
  transition: all 0.2s ease;
  border: 1px solid transparent;
}

.active-account {
  background-color: rgba(51, 136, 255, 0.1);
  border-color: rgba(51, 136, 255, 0.3);
}

.account-name {
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 8px;
  color: var(--text-color-2);
}

.account-balance {
  font-size: 16px;
  font-weight: bold;
}

.direction-arrow-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 0 5px;
}

.direction-toggle {
  cursor: pointer;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 4px;
  transition: transform 0.3s;
}

.direction-icon {
  color: var(--primary-color);
}

.direction-label {
  font-size: 12px;
  color: var(--text-color-3);
}

.amount-input-container {
  margin: 20px 0;
}

.amount-label {
  font-size: 14px;
  margin-bottom: 8px;
  font-weight: 500;
}

.amount-input-group {
  display: flex;
  align-items: center;
  gap: 10px;
}

.amount-actions {
  white-space: nowrap;
}

.amount-hint {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-top: 8px;
  font-size: 12px;
  color: var(--text-color-3);
}

.transfer-button-group {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
}
</style>
