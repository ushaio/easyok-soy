<!--
  K线图源码演示页面 - 使用MyKLineChart统一组件
  展示完整的K线图功能，包括：
  - 交易所和交易对选择
  - 真实API数据加载
  - 交易对信息展示
  - 时间周期选择和图表操作
  - K线图表核心功能
  - 技术指标管理
  - 智能分页数据加载
  - 状态信息展示
-->
<template>
  <div class="kline-source-demo">
    <!-- 顶部控制面板 -->
    <n-card class="control-panel" :bordered="false">
      <div class="control-row">
        <div class="control-item">
          <n-text class="control-label">交易所：</n-text>
          <n-select
            v-model:value="selectedExchangeCode"
            :options="exchangeOptions"
            placeholder="选择交易所"
            style="width: 120px"
            @update:value="onExchangeChange"
          />
        </div>
        
        <div class="control-item">
          <n-text class="control-label">交易对：</n-text>
          <n-select
            v-model:value="selectedSymbol"
            :options="symbolOptions"
            placeholder="选择交易对"
            style="width: 150px"
            filterable
            @update:value="onSymbolChange"
          />
        </div>
        
        <div class="control-item">
          <n-button
            type="primary"
            :loading="isLoading"
            :disabled="!selectedExchangeCode || !selectedSymbol"
            @click="fetchRealKLineData"
          >
            {{ isLoading ? '加载中...' : '加载API数据' }}
          </n-button>
        </div>
        
        <div class="control-item">
          <n-button
            type="default"
            :loading="isLoading"
            @click="loadLocalKLineData"
          >
            使用本地数据
          </n-button>
        </div>
        
        <div class="control-item">
          <n-text depth="3" style="font-size: 12px">
            数据源：{{ isUsingRealAPI ? '真实API' : '本地JSON' }}
          </n-text>
        </div>
      </div>
    </n-card>

    <!-- MyKLineChart 统一组件 -->
    <MyKLineChart
      ref="myKLineChartRef"
      :trading-pair-info="tradingPairInfo"
      :chart-config="chartConfig"
      :klineData="klineData"
      :width="'100%'"
      :height="chartHeight"
      :show-status-panel="true"
      :enable-persistence="true"
      @chart-ready="onChartReady"
      @chart-error="onChartError"
      @chart-destroyed="onChartDestroyed"
      @data-loaded="onDataLoaded"
      @loading-status="onLoadingStatus"
      @loading-error="onLoadingError"
      @request-more-data="onRequestMoreData"
      @period-changed="onPeriodChanged"
      @chart-type-changed="onChartTypeChanged"
      @indicator-toggled="onIndicatorToggled"
      @success="onSuccess"
      @error="onError"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { NCard, NSelect, NButton, NText, useMessage } from 'naive-ui';
import { version } from '@/components/klinechart-source';
import MyKLineChart from '@/components/myklinecharts/index.vue';
import { getKlineData, convertKlineDataToChartFormat } from '@/api/kline';

// 页面标题
defineOptions({
  name: 'KLineChartSourceDemo'
});

// 消息提示
const message = useMessage();

// ===== 数据状态 =====
// K线数据
const klineData = ref<any[]>([]);
const isLoading = ref(false);
// 从本地存储恢复API使用状态
const isUsingRealAPI = ref(localStorage.getItem('kline-demo-api-mode') === 'true');

// ===== 控制面板状态 =====
// 交易所选择（从本地存储恢复）
const selectedExchangeCode = ref(localStorage.getItem('kline-demo-exchange') || 'okx');
const exchangeOptions = [
  { label: 'OKX', value: 'okx' },
  { label: '币安', value: 'binance' },
  { label: '火币', value: 'huobi' }
];

