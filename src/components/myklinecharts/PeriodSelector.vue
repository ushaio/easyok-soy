<template>
  <!-- 时间周期tab切换和图表操作按钮 -->
  <div class="period-tabs">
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
import { NDropdown, NModal, NButton, NRadioGroup, NRadio, NCheckbox, NSpace } from 'naive-ui';
import { saveToStorage, loadFromStorage } from '@/utils/myKLineChartsUtil';

// 响应式数据
const showConfigModal = ref(false);

// 配置项状态
const chartTypeConfig = ref('candle_solid');
const gridConfig = ref(true);
const crosshairConfig = ref(true);
const yAxisConfig = ref(true);
const xAxisConfig = ref(true);

// K线图独立的主题状态（不依赖全局主题store）
const internalTheme = ref('dark'); // 默认夜间模式

// 主题配置计算属性（完全独立，不影响全局）
const themeConfig = computed({
  get: () => internalTheme.value,
  set: (value: string) => {
    internalTheme.value = value;
  }
});

// 持久化存储键
const STORAGE_KEYS = {
  PERIOD: 'kline_selectedPeriod',
  CONFIG: 'kline_chartConfig',
  THEME: 'kline_theme'
};

// 为了兼容性保留旧的键名
const STORAGE_KEY = STORAGE_KEYS.PERIOD;
const CONFIG_STORAGE_KEY = STORAGE_KEYS.CONFIG;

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
  selectedPeriod?: string;
  periodOptions?: PeriodOption[];
  chartActionOptions?: ChartActionOption[];
  enablePersistence?: boolean; // 是否启用持久化
}

const props = withDefaults(defineProps<Props>(), {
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
  'period-loaded': [period: string]; // 从存储中加载时间周期时触发
  'config-loaded': [config: any]; // 从存储中加载配置时触发
  'period-options-changed': [periodOptions: PeriodOption[]]; // 时间周期选项变化时触发
}>();

// 内部管理的时间周期选项和当前选中的周期
const periodOptions = ref<PeriodOption[]>(props.periodOptions || [
  { label: '1分钟', value: '1m', type: 'minute', span: 1 },
  { label: '5分钟', value: '5m', type: 'minute', span: 5 },
  { label: '15分钟', value: '15m', type: 'minute', span: 15 },
  { label: '30分钟', value: '30m', type: 'minute', span: 30 },
  { label: '1小时', value: '1h', type: 'hour', span: 1 },
  { label: '4小时', value: '4h', type: 'hour', span: 4 },
  { label: '1天', value: '1d', type: 'day', span: 1 },
  { label: '1周', value: '1w', type: 'week', span: 1 },
  { label: '1月', value: '1M', type: 'month', span: 1 }
]);
const selectedPeriod = ref<string>(props.selectedPeriod || '1d');

// 内部管理的图表操作选项
const chartActionOptions = ref<ChartActionOption[]>(props.chartActionOptions || [
  {
    label: '图表类型',
    key: 'chartType-parent',
    children: [
      { label: `实心蜡烛图`, key: 'chartType-candle_solid' },
      { label: `空心蜡烛图`, key: 'chartType-candle_stroke' },
      { label: `涨空心蜡烛图`, key: 'chartType-candle_up_stroke' },
      { label: `跌空心蜡烛图`, key: 'chartType-candle_down_stroke' },
      { label: `面积图`, key: 'chartType-area' },
      { label: `OHLC图`, key: 'chartType-ohlc' }
    ]
  },
  {
    label: '样式设置',
    key: 'style-parent',
    children: [
      { label: `显示网格`, key: 'style-grid' },
      { label: `显示十字线`, key: 'style-crosshair' }
    ]
  },
  { type: 'divider' },
  { label: '重新加载图表', key: 'reload' },
  { label: '重置缩放', key: 'resetZoom' },
  { label: '滚动到最新', key: 'scrollToLatest' },
  { label: '导出图片', key: 'exportChart' }
]);

// 获取当前时间周期选项（暴露给父组件）
const getPeriodOptions = () => {
  return [...periodOptions.value];
};

// 获取当前选中周期（暴露给父组件）
const getSelectedPeriod = () => {
  return selectedPeriod.value;
};

// 设置时间周期选项（供外部调用）
const setPeriodOptions = (newOptions: PeriodOption[]) => {
  periodOptions.value = [...newOptions];
  emit('period-options-changed', [...periodOptions.value]);
};

// 设置当前选中周期（供外部调用）
const setSelectedPeriod = (period: string) => {
  selectedPeriod.value = period;
};

// 获取当前图表操作选项（暴露给父组件）
const getChartActionOptions = () => {
  return [...chartActionOptions.value];
};

// 设置图表操作选项（供外部调用）
const setChartActionOptions = (newOptions: ChartActionOption[]) => {
  chartActionOptions.value = [...newOptions];
};

// 处理周期变化
const handlePeriodChange = (periodValue: string) => {
  selectedPeriod.value = periodValue;
  
  // 保存到本地存储（如果启用了持久化）
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEY, periodValue);
  }
  
  emit('period-change', periodValue);
};

