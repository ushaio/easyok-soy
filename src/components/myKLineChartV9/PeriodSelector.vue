<!--
  KLineChart V9 时间周期选择器组件
  基于 myklinecharts/PeriodSelector.vue 适配 KLineChart V9 API
-->
<template>
  <!-- 时间周期tab切换和图表操作按钮 -->
  <!-- 使用v-if而不是v-show，仅在显示时才挂载组件并加载持久化逻辑，否则使用默认配置 -->
  <div class="period-tabs" v-if="isShow">
    <div class="period-tabs-container">
      <div
        v-for="period in periodOptions"
        :key="period.value"
        class="period-tab"
        :class="{ 'period-tab--active': selectedPeriod === period.value }"
        @click="handlePeriodChange(period.value)"
      >
        <span class="period-tab-text">{{ period.label }}</span>
      </div>
    </div>

    <!-- 时间周期选择器和图表操作 -->
    <div class="period-actions">
      <!-- 主题切换按钮 -->
      <div class="theme-btn" :class="{ 'theme-btn--dark': themeConfig === 'dark' }" @click="handleThemeToggle">
        <div class="icon-carbon-moon theme-icon" v-if="themeConfig === 'light'"></div>
        <div class="icon-carbon-sun theme-icon" v-else></div>
      </div>
      
      <!-- 导出图表按钮 -->
      <div class="export-btn" @click="handleExportChart" title="导出图片">
        <div class="icon-carbon-camera export-icon"></div>
      </div>
      
      <!-- 配置弹窗按钮 -->
      <div class="config-btn" @click="showConfigModal = true">
        <div class="icon-carbon-settings config-icon"></div>
      </div>
      
      <!-- 操作下拉菜单 -->
      <n-dropdown
        :options="operationMenuOptions"
        @select="handleOperationAction"
        trigger="click"
        placement="bottom-end"
      >
        <div class="operation-menu-trigger">
          <div class="icon-carbon-chevron-down menu-arrow"></div>
        </div>
      </n-dropdown>
    </div>

    <!-- 配置弹窗 -->
    <n-modal 
      v-model:show="showConfigModal" 
      preset="card" 
      title="图表配置" 
      style="width: 720px;"
      :mask-closable="true"
      :closable="true"
    >
      <div class="config-form">
        <!-- 图表类型配置 -->
        <div class="config-group">
          <div class="config-group-title">图表类型</div>
          <n-radio-group v-model:value="chartTypeConfig" @update:value="handleChartTypeChange">
            <div class="radio-options-horizontal">
              <n-radio value="candle_solid">
                <span class="radio-label">蜡烛图</span>
              </n-radio>
              <n-radio value="candle_stroke">
                <span class="radio-label">空心蜡烛图</span>
              </n-radio>
              <n-radio value="candle_up_stroke">
                <span class="radio-label">美国线</span>
              </n-radio>
              <n-radio value="ohlc">
                <span class="radio-label">OHLC柱状图</span>
              </n-radio>
              <n-radio value="area">
                <span class="radio-label">面积图</span>
              </n-radio>
            </div>
          </n-radio-group>
        </div>

        <!-- 显示设置 -->
        <div class="config-group">
          <div class="config-group-title">显示设置</div>
          <div class="checkbox-options-horizontal">
            <n-checkbox v-model:checked="gridConfig" @update:checked="handleGridChange">
              <span class="checkbox-label">显示网格线</span>
            </n-checkbox>
            <n-checkbox v-model:checked="crosshairConfig" @update:checked="handleCrosshairChange">
              <span class="checkbox-label">显示十字线</span>
            </n-checkbox>
            <n-checkbox v-model:checked="yAxisConfig" @update:checked="handleYAxisChange">
              <span class="checkbox-label">显示右侧价格轴</span>
            </n-checkbox>
            <n-checkbox v-model:checked="xAxisConfig" @update:checked="handleXAxisChange">
              <span class="checkbox-label">显示底部时间轴</span>
            </n-checkbox>
          </div>
        </div>
      </div>
      
      <template #footer>
        <div class="config-modal-footer">
          <n-button @click="handleResetConfig">重置配置</n-button>
        </div>
      </template>
    </n-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, h, watch } from 'vue';
import { NDropdown, NModal, NButton, NRadioGroup, NRadio, NCheckbox } from 'naive-ui';

// 响应式数据
const showConfigModal = ref(false);

// 配置项状态
const chartTypeConfig = ref('candle_solid');
const gridConfig = ref(true);
const crosshairConfig = ref(true);
const yAxisConfig = ref(true);
const xAxisConfig = ref(true);

