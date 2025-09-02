<!--
  MyKLineChart 统一K线图组件
  集成所有K线图相关子组件，提供简单易用的对外接口
  
  功能包括：
  - 交易对信息展示
  - 时间周期选择和图表操作
  - K线图表核心功能
  - 技术指标管理
  - 智能分页数据加载
  - 状态信息展示
-->
<template>
  <div class="my-kline-chart">
    <!-- 智能分页加载器组件（逻辑服务，无UI） -->
    <SmartPaginationLoader 
      ref="smartLoaderRef" 
      :chart-instance="chartInstance" 
      :period="selectedPeriod"
      @loading-status="onLoadingStatus" 
      @loading-info="onLoadingInfo" 
      @loading-error="onLoadingError" 
    />

    <!-- 主体K线图卡片 -->
    <n-card class="kline-chart-card" :bordered="showBorder">
      <!-- 交易对信息头部 -->
      <TradingInfoHeader 
        :current-symbol="currentSymbol" 
        :current-price="currentPrice" 
        :price-change="priceChange"
        :price-change-percent="priceChangePercent" 
        :high24h="high24h" 
        :low24h="low24h" 
        :volume24h="volume24h" 
      />

      <!-- 时间周期选择器和图表操作 -->
      <PeriodSelector 
        ref="periodSelectorRef" 
        :selected-period="selectedPeriod" 
        :period-options="periodOptions"
        :chart-action-options="chartActionOptions" 
        @period-change="changePeriod" 
        @chart-action="handleChartAction"
        @period-loaded="onPeriodLoaded" 
      />

      <!-- K线图表核心组件 -->
      <div class="chart-main-area">
        <KLineChart 
          ref="klineChartRef" 
          :symbol="currentSymbol"
          :period="currentPeriod"
          :chart-type="chartType" 
          :show-grid="showGrid" 
          :show-crosshair="showCrosshair"
          :data-loader="dataLoaderInstance" 
          :loading="loading" 
          :error="error" 
          :theme="theme"
          :width="chartWidth"
          :height="chartHeight"
          class="kline-chart-core"
          @chart-ready="onChartReady" 
          @chart-error="onChartError" 
          @chart-destroyed="onChartDestroyed"
          @retry="onChartRetry" 
        />
      </div>

      <!-- 技术指标管理面板 -->
      <div class="indicator-panel-area">
        <IndicatorPanel 
          ref="indicatorPanelRef" 
          :current-tab="currentTab" 
          :indicators="indicators"
          :main-chart-indicators="mainChartIndicators" 
          :sub-chart-indicators="subChartIndicators"
          @tab-switch="switchTab" 
          @indicator-toggle="toggleIndicator" 
          @indicators-loaded="onIndicatorsLoaded"
          @tab-loaded="onTabLoaded" 
          @sub-indicators-loaded="onSubIndicatorsLoaded" 
        />
      </div>
    </n-card>

    <!-- 状态信息面板（可选显示） -->
    <StatusPanel 
      v-if="showStatusPanel"
      :error="error" 
      :success="success" 
      :chart-instance="chartInstance" 
      :version="version"
      :data-loading-info="dataLoadingInfo" 
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { NCard } from 'naive-ui';
import { init, dispose, version, getSupportedIndicators } from '@/components/klinechart-source';
import TradingInfoHeader from './TradingInfoHeader.vue';
import PeriodSelector from './PeriodSelector.vue';
import IndicatorPanel from './IndicatorPanel.vue';
import KLineChart from './KLineChart.vue';
import SmartPaginationLoader from './SmartPaginationLoader.vue';
import StatusPanel from './StatusPanel.vue';
import {
  formatPrice,
  formatPercent,
  formatPriceChange,
  formatVolume,
  saveToStorage,
  loadFromStorage,
  debounce,
  getIndicatorChineseName
} from '@/utils/myKLineChartsUtil';

// 导入指标配置
import {
  INDICATOR_CATEGORIES,
  INDICATOR_CONFIGS,
  SUB_PANE_CONFIG,
  MAIN_PANE_CONFIG,
  SUB_INDICATOR_LIMITS,
  isMainIndicator,
  isSubIndicator,
  getIndicatorConfig,
  getMainChartIndicators,
  getSubChartIndicators
} from './config/indicatorConfig';

