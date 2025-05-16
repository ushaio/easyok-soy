<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick, watch } from "vue";
import * as echarts from "echarts";
import { debounce } from "lodash-es";
import CountUp from "vue-countup-v3";
import type { CountUpOptions } from "vue-countup-v3";
import { useRouter } from "vue-router";
import { useMessage } from "naive-ui";
import {
  EyeOutlined,
  EyeInvisibleOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  FileTextOutlined,
  CiOutlined,
  SwapOutlined,
  RetweetOutlined,
} from "@vicons/antd";
import { getExchangeAssetValuation } from "@/service/api/exchanges/okxAsset";

// 使用Naive UI的消息组件
const message = useMessage();

// 资产数据状态
const loading = ref(true);
const refreshing = ref(false);
const isAssetVisible = ref(true); // 控制资产显示/隐藏
const currency = ref("USDT");
const displayCurrency = ref("USDT"); // 用于显示的货币符号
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
    title: "系统升级通知",
    content:
      "为提供更好的服务体验，系统将于2023年6月15日凌晨2:00-4:00进行维护升级，期间部分功能可能暂时无法使用。",
    time: "2023-06-10 10:30",
    tag: "维护",
    type: "warning",
  },
  {
    title: "新功能上线",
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
        if ('code' in apiData && typeof apiData.code === 'string') {
          // API返回code为"0"表示成功
          success = apiData.code === "0";

          if (success && Array.isArray(apiData.data) && apiData.data.length > 0) {
            // 从data[0].totalBal中获取总资产
            const totalBalStr = apiData.data[0].totalBal;
            if (totalBalStr) {
              assetData = parseFloat(totalBalStr);
              console.log("从apiData.data[0].totalBal中提取资产总额:", assetData);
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

// 公告弹窗相关状态
const noticeDialogVisible = ref(false);
const currentNotice = ref({
  title: "",
  content: "",
  time: "",
  tag: "",
  type: "info",
});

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

// 组件挂载
onMounted(() => {
  // 开始资产轮询
  startAssetPolling();
  // 添加页面可见性变化监听
  document.addEventListener("visibilitychange", handleVisibilityChange);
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
    <n-layout>
      <!-- 主体内容 -->
      <n-layout-content>
        <!-- 总资产卡片 -->
        <n-card class="total-asset-card" hoverable>
          <div class="asset-header">
            <div class="asset-title">总资产 ({{ displayCurrency }})</div>
            <div
              class="asset-eye-icon"
              @click="isAssetVisible = !isAssetVisible"
            >
              <n-icon size="18">
                <EyeOutlined v-if="isAssetVisible" />
                <EyeInvisibleOutlined v-else />
              </n-icon>
            </div>
          </div>
          <div class="asset-amount-container">
            <div class="asset-amount">
              <span class="currency-symbol">{{
                displayCurrency === "USDT" ? "$" : "¥"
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
            <n-button
              text
              type="primary"
              :loading="refreshing"
              @click="handleManualRefresh"
            >
              <!-- 刷新 -->
              <template #icon>
                <n-icon><RetweetOutlined /></n-icon>
              </template>
            </n-button>
          </div>
        </n-card>

        <!-- 功能按钮区 -->
        <n-card class="function-buttons" :bordered="false">
          <div style="display: flex; width: 100%;">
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

        <!-- 图表区域 -->
        <div class="charts-container">
          <!-- 资产分布 -->
          <n-card class="chart-card asset-distribution-card" hoverable>
            <template #header>
              <div class="card-header">
                <span>资产分布</span>
              </div>
            </template>
            <div id="pie-chart" class="chart"></div>
          </n-card>

          <!-- 收益趋势 -->
          <n-card class="chart-card income-trend-card" hoverable>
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
        </div>

        <!-- 交易所资产卡片 -->
        <div class="exchange-assets">
          <n-card class="exchange-card" hoverable>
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
                    displayCurrency === "USDT" ? "$" : "¥"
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
            <div class="exchange-detail">
              <span>查看详情</span>
            </div>

            <!-- 添加钱包详情 -->
            <div class="wallet-details">
              <div class="wallet-detail-item">
                <div class="wallet-name">资金钱包</div>
                <div class="wallet-amount" v-if="isAssetVisible">
                  <span>{{ displayCurrency === "USDT" ? "$" : "¥" }}</span>
                  {{ fundingWallet.toFixed(2) }}
                </div>
                <div class="wallet-amount" v-else>******</div>
              </div>

              <div class="wallet-detail-item">
                <div class="wallet-name">交易钱包</div>
                <div class="wallet-amount" v-if="isAssetVisible">
                  <span>{{ displayCurrency === "USDT" ? "$" : "¥" }}</span>
                  {{ tradingWallet.toFixed(2) }}
                </div>
                <div class="wallet-amount" v-else>******</div>
              </div>

              <div class="wallet-detail-item" v-if="classicWallet > 0">
                <div class="wallet-name">经典钱包</div>
                <div class="wallet-amount" v-if="isAssetVisible">
                  <span>{{ displayCurrency === "USDT" ? "$" : "¥" }}</span>
                  {{ classicWallet.toFixed(2) }}
                </div>
                <div class="wallet-amount" v-else>******</div>
              </div>

              <div class="wallet-detail-item" v-if="earnWallet > 0">
                <div class="wallet-name">赚币钱包</div>
                <div class="wallet-amount" v-if="isAssetVisible">
                  <span>{{ displayCurrency === "USDT" ? "$" : "¥" }}</span>
                  {{ earnWallet.toFixed(2) }}
                </div>
                <div class="wallet-amount" v-else>******</div>
              </div>
            </div>
          </n-card>

          <n-card class="exchange-card" hoverable>
            <div class="exchange-icon binance-icon">
              <n-icon size="24">
                <CiOutlined />
              </n-icon>
            </div>
            <div class="exchange-info">
              <div class="exchange-name">币安</div>
              <div class="exchange-amount">
                <span class="currency-symbol">{{
                  displayCurrency === "USDT" ? "$" : "¥"
                }}</span>
                <template v-if="isAssetVisible"> 35,000.00 </template>
                <template v-else>
                  <span>******</span>
                </template>
              </div>
              <div class="exchange-trend negative">
                <n-icon size="14">
                  <ArrowDownOutlined />
                </n-icon>
                1.8%
              </div>
            </div>
            <div class="exchange-detail">
              <span>查看详情</span>
            </div>
          </n-card>

          <n-card class="exchange-card" hoverable>
            <div class="exchange-icon coinbase-icon">
              <span class="coinbase-logo">C</span>
            </div>
            <div class="exchange-info">
              <div class="exchange-name">Coinbase</div>
              <div class="exchange-amount">
                <span class="currency-symbol">{{
                  displayCurrency === "USDT" ? "$" : "¥"
                }}</span>
                <template v-if="isAssetVisible"> 15,000.00 </template>
                <template v-else>
                  <span>******</span>
                </template>
              </div>
              <div class="exchange-trend positive">
                <n-icon size="14">
                  <ArrowUpOutlined />
                </n-icon>
                2.4%
              </div>
            </div>
            <div class="exchange-detail">
              <span>查看详情</span>
            </div>
          </n-card>
        </div>

        <!-- 系统公告 -->
        <n-card class="notice-card" hoverable>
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
      </n-layout-content>
    </n-layout>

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
  </div>
</template>

<style scoped>
.dashboard-container {
  min-height: 100vh;
  background-color: var(--body-color);
  padding: 20px;
}

/* 总资产卡片样式 */
.total-asset-card {
  border-radius: 8px;
  margin-bottom: 16px;
  min-height: 120px;
}

.asset-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.asset-title {
  font-size: 14px;
  color: var(--text-color-2);
}

.asset-eye-icon {
  cursor: pointer;
}

.asset-amount-container {
  height: 36px;
}

.asset-amount {
  font-size: 30px;
  font-weight: bold;
  margin: 12px 0;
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
}

.asset-trend {
  display: inline-flex;
  align-items: center;
  font-size: 14px;
  line-height: 1;
  min-height: 18px;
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
  margin-bottom: 16px;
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
.charts-container {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
}

.chart-card {
  flex: 1;
  margin-bottom: 0;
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
.exchange-assets {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.exchange-card {
  flex: 1;
  position: relative;
  padding: 16px;
  min-height: 140px;
  display: flex;
  flex-direction: column;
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
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 8px;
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

.exchange-detail {
  position: absolute;
  top: 16px;
  right: 16px;
  font-size: 12px;
  color: var(--primary-color);
  cursor: pointer;
}

/* 系统公告样式 */
.notice-card {
  margin-bottom: 16px;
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
  .charts-container {
    flex-direction: column;
  }

  .exchange-assets {
    flex-direction: column;
  }

  .function-button .n-icon {
    font-size: 20px;
  }

  .function-button span {
    font-size: 12px;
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
</style>