// 从本地存储加载时间周期
const loadPersistedPeriod = () => {
  if (!props.enablePersistence) return;
  
  const savedPeriod = loadFromStorage(STORAGE_KEY, '1d');
  if (savedPeriod && savedPeriod !== selectedPeriod.value) {
    selectedPeriod.value = savedPeriod;
    // 发出加载事件，让父组件处理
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

watch(() => props.chartActionOptions, (newOptions) => {
  if (newOptions && newOptions.length > 0) {
    chartActionOptions.value = [...newOptions];
  }
});

// 操作菜单选项（非样式相关的按钮）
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
  }
  // 移除导出图表选项，现在是独立按钮
]);

// 处理操作菜单选择
const handleOperationAction = (key: string) => {
  emit('chart-action', key);
};

// 配置项处理函数
const handleChartTypeChange = (value: string) => {
  chartTypeConfig.value = value;
  emit('chart-action', `chartType-${value}`);
  saveConfigToStorage();
};

const handleGridChange = (value: boolean) => {
  gridConfig.value = value;
  emit('chart-action', 'style-grid');
  saveConfigToStorage();
};

const handleCrosshairChange = (value: boolean) => {
  crosshairConfig.value = value;
  emit('chart-action', 'style-crosshair');
  saveConfigToStorage();
};

const handleYAxisChange = (value: boolean) => {
  yAxisConfig.value = value;
  emit('chart-action', `style-yAxis:${value}`);
  saveConfigToStorage();
};

const handleXAxisChange = (value: boolean) => {
  xAxisConfig.value = value;
  emit('chart-action', `style-xAxis:${value}`);
  saveConfigToStorage();
};

const handleThemeToggle = () => {
  const newTheme = themeConfig.value === 'dark' ? 'light' : 'dark';
  console.log(`🎨 K线图主题切换，切换到: ${newTheme}`);
  
  // 只更新K线图内部主题状态，不影响全局
  themeConfig.value = newTheme;
  
  // 发出图表操作事件，让图表组件同步主题
  emit('chart-action', `theme-${newTheme}`);
  
  // 单独保存主题到本地存储
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEYS.THEME, newTheme);
  }
  
  // 保存到配置存储
  saveConfigToStorage();
};

// 处理导出图表
const handleExportChart = () => {
  console.log('📷 相机按钮点击，导出图表');
  emit('chart-action', 'exportChart');
};

// 重置配置
const handleResetConfig = () => {
  chartTypeConfig.value = 'candle_solid';
  gridConfig.value = true;
  crosshairConfig.value = true;
  yAxisConfig.value = true;
  xAxisConfig.value = true;
  themeConfig.value = 'dark'; // 重置为默认夜间模式
  
  // 触发所有重置事件
  emit('chart-action', 'resetAllConfig');
  saveConfigToStorage();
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
    saveToStorage(CONFIG_STORAGE_KEY, config);
  }
};

