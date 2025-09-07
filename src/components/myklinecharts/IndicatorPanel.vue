<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import { getIndicatorChineseName, loadFromStorage, saveToStorage } from '@/utils/myKLineChartsUtil';

// 持久化存储键
const STORAGE_KEYS = {
  INDICATORS: 'kline_indicators',
  CURRENT_TAB: 'kline_currentTab',
  ACTIVE_SUB_INDICATORS: 'kline_activeSubIndicators'
};

// 定义类型
type TabType = 'main' | 'sub';

interface IndicatorMap {
  [key: string]: boolean;
}

// 定义 props
interface Props {
  currentTab?: TabType;
  mainChartIndicators: string[];
  subChartIndicators: string[];
  enablePersistence?: boolean; // 是否启用持久化
  maxSubIndicators?: number; // 最大副图指标数量
  enabledIndicators?: IndicatorMap; // 外部传入的指标状态（可选）
}

const props = withDefaults(defineProps<Props>(), {
  currentTab: 'main',
  mainChartIndicators: () => [],
  subChartIndicators: () => [],
  enablePersistence: true,
  maxSubIndicators: 3,
  enabledIndicators: () => ({})
});

// 定义 emits
const emit = defineEmits<{
  'tab-switch': [tab: TabType];
  'indicator-toggle': [indicatorName: string, enabled: boolean];
  'indicators-loaded': [indicators: IndicatorMap]; // 从存储中加载指标时触发
  'tab-loaded': [tab: TabType]; // 从存储中加载标签页时触发
  'sub-indicators-loaded': [activeSubIndicators: string[]]; // 从存储中加载副图指标时触发
  'indicators-changed': [indicators: IndicatorMap]; // 指标状态变化时触发
}>();

// 内部管理的指标状态
const indicators = ref<IndicatorMap>(getDefaultIndicators());

// 当前标签页状态
const currentTab = ref<TabType>(props.currentTab || 'main');

// 获取默认指标状态
function getDefaultIndicators(): IndicatorMap {
  const defaultIndicators: IndicatorMap = {
    // 主图指标
    MA: false,
    EMA: false,
    SMA: false,
    BOLL: false,
    SAR: false,
    AVP: false,
    BBI: false,
    VWAP: false,
    // 副图指标
    VOL: false,
    MACD: false,
    RSI: false,
    KDJ: false,
    WR: false,
    CCI: false,
    DMI: false,
    BIAS: false,
    BRAR: false,
    PSY: false,
    MTM: false,
    ROC: false,
    CR: false,
    DMA: false,
    TRIX: false,
    OBV: false,
    VR: false,
    EMV: false,
    PVT: false,
    AO: false
  };

  // 合并外部传入的指标状态
  return { ...defaultIndicators, ...props.enabledIndicators };
}

// 处理标签页切换
const handleTabSwitch = (tab: TabType) => {
  currentTab.value = tab;

  // 保存到本地存储（如果启用了持久化）
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEYS.CURRENT_TAB, tab);
  }

  emit('tab-switch', tab);
};

// 处理指标切换
const handleIndicatorToggle = (indicatorName: string, enabled: boolean) => {
  // 更新内部状态
  indicators.value[indicatorName] = enabled;

  // 发出指标切换事件
  emit('indicator-toggle', indicatorName, enabled);

  // 发出指标状态变化事件
  emit('indicators-changed', { ...indicators.value });

  // 保存到本地存储
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEYS.INDICATORS, indicators.value);
  }
};

// 保存副图指标列表
const saveActiveSubIndicators = (activeSubIndicators: string[]) => {
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEYS.ACTIVE_SUB_INDICATORS, activeSubIndicators);
  }
};

// 从本地存储加载指标状态
const loadPersistedIndicators = () => {
  if (!props.enablePersistence) return;

  const savedIndicators = loadFromStorage(STORAGE_KEYS.INDICATORS, {});
  if (Object.keys(savedIndicators).length > 0) {
    // 合并保存的指标状态到内部状态
    indicators.value = { ...indicators.value, ...savedIndicators };
    emit('indicators-loaded', { ...indicators.value });
    emit('indicators-changed', { ...indicators.value });
  }
};

// 从本地存储加载当前标签页
const loadPersistedTab = () => {
  if (!props.enablePersistence) return;

  const savedTab = loadFromStorage(STORAGE_KEYS.CURRENT_TAB, 'main') as TabType;
  if (savedTab && savedTab !== currentTab.value) {
    currentTab.value = savedTab;
    emit('tab-loaded', savedTab);
  }
};

// 获取当前指标状态（暴露给父组件）
const getIndicators = () => {
  return { ...indicators.value };
};

// 获取当前标签页（暴露给父组件）
const getCurrentTab = () => {
  return currentTab.value;
};

