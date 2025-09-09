<!--
  KLineChart V9 指标面板组件
  基于 myklinecharts/IndicatorPanel.vue 适配 KLineChart V9 API
-->
<script setup lang="ts">
import { onMounted, ref, watch } from 'vue';
import type { IndicatorConfig } from './types';
import { COMMON_INDICATORS } from './types';

// 持久化存储键 - 适配V9版本
const STORAGE_KEYS = {
  INDICATORS: 'kline_v9_indicators',
  CURRENT_TAB: 'kline_v9_currentTab',
  ACTIVE_SUB_INDICATORS: 'kline_v9_activeSubIndicators'
};

// 定义类型
type TabType = 'main' | 'sub';

interface IndicatorMap {
  [key: string]: boolean;
}

// 定义 props
interface Props {
  /** 是否显示组件 */
  isShow?: boolean;
  currentTab?: TabType;
  mainChartIndicators?: string[];
  subChartIndicators?: string[];
  enablePersistence?: boolean; // 是否启用持久化
  maxSubIndicators?: number; // 最大副图指标数量
  enabledIndicators?: IndicatorMap; // 外部传入的指标状态（可选）
}

const props = withDefaults(defineProps<Props>(), {
  isShow: true,
  currentTab: 'main',
  mainChartIndicators: () => ['MA', 'EMA', 'BOLL', 'SAR'], // V9适配的主图指标
  subChartIndicators: () => ['VOL', 'MACD', 'RSI', 'KDJ', 'CCI', 'WR'], // V9适配的副图指标
  enablePersistence: true,
  maxSubIndicators: 3,
  enabledIndicators: () => ({})
});

// 定义 emits
const emit = defineEmits<{
  'tab-switch': [tab: TabType];
  'indicator-toggle': [indicatorName: string, enabled: boolean];
  'indicator-create': [config: IndicatorConfig];
  'indicator-remove': [name: string];
  'indicators-loaded': [indicators: IndicatorMap];
  'tab-loaded': [tab: TabType];
  'sub-indicators-loaded': [activeSubIndicators: string[]];
  'indicators-changed': [indicators: IndicatorMap];
}>();

// 内部管理的指标状态
const indicators = ref<IndicatorMap>(getDefaultIndicators());

// 当前标签页状态
const currentTab = ref<TabType>(props.currentTab || 'main');

// KLineChart V9 指标中文名映射
const getIndicatorChineseName = (name: string): string => {
  const chineseNames: Record<string, string> = {
    // 主图指标
    MA: '移动平均线',
    EMA: '指数移动平均线',
    SMA: '简单移动平均线',
    BOLL: '布林带',
    SAR: '抛物线指标',
    VWAP: '成交量加权平均价',
    BBI: '多空指数',

    // 副图指标
    VOL: '成交量',
    MACD: 'MACD指标',
    RSI: '相对强弱指数',
    KDJ: 'KDJ指标',
    WR: '威廉指标',
    CCI: '商品通道指数',
    ATR: '平均真实波幅',
    STOCH: '随机指标',
    DMI: '动向指数',
    BIAS: '乖离率',
    BRAR: 'BRAR指标',
    PSY: '心理线',
    MTM: '动量指标',
    ROC: '变动率指标',
    CR: 'CR指标',
    DMA: 'DMA指标',
    TRIX: 'TRIX指标',
    OBV: '能量潮',
    VR: '成交量比率',
    EMV: '简易波动指标',
    PVT: '价量趋势',
    AO: '振荡器'
  };

  return chineseNames[name] || name;
};

// 获取默认指标状态
function getDefaultIndicators(): IndicatorMap {
  const defaultIndicators: IndicatorMap = {
    // 主图指标 - KLineChart V9 支持
    MA: false,
    EMA: false,
    SMA: false,
    BOLL: false,
    SAR: false,
    VWAP: false,
    BBI: false,
    // 副图指标 - KLineChart V9 支持
    VOL: false,
    MACD: false,
    RSI: false,
    KDJ: false,
    WR: false,
    CCI: false,
    ATR: false,
    STOCH: false,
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

  if (enabled) {
    // 创建指标 - 适配 KLineChart V9
    const indicatorConfig = createIndicatorConfig(indicatorName);
    emit('indicator-create', indicatorConfig);
  } else {
    // 删除指标
    emit('indicator-remove', indicatorName);
  }

  // 发出指标切换事件
  emit('indicator-toggle', indicatorName, enabled);

  // 发出指标状态变化事件
  emit('indicators-changed', { ...indicators.value });

  // 保存到本地存储
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEYS.INDICATORS, indicators.value);
  }
};