// 定义组件名
defineOptions({
  name: 'MyKLineChart'
});

// ===== Props接口定义 =====
interface Props {
  // 基础配置
  width?: string | number;
  height?: string | number;
  showBorder?: boolean;
  showStatusPanel?: boolean;
  
  // 交易对数据
  symbol?: string;
  currentPrice?: number;
  priceChange?: number;
  priceChangePercent?: number;
  high24h?: number;
  low24h?: number;
  volume24h?: number;
  
  // 图表配置
  initialPeriod?: string;
  initialChartType?: string;
  showGrid?: boolean;
  showCrosshair?: boolean;
  theme?: 'light' | 'dark';
  
  // 指标配置
  enabledIndicators?: Record<string, boolean>;
  indicatorConfigs?: Record<string, any>;
  
  // 功能开关
  enableAutoUpdate?: boolean;
  autoUpdateInterval?: number;
  enablePersistence?: boolean;
  
  // 自定义选项
  periodOptions?: Array<{
    label: string;
    value: string;
    type: string;
    span: number;
  }>;
  chartActionOptions?: any[];
}

// Props默认值
const props = withDefaults(defineProps<Props>(), {
  width: '100%',
  height: '600px',
  showBorder: true,
  showStatusPanel: false, // 默认不显示，避免挤压主图表
  symbol: 'BTC-USDT',
  currentPrice: 43250.50,
  priceChange: 1325.40,
  priceChangePercent: 3.17,
  high24h: 44180.00,
  low24h: 41900.25,
  volume24h: 125480000,
  initialPeriod: '1d',
  initialChartType: 'candle_solid',
  showGrid: true,
  showCrosshair: true,
  theme: 'light',
  enabledIndicators: () => ({}),
  indicatorConfigs: () => ({}),
  enableAutoUpdate: false,
  autoUpdateInterval: 3000,
  enablePersistence: true,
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
  chartActionOptions: () => []
});

// ===== Events定义 =====
const emit = defineEmits<{
  // 图表事件
  'chart-ready': [chartInstance: any];
  'chart-error': [error: string];
  'chart-destroyed': [];
  
  // 数据事件
  'data-loaded': [data: any[]];
  'loading-status': [status: string];
  'loading-error': [error: string];
  
  // 交互事件
  'period-changed': [period: string];
  'chart-type-changed': [chartType: string];
  'indicator-toggled': [indicatorName: string, enabled: boolean];
  
  // 主题事件
  'theme-change': [theme: string];
  
  // 状态事件
  'success': [message: string];
  'error': [error: string];
}>();

// ===== 响应式数据 =====
const chartInstance = ref<any>(null);
const klineChartRef = ref<any>(null);
const smartLoaderRef = ref<any>(null);
const periodSelectorRef = ref<any>(null);
const indicatorPanelRef = ref<any>(null);

// 窗口大小监听
const windowWidth = ref(typeof window !== 'undefined' ? window.innerWidth : 1200);
const windowHeight = ref(typeof window !== 'undefined' ? window.innerHeight : 800);

// 状态数据
const loading = ref(false);
const error = ref('');
const success = ref('');

// 图表配置
const selectedPeriod = ref(props.initialPeriod);
const chartType = ref(props.initialChartType);
const showGrid = ref(props.showGrid);
const showCrosshair = ref(props.showCrosshair);

// 交易对信息
const currentSymbol = ref(props.symbol);
const currentPrice = ref(props.currentPrice);
const priceChange = ref(props.priceChange);
const priceChangePercent = ref(props.priceChangePercent);
const high24h = ref(props.high24h);
const low24h = ref(props.low24h);
const volume24h = ref(props.volume24h);

// 指标状态
const indicators = ref({
  // 主图指标
  MA: false, EMA: false, SMA: false, BOLL: false, SAR: false, AVP: false, BBI: false, VWAP: false,
  // 副图指标  
  VOL: false, MACD: false, RSI: false, KDJ: false, WR: false, CCI: false, DMI: false, BIAS: false,
  BRAR: false, PSY: false, MTM: false, ROC: false, CR: false, DMA: false, TRIX: false, OBV: false,
  VR: false, EMV: false, PVT: false, AO: false,
  // 合并用户自定义指标
  ...props.enabledIndicators
});