// 交易对选择（从本地存储恢复）
const selectedSymbol = ref(localStorage.getItem('kline-demo-symbol') || 'BTC-USDT');
const symbolOptions = ref([
  { label: 'BTC-USDT', value: 'BTC-USDT' },
  { label: 'ETH-USDT', value: 'ETH-USDT' },
  { label: 'BNB-USDT', value: 'BNB-USDT' },
  { label: 'ADA-USDT', value: 'ADA-USDT' },
  { label: 'SOL-USDT', value: 'SOL-USDT' },
  { label: 'DOT-USDT', value: 'DOT-USDT' },
  { label: 'AVAX-USDT', value: 'AVAX-USDT' },
  { label: 'MATIC-USDT', value: 'MATIC-USDT' }
]);

// ===== 响应式数据 =====
const myKLineChartRef = ref<any>(null);

// 动态高度计算 - 考虑StatusPanel的空间
const windowHeight = ref(typeof window !== 'undefined' ? window.innerHeight : 600);

const chartHeight = computed(() => {
  // 基础高度：视窗高度减去页面padding(40px)和控制面板高度(70px)
  const baseHeight = windowHeight.value - 40 - 70;
  // StatusPanel优化后约占用80px高度（包括margins）
  return `${Math.max(baseHeight - 80, 400)}px`; // 确保最小400px
});

// 监听窗口大小变化
const updateWindowHeight = () => {
  windowHeight.value = window.innerHeight;
};

onMounted(() => {
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', updateWindowHeight);
    updateWindowHeight(); // 初始化设置

    console.log('🚀 页面初始化，检查用户配置：', {
      isUsingRealAPI: isUsingRealAPI.value,
      selectedExchangeCode: selectedExchangeCode.value,
      selectedSymbol: selectedSymbol.value
    });

    // 根据用户上次的选择决定初始数据源
    if (isUsingRealAPI.value && selectedExchangeCode.value && selectedSymbol.value) {
      console.log('🚀 恢复API模式，自动获取真实数据');
      fetchRealKLineData();
    } else if (isUsingRealAPI.value) {
      console.log('🚀 API模式，但缺少交易所或交易对配置，等待用户选择');
      // 保持API模式，等待用户配置交易所和交易对
      // 不加载任何数据，显示空图表
    } else {
      console.log('🚀 本地数据模式，手动加载');
      // 只在明确是本地数据模式时才加载
      loadKLineData(chartConfig.value.initialPeriod);
    }
  }
});

onUnmounted(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('resize', updateWindowHeight);
  }
});

// 图表配置（封装为对象）
const chartConfig = ref({
  initialPeriod: '1d',
  initialChartType: 'candle_solid',
  showGrid: true,
  showCrosshair: true
});

// 交易对信息（从API数据动态计算）
const tradingPairInfo = ref({
  symbol: 'BTC-USDT',
  currentPrice: 0,
  priceChange: 0,
  priceChangePercent: 0,
  high24h: 0,
  low24h: 0,
  volume24h: 0
});

// ===== 控制面板事件处理 =====

// 交易所变化事件
const onExchangeChange = (exchangeCode: string) => {
  console.log('📈 交易所选择变化:', exchangeCode);
  selectedExchangeCode.value = exchangeCode;
  
  // 保存到本地存储
  localStorage.setItem('kline-demo-exchange', exchangeCode);
  
  // 交易所变化时可以更新可用的交易对列表（根据需要）
};

// 交易对变化事件
const onSymbolChange = (symbol: string) => {
  console.log('💱 交易对选择变化:', symbol);
  selectedSymbol.value = symbol;
  
  // 保存到本地存储
  localStorage.setItem('kline-demo-symbol', symbol);
  
  // 更新交易对信息对象
  tradingPairInfo.value.symbol = symbol;
};