// KLineChart V9 独立的主题状态
const internalTheme = ref('dark'); // 默认夜间模式

// 主题配置计算属性
const themeConfig = computed({
  get: () => internalTheme.value,
  set: (value: string) => {
    internalTheme.value = value;
  }
});

// 持久化存储键 - 适配V9版本
const STORAGE_KEYS = {
  PERIOD: 'kline_v9_selectedPeriod',
  CONFIG: 'kline_v9_chartConfig',
  THEME: 'kline_v9_theme'
};

// 定义类型
interface PeriodOption {
  label: string;
  value: string;
  type: string;
  span: number;
}

interface ChartActionOption {
  label?: string | (() => any);
  key: string;
  icon?: () => any;
  children?: ChartActionOption[];
  type?: string;
}

// 定义 props
interface Props {
  /** 是否显示组件 */
  isShow?: boolean;
  selectedPeriod?: string;
  periodOptions?: PeriodOption[];
  chartActionOptions?: ChartActionOption[];
  enablePersistence?: boolean; // 是否启用持久化
}

const props = withDefaults(defineProps<Props>(), {
  isShow: true,
  selectedPeriod: '1d',
  periodOptions: () => [
    { label: '1分钟', value: '1m', type: 'minute', span: 1 },
    { label: '5分钟', value: '5m', type: 'minute', span: 5 },
    { label: '15分钟', value: '15m', type: 'minute', span: 15 },
    { label: '30分钟', value: '30m', type: 'minute', span: 30 },
    { label: '1小时', value: '1h', type: 'hour', span: 1 },
    { label: '4小时', value: '4h', type: 'hour', span: 4 },
    { label: '1天', value: '1d', type: 'day', span: 1 },
    { label: '1周', value: '1w', type: 'week', span: 1 },
    { label: '1月', value: '1M', type: 'month', span: 1 }
  ],
  chartActionOptions: () => [],
  enablePersistence: true
});

// 定义 emits
const emit = defineEmits<{
  'period-change': [period: string];
  'chart-action': [action: string];
  'chart-type-change': [type: string];
  'theme-change': [theme: string];
  'style-change': [style: string, enabled: boolean];
  'period-loaded': [period: string]; 
  'config-loaded': [config: any]; 
  'period-options-changed': [periodOptions: PeriodOption[]]; 
}>();

// 内部管理的时间周期选项和当前选中的周期
const periodOptions = ref<PeriodOption[]>(props.periodOptions);
const selectedPeriod = ref<string>(props.selectedPeriod || '1d');

// 处理周期变化
const handlePeriodChange = (periodValue: string) => {
  selectedPeriod.value = periodValue;
  
  // 保存到本地存储（如果启用了持久化）
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEYS.PERIOD, periodValue);
  }
  
  emit('period-change', periodValue);
};

// 操作菜单选项
const operationMenuOptions = computed(() => [
  {
    label: '重置缩放',
    key: 'resetZoom',
    icon: () => h('div', { class: 'icon-carbon-zoom-reset' })
  },
  {
    label: '滚动到最新',
    key: 'scrollToLatest', 
    icon: () => h('div', { class: 'icon-carbon-arrow-right' })
  },
  {
    label: '重新加载',
    key: 'reload',
    icon: () => h('div', { class: 'icon-carbon-refresh' })
  }
]);

// 处理操作菜单选择
const handleOperationAction = (key: string) => {
  emit('chart-action', key);
};

// 配置项处理函数
const handleChartTypeChange = (value: string) => {
  chartTypeConfig.value = value;
  emit('chart-type-change', value);
  emit('chart-action', `chartType-${value}`);
  saveConfigToStorage();
};

const handleGridChange = (value: boolean) => {
  gridConfig.value = value;
  emit('style-change', 'grid', value);
  emit('chart-action', 'style-grid');
  saveConfigToStorage();
};

const handleCrosshairChange = (value: boolean) => {
  crosshairConfig.value = value;
  emit('style-change', 'crosshair', value);
  emit('chart-action', 'style-crosshair');
  saveConfigToStorage();
};

const handleYAxisChange = (value: boolean) => {
  yAxisConfig.value = value;
  emit('style-change', 'yAxis', value);
  emit('chart-action', `style-yAxis:${value}`);
  saveConfigToStorage();
};

const handleXAxisChange = (value: boolean) => {
  xAxisConfig.value = value;
  emit('style-change', 'xAxis', value);
  emit('chart-action', `style-xAxis:${value}`);
  saveConfigToStorage();
};