// 使用配置文件中的指标分类
const mainChartIndicators = getMainChartIndicators();
const subChartIndicators = getSubChartIndicators();

// 副图指标管理
const currentTab = ref<'main' | 'sub'>('main');
const maxSubIndicators = SUB_INDICATOR_LIMITS.max;
const activeSubIndicators = ref<string[]>([]); // 重新添加副图指标追踪

// 固定指标面板高度，不再动态计算，参考demo实现
const FIXED_INDICATOR_PANEL_HEIGHT = 80; // 固定高度，让K线图源码自动管理副图高度

// 数据加载信息
const dataLoadingInfo = ref({
  totalData: 0,
  currentlyLoaded: 0,
  lastLoadType: '',
  lastLoadTime: ''
});

// 数据加载器实例
let dataLoaderInstance: any = null;

// ===== 计算属性 =====
const currentPeriod = computed(() => {
  const periodConfig = props.periodOptions.find(p => p.value === selectedPeriod.value);
  return {
    type: periodConfig?.type || 'day',
    span: periodConfig?.span || 1
  };
});

const chartWidth = computed(() => {
  return typeof props.width === 'number' ? `${props.width}px` : props.width;
});

const chartHeight = computed(() => {
  return typeof props.height === 'number' ? `${props.height}px` : props.height;
});

// 图表操作选项（如果用户没有提供则使用默认的）
const chartActionOptions = computed(() => {
  if (props.chartActionOptions && props.chartActionOptions.length > 0) {
    return props.chartActionOptions;
  }
  
  // 默认操作选项
  return [
    {
      label: '图表类型',
      key: 'chartType-parent',
      children: [
        { label: `实心蜡烛图${chartType.value === 'candle_solid' ? ' ✓' : ''}`, key: 'chartType-candle_solid' },
        { label: `空心蜡烛图${chartType.value === 'candle_stroke' ? ' ✓' : ''}`, key: 'chartType-candle_stroke' },
        { label: `涨空心蜡烛图${chartType.value === 'candle_up_stroke' ? ' ✓' : ''}`, key: 'chartType-candle_up_stroke' },
        { label: `跌空心蜡烛图${chartType.value === 'candle_down_stroke' ? ' ✓' : ''}`, key: 'chartType-candle_down_stroke' },
        { label: `面积图${chartType.value === 'area' ? ' ✓' : ''}`, key: 'chartType-area' },
        { label: `OHLC图${chartType.value === 'ohlc' ? ' ✓' : ''}`, key: 'chartType-ohlc' }
      ]
    },
    {
      label: '样式设置',
      key: 'style-parent', 
      children: [
        { label: `显示网格${showGrid.value ? ' ✓' : ''}`, key: 'style-grid' },
        { label: `显示十字线${showCrosshair.value ? ' ✓' : ''}`, key: 'style-crosshair' }
      ]
    },
    { type: 'divider' },
    { label: '重新加载图表', key: 'reload' },
    { label: '重置缩放', key: 'resetZoom' },
    { label: '滚动到最新', key: 'scrollToLatest' },
    { label: '导出图片', key: 'exportChart' }
  ];
});

// ===== 事件处理函数 =====

// SmartPaginationLoader事件
const onLoadingStatus = (status: string) => {
  success.value = status;
  emit('loading-status', status);
};

const onLoadingInfo = (info: any) => {
  dataLoadingInfo.value = { ...dataLoadingInfo.value, ...info };
};

const onLoadingError = (errorMsg: string) => {
  error.value = errorMsg;
  emit('loading-error', errorMsg);
  emit('error', errorMsg);
};

// KLineChart事件
const onChartReady = (chart: any) => {
  console.log('📈 MyKLineChart 图表组件就绪');
  chartInstance.value = chart;
  dataLoaderInstance = smartLoaderRef.value?.getDataLoader();
  
  // 图表就绪后，恢复持久化的指标状态
  setTimeout(() => {
    restoreIndicatorsFromState();
  }, 100); // 短暂延迟，确保图表完全就绪
  
  success.value = 'K线图初始化成功！';
  emit('chart-ready', chart);
  emit('success', 'K线图初始化成功！');
};

const onChartError = (errorMsg: string) => {
  console.error('📉 MyKLineChart 图表出错:', errorMsg);
  error.value = errorMsg;
  chartInstance.value = null;
  emit('chart-error', errorMsg);
  emit('error', errorMsg);
};

