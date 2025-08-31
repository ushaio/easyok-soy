<template>
  <div class="my-kline-charts">
    <!-- K线图表卡片 -->
    <n-card class="kline-chart-card">
      <!-- 交易对信息头部 -->
      <div class="trading-info-header">
        <!-- 交易对和基础信息 -->
        <div class="symbol-info">
          <div class="symbol-name">{{ symbol }}</div>
          <div class="symbol-tag" v-if="contractType">{{ contractType }}</div>
        </div>
        
        <!-- 价格信息 -->
        <div class="price-info">
          <div class="current-price">
            <span class="price-value">{{ formatPrice(currentPrice) }}</span>
            <span class="price-currency">{{ currency }}</span>
          </div>
          <div class="price-change" :class="priceChangeClass">
            <span class="change-percent">{{ formatPercent(priceChangePercent) }}</span>
            <span class="change-value">{{ formatPriceChange(priceChange) }}</span>
          </div>
        </div>
        
        <!-- 24h统计信息 -->
        <div class="stats-info">
          <div class="stat-item">
            <span class="stat-label">24h最高</span>
            <span class="stat-value">{{ formatPrice(high24h) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">24h最低</span>
            <span class="stat-value">{{ formatPrice(low24h) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">24h成交量</span>
            <span class="stat-value">{{ formatVolume(volume24h) }}</span>
          </div>
        </div>
      </div>

      <!-- 时间周期tab切换 -->
      <div class="period-tabs">
        <div class="period-tabs-container">
          <div
            v-for="period in periodOptions"
            :key="period.value"
            class="period-tab"
            :class="{ 'period-tab--active': selectedPeriod === period.value }"
            @click="changePeriod(period.value)"
          >
            <span class="period-tab-text">{{ period.label }}</span>
          </div>
        </div>
      </div>

      <!-- 图表区域 -->
      <div class="chart-wrapper">
        <div v-if="loading" class="chart-loading">
          <n-space vertical align="center">
            <div>加载中...</div>
          </n-space>
        </div>
        <div v-if="error" class="chart-error">
          <n-alert type="error" :title="error" />
        </div>
        <div 
          id="kline-chart-container" 
          class="chart-container"
          :style="{ height: height }"
        ></div>
      </div>

      <!-- 指标开关tab -->
      <div class="indicator-tabs">
        <!-- 指标类型切换 -->
        <div class="tab-switcher">
          <div 
            class="tab-switch-item"
            :class="{ 'tab-switch-item--active': currentIndicatorType === 'main' }"
            @click="switchIndicatorType('main')"
          >
            主图指标
          </div>
          <div 
            class="tab-switch-item"
            :class="{ 'tab-switch-item--active': currentIndicatorType === 'sub' }"
            @click="switchIndicatorType('sub')"
          >
            副图指标
          </div>
        </div>
        
        <!-- 指标开关 -->
        <div class="indicator-tabs-container">
          <div class="indicator-group">
            <div
              v-for="indicator in currentIndicators"
              :key="indicator"
              class="indicator-tab"
              :class="{ 'indicator-tab--active': indicators[indicator as keyof typeof indicators] }"
              @click="toggleIndicator(indicator)"
            >
              <span class="indicator-tab-text">{{ indicator }}</span>
            </div>
          </div>
        </div>
      </div>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue';
import { NCard, NSpace, NAlert } from 'naive-ui';
import { init, dispose, getSupportedIndicators, registerIndicator } from '@/components/klinechart-source';
import vwap from '@/components/klinechart-source/extension/indicator/vwap';
import { useThemeStore } from '@/store/modules/theme';
import type { KLineChartsProps, ChartEmits, ChartMethods, ChartData } from './types';

// 定义组件名称
defineOptions({
  name: 'MyKLineCharts'
});

// 定义组件props
const props = withDefaults(defineProps<KLineChartsProps>(), {
  symbol: 'BTC-USDT',
  currency: 'USDT',
  contractType: '永续',
  currentPrice: 43250.50,
  priceChange: 1325.40,
  priceChangePercent: 3.17,
  high24h: 44180.00,
  low24h: 41900.25,
  volume24h: 125480000,
  initialPeriod: '1d',
  showGrid: true,
  showCrosshair: true,
  enablePersistence: true,
  height: '100vh',
  autoUpdate: false,
  updateInterval: 3000
});

// 定义组件事件
const emit = defineEmits<{
  periodChange: [period: string];
  indicatorToggle: [indicator: string, enabled: boolean];
  chartReady: [chart: any];
  dataLoad: [data: ChartData[]];
  error: [message: string];
}>();

// 主题store
const themeStore = useThemeStore();
const { darkMode } = themeStore;

// 响应式数据
const chartInstance = ref<any>(null);
const loading = ref(false);
const error = ref('');
const selectedPeriod = ref(props.initialPeriod);
const currentIndicatorType = ref<'main' | 'sub'>('main');

// 时间周期选项
const periodOptions = [
  { label: '1分', value: '1m', type: 'minute', span: 1 },
  { label: '5分', value: '5m', type: 'minute', span: 5 },
  { label: '15分', value: '15m', type: 'minute', span: 15 },
  { label: '30分', value: '30m', type: 'minute', span: 30 },
  { label: '1时', value: '1h', type: 'hour', span: 1 },
  { label: '4时', value: '4h', type: 'hour', span: 4 },
  { label: '1日', value: '1d', type: 'day', span: 1 },
  { label: '1周', value: '1w', type: 'week', span: 1 },
  { label: '1月', value: '1M', type: 'month', span: 1 }
];

// 价格变化样式计算
const priceChangeClass = computed(() => {
  return props.priceChange >= 0 ? 'price-up' : 'price-down';
});

// 格式化函数
const formatPrice = (price?: number): string => {
  if (!price) return '0.00';
  return price.toLocaleString('en-US', { 
    minimumFractionDigits: 2, 
    maximumFractionDigits: 2 
  });
};

const formatPercent = (percent?: number): string => {
  if (percent === undefined || percent === null) return '0.00%';
  const sign = percent >= 0 ? '+' : '';
  return `${sign}${percent.toFixed(2)}%`;
};

const formatPriceChange = (change?: number): string => {
  if (change === undefined || change === null) return '0.00';
  const sign = change >= 0 ? '+' : '';
  return `${sign}${change.toFixed(2)}`;
};

const formatVolume = (volume?: number): string => {
  if (!volume) return '0';
  if (volume >= 1e9) {
    return `${(volume / 1e9).toFixed(2)}B`;
  } else if (volume >= 1e6) {
    return `${(volume / 1e6).toFixed(2)}M`;
  } else if (volume >= 1e3) {
    return `${(volume / 1e3).toFixed(2)}K`;
  }
  return volume.toFixed(2);
};

// 指标显示开关
const indicators = reactive({
  // 主图指标
  MA: false,        // 移动平均线
  EMA: false,       // 指数移动平均线
  SMA: false,       // 平滑移动平均
  BOLL: false,      // 布林带
  SAR: false,       // 抛物线指标
  AVP: false,       // 平均价格线
  BBI: false,       // 多空指标
  VWAP: false,      // 成交量加权平均价

  // 副图指标
  VOL: false,       // 成交量
  MACD: false,      // MACD
  RSI: false,       // RSI
  KDJ: false,       // KDJ
  WR: false,        // 威廉指标
  CCI: false,       // 顺势指标
  DMI: false,       // 动向指标
  BIAS: false,      // 乖离率
  BRAR: false,      // 人气指标
  PSY: false,       // 心理线
  MTM: false,       // 动量指标
  ROC: false,       // 变动率指标
  CR: false,        // 带状能量线
  DMA: false,       // 平行线差指标
  TRIX: false,      // 三重指数平滑平均
  OBV: false,       // 累积能量线
  VR: false,        // 成交量变异率
  EMV: false,       // 简易波动指标
  PVT: false,       // 价量趋势
  AO: false         // 振荡器
});

// 指标配置
const indicatorConfigs = reactive({
  // 主图指标配置
  MA: { periods: [5, 10, 20, 30] },
  EMA: { periods: [12, 26] },
  SMA: { period: 12, multiplier: 2 },
  BOLL: { period: 20, standardDeviation: 2 },
  SAR: { startAf: 2, step: 2, maxAf: 20 },
  AVP: {},
  BBI: { periods: [3, 6, 12, 24] },
  VWAP: {},
  // 副图指标配置
  VOL: { periods: [5, 10, 20] },
  MACD: { fast: 12, slow: 26, signal: 9 },
  RSI: { period: 14 },
  KDJ: { kPeriod: 9, dPeriod: 3, jPeriod: 3 },
  WR: { period: 14 },
  CCI: { period: 20 },
  DMI: { period: 14 },
  BIAS: { periods: [6, 12, 24] },
  BRAR: { period: 26 },
  PSY: { period: 12, maperiod: 6 },
  MTM: { period: 12, maperiod: 6 },
  ROC: { period: 12, maperiod: 6 },
  CR: { period: 26, periods: [10, 20, 40, 60] },
  DMA: { fastPeriod: 10, slowPeriod: 50, maPeriod: 10 },
  TRIX: { period: 12, maPeriod: 9 },
  OBV: { period: 30 },
  VR: { period: 26, maPeriod: 6 },
  EMV: { period: 14, maPeriod: 9 },
  PVT: {},
  AO: { fastPeriod: 5, slowPeriod: 34 }
});

// 副图指标限制管理
const maxSubIndicators = 3;  // 最大副图指标数量
const activeSubIndicators = ref<string[]>([]);  // 当前激活的副图指标顺序

// 指标分类
const mainIndicators = ['MA', 'EMA', 'SMA', 'BOLL', 'SAR', 'AVP', 'BBI', 'VWAP'];
const subChartIndicators = ['VOL', 'MACD', 'RSI', 'KDJ', 'WR', 'CCI', 'DMI', 'BIAS', 'BRAR', 'PSY', 'MTM', 'ROC', 'CR', 'DMA', 'TRIX', 'OBV', 'VR', 'EMV', 'PVT', 'AO'];

// 指标中文名称映射表
const indicatorNames = {
  // 主图指标
  'MA': '移动平均线',
  'EMA': '指数移动平均线',
  'SMA': '简单移动平均线',
  'BOLL': '布林带',
  'SAR': '抛物线转向',
  'AVP': '平均价格线',
  'BBI': '多空指标',
  'VWAP': '成交量加权平均价',
  // 副图指标
  'VOL': '成交量',
  'MACD': '平滑异同移动平均',
  'RSI': '相对强弱指标',
  'KDJ': '随机指标',
  'WR': '威廉指标',
  'CCI': '顺势指标',
  'DMI': '动向指标',
  'BIAS': '乖离率',
  'BRAR': '人气指标',
  'PSY': '心理线',
  'MTM': '动量指标',
  'ROC': '变动率指标',
  'CR': '带状能量线',
  'DMA': '平行线差指标',
  'TRIX': '三重指数平滑平均',
  'OBV': '累积能量线',
  'VR': '成交量变异率',
  'EMV': '简易波动指标',
  'PVT': '价量趋势',
  'AO': '振荡器'
} as const;

// 获取指标中文名称的辅助函数
const getIndicatorChineseName = (indicatorCode: string): string => {
  return indicatorNames[indicatorCode as keyof typeof indicatorNames] || indicatorCode;
};

// 计算当前指标类型的指标列表
const currentIndicators = computed(() => {
  return currentIndicatorType.value === 'main' ? mainIndicators : subChartIndicators;
});

// 周期切换
const changePeriod = (period: string) => {
  selectedPeriod.value = period;
  emit('periodChange', period);
  if (props.enablePersistence) {
    localStorage.setItem('kline-period', period);
  }
};

// 指标切换
const toggleIndicator = (indicatorName: string) => {
  if (!chartInstance.value) return;
  
  const isActive = indicators[indicatorName as keyof typeof indicators];
  const isSubIndicator = subChartIndicators.includes(indicatorName);
  
  if (!isActive) {
    // 开启指标
    if (isSubIndicator) {
      // 副图指标数量限制检查
      if (activeSubIndicators.value.length >= maxSubIndicators) {
        const oldestIndicator = activeSubIndicators.value[0];
        console.log(`⚠️ 副图指标已达上限(${maxSubIndicators}个)，自动关闭最早的指标: ${oldestIndicator}`);
        
        // 关闭最早的指标
        removeIndicator(oldestIndicator);
        indicators[oldestIndicator as keyof typeof indicators] = false;
        activeSubIndicators.value.shift(); // 移除第一个
      }
      
      // 添加到激活列表
      activeSubIndicators.value.push(indicatorName);
    }
    
    // 创建指标
    createIndicator(indicatorName);
    indicators[indicatorName as keyof typeof indicators] = true;
    console.log(`✅ 已创建${indicatorName}指标`);
    
  } else {
    // 关闭指标
    removeIndicator(indicatorName);
    indicators[indicatorName as keyof typeof indicators] = false;
    
    // 如果是副图指标，从激活列表中移除
    if (isSubIndicator) {
      const index = activeSubIndicators.value.indexOf(indicatorName);
      if (index > -1) {
        activeSubIndicators.value.splice(index, 1);
      }
    }
    console.log(`❌ 已移除${indicatorName}指标`);
  }
  
  emit('indicatorToggle', indicatorName, !isActive);
  
  if (props.enablePersistence) {
    localStorage.setItem('kline-indicators', JSON.stringify(indicators));
    localStorage.setItem('kline-activeSubIndicators', JSON.stringify(activeSubIndicators.value));
  }
};

// 创建指标
const createIndicator = (indicatorName: string) => {
  if (!chartInstance.value) return;
  
  const config = indicatorConfigs[indicatorName as keyof typeof indicatorConfigs] as any;
  
  try {
    switch (indicatorName) {
      // === 主图指标 ===
      case 'MA':
        chartInstance.value.createIndicator({
          name: 'MA',
          calcParams: config?.periods || [5, 10, 20, 30]
        }, true, { id: 'candle_pane' });
        break;
        
      case 'EMA':
        chartInstance.value.createIndicator({
          name: 'EMA',
          calcParams: config?.periods || [12, 26]
        }, true, { id: 'candle_pane' });
        break;
        
      case 'SMA':
        chartInstance.value.createIndicator({
          name: 'SMA',
          calcParams: [config?.period || 12, config?.multiplier || 2]
        }, true, { id: 'candle_pane' });
        break;
        
      case 'BOLL':
        chartInstance.value.createIndicator({
          name: 'BOLL',
          calcParams: [config?.period || 20, config?.standardDeviation || 2]
        }, true, { id: 'candle_pane' });
        break;
        
      case 'SAR':
        chartInstance.value.createIndicator({
          name: 'SAR',
          calcParams: [config?.startAf || 2, config?.step || 2, config?.maxAf || 20]
        }, true, { id: 'candle_pane' });
        break;
        
      case 'AVP':
        chartInstance.value.createIndicator({
          name: 'AVP'
        }, true, { id: 'candle_pane' });
        break;
        
      case 'BBI':
        chartInstance.value.createIndicator({
          name: 'BBI',
          calcParams: config?.periods || [3, 6, 12, 24]
        }, true, { id: 'candle_pane' });
        break;
        
      case 'VWAP':
        chartInstance.value.createIndicator({
          name: 'VWAP'
        }, true, { id: 'candle_pane' });
        break;
        
      // === 副图指标 ===
      case 'VOL':
        chartInstance.value.createIndicator({
          name: 'VOL',
          calcParams: config?.periods || [5, 10, 20]
        }, false, {
          height: 100,
          minHeight: 50,
          dragEnabled: true
        });
        break;
        
      case 'MACD':
        chartInstance.value.createIndicator({
          name: 'MACD',
          calcParams: [config?.fast || 12, config?.slow || 26, config?.signal || 9]
        }, false, {
          height: 120,
          minHeight: 50,
          dragEnabled: true
        });
        break;
        
      case 'RSI':
        chartInstance.value.createIndicator({
          name: 'RSI',
          calcParams: [config?.period || 14]
        }, false, {
          height: 100,
          minHeight: 50,
          dragEnabled: true
        });
        break;
        
      case 'KDJ':
        chartInstance.value.createIndicator({
          name: 'KDJ',
          calcParams: [config?.kPeriod || 9, config?.dPeriod || 3, config?.jPeriod || 3]
        }, false, {
          height: 100,
          minHeight: 50,
          dragEnabled: true
        });
        break;
        
      case 'WR':
        chartInstance.value.createIndicator({
          name: 'WR',
          calcParams: [config?.period || 14]
        }, false, {
          height: 100,
          minHeight: 50,
          dragEnabled: true
        });
        break;
        
      case 'CCI':
        chartInstance.value.createIndicator({
          name: 'CCI',
          calcParams: [config?.period || 20]
        }, false, {
          height: 100,
          minHeight: 50,
          dragEnabled: true
        });
        break;
        
      case 'DMI':
        chartInstance.value.createIndicator({
          name: 'DMI',
          calcParams: [config?.period || 14]
        }, false, {
          height: 100,
          minHeight: 50,
          dragEnabled: true
        });
        break;
        
      // 其他副图指标使用默认参数
      default:
        if (subChartIndicators.includes(indicatorName)) {
          chartInstance.value.createIndicator({
            name: indicatorName,
            calcParams: config?.period ? [config.period] : []
          }, false, {
            height: 100,
            minHeight: 50,
            dragEnabled: true
          });
        }
        break;
    }
  } catch (error) {
    console.error(`创建指标 ${indicatorName} 失败:`, error);
  }
};

// 移除指标
const removeIndicator = (indicatorName: string) => {
  if (!chartInstance.value) return;
  
  try {
    // 获取所有指标
    const indicators = chartInstance.value.getIndicators();
    console.log('当前所有指标:', indicators);
    
    // 找到要移除的指标
    const targetIndicators = indicators.filter((ind: any) => ind.name === indicatorName);
    console.log(`找到的${indicatorName}指标:`, targetIndicators);
    
    // 移除找到的所有同名指标
    targetIndicators.forEach((ind: any) => {
      chartInstance.value.removeIndicator({ paneId: ind.paneId, name: ind.name });
      console.log(`移除指标: ${ind.name} from pane ${ind.paneId}`);
    });
  } catch (error) {
    console.error(`移除指标 ${indicatorName} 失败:`, error);
  }
};

// 指标类型切换
const switchIndicatorType = (type: 'main' | 'sub') => {
  currentIndicatorType.value = type;
};

// 生成模拟数据
const generateKLineData = () => {
  const data = [];
  const basePrice = props.currentPrice || 43250;
  let currentTime = Date.now() - 365 * 24 * 60 * 60 * 1000;
  
  for (let i = 0; i < 1000; i++) {
    const timestamp = currentTime + i * 24 * 60 * 60 * 1000;
    const open = basePrice + (Math.random() - 0.5) * 1000;
    const volatility = Math.random() * 0.05;
    const high = open * (1 + volatility);
    const low = open * (1 - volatility);
    const close = low + Math.random() * (high - low);
    const volume = Math.random() * 1000000;
    
    data.push({
      timestamp,
      open,
      high,
      low,
      close,
      volume,
      turnover: volume * close
    });
  }
  
  return data;
};

// 初始化图表
const initChart = async () => {
  try {
    loading.value = true;
    error.value = '';
    
    await nextTick();
    
    // 注册自定义指标
    if (getSupportedIndicators().indexOf('VWAP') === -1) {
      registerIndicator(vwap);
    }
    
    // 创建图表
    chartInstance.value = init('kline-chart-container');
    
    // 应用数据
    const data = props.dataSource || generateKLineData();
    chartInstance.value.applyNewData(data);
    
    // 恢复持久化设置
    if (props.enablePersistence) {
      restoreChartSettings();
    }
    
    emit('chartReady', chartInstance.value);
    emit('dataLoad', data);
    
  } catch (err: any) {
    error.value = err.message || '图表初始化失败';
    emit('error', error.value);
    console.error('Chart initialization failed:', err);
  } finally {
    loading.value = false;
  }
};

// 恢复图表设置
const restoreChartSettings = () => {
  try {
    // 恢复周期设置
    const savedPeriod = localStorage.getItem('kline-period');
    if (savedPeriod) {
      selectedPeriod.value = savedPeriod;
    }
    
    // 恢复指标设置
    const savedIndicators = localStorage.getItem('kline-indicators');
    if (savedIndicators) {
      const indicatorsData = JSON.parse(savedIndicators);
      Object.assign(indicators, indicatorsData);
    }
    
    // 恢复副图指标激活列表
    const savedActiveSubIndicators = localStorage.getItem('kline-activeSubIndicators');
    if (savedActiveSubIndicators) {
      activeSubIndicators.value = JSON.parse(savedActiveSubIndicators);
    }
    
    // 延迟恢复指标，确保图表完全初始化
    setTimeout(() => {
      restoreIndicators();
    }, 500);
    
  } catch (err) {
    console.warn('Failed to restore chart settings:', err);
  }
};

// 恢复指标状态(在图表初始化后调用)
const restoreIndicators = () => {
  if (!chartInstance.value) return;
  
  try {
    const activeIndicatorsList = Object.keys(indicators).filter(key => indicators[key as keyof typeof indicators]);
    if (activeIndicatorsList.length > 0) {
      console.log(`🔧 开始恢复 ${activeIndicatorsList.length} 个指标...`);
      
      activeIndicatorsList.forEach(indicatorName => {
        try {
          createIndicator(indicatorName);
          console.log(`✅ 已恢复指标: ${indicatorName}`);
        } catch (error) {
          console.warn(`恢复指标 ${indicatorName} 失败:`, error);
          // 如果恢复失败，重置该指标状态
          indicators[indicatorName as keyof typeof indicators] = false;
        }
      });
      
      console.log('✅ 指标状态恢复完成');
    }
  } catch (error) {
    console.warn('恢复指标状态失败:', error);
  }
};

// 暴露组件方法
const getChartInstance = () => chartInstance.value;

const refreshChart = async () => {
  if (chartInstance.value) {
    const data = props.dataSource || generateKLineData();
    chartInstance.value.applyNewData(data);
    emit('dataLoad', data);
  }
};

const updateData = (data: ChartData[]) => {
  if (chartInstance.value) {
    chartInstance.value.applyNewData(data);
    emit('dataLoad', data);
  }
};

defineExpose<ChartMethods>({
  getChartInstance,
  refreshChart,
  updateData
});

// 生命周期
onMounted(() => {
  initChart();
});

onUnmounted(() => {
  if (chartInstance.value) {
    dispose(chartInstance.value);
  }
});
</script>

<style scoped>
.my-kline-charts {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.kline-chart-card {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  background: var(--card-color);
  border-radius: 8px;
  overflow: hidden;
}

/* 交易对信息头部样式 */
.trading-info-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px 12px 20px;
  border-bottom: 1px solid var(--border-color-2, #3a3a3a);
  gap: 24px;
  background: var(--dark-bg-1, linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%));
  background-size: 100% 100%;
  background-repeat: no-repeat;
}

:global(.dark) .trading-info-header {
  background: linear-gradient(135deg, #1a1a1a 0%, #2d2d2d 100%);
  border-bottom: 1px solid #3a3a3a;
}

:global(.light) .trading-info-header {
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #dee2e6;
}

.symbol-info {
  display: flex;
  align-items: center;
  gap: 12px;
  position: relative;
}

.symbol-name {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-color-1, #ffffff);
  letter-spacing: -0.5px;
  position: relative;
  padding-right: 40px;
}

:global(.dark) .symbol-name {
  color: #ffffff;
}

:global(.light) .symbol-name {
  color: #212529;
}

.symbol-tag {
  position: absolute;
  top: -8px;
  right: -8px;
  background: linear-gradient(135deg, #ff6b35 0%, #f7931e 100%);
  color: #ffffff;
  font-size: 10px;
  font-weight: 600;
  padding: 3px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 2px 4px rgba(255, 107, 53, 0.3);
}

.price-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
}

.current-price {
  display: flex;
  align-items: baseline;
  gap: 6px;
}

.price-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--text-color-1, #ffffff);
  font-family: 'Roboto Mono', monospace;
  letter-spacing: -0.5px;
}

:global(.dark) .price-value {
  color: #ffffff;
}

:global(.light) .price-value {
  color: #212529;
}

.price-currency {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-color-2, #d4d4d8);
  opacity: 0.8;
}

:global(.dark) .price-currency {
  color: #d4d4d8;
}

:global(.light) .price-currency {
  color: #6c757d;
}

.price-change {
  display: flex;
  align-items: center;
  gap: 8px;
}

.change-percent,
.change-value {
  font-size: 14px;
  font-weight: 600;
  font-family: 'Roboto Mono', monospace;
}

.price-up .change-percent,
.price-up .change-value {
  color: #00d4aa;
}

.price-down .change-percent,
.price-down .change-value {
  color: #ff6b7a;
}

.stats-info {
  display: flex;
  align-items: center;
  gap: 20px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.stat-label {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-color-3, #999);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

:global(.dark) .stat-label {
  color: #999;
}

:global(.light) .stat-label {
  color: #6c757d;
}

.stat-value {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-color-2, #d4d4d8);
  font-family: 'Roboto Mono', monospace;
}

:global(.dark) .stat-value {
  color: #d4d4d8;
}

:global(.light) .stat-value {
  color: #495057;
}

/* 时间周期选择器样式 */
.period-tabs {
  background: var(--dark-bg-1, linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%));
  border-bottom: 1px solid var(--border-color-2, #3a3a3a);
  padding: 0;
  margin: 0;
}

:global(.dark) .period-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
  border-bottom: 1px solid #3a3a3a;
}

:global(.light) .period-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #dee2e6;
}

.period-tabs-container {
  display: flex;
  align-items: center;
  overflow-x: auto;
  overflow-y: hidden;
  padding: 8px 16px;
  gap: 4px;
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.period-tabs-container::-webkit-scrollbar {
  display: none;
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

/* 图表容器样式 */
.chart-wrapper {
  flex: 1;
  position: relative;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.chart-container {
  flex: 1;
  width: 100%;
  background: var(--card-color);
  position: relative;
}

.chart-loading,
.chart-error {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  z-index: 10;
}

/* 指标开关tab样式 */
.indicator-tabs {
  background: var(--dark-bg-1, linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%));
  border-top: 1px solid var(--border-color-2, #3a3a3a);
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
}

:global(.dark) .indicator-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
  border-top: 1px solid #3a3a3a;
}

:global(.light) .indicator-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
  border-top: 1px solid #dee2e6;
}

.tab-switcher {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  border-bottom: 1px solid var(--border-color-2, #3a3a3a);
  background: rgba(0, 0, 0, 0.03);
}

:global(.dark) .tab-switcher {
  border-bottom: 1px solid #3a3a3a;
  background: rgba(0, 0, 0, 0.1);
}

:global(.light) .tab-switcher {
  border-bottom: 1px solid #dee2e6;
  background: rgba(0, 0, 0, 0.02);
}

.tab-switch-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  padding: 0 12px;
  margin: 0 2px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  font-size: 11px;
  font-weight: 500;
  color: var(--text-color-3, #999);
  transition: all 0.2s ease;
  user-select: none;
}

.tab-switch-item:hover {
  background: rgba(255, 255, 255, 0.05);
  border-color: rgba(255, 255, 255, 0.1);
}

.tab-switch-item--active {
  background: rgba(33, 150, 243, 0.2);
  border-color: rgba(33, 150, 243, 0.4);
  color: var(--text-color-1, #ffffff);
  font-weight: 600;
}

.indicator-tabs-container {
  display: flex;
  align-items: flex-start;
  min-height: 36px;
  max-height: 72px;
  padding: 6px 12px;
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
  height: 24px;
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
@media (max-width: 1024px) {
  .trading-info-header {
    gap: 20px;
    padding: 12px 16px 8px 16px;
  }
  
  .symbol-name {
    font-size: 20px;
  }
  
  .price-value {
    font-size: 24px;
  }
  
  .stats-info {
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .trading-info-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 12px 8px 12px;
  }
  
  .symbol-name {
    font-size: 20px;
    padding-right: 32px;
  }
  
  .symbol-tag {
    font-size: 9px;
    padding: 2px 5px;
    top: -2px;
    right: -4px;
  }
  
  .price-info,
  .stats-info {
    width: 100%;
  }
  
  .stats-info {
    justify-content: space-between;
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

  .tab-switcher {
    padding: 0 8px;
    height: 28px;
  }

  .tab-switch-item {
    height: 18px;
    padding: 0 8px;
    font-size: 10px;
  }

  .indicator-tabs-container {
    padding: 0 8px;
    height: 32px;
  }

  .indicator-tab {
    min-width: 32px;
    padding: 0 6px;
    height: 20px;
  }

  .indicator-tab-text {
    font-size: 10px;
  }
}
</style>