const handleThemeToggle = () => {
  const newTheme = themeConfig.value === 'dark' ? 'light' : 'dark';
  console.log(`🎨 K线图V9主题切换，切换到: ${newTheme}`);
  
  // 只更新K线图内部主题状态，不影响全局
  themeConfig.value = newTheme;
  
  // 发出主题变化事件
  emit('theme-change', newTheme);
  emit('chart-action', `theme-${newTheme}`);
  
  // 单独保存主题到本地存储
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEYS.THEME, newTheme);
  }
  
  saveConfigToStorage();
};

// 处理导出图表
const handleExportChart = () => {
  console.log('📷 导出K线图V9');
  emit('chart-action', 'exportChart');
};

// 重置配置
const handleResetConfig = () => {
  chartTypeConfig.value = 'candle_solid';
  gridConfig.value = true;
  crosshairConfig.value = true;
  yAxisConfig.value = true;
  xAxisConfig.value = true;
  themeConfig.value = 'dark';
  
  emit('chart-action', 'resetAllConfig');
  saveConfigToStorage();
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

// 配置项持久化保存
const saveConfigToStorage = () => {
  if (props.enablePersistence) {
    const config = {
      chartType: chartTypeConfig.value,
      grid: gridConfig.value,
      crosshair: crosshairConfig.value,
      yAxis: yAxisConfig.value,
      xAxis: xAxisConfig.value,
      theme: themeConfig.value
    };
    saveToStorage(STORAGE_KEYS.CONFIG, config);
  }
};

// 从本地存储加载配置
const loadPersistedConfig = () => {
  if (!props.enablePersistence) return;
  
  const savedConfig = loadFromStorage(STORAGE_KEYS.CONFIG, {
    chartType: 'candle_solid',
    grid: true,
    crosshair: true,
    yAxis: true,
    xAxis: true,
    theme: 'dark'
  });
  
  // 优先从单独的主题存储加载主题设置
  const savedTheme = loadFromStorage(STORAGE_KEYS.THEME, savedConfig.theme);
  
  if (savedConfig) {
    chartTypeConfig.value = savedConfig.chartType;
    gridConfig.value = savedConfig.grid;
    crosshairConfig.value = savedConfig.crosshair;
    yAxisConfig.value = savedConfig.yAxis;
    xAxisConfig.value = savedConfig.xAxis;
    
    if (savedTheme) {
      console.log(`🎨 从存储恢复K线图V9主题: ${savedTheme}`);
      themeConfig.value = savedTheme;
      emit('theme-change', savedTheme);
      emit('chart-action', `theme-${savedTheme}`);
    }
    
    emit('config-loaded', { ...savedConfig, theme: savedTheme });
  }
};

// 从本地存储加载时间周期
const loadPersistedPeriod = () => {
  if (!props.enablePersistence) return;
  
  const savedPeriod = loadFromStorage(STORAGE_KEYS.PERIOD, '1d');
  if (savedPeriod && savedPeriod !== selectedPeriod.value) {
    selectedPeriod.value = savedPeriod;
    emit('period-loaded', savedPeriod);
  }
};

// 监听外部props变化
watch(() => props.selectedPeriod, (newPeriod) => {
  if (newPeriod && newPeriod !== selectedPeriod.value) {
    selectedPeriod.value = newPeriod;
  }
});

watch(() => props.periodOptions, (newOptions) => {
  if (newOptions && newOptions.length > 0) {
    periodOptions.value = [...newOptions];
    emit('period-options-changed', [...periodOptions.value]);
  }
});

// 暴露方法
defineExpose({
  // 时间周期管理
  getSelectedPeriod: () => selectedPeriod.value,
  setSelectedPeriod: (period: string) => { selectedPeriod.value = period; },
  
  // 主题管理
  getCurrentTheme: () => themeConfig.value,
  setCurrentTheme: (theme: string) => { 
    themeConfig.value = theme;
    if (props.enablePersistence) {
      saveToStorage(STORAGE_KEYS.THEME, theme);
    }
    emit('theme-change', theme);
  },
  
  // 配置管理
  getConfig: () => ({
    chartType: chartTypeConfig.value,
    grid: gridConfig.value,
    crosshair: crosshairConfig.value,
    yAxis: yAxisConfig.value,
    xAxis: xAxisConfig.value,
    theme: themeConfig.value
  }),
  
  // 持久化相关
  loadPersistedPeriod,
  loadPersistedConfig
});

// 组件初始化时加载持久化数据
onMounted(() => {
  loadPersistedPeriod();
  loadPersistedConfig();
});
</script>

<style scoped>
/* 时间周期tab样式 - 交易所风格 + 夜间模式适配 */
.period-tabs {
  background: var(--dark-bg-1, linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%));
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

:global(.dark) .period-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
}