// 设置指标状态（供外部调用）
const setIndicators = (newIndicators: IndicatorMap) => {
  indicators.value = { ...newIndicators };
  emit('indicators-changed', { ...indicators.value });
};

// 设置当前标签页（供外部调用）
const setCurrentTab = (tab: TabType) => {
  currentTab.value = tab;
};

// 监听外部props变化
watch(
  () => props.enabledIndicators,
  newIndicators => {
    if (newIndicators && Object.keys(newIndicators).length > 0) {
      indicators.value = { ...indicators.value, ...newIndicators };
      emit('indicators-changed', { ...indicators.value });
    }
  }
);

watch(
  () => props.currentTab,
  newTab => {
    if (newTab && newTab !== currentTab.value) {
      currentTab.value = newTab;
    }
  }
);

// 从本地存储加载活跃副图指标
const loadPersistedSubIndicators = () => {
  if (!props.enablePersistence) return;

  const savedSubIndicators = loadFromStorage(STORAGE_KEYS.ACTIVE_SUB_INDICATORS, []);
  if (savedSubIndicators.length > 0) {
    emit('sub-indicators-loaded', savedSubIndicators);
  }
};

// 获取当前保存的指标状态
const getSavedIndicators = () => {
  return props.enablePersistence ? loadFromStorage(STORAGE_KEYS.INDICATORS, {}) : {};
};

// 获取当前保存的标签页
const getSavedTab = () => {
  return props.enablePersistence ? loadFromStorage(STORAGE_KEYS.CURRENT_TAB, 'main') : 'main';
};

// 获取当前保存的副图指标
const getSavedSubIndicators = () => {
  return props.enablePersistence ? loadFromStorage(STORAGE_KEYS.ACTIVE_SUB_INDICATORS, []) : [];
};

// 清除持久化数据
const clearPersistence = () => {
  if (props.enablePersistence) {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }
};

// 批量保存指标状态
const saveIndicators = (indicators: IndicatorMap) => {
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEYS.INDICATORS, indicators);
  }
};

// 暴露方法
defineExpose({
  // 指标状态管理
  getIndicators,
  setIndicators,
  getSavedIndicators,
  saveIndicators,

  // 标签页管理
  getCurrentTab,
  setCurrentTab,
  getSavedTab,

  // 副图指标管理
  getSavedSubIndicators,
  saveActiveSubIndicators,

  // 持久化相关
  clearPersistence,
  loadPersistedIndicators,
  loadPersistedTab,
  loadPersistedSubIndicators
});

// 组件初始化时加载持久化数据
onMounted(() => {
  loadPersistedIndicators();
  loadPersistedTab();
  loadPersistedSubIndicators();
});
</script>

<template>
  <!-- 指标开关tab -->
  <div class="indicator-tabs">
    <!-- 分页切换 -->
    <div class="tab-switcher">
      <div
        class="tab-switch-item"
        :class="{ 'tab-switch-item--active': currentTab === 'main' }"
        @click="handleTabSwitch('main')"
      >
        主图指标
      </div>
      <div
        class="tab-switch-item"
        :class="{ 'tab-switch-item--active': currentTab === 'sub' }"
        @click="handleTabSwitch('sub')"
      >
        副图指标
      </div>
    </div>

    <!-- 指标内容区 -->
    <div class="indicator-tabs-container">
      <!-- 主图指标 -->
      <div v-show="currentTab === 'main'" class="indicator-group">
        <div
          v-for="indicatorName in mainChartIndicators"
          :key="indicatorName"
          class="indicator-tab"
          :class="{ 'indicator-tab--active': indicators[indicatorName] }"
          :title="`${indicatorName} - ${getIndicatorChineseName(indicatorName)}`"
          @click="handleIndicatorToggle(indicatorName, !indicators[indicatorName])"
        >
          <span class="indicator-tab-text">{{ indicatorName }}</span>
        </div>
      </div>

      <!-- 副图指标 -->
      <div v-show="currentTab === 'sub'" class="indicator-group">
        <div
          v-for="indicatorName in subChartIndicators"
          :key="indicatorName"
          class="indicator-tab"
          :class="{ 'indicator-tab--active': indicators[indicatorName] }"
          :title="`${indicatorName} - ${getIndicatorChineseName(indicatorName)}`"
          @click="handleIndicatorToggle(indicatorName, !indicators[indicatorName])"
        >
          <span class="indicator-tab-text">{{ indicatorName }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 指标开关tab样式 - 类似时间周期tab + 夜间模式适配 */
.indicator-tabs {
  background: var(--dark-bg-1, linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%));
  /* 移除border-top，实现与K线图的无缝连接 */
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  height: 100%; /* 确保完全填充父容器高度 */
}

:global(.dark) .indicator-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
  /* 移除border-top，实现无缝连接 */
}

