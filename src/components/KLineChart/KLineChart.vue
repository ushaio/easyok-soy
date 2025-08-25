<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { NButton, NButtonGroup, NDropdown, NIcon, NSpin } from "naive-ui";
import { dispose, init } from "klinecharts";
import {
  convertKlineDataToChartFormat,
  getKlineData,
} from "@/api/kline";
import generatedDataList from "@/views/demo/klinechart/generatedDataList.js";
import { useKLineStore } from "@/store/modules/kline";
import {
  type KLineDataLoader,
  createKLineDataLoader,
} from "./utils/dataLoader";

interface Props {
  instId?: string;
  instType?: string;
  exchangeCode?: string;
  height?: string;
  theme?: "light" | "dark";
  defaultPeriod?: string;
  // 数据获取函数，由父组件提供
  fetchData?: (instId: string, period: string) => Promise<any[]>;
  // 实时数据更新回调，由父组件提供
  onRealtimeData?: (data: any) => void;
}

const props = withDefaults(defineProps<Props>(), {
  instId: "",
  instType: "SPOT",
  exchangeCode: "okx",
  height: "500px",
  theme: "light",
  defaultPeriod: "",
});

// 使用pinia store
const klineStore = useKLineStore();

// 加载状态
const loading = ref(false);
const error = ref<string>("");
const resyncLoading = ref(false);

// 定义所有周期选项
const allPeriodOptions = [
  { label: "1秒", value: "1s", interval: 1 * 1000 },
  { label: "1分", value: "1m", interval: 60 * 1000 },
  { label: "3分", value: "3m", interval: 3 * 60 * 1000 },
  { label: "5分", value: "5m", interval: 5 * 60 * 1000 },
  { label: "15分", value: "15m", interval: 15 * 60 * 1000 },
  { label: "30分", value: "30m", interval: 30 * 60 * 1000 },
  { label: "1时", value: "1h", interval: 60 * 60 * 1000 },
  { label: "2时", value: "2h", interval: 2 * 60 * 60 * 1000 },
  { label: "4时", value: "4h", interval: 4 * 60 * 60 * 1000 },
  { label: "6时", value: "6h", interval: 6 * 60 * 60 * 1000 },
  { label: "8时", value: "8h", interval: 8 * 60 * 60 * 1000 },
  { label: "12时", value: "12h", interval: 12 * 60 * 60 * 1000 },
  { label: "1天", value: "1d", interval: 24 * 60 * 60 * 1000 },
  { label: "3天", value: "3d", interval: 3 * 24 * 60 * 60 * 1000 },
  { label: "1周", value: "1w", interval: 7 * 24 * 60 * 60 * 1000 },
  { label: "1月", value: "1M", interval: 30 * 24 * 60 * 60 * 1000 },
];