const onChartDestroyed = () => {
  console.log('🗑️ MyKLineChart 图表已销毁');
  chartInstance.value = null;
  emit('chart-destroyed');
};

const onChartRetry = () => {
  console.log('🔄 MyKLineChart 重试初始化');
  error.value = '';
  loading.value = false;
};

// PeriodSelector事件
const onPeriodLoaded = (period: string) => {
  selectedPeriod.value = period;
  console.log(`📅 从存储加载时间周期: ${period}`);
};

const changePeriod = async (periodValue: string) => {
  if (!chartInstance.value) return;

  try {
    selectedPeriod.value = periodValue;
    
    const periodConfig = props.periodOptions.find(p => p.value === periodValue);
    if (periodConfig) {
      chartInstance.value.setPeriod({
        type: periodConfig.type,
        span: periodConfig.span
      });
      
      success.value = `时间周期已切换为: ${periodConfig.label}`;
      emit('period-changed', periodValue);
      emit('success', success.value);
    }
  } catch (err) {
    const errorMsg = `切换时间周期失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

// 图表操作处理
const handleChartAction = (key: string) => {
  console.log(`📊 收到图表操作事件: ${key}`);
  
  // 处理图表类型切换
  if (key.startsWith('chartType-')) {
    const newChartType = key.replace('chartType-', '');
    changeChartType(newChartType);
    return;
  }

  // 处理主题切换
  if (key.startsWith('theme-')) {
    const newTheme = key.replace('theme-', '');
    console.log(`🎨 处理主题切换: ${newTheme}`);
    handleThemeChange(newTheme);
    return;
  }

  // 处理样式设置
  if (key.startsWith('style-')) {
    console.log(`⚙️ 处理样式设置: ${key}`);
    const styleType = key.replace('style-', '');
    switch (styleType) {
      case 'grid':
        console.log(`📏 切换网格线: ${!showGrid.value}`);
        toggleGrid(!showGrid.value);
        break;
      case 'crosshair':
        toggleCrosshair(!showCrosshair.value);
        break;
    }
    
    // 处理带参数的样式设置
    if (styleType.includes(':')) {
      const [type, value] = styleType.split(':');
      switch (type) {
        case 'yAxis':
          handleYAxisToggle(value === 'true');
          break;
        case 'xAxis':
          handleXAxisToggle(value === 'true');
          break;
        case 'theme':
          handleThemeChange(value);
          break;
      }
    }
    return;
  }

  // 处理其他操作
  switch (key) {
    case 'reload':
      if (klineChartRef.value) {
        klineChartRef.value.initChart();
        success.value = '图表重新加载完成';
        emit('success', success.value);
      }
      break;
    case 'resetZoom':
      resetZoom();
      break;
    case 'scrollToLatest':
      scrollToLatest();
      break;
    case 'exportChart':
      exportChart();
      break;
  }
};

// IndicatorPanel事件
const onIndicatorsLoaded = (savedIndicators: any) => {
  Object.keys(indicators.value).forEach(key => {
    if (savedIndicators.hasOwnProperty(key)) {
      indicators.value[key] = savedIndicators[key];
    }
  });
  console.log('📊 从存储加载指标状态:', savedIndicators);
  
  // 重要：加载状态后需要实际创建指标（延迟执行，确保图表已就绪）
  if (chartInstance.value) {
    restoreIndicatorsFromState();
  } else {
    // 如果图表未就绪，等图表就绪后再恢复
    console.log('⏳ 图表未就绪，等待图表初始化完成后恢复指标');
  }
};

const onTabLoaded = (tab: 'main' | 'sub') => {
  currentTab.value = tab;
  console.log(`🏷️ 从存储加载标签页: ${tab}`);
};

const onSubIndicatorsLoaded = (subIndicators: string[]) => {
  activeSubIndicators.value = subIndicators;
  console.log('📈 从存储加载副图指标:', subIndicators);
};

// 从状态恢复指标（实际创建K线图中的指标）
const restoreIndicatorsFromState = () => {
  if (!chartInstance.value) return;
  
  console.log('🔄 开始从持久化状态恢复指标...');
  
  Object.keys(indicators.value).forEach(indicatorName => {
    if (indicators.value[indicatorName]) {
      try {
        // 静默创建指标，不触发额外的状态更新
        createIndicatorByName(indicatorName);
        
        // 如果是副图指标，添加到激活列表
        if (isSubIndicator(indicatorName) && !activeSubIndicators.value.includes(indicatorName)) {
          activeSubIndicators.value.push(indicatorName);
        }
        
        console.log(`✅ 恢复指标: ${indicatorName}`);
      } catch (err) {
        console.error(`❌ 恢复指标${indicatorName}失败:`, err);
        // 恢复失败则重置状态
        indicators.value[indicatorName] = false;
      }
    }
  });
  
  console.log('✅ 指标恢复完成, 当前副图指标:', activeSubIndicators.value);
};

const switchTab = (tab: 'main' | 'sub') => {
  currentTab.value = tab;
};

const toggleIndicator = (indicatorName: string, enabled: boolean) => {
  if (!chartInstance.value) {
    error.value = '图表未初始化，无法操作指标';
    emit('error', error.value);
    return;
  }

  try {
    if (enabled) {
      // 检查副图指标数量限制
      const isSubChart = isSubIndicator(indicatorName);
      
      if (isSubChart && activeSubIndicators.value.length >= maxSubIndicators) {
        // 超出限制，关闭最早的副图指标
        const oldestIndicator = activeSubIndicators.value[0];
        console.log(`⚠️ 副图指标已达上限(${maxSubIndicators}个)，自动关闭最早的指标: ${oldestIndicator}`);
        
        // 关闭最早的指标
        removeIndicatorByName(oldestIndicator);
        indicators.value[oldestIndicator] = false;
        activeSubIndicators.value.shift(); // 移除第一个
        
        // 保存副图指标状态到持久化存储
        if (indicatorPanelRef.value?.saveActiveSubIndicators) {
          indicatorPanelRef.value.saveActiveSubIndicators(activeSubIndicators.value);
        }
        
        success.value = `已关闭 ${oldestIndicator} 指标为 ${indicatorName} 让出空间`;
      }
      
      // 创建指标
      createIndicatorByName(indicatorName);
      indicators.value[indicatorName] = true;
      
      // 如果是副图指标，添加到激活列表
      if (isSubChart) {
        activeSubIndicators.value.push(indicatorName);
        // 保存副图指标状态到持久化存储
        if (indicatorPanelRef.value?.saveActiveSubIndicators) {
          indicatorPanelRef.value.saveActiveSubIndicators(activeSubIndicators.value);
        }
      }
      
      console.log(`✅ 已创建${indicatorName}指标`);
      success.value = `${indicatorName}指标已开启`;
    } else {
      // 移除指标
      removeIndicatorByName(indicatorName);
      indicators.value[indicatorName] = false;
      
      // 如果是副图指标，从激活列表中移除
      if (isSubIndicator(indicatorName)) {
        const index = activeSubIndicators.value.indexOf(indicatorName);
        if (index > -1) {
          activeSubIndicators.value.splice(index, 1);
          // 保存副图指标状态到持久化存储
          if (indicatorPanelRef.value?.saveActiveSubIndicators) {
            indicatorPanelRef.value.saveActiveSubIndicators(activeSubIndicators.value);
          }
        }
      }
      
      console.log(`❌ 已移除${indicatorName}指标`);
      success.value = `${indicatorName}指标已关闭`;
    }

    emit('indicator-toggled', indicatorName, enabled);
    emit('success', success.value);
    
    // 保存完整的指标状态到持久化存储
    if (indicatorPanelRef.value?.saveIndicators) {
      indicatorPanelRef.value.saveIndicators(indicators.value);
    }
    
  } catch (err) {
    const errorMsg = `指标${indicatorName}操作失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
    console.error('📊 指标操作失败:', err);
  }
};