// 获取真实K线数据
const fetchRealKLineData = async () => {
  if (!selectedExchangeCode.value || !selectedSymbol.value) {
    console.warn('⚠️ 请选择交易所和交易对');
    message.warning('请先选择交易所和交易对');
    return;
  }

  try {
    isLoading.value = true;
    isUsingRealAPI.value = true;
    
    // 保存API模式状态到本地存储
    localStorage.setItem('kline-demo-api-mode', 'true');
    
    // 使用组件当前的时间周期
    const currentPeriod = myKLineChartRef.value?.getCurrentPeriod() || chartConfig.value.initialPeriod;
    
    console.log('📡 开始获取真实K线数据...', {
      exchange: selectedExchangeCode.value,
      symbol: selectedSymbol.value,
      timeframe: currentPeriod
    });

    const response = await getKlineData({
      exchange: selectedExchangeCode.value,
      symbol: selectedSymbol.value,
      timeframe: currentPeriod,
      limit: 300
    });

    if (response && response.data && Array.isArray(response.data)) {
      // 转换为图表格式
      const chartData = convertKlineDataToChartFormat(response.data);
      klineData.value = chartData;
      
      // 更新交易对信息（基于真实数据计算）
      if (chartData.length > 0) {
        const latestData = chartData[chartData.length - 1];
        const prevData = chartData[chartData.length - 2];
        
        tradingPairInfo.value = {
          symbol: selectedSymbol.value,
          currentPrice: latestData.close,
          priceChange: prevData ? latestData.close - prevData.close : 0,
          priceChangePercent: prevData ? ((latestData.close - prevData.close) / prevData.close) * 100 : 0,
          high24h: Math.max(...chartData.slice(-24).map(d => d.high)),
          low24h: Math.min(...chartData.slice(-24).map(d => d.low)),
          volume24h: chartData.slice(-24).reduce((sum, d) => sum + (d.volume || 0), 0)
        };
      }

      console.log('✅ 真实K线数据加载完成:', {
        数据量: chartData.length,
        最新价格: tradingPairInfo.value.currentPrice,
        涨跌幅: tradingPairInfo.value.priceChangePercent.toFixed(2) + '%'
      });
    } else {
      console.error('❌ API返回数据格式错误:', response);
      message.error('API返回数据格式错误，请检查接口配置');
    }
  } catch (error) {
    console.error('❌ 获取真实K线数据失败:', error);
    
    // 显示友好的错误提示
    const errorMessage = error instanceof Error ? error.message : '未知错误';
    message.error(`获取API数据失败: ${errorMessage}`);
    
    // 保持API模式状态，不降级到本地数据
    // 用户可以手动重试或切换到其他交易所/交易对
  } finally {
    isLoading.value = false;
  }
};

// 手动加载本地数据
const loadLocalKLineData = async () => {
  console.log('📁 用户手动选择本地数据模式');
  const currentPeriod = myKLineChartRef.value?.getCurrentPeriod() || chartConfig.value.initialPeriod;
  await loadKLineData(currentPeriod);
};

// ===== 数据加载功能 =====

// 根据周期获取数据源URL
const getDataSourceUrl = (period: string) => {
  // 根据时间周期选择数据源
  if (period === '1m') {
    return '/src/views/demo/klinechartsource/klinedata-1min.json';
  } else if (['1d', '1w', '1M'].includes(period)) {
    return '/src/views/demo/klinechartsource/klinedata.json';
  } else {
    // 其他周期使用日线数据
    console.warn(`⚠️ 周期 ${period} 暂无对应粒度数据，使用日线数据替代`);
    return '/src/views/demo/klinechartsource/klinedata.json';
  }
};