// 容器和图表相关
const chartContainerId = ref(
  `kline-chart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
);
const periodSelectorRef = ref<HTMLElement>();
const maxVisibleButtons = ref(8);

// 当前选中的周期
const currentPeriod = computed({
  get: () => klineStore.selectedPeriod,
  set: (value: string) => klineStore.setSelectedPeriod(value),
});

// 根据容器宽度计算可见的周期按钮
const visiblePeriods = computed(() => {
  const fixedOrder = ["1m", "3m", "5m", "15m", "30m", "1h", "4h", "1d"];
  const periodsToShow = [...fixedOrder];
  if (!periodsToShow.includes(currentPeriod.value)) {
    periodsToShow.unshift(currentPeriod.value);
  }

  const periods = periodsToShow
    .map((value: string) => allPeriodOptions.find((option) => option.value === value))
    .filter(Boolean)
    .slice(0, maxVisibleButtons.value);

  return periods as typeof allPeriodOptions;
});

// 隐藏的周期选项
const hiddenPeriods = computed(() => {
  const visibleValues = visiblePeriods.value.map((p: any) => p.value);
  return allPeriodOptions.filter(
    (period: any) => !visibleValues.includes(period.value)
  );
});

// 下拉菜单选项
const dropdownOptions = computed(() => {
  return hiddenPeriods.value.map((period: any) => ({
    label: period.label,
    key: period.value,
  }));
});

// K线图表实例
let klineChart: any = null;

// 实时数据更新方法
function updateKlineChart(klineData: any) {
  try {
    if (!klineChart) {
      console.log("图表实例不存在，跳过更新");
      return;
    }

    klineChart.updateData(klineData);
    console.log("K线图表数据已更新:", klineData.timestamp, klineData.close);
  } catch (error) {
    console.error("更新K线图表失败:", error);
  }
}

// 获取K线数据 - 完全依赖父组件提供的fetchData函数
async function fetchKlineData(
  instId: string,
  period: string
): Promise<any[]> {
  try {
    loading.value = true;
    error.value = "";

    // 必须由父组件提供fetchData函数
    if (!props.fetchData) {
      throw new Error('父组件必须提供fetchData函数来获取K线数据');
    }

    console.log('调用父组件fetchData函数:', instId, period);
    const klineData = await props.fetchData(instId, period);
    
    if (!Array.isArray(klineData)) {
      throw new Error('父组件fetchData函数必须返回数组格式的K线数据');
    }

    console.log(`从父组件获取K线数据: ${klineData.length} 条`);
    return klineData;
    
  } catch (err: any) {
    console.error("获取K线数据失败:", err);
    error.value = err.message || "获取K线数据失败";
    return [];
  } finally {
    loading.value = false;
  }
}

// 获取图表样式配置
function getChartStyles() {
  const baseStyles: any = {
    candle: {
      bar: {
        upColor: "#26a69a",
        upBorderColor: "#26a69a",
        upWickColor: "#26a69a",
        downColor: "#ef5350",
        downBorderColor: "#ef5350",
        downWickColor: "#ef5350",
      },
    },
    grid: {
      horizontal: {
        color: props.theme === "dark" ? "#2a2a2a" : "#f0f0f0",
      },
      vertical: {
        color: props.theme === "dark" ? "#2a2a2a" : "#f0f0f0",
      },
    },
  };

  return baseStyles;
}

// 初始化图表
async function initChart() {
  try {
    const container = document.getElementById(chartContainerId.value);
    if (!container) {
      console.error("K线图表容器不存在");
      return;
    }

    // 销毁现有图表实例
    if (klineChart) {
      dispose(chartContainerId.value);
      klineChart = null;
    }

    // 初始化K线图表
    klineChart = init(chartContainerId.value, {
      styles: getChartStyles(),
      locale: "zh-CN",
    });

    // 创建数据加载器
    const dataLoader: KLineDataLoader = createKLineDataLoader(
      fetchKlineData,
      props.instId,
      currentPeriod.value,
      (isLoading: boolean) => {
        loading.value = isLoading;
      }
    );

    // 设置交易对和周期
    klineChart.setSymbol({ ticker: props.instId || "BTC-USDT" });
    klineChart.setPeriod({ span: 1, type: "day" });

    // 使用新的setDataLoader方法
    klineChart.setDataLoader(dataLoader);

    console.log(
      `K线图表初始化成功: ${props.instId}, 周期: ${currentPeriod.value}`
    );
  } catch (error) {
    console.error("K线图表初始化失败:", error);
  }
}

// 更新图表数据
async function updateChart() {
  if (!klineChart) return;

  try {
    // 重新创建数据加载器
    const dataLoader: KLineDataLoader = createKLineDataLoader(
      fetchKlineData,
      props.instId,
      currentPeriod.value,
      (isLoading: boolean) => {
        loading.value = isLoading;
      }
    );

    // 更新交易对和周期
    klineChart.setSymbol({ ticker: props.instId || "BTC-USDT" });
    klineChart.setPeriod({ span: 1, type: "day" });

    // 重新设置数据加载器
    klineChart.setDataLoader(dataLoader);

    console.log(`图表数据更新完成`);
  } catch (error) {
    console.error("更新图表数据失败:", error);
  }
}

// 切换周期
async function changePeriod(period: string) {
  if (currentPeriod.value === period) return;

  currentPeriod.value = period;
  await updateChart();
  console.log(`周期切换为: ${period}`);
}

// 手动刷新数据
async function refreshData() {
  if (!props.instId) return;

  try {
    loading.value = true;
    console.log("手动刷新数据...");
    updateChart();
  } catch (err: any) {
    console.error("刷新数据失败:", err);
    error.value = "刷新数据失败";
  } finally {
    loading.value = false;
  }
}

// 重新同步数据
async function handleResyncData() {
  if (!props.instId) {
    window.$message?.warning("请先选择交易对");
    return;
  }

  const confirmed = await new Promise<boolean>((resolve) => {
    window.$dialog?.warning({
      title: "确认操作",
      content: `确定要重新加载 ${props.instId} ${currentPeriod.value} 周期的K线数据吗？`,
      positiveText: "确定",
      negativeText: "取消",
      onPositiveClick: () => resolve(true),
      onNegativeClick: () => resolve(false),
      onClose: () => resolve(false),
    });
  });

  if (!confirmed) return;

  try {
    resyncLoading.value = true;
    console.log("开始重新加载数据...");

    setTimeout(() => {
      initChart();
    }, 500);

    window.$message?.success("数据重新加载完成");
  } catch (err: any) {
    console.error("重新加载数据失败:", err);
    const errorMsg = err.message || "重新加载数据失败";
    window.$message?.error(errorMsg);
  } finally {
    resyncLoading.value = false;
  }
}

// 计算容器宽度以确定可显示的按钮数量
function calculateVisibleButtons() {
  nextTick(() => {
    if (periodSelectorRef.value) {
      const containerWidth = periodSelectorRef.value.offsetWidth;
      const buttonWidth = 60;
      const availableWidth = containerWidth - 120;
      const maxButtons = Math.floor(availableWidth / buttonWidth);
      maxVisibleButtons.value = Math.max(4, Math.min(maxButtons, 12));
    }
  });
}

// 监听instId变化，重新初始化图表
watch(
  () => props.instId,
  async () => {
    if (props.instId) {
      setTimeout(() => {
        initChart();
      }, 100);
    }
  }
);

// 监听主题变化，更新样式
watch(
  () => props.theme,
  () => {
    if (klineChart) {
      klineChart.setStyles(getChartStyles());
    }
  }
);

// 监听周期变化
watch(currentPeriod, () => {
  updateChart();
});

// 组件挂载时初始化
onMounted(() => {
  klineStore.loadFromLocalStorage();

  if (props.defaultPeriod && !currentPeriod.value) {
    currentPeriod.value = props.defaultPeriod;
  }

  setTimeout(() => {
    initChart();
    calculateVisibleButtons();
  }, 100);

  window.addEventListener("resize", calculateVisibleButtons);
});

// 组件卸载时清理资源
onUnmounted(() => {
  if (klineChart) {
    dispose(chartContainerId.value);
    klineChart = null;
  }

  window.removeEventListener("resize", calculateVisibleButtons);
});

// 设置图表类型
function setChartType(type: string) {
  if (klineChart) {
    klineChart.setStyles({
      candle: {
        type,
      },
    });
    console.log("图表类型已切换为:", type);
  }
}

// 暴露组件方法
defineExpose({
  updateChart,
  changePeriod,
  refreshData,
  handleResyncData,
  setChartType,
  updateKlineChart, // 供父组件调用以更新实时数据
  getCurrentPeriod: () => currentPeriod.value,
  getChartInstance: () => klineChart,
  getLoadingState: () => ({
    loading: loading.value,
    resyncLoading: resyncLoading.value,
  }),
});
</script>

<template>
  <div class="kline-chart-wrapper">
    <!-- 周期切换器 -->
    <div ref="periodSelectorRef" class="period-selector">
      <div class="period-header">
        <span class="period-label">周期</span>
        <div class="period-actions">
          <NButtonGroup size="small" class="period-button-group">
            <NButton
              v-for="period in visiblePeriods"
              :key="period.value"
              :type="currentPeriod === period.value ? 'primary' : 'default'"
              :ghost="currentPeriod !== period.value"
              size="small"
              @click="changePeriod(period.value)"
            >
              {{ period.label }}
            </NButton>
          </NButtonGroup>

          <!-- 更多周期选项的下拉菜单 -->
          <NDropdown
            v-if="hiddenPeriods.length > 0"
            :options="dropdownOptions"
            trigger="click"
            @select="changePeriod"
          >
            <NButton size="small" quaternary>
              <template #icon>
                <NIcon>
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                    <path
                      fill="currentColor"
                      d="M12 16a2 2 0 0 1-2-2a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2m0-6a2 2 0 0 1-2-2a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2m0-6a2 2 0 0 1-2-2a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2Z"
                    />
                  </svg>
                </NIcon>
              </template>
            </NButton>
          </NDropdown>

          <!-- 重新同步按钮 -->
          <NButton
            size="small"
            secondary
            type="warning"
            :loading="resyncLoading"
            title="删除当前周期数据并重新同步"
            @click="handleResyncData"
          >
            <template #icon>
              <NIcon>
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6c0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6c0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4l-4-4v3z"
                  />
                </svg>
              </NIcon>
            </template>
          </NButton>
        </div>
      </div>
    </div>

    <!-- K线图表容器 -->
    <div
      :id="chartContainerId"
      class="kline-chart-container"
      :style="{ height: height, width: '100%' }"
    >
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-overlay">
        <NSpin size="large">
          <template #description>正在获取K线数据...</template>
        </NSpin>
      </div>

      <!-- 错误状态 -->
      <div v-else-if="error" class="error-overlay">
        <div class="error-content">
          <p class="error-message">{{ error }}</p>
          <NButton size="small" @click="updateChart">重试</NButton>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.kline-chart-wrapper {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #fff;
  border-radius: 6px;
  overflow: hidden;
}

.period-selector {
  padding: 12px 16px;
  background-color: #fafafa;
  border-bottom: 1px solid #e0e0e0;
}

.period-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.period-label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
  white-space: nowrap;
  min-width: 32px;
}

.period-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1;
  min-width: 0;
}

.period-button-group {
  flex: 1;
  min-width: 0;
}

.period-button-group :deep(.n-button-group) {
  display: flex;
  flex-wrap: nowrap;
  gap: 4px;
}

.period-button-group :deep(.n-button) {
  min-width: 48px;
  height: 28px;
  padding: 0 8px;
  font-size: 12px;
  flex-shrink: 0;
}

.kline-chart-container {
  flex: 1;
  width: 100%;
  background-color: #fff;
  position: relative;
  min-height: 300px;
}

.loading-overlay,
.error-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: rgba(255, 255, 255, 0.9);
  z-index: 10;
}

.error-content {
  text-align: center;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
  .kline-chart-wrapper {
    background-color: #1a1a1a;
  }

  .period-selector {
    background-color: #2a2a2a;
    border-bottom-color: #3a3a3a;
  }

  .period-label {
    color: #ccc;
  }

  .kline-chart-container {
    background-color: #1a1a1a;
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .period-selector {
    padding: 8px 12px;
  }

  .period-header {
    gap: 8px;
  }

  .period-actions {
    gap: 4px;
  }

  .period-button-group :deep(.n-button) {
    min-width: 40px;
    height: 24px;
    padding: 0 6px;
    font-size: 11px;
  }
}
</style>