:global(.light) .period-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
}

.period-tabs-container {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  overflow-x: auto;
  scrollbar-width: none;
  -ms-overflow-style: none;
  flex: 1;
}

.period-tabs-container::-webkit-scrollbar {
  display: none;
}

/* 周期操作按钮区域 */
.period-actions {
  display: flex;
  align-items: center;
  padding: 0 12px;
  flex-shrink: 0;
  gap: 8px;
}

/* 主题切换按钮样式 */
.theme-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.theme-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
}

.theme-btn--dark {
  background: rgba(255, 200, 100, 0.15);
  border-color: rgba(255, 200, 100, 0.3);
}

.theme-btn--dark:hover {
  background: rgba(255, 200, 100, 0.25);
  border-color: rgba(255, 200, 100, 0.5);
}

.theme-icon {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.theme-btn:hover .theme-icon {
  color: rgba(255, 255, 255, 1);
  transform: scale(1.1);
}

.theme-btn--dark .theme-icon {
  color: rgba(255, 200, 100, 1);
}

.theme-btn--dark:hover .theme-icon {
  color: rgba(255, 220, 120, 1);
  transform: scale(1.1) rotate(15deg);
}

/* 导出图表按钮样式 */
.export-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.export-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
}

.export-icon {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.export-btn:hover .export-icon {
  color: rgba(255, 255, 255, 1);
  transform: scale(1.1);
}

/* 配置按钮样式 */
.config-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.config-btn:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
}

.config-icon {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.config-btn:hover .config-icon {
  color: rgba(255, 255, 255, 1);
  transform: scale(1.1);
}

/* 操作菜单触发器样式 */
.operation-menu-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.operation-menu-trigger:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
}

.menu-arrow {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.operation-menu-trigger:hover .menu-arrow {
  color: rgba(255, 255, 255, 1);
  transform: scale(1.1);
}

.period-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  height: 28px;
  margin: 0 2px;
  padding: 0 12px;
  background: transparent;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  white-space: nowrap;
}

.period-tab:hover {
  background: rgba(255, 255, 255, 0.1);
}

.period-tab--active {
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  color: #ffffff;
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.3);
}

.period-tab--active:hover {
  background: linear-gradient(135deg, #40a9ff 0%, #1890ff 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(24, 144, 255, 0.4);
}

.period-tab-text {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-color-3, #d9d9d9);
  letter-spacing: 0.5px;
}

:global(.dark) .period-tab-text {
  color: #d9d9d9;
}

:global(.light) .period-tab-text {
  color: #6c757d;
}

.period-tab--active .period-tab-text {
  color: var(--text-color-1, #ffffff);
  font-weight: 600;
}

:global(.dark) .period-tab--active .period-tab-text {
  color: #ffffff;
}

:global(.light) .period-tab--active .period-tab-text {
  color: #495057;
}

/* 配置弹窗样式 */
.config-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.config-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.config-group-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color-1, #333);
  margin-bottom: 8px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-color-2, #e0e0e0);
}

:global(.dark) .config-group-title {
  color: #ffffff;
  border-bottom-color: #3a3a3a;
}

:global(.light) .config-group-title {
  color: #333333;
  border-bottom-color: #e0e0e0;
}

.radio-options-horizontal {
  display: flex;
  flex-direction: row;
  gap: 16px;
  flex-wrap: wrap;
}

.checkbox-options-horizontal {
  display: flex;
  flex-direction: row;
  gap: 16px;
  flex-wrap: wrap;
}

.radio-label,
.checkbox-label {
  font-size: 14px;
  color: var(--text-color-2, #666);
  margin-left: 8px;
}

:global(.dark) .radio-label,
:global(.dark) .checkbox-label {
  color: #cccccc;
}

:global(.light) .radio-label,
:global(.light) .checkbox-label {
  color: #666666;
}

.config-modal-footer {
  display: flex;
  justify-content: flex-end;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .period-actions {
    padding: 0 8px;
    gap: 6px;
  }

  .theme-btn,
  .export-btn,
  .config-btn,
  .operation-menu-trigger {
    width: 24px;
    height: 24px;
  }

  .theme-icon,
  .export-icon,
  .config-icon,
  .menu-arrow {
    font-size: 10px;
  }

  .period-tabs-container {
    padding: 0 8px;
  }

  .period-tab {
    min-width: 40px;
    padding: 0 8px;
    margin: 0 1px;
  }

  .period-tab-text {
    font-size: 11px;
  }
}
</style>