//加载K线数据（本地JSON数据）
const loadKLineData = async (period: string = '1d') => {
  try {
    isLoading.value = true;
    isUsingRealAPI.value = false; // 标记为本地数据
    
    // 保存本地数据模式状态到本地存储
    localStorage.setItem('kline-demo-api-mode', 'false');
    console.log('📡 开始加载本地K线数据...', period);

    const dataUrl = getDataSourceUrl(period);
    console.log(`📊 根据周期 ${period} 选择数据源: ${dataUrl}`);

    const response = await fetch(dataUrl);
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    klineData.value = data.sort((a: any, b: any) => a.timestamp - b.timestamp);

    // 基于本地数据计算交易对信息
    if (klineData.value.length > 0) {
      const latestData = klineData.value[klineData.value.length - 1];
      const prevData = klineData.value[klineData.value.length - 2];
      
      tradingPairInfo.value = {
        symbol: selectedSymbol.value,
        currentPrice: latestData.close,
        priceChange: prevData ? latestData.close - prevData.close : 0,
        priceChangePercent: prevData ? ((latestData.close - prevData.close) / prevData.close) * 100 : 0,
        high24h: Math.max(...klineData.value.slice(-24).map(d => d.high)),
        low24h: Math.min(...klineData.value.slice(-24).map(d => d.low)),
        volume24h: klineData.value.slice(-24).reduce((sum, d) => sum + (d.volume || 0), 0)
      };
    }

    console.log('✅ K线数据加载完成:', {
      周期: period,
      数据源: dataUrl,
      数据量: klineData.value.length,
      最新价格: tradingPairInfo.value.currentPrice,
      涨跌幅: tradingPairInfo.value.priceChangePercent.toFixed(2) + '%',
      时间范围: {
        开始: new Date(klineData.value[0]?.timestamp).toLocaleString(),
        结束: new Date(klineData.value[klineData.value.length - 1]?.timestamp).toLocaleString()
      }
    });
  } catch (error) {
    console.error('❌ K线数据加载失败:', error);
    klineData.value = [];
  } finally {
    isLoading.value = false;
  }
};

// 处理更多数据请求（由SmartPaginationLoader组件发起）
const onRequestMoreData = async (params: { 
  symbol: string; 
  period: string; 
  exchange: string;
  type: string;
  before?: string; 
  after?: string;
  limit?: number; 
}) => {
  console.log('📊 收到分页数据请求:', params);
  
  if (isUsingRealAPI.value && params.exchange) {
    // 使用真实API获取分页数据
    try {
      console.log(`📡 通过API获取${params.type}数据...`, {
        exchange: params.exchange,
        symbol: params.symbol,
        timeframe: params.period,
        after: params.after,
        before: params.before,
        limit: params.limit
      });

      // 调用API获取K线数据
      const response = await getKlineData({
        exchange: params.exchange,
        symbol: params.symbol,
        timeframe: params.period,
        after: params.after,
        before: params.before,
        limit: params.limit || 100,
        forceRefresh: false
      });

      if (response.data && response.data.length > 0) {
        console.log(`✅ API返回${params.type}数据: ${response.data.length}条`);
        
        // 转换数据格式
        const chartData = convertKlineDataToChartFormat(response.data);
        
        // 根据请求类型调用对应的方法
        const chartRef = myKLineChartRef.value;
        if (chartRef && chartRef.smartLoaderRef) {
          const smartLoader = chartRef.smartLoaderRef();
          if (smartLoader) {
            switch (params.type) {
              case 'init':
                smartLoader.setKLineData(chartData, 'init');
                break;
              case 'forward':
                smartLoader.appendHistoryData(chartData);
                break;
              case 'backward':
                smartLoader.appendLatestData(chartData);
                break;
            }
          }
        }
      } else {
        console.log(`⚠️ API返回空${params.type}数据`);
      }
    } catch (error) {
      console.error(`❌ 获取API ${params.type}数据失败:`, error);
      message.error(`获取${params.type}数据失败: ${error instanceof Error ? error.message : '未知错误'}`);
    }
  } else {
    // 如果没有启用真实API，不执行任何操作
    console.log('📊 非API模式，忽略分页数据请求');
  }
};

// 图表事件
const onChartReady = (chartInstance: any) => {
  console.log('📈 K线图表组件就绪', chartInstance);
};

const onChartError = (error: string) => {
  console.error('📉 K线图表出错:', error);
};

const onChartDestroyed = () => {
  console.log('🗑️ K线图表已销毁');
};

// 数据事件
const onDataLoaded = (data: any[]) => {
  console.log('📊 数据加载完成:', data.length);
};

const onLoadingStatus = (status: string) => {
  console.log('⏳ 加载状态:', status);
};