// 创建指标配置 - 严格按照官方API规范
const createIndicatorConfig = (indicatorName: string): IndicatorConfig => {
  const commonConfig = COMMON_INDICATORS[indicatorName as keyof typeof COMMON_INDICATORS];

  console.log(`📊 创建指标配置: ${indicatorName}`, {
    mainChartIndicators: props.mainChartIndicators,
    subChartIndicators: props.subChartIndicators,
    isInMainChart: props.mainChartIndicators.includes(indicatorName),
    isInSubChart: props.subChartIndicators.includes(indicatorName),
    hasCommonConfig: Boolean(commonConfig)
  });

  // 基础配置
  const config: IndicatorConfig = {
    name: indicatorName,
    shortName: commonConfig?.shortName || indicatorName
  };

  // 添加计算参数
  if (commonConfig?.calcParams) {
    config.calcParams = commonConfig.calcParams;
  }

  // 添加系列配置（如VOL需要）
  if (commonConfig && 'series' in commonConfig) {
    (config as any).series = commonConfig.series;
  }

  // 关键：根据官方API，只有副图指标才添加paneOptions
  // 主图指标不应该有paneOptions，这样会在candle_pane创建
  const isSubChartIndicator = props.subChartIndicators.includes(indicatorName);
  const isMainChartIndicator = props.mainChartIndicators.includes(indicatorName);

  if (isSubChartIndicator && !isMainChartIndicator) {
    // 只有明确的副图指标才添加paneOptions
    config.paneOptions = {
      height: 150,
      minHeight: 100,
      dragEnabled: true,
      position: 'bottom'
    };
    console.log(`📊 副图指标${indicatorName}：添加paneOptions，将创建新面板`);
  } else if (isMainChartIndicator) {
    // 主图指标明确不设置paneOptions，确保在candle_pane创建
    console.log(`📊 主图指标${indicatorName}：无paneOptions，将在candle_pane创建`);
  } else {
    // 未分类的指标，按名称默认处理
    console.warn(`⚠️ 未分类指标${indicatorName}，按默认逻辑处理`);
  }

  console.log(`📊 指标配置创建完成: ${indicatorName}`, {
    isMainChart: isMainChartIndicator,
    isSubChart: isSubChartIndicator,
    hasPaneOptions: Boolean(config.paneOptions),
    finalConfig: config
  });

  return config;
};

// 工具函数：保存到本地存储
const saveToStorage = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn('Failed to save to localStorage:', error);
  }
};

// 工具函数：从本地存储加载
const loadFromStorage = (key: string, defaultValue: any = null) => {
  try {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : defaultValue;
  } catch (error) {
    console.warn('Failed to load from localStorage:', error);
    return defaultValue;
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

// 清除持久化数据
const clearPersistence = () => {
  if (props.enablePersistence) {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }
};

// 监听外部props变化
watch(
  () => props.enabledIndicators,
  newIndicators => {
    if (newIndicators && Object.keys(newIndicators).length > 0) {
      // 只更新内部状态，不发出事件避免循环
      indicators.value = { ...indicators.value, ...newIndicators };
      // 移除这行避免循环：emit('indicators-changed', { ...indicators.value });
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

// 暴露方法
defineExpose({
  // 指标状态管理
  getIndicators,
  setIndicators,

  // 标签页管理
  getCurrentTab,
  setCurrentTab,

  // 持久化相关
  clearPersistence,
  loadPersistedIndicators,
  loadPersistedTab
});

// 组件初始化时加载持久化数据
onMounted(() => {
  loadPersistedIndicators();
  loadPersistedTab();
});
</script>

<template>
  <!-- 指标开关tab -->
  <!-- 使用v-if而不是v-show，仅在显示时才挂载组件并加载持久化逻辑，否则使用默认配置 -->
  <div v-if="isShow" class="indicator-tabs">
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
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  height: 100%;
}

:global(.dark) .indicator-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
}

:global(.light) .indicator-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
}

/* 分页切换器样式 */
.tab-switcher {
  display: flex;
  align-items: center;
  height: 24px;
  padding: 0 12px;
  background: rgba(0, 0, 0, 0.03);
}

:global(.dark) .tab-switcher {
  background: rgba(0, 0, 0, 0.1);
}

:global(.light) .tab-switcher {
  background: rgba(0, 0, 0, 0.02);
}

.tab-switch-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 18px;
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
  flex: 1;
  min-height: 28px;
  max-height: 34px;
  padding: 3px 12px 0 12px;
  overflow-x: auto;
  overflow-y: hidden;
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
  justify-content: flex-start;
}

.indicator-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  height: 20px;
  margin: 0 1px;
  padding: 0 8px;
  background: transparent;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  position: relative;
}

.indicator-tab:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-1px);
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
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
  .tab-switcher {
    padding: 0 8px;
    height: 20px;
  }

  .tab-switch-item {
    height: 16px;
    padding: 0 8px;
    font-size: 10px;
  }

  .indicator-tabs-container {
    padding: 2px 8px 0 8px;
    height: 24px;
  }

  .indicator-tab {
    min-width: 32px;
    padding: 0 6px;
    height: 18px;
  }

  .indicator-tab-text {
    font-size: 10px;
  }
}
</style>