:global(.light) .indicator-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
  /* 移除border-top，实现无缝连接 */
}

/* 分页切换器样式 */
.tab-switcher {
  display: flex;
  align-items: center;
  height: 24px; /* 进一步减少高度，让整体更紧凑 */
  padding: 0 12px;
  /* 移除border-bottom，实现与指标内容区的无缝连接 */
  background: rgba(0, 0, 0, 0.03);
}

:global(.dark) .tab-switcher {
  /* 移除border-bottom，实现无缝连接 */
  background: rgba(0, 0, 0, 0.1);
}

:global(.light) .tab-switcher {
  /* 移除border-bottom，实现无缝连接 */
  background: rgba(0, 0, 0, 0.02);
}

.tab-switch-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 18px; /* 减少tab切换项高度 */
  padding: 0 12px;
  margin: 0 2px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  font-size: 11px;
  font-weight: 500;
  color: var(--text-color-3, #999);
  letter-spacing: 0.3px;
}

:global(.dark) .tab-switch-item {
  color: #999;
}

:global(.light) .tab-switch-item {
  color: #6c757d;
}

.tab-switch-item:hover {
  background: rgba(33, 150, 243, 0.1);
  border-color: rgba(33, 150, 243, 0.2);
  color: var(--text-color-2, #ddd);
}

:global(.dark) .tab-switch-item:hover {
  color: #ddd;
}

:global(.light) .tab-switch-item:hover {
  color: #495057;
}

.tab-switch-item--active {
  background: rgba(33, 150, 243, 0.15);
  border-color: rgba(33, 150, 243, 0.3);
  color: var(--text-color-1, #fff);
  font-weight: 600;
}

:global(.dark) .tab-switch-item--active {
  color: #ffffff;
}

:global(.light) .tab-switch-item--active {
  color: #1976d2;
}

.indicator-tabs-container {
  display: flex;
  align-items: flex-start;
  /* 修改为顶部对齐，适应多行 */
  flex: 1; /* 占用剩余空间 */
  min-height: 28px; /* 进一步减少最小高度 */
  /* 最小高度 */
  max-height: 34px; /* 减少最大高度，与60px总高度匹配 */
  /* 最大高度，支持2行显示 */
  padding: 3px 12px 0 12px;
  /* 进一步减少padding，让布局更紧凑 */
  overflow-x: auto;
  overflow-y: hidden;
  /* 隐藏垂直滚动条 */
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.indicator-tabs-container::-webkit-scrollbar {
  display: none;
}

.indicator-group {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-wrap: wrap;
  /* 允许换行 */
  justify-content: flex-start;
  /* 左对齐 */
}

.indicator-separator {
  margin: 0 8px;
  color: var(--text-color-3, #666);
  font-size: 14px;
  font-weight: 300;
}

:global(.dark) .indicator-separator {
  color: #666;
}

:global(.light) .indicator-separator {
  color: #adb5bd;
}

.indicator-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  height: 20px; /* 减少tab高度，让整体更紧凑 */
  margin: 0 1px;
  padding: 0 8px;
  background: transparent;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  position: relative;
  /* 为tooltip定位做准备 */
}

.indicator-tab:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-1px);
  /* 轻微上移效果 */
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  /* 添加阴影效果 */
}

.indicator-tab--active {
  background: rgba(33, 150, 243, 0.15);
  box-shadow: 0 0 0 1px rgba(33, 150, 243, 0.3);
}

.indicator-tab--active:hover {
  background: rgba(33, 150, 243, 0.2);
}

.indicator-tab-text {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-color-3, #999);
  letter-spacing: 0.3px;
  transition: color 0.2s ease;
}

:global(.dark) .indicator-tab-text {
  color: #999;
}

:global(.light) .indicator-tab-text {
  color: #6c757d;
}

.indicator-tab--active .indicator-tab-text {
  color: var(--text-color-1, #ffffff);
  font-weight: 600;
}

:global(.dark) .indicator-tab--active .indicator-tab-text {
  color: #ffffff;
}

:global(.light) .indicator-tab--active .indicator-tab-text {
  color: #495057;
}

/* 响应式设计 */
@media (max-width: 768px) {
  /* 移动端指标tab样式优化 */
  .tab-switcher {
    padding: 0 8px;
    height: 20px; /* 移动端更小的高度 */
  }

  .tab-switch-item {
    height: 16px; /* 移动端更小的切换项高度 */
    padding: 0 8px;
    font-size: 10px;
  }

  .indicator-tabs-container {
    padding: 2px 8px 0 8px;
    height: 24px; /* 进一步减少移动端高度 */
  }

  .indicator-tab {
    min-width: 32px;
    padding: 0 6px;
    height: 18px; /* 移动端更小的tab高度 */
  }

  .indicator-tab-text {
    font-size: 10px;
  }
}
</style>