const onLoadingError = (error: string) => {
  console.error('❌ 数据加载错误:', error);
};

// 交互事件
const onPeriodChanged = async (period: string) => {
  console.log('📅 时间周期变化:', period);
  
  // 只在真实API模式下主动重新获取数据
  // 本地数据模式下，SmartPaginationLoader会自动处理周期切换
  if (isUsingRealAPI.value && selectedExchangeCode.value && selectedSymbol.value) {
    // 使用真实API重新获取当前周期数据
    try {
      isLoading.value = true;
      console.log('🔄 周期切换，重新获取API数据...');
      
      const response = await getKlineData({
        exchange: selectedExchangeCode.value,
        symbol: selectedSymbol.value,
        timeframe: period,
        limit: 300
      });

      if (response && response.data && Array.isArray(response.data)) {
        const chartData = convertKlineDataToChartFormat(response.data);
        klineData.value = chartData;
        console.log(`✅ 周期切换完成，加载了 ${chartData.length} 条数据`);
      }
    } catch (error) {
      console.error('❌ 周期切换时获取数据失败:', error);
    } finally {
      isLoading.value = false;
    }
  } else {
    // 本地数据模式：重新加载对应周期的本地数据
    console.log('🔄 本地数据模式，重新加载周期数据...');
    await loadKLineData(period);
  }
};

const onChartTypeChanged = (type: string) => {
  console.log('🎨 图表类型变化:', type);
  // 仅记录日志，不需要维护状态
};

const onIndicatorToggled = (indicatorName: string, enabled: boolean) => {
  console.log('📊 指标切换:', indicatorName, enabled);
  // 不再需要更新indicators状态，由子组件管理
};

// 状态事件
const onSuccess = (message: string) => {
  console.log('✅ 成功:', message);
};

const onError = (error: string) => {
  console.error('❌ 错误:', error);
};

// ===== 对外暴露的方法（供调试使用） =====
defineExpose({
  // MyKLineChart组件实例
  getMyKLineChart: () => myKLineChartRef.value,

  // 获取图表实例
  getChartInstance: () => myKLineChartRef.value?.getChartInstance(),

  // 获取加载统计
  getLoadingStats: () => myKLineChartRef.value?.getLoadingStats(),

  // 图表操作
  changeChartType: (type: string) => myKLineChartRef.value?.changeChartType(type),
  changePeriod: (period: string) => myKLineChartRef.value?.changePeriod(period),
  resetZoom: () => myKLineChartRef.value?.resetZoom(),
  exportChart: () => myKLineChartRef.value?.exportChart(),

  // 当前状态
  getCurrentPeriod: () => myKLineChartRef.value?.getCurrentPeriod(),
  getCurrentChartType: () => myKLineChartRef.value?.getCurrentChartType()
});

// 在控制台输出一些调试信息
console.log('🚀 K线图源码演示页面已加载');
console.log('📊 klinecharts版本:', version);
console.log('🔧 数据由业务页面提供，组件不再内置数据源');
</script>

<style scoped>
/* 控制面板样式 */
.control-panel {
  margin-bottom: 16px;
  background: var(--n-color);
  border-radius: 8px;
}

.control-row {
  display: flex;
  align-items: center;
  gap: 20px;
  flex-wrap: wrap;
}

.control-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.control-label {
  font-size: 14px;
  color: var(--n-text-color);
  white-space: nowrap;
}

/* 页面主容器 */
.kline-source-demo {
  padding: 20px;
  height: 100vh;
  background: var(--bg-color, #f5f5f5);
  display: flex;
  flex-direction: column;
  overflow: hidden; /* 防止页面滚动 */
}

/* 暗色主题适配 */
:global(.dark) .kline-source-demo {
  background: #1a1a1a;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .kline-source-demo {
    padding: 10px;
  }

  /* 移动端适配高度计算 */
  .kline-source-demo :deep(.my-kline-chart) {
    min-height: calc(100vh - 20px);
  }
}
</style>