// ===== 指标操作辅助函数 =====

// 获取副图指标的高度（参考demo配置）
const getSubIndicatorHeight = (indicatorName: string): number => {
  switch (indicatorName) {
    case 'VOL':
    case 'MACD':
    case 'CR':
      return 120; // 需要更多空间的指标
    default:
      return 100; // 标准高度
  }
};

// 创建指标（使用配置文件）
const createIndicatorByName = (indicatorName: string) => {
  const config = getIndicatorConfig(indicatorName);
  
  if (!config) {
    console.error(`未找到${indicatorName}指标的配置`);
    return;
  }

  if (isMainIndicator(indicatorName)) {
    // 主图指标：叠加在K线图上
    const indicatorParams: any = {
      name: indicatorName
    };

    // 根据不同指标设置参数
    switch (indicatorName) {
      case 'MA':
      case 'EMA': 
      case 'SMA':
        indicatorParams.calcParams = config.periods;
        break;
      case 'BOLL':
        indicatorParams.calcParams = [config.period, config.standardDeviation];
        break;
      case 'SAR':
        indicatorParams.calcParams = [config.step, config.max];
        break;
      case 'BBI':
        // 修复BBI：使用periods数组作为calcParams
        indicatorParams.calcParams = config.periods;
        break;
      case 'AVP':
      case 'VWAP':
        indicatorParams.calcParams = [config.period];
        break;
      default:
        // 其他主图指标的通用处理
        indicatorParams.calcParams = Object.values(config).filter(v => typeof v === 'number' || Array.isArray(v)).flat();
        break;
    }

    // 添加样式配置
    if (config.styles) {
      indicatorParams.styles = config.styles;
    }

    chartInstance.value.createIndicator(indicatorParams, true, MAIN_PANE_CONFIG);
  } else {
    // 副图指标：创建独立窗格
    const indicatorParams: any = {
      name: indicatorName
    };

    // 根据不同指标设置参数
    switch (indicatorName) {
      case 'VOL':
        indicatorParams.calcParams = config.periods;
        break;
      case 'MACD':
        indicatorParams.calcParams = [config.fast, config.slow, config.signal];
        break;
      case 'RSI':
      case 'WR':
      case 'CCI':
      case 'DMI':
      case 'PSY':
      case 'MTM':
      case 'ROC':
      case 'CR':
      case 'VR':
      case 'EMV':
        indicatorParams.calcParams = [config.period];
        break;
      case 'KDJ':
        indicatorParams.calcParams = [config.kPeriod, config.dPeriod, config.jPeriod];
        break;
      case 'BIAS':
        indicatorParams.calcParams = config.periods;
        break;
      case 'BRAR':
        indicatorParams.calcParams = [config.period];
        break;
      case 'DMA':
        indicatorParams.calcParams = [config.short, config.long, config.mid];
        break;
      case 'TRIX':
        indicatorParams.calcParams = [config.period, config.signalPeriod];
        break;
      case 'AO':
        indicatorParams.calcParams = [config.shortPeriod, config.longPeriod];
        break;
      case 'OBV':
      case 'PVT':
        // 这些指标不需要参数
        break;
      default:
        // 其他副图指标的通用处理
        const paramValues = Object.values(config).filter(v => typeof v === 'number' || Array.isArray(v));
        if (paramValues.length > 0) {
          indicatorParams.calcParams = paramValues.flat();
        }
        break;
    }

    // 添加样式配置
    if (config.styles) {
      indicatorParams.styles = config.styles;
    }

    chartInstance.value.createIndicator(indicatorParams, false, {
      height: getSubIndicatorHeight(indicatorName),
      minHeight: 50,
      dragEnabled: true
    });
  }
};