// 从本地存储加载配置
const loadPersistedConfig = () => {
  if (!props.enablePersistence) return;
  
  const savedConfig = loadFromStorage(CONFIG_STORAGE_KEY, {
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
    
    // 只更新K线图内部主题状态，不影响全局
    if (savedTheme) {
      console.log(`🎨 从存储恢复K线图主题: ${savedTheme}`);
      themeConfig.value = savedTheme;
      // 发出主题切换事件通知图表组件
      emit('chart-action', `theme-${savedTheme}`);
    }
    
    // 发出配置加载事件
    emit('config-loaded', { ...savedConfig, theme: savedTheme });
  }
};

// 获取当前保存的时间周期
const getSavedPeriod = () => {
  return props.enablePersistence ? loadFromStorage(STORAGE_KEY, '1d') : '1d';
};

// 清除持久化数据
const clearPersistence = () => {
  if (props.enablePersistence) {
    Object.values(STORAGE_KEYS).forEach(key => {
      localStorage.removeItem(key);
    });
  }
};

// 获取当前保存的配置
const getSavedConfig = () => {
  return props.enablePersistence ? loadFromStorage(CONFIG_STORAGE_KEY, {}) : {};
};

// 获取当前主题状态（暴露给父组件）
const getCurrentTheme = () => {
  return themeConfig.value;
};

// 设置主题状态（供外部调用）
const setCurrentTheme = (theme: string) => {
  themeConfig.value = theme;
  // 同时保存到存储
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEYS.THEME, theme);
  }
  // 发出主题变化事件
  emit('chart-action', `theme-${theme}`);
};

// 获取当前保存的主题
const getSavedTheme = () => {
  return props.enablePersistence ? loadFromStorage(STORAGE_KEYS.THEME, 'dark') : 'dark';
};

// 暴露方法
defineExpose({
  // 时间周期管理
  getPeriodOptions,
  setPeriodOptions,
  getSelectedPeriod,
  setSelectedPeriod,
  
  // 图表操作选项管理
  getChartActionOptions,
  setChartActionOptions,
  
  // 主题管理
  getCurrentTheme,
  setCurrentTheme,
  getSavedTheme,
  
  // 原有方法保持兼容
  getSavedPeriod,
  clearPersistence,
  loadPersistedPeriod,
  loadPersistedConfig,
  getSavedConfig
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
  /* 移除border-bottom，实现与K线图的无缝连接 */
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

:global(.dark) .period-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
  /* 移除border-bottom，实现无缝连接 */
}

:global(.light) .period-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
  /* 移除border-bottom，实现无缝连接 */
}

.period-tabs-container {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  overflow-x: auto;
  scrollbar-width: none;
  /* Firefox */
  -ms-overflow-style: none;
  /* IE/Edge */
  flex: 1;
  /* 让周期选择容器占据剩余空间 */
}

/* 周期操作按钮区域 */
.period-actions {
  display: flex;
  align-items: center;
  padding: 0 12px;
  flex-shrink: 0;
  gap: 8px; /* 按钮间距 */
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

.radio-options {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.radio-options-horizontal {
  display: flex;
  flex-direction: row;
  gap: 16px;
  flex-wrap: wrap;
}

.checkbox-options {
  display: flex;
  flex-direction: column;
  gap: 12px;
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

.period-tabs-container::-webkit-scrollbar {
  display: none;
  /* Chrome/Safari */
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
  /* 移除边框，避免白色边框问题 */
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  white-space: nowrap;
}

.period-tab:hover {
  background: rgba(255, 255, 255, 0.1);
  /* 移除hover时的边框 */
}

.period-tab--active {
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  color: #ffffff;
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.3);
  /* 移除激活状态的边框 */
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

/* 响应式设计 */
@media (max-width: 768px) {
  /* 移动端图表操作按钮优化 */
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

  /* 移动端tab样式优化 */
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