// 移除指标（基于demo初版实现）
const removeIndicatorByName = (indicatorName: string) => {
  // 获取所有指标
  const indicators = chartInstance.value.getIndicators();
  console.log('当前所有指标:', indicators);
  
  // 找到要移除的指标
  const targetIndicators = indicators.filter(ind => ind.name === indicatorName);
  console.log(`找到的${indicatorName}指标:`, targetIndicators);
  
  // 移除找到的所有同名指标
  targetIndicators.forEach(ind => {
    const removed = chartInstance.value.removeIndicator({ name: indicatorName, paneId: ind.paneId });
    console.log(`移除指标${indicatorName}(paneId: ${ind.paneId})`, removed ? '成功' : '失败');
  });
};

// ===== 图表操作函数 =====

// 窗口大小变化处理（简化版，移除延迟计算）
const handleWindowResize = () => {
  windowWidth.value = window.innerWidth;
  windowHeight.value = window.innerHeight;
  
  // 直接调用resize，无延迟
  if (klineChartRef.value) {
    klineChartRef.value.resize();
    console.log('🔄 K线图响应窗口大小变化:', windowWidth.value + 'x' + windowHeight.value);
  }
};

// 手动调用图表resize（保留用于外部API）
const resizeChart = () => {
  if (klineChartRef.value) {
    klineChartRef.value.resize();
    console.log('🔧 手动调用K线图大小调整');
  }
};

const changeChartType = (type: string) => {
  if (!klineChartRef.value) return;

  try {
    klineChartRef.value.updateChartType(type);
    chartType.value = type;
    success.value = `图表类型已切换为: ${type}`;
    emit('chart-type-changed', type);
    emit('success', success.value);
  } catch (err) {
    const errorMsg = `切换图表类型失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

const toggleGrid = (show: boolean) => {
  if (!klineChartRef.value) return;

  try {
    klineChartRef.value.updateGrid(show);
    showGrid.value = show;
    success.value = `网格已${show ? '显示' : '隐藏'}`;
    emit('success', success.value);
  } catch (err) {
    const errorMsg = `切换网格失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

const toggleCrosshair = (show: boolean) => {
  if (!klineChartRef.value) return;

  try {
    klineChartRef.value.updateCrosshair(show);
    showCrosshair.value = show;
    success.value = `十字线已${show ? '显示' : '隐藏'}`;
    emit('success', success.value);
  } catch (err) {
    const errorMsg = `切换十字线失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

// Y轴显示切换
const handleYAxisToggle = (show: boolean) => {
  if (!klineChartRef.value) return;
  try {
    // 这里需要调用KLineChart组件的Y轴切换方法
    // klineChartRef.value.updateYAxis(show);
    success.value = `右侧价格轴已${show ? '显示' : '隐藏'}`;
    emit('success', success.value);
  } catch (err) {
    const errorMsg = `切换价格轴失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

// X轴显示切换  
const handleXAxisToggle = (show: boolean) => {
  if (!klineChartRef.value) return;
  try {
    // 这里需要调用KLineChart组件的X轴切换方法
    // klineChartRef.value.updateXAxis(show);
    success.value = `底部时间轴已${show ? '显示' : '隐藏'}`;
    emit('success', success.value);
  } catch (err) {
    const errorMsg = `切换时间轴失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

// 主题切换
const handleThemeChange = (newTheme: string) => {
  console.log(`🎨 开始处理主题切换: ${newTheme}`);
  try {
    // 发出主题变更事件，由父组件处理实际的主题切换
    emit('theme-change', newTheme);
    console.log(`🎨 已发出theme-change事件: ${newTheme}`);
    
    // 设置全局主题类
    const body = document.body;
    body.classList.remove('light', 'dark');
    body.classList.add(newTheme);
    console.log(`🎨 已设置全局主题类: ${newTheme}`);
    
    // 直接更新K线图组件的主题
    if (klineChartRef.value && klineChartRef.value.updateTheme) {
      console.log(`🎨 调用KLineChart.updateTheme: ${newTheme}`);
      klineChartRef.value.updateTheme(newTheme);
    } else {
      console.warn(`⚠️ klineChartRef或updateTheme方法不存在`);
    }
    
    success.value = `主题已切换为${newTheme === 'dark' ? '暗色' : '亮色'}`;
    emit('success', success.value);
  } catch (err) {
    const errorMsg = `切换主题失败: ${err}`;
    console.error(`❌ 主题切换失败:`, err);
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

const resetZoom = () => {
  if (!chartInstance.value) return;
  try {
    chartInstance.value.zoomAtCoordinate(1.0);
    success.value = '缩放已重置';
    emit('success', success.value);
  } catch (err) {
    const errorMsg = `重置缩放失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

const scrollToLatest = () => {
  if (!chartInstance.value) return;
  try {
    chartInstance.value.scrollToRealTime();
    success.value = '已滚动到最新数据';
    emit('success', success.value);
  } catch (err) {
    const errorMsg = `滚动失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

const exportChart = () => {
  if (!chartInstance.value) return;
  try {
    const url = chartInstance.value.getConvertPictureUrl(true, 'png', '#ffffff');
    const link = document.createElement('a');
    link.download = `kline-chart-${Date.now()}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    success.value = '图表已导出为PNG格式';
    emit('success', success.value);
  } catch (err) {
    const errorMsg = `导出图表失败: ${err}`;
    error.value = errorMsg;
    emit('error', errorMsg);
  }
};

// ===== 对外暴露的方法 =====
defineExpose({
  // 图表实例
  getChartInstance: () => chartInstance.value,
  
  // 图表操作
  changeChartType,
  changePeriod,
  toggleGrid,
  toggleCrosshair,
  resetZoom,
  scrollToLatest,
  exportChart,
  resizeChart, // 新增手动resize方法
  
  // 指标操作  
  toggleIndicator,
  switchTab,
  
  // 状态获取
  getLoadingStats: () => smartLoaderRef.value?.getLoadingStats(),
  getCurrentPeriod: () => selectedPeriod.value,
  getCurrentChartType: () => chartType.value,
  getIndicators: () => indicators.value,
  
  // 内部组件引用（高级用法）
  klineChartRef: () => klineChartRef.value,
  smartLoaderRef: () => smartLoaderRef.value,
  periodSelectorRef: () => periodSelectorRef.value,
  indicatorPanelRef: () => indicatorPanelRef.value
});

// ===== 生命周期 =====
onMounted(() => {
  console.log('🚀 MyKLineChart 统一组件开始初始化...');
  
  // 设置初始主题类
  const body = document.body;
  const initialTheme = props.theme || 'light';
  body.classList.remove('light', 'dark');
  body.classList.add(initialTheme);
  console.log(`🎨 设置初始全局主题类: ${initialTheme}`);
  
  // 添加窗口大小变化监听
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', handleWindowResize);
    console.log('📊 已添加窗口resize监听');
  }
  
  // 所有子组件会自动初始化，无需页面级干预
  console.log('✅ MyKLineChart 统一组件初始化完成，等待子组件就绪');
});

onUnmounted(() => {
  console.log('🧹 MyKLineChart 统一组件已卸载');
  
  // 清理主题类（可选，如果其他组件也需要使用全局主题类则保留）
  // const body = document.body;
  // body.classList.remove('light', 'dark');
  
  // 移除窗口大小变化监听
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', handleWindowResize);
    console.log('🚫 已移除窗口resize监听');
  }
});

// ===== 监听Props变化 =====
watch(() => props.symbol, (newSymbol) => {
  currentSymbol.value = newSymbol;
});

watch(() => props.currentPrice, (newPrice) => {
  currentPrice.value = newPrice;
});

watch(() => props.theme, (newTheme) => {
  // 主题变化会自动传递给子组件
});
</script>

<style scoped>
.my-kline-chart {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 0; /* 移除所有间隙，实现完全无缝 */
}

.kline-chart-card {
  flex: 1;
  min-height: 800px; /* 保持总体最小高度 */
  height: 100vh; /* 使用视窗高度 */
  max-height: calc(100vh - 50px); /* 减少预留空间，增加可用高度 */
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 防止内容溢出 */
}

.kline-chart-card :deep(.n-card__content) {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0; /* 移除内边距，实现无间隙 */
  gap: 0; /* 移除组件间隙 */
  overflow: hidden; /* 防止内容溢出 */
  min-height: 0; /* 允许flex item收缩 */
}

.chart-main-area {
  /* 使用flex: 1自动占用剩余空间，不额外预留 */
  flex: 1;
  min-height: 0; /* 允许收缩到内容需要的最小高度 */
  overflow: hidden;
  /* 移除margin-bottom，让K线图自然占满剩余区域 */
}

.indicator-panel-area {
  /* 使用flex布局，固定在底部 */
  flex-shrink: 0; /* 不允许收缩 */
  height: 80px; /* 固定高度 */
  overflow: visible; /* 防止内容被裁剪 */
  background: var(--bg-color, #ffffff);
  border-top: 1px solid var(--border-color, #e0e0e0);
  box-shadow: 0 -1px 3px rgba(0, 0, 0, 0.1);
}

.kline-chart-core {
  width: 100%;
  height: 100%; /* 填满chart-main-area */
}

/* 响应式设计 */
@media (max-width: 768px) {
  .my-kline-chart {
    gap: 0; /* 移动端也保持无间隙 */
  }
  
  .kline-chart-card {
    min-height: 600px; /* 移动端也增加最小高度 */
  }
  
  .kline-chart-card :deep(.n-card__content) {
    padding: 0; /* 移动端也移除内边距 */
  }
}
</style>