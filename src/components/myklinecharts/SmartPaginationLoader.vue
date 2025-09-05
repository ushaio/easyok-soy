<!--
  智能分页数据加载器组件
  功能：
  - 智能分页数据加载逻辑
  - 前后加载（历史数据/最新数据）
  - 预加载机制
  - 数据源切换（1分钟、日线等）
  - 加载状态管理
-->
<template>
  <!-- 逻辑服务组件，使用不可见的空div -->
  <div style="display: none;"></div>
</template>

<script setup lang="ts">
import { ref, computed, onUnmounted, watch, nextTick } from 'vue';

// 定义组件名
defineOptions({
  name: 'SmartPaginationLoader'
});

// 定义Props接口
interface Props {
  chartInstance?: any;
  period?: string;
  klineData?: any[]; // 由业务页面提供的K线数据
  symbol?: string; // 交易对符号
}

// 定义Props默认值
const props = withDefaults(defineProps<Props>(), {
  period: '1d',
  klineData: () => [],
  symbol: 'BTC-USDT'
});

// 定义Events
const emit = defineEmits<{
  'loading-status': [status: string];
  'loading-info': [info: any];
  'data-loaded': [data: any[]];
  'loading-error': [error: string];
  // 数据请求事件
  'request-more-data': [params: { symbol: string; period: string; before?: number; limit?: number; }];
}>();

// 智能分页加载器类（优化版：继续请求接口分页）
class SmartPaginationLoader {
  private currentData: any[] = []        // 当前加载的数据
  private loadingType: string | null = null  // 当前正在加载的类型
  private chartInstance: any = null      // 图表实例引用
  private lastRequestTime = 0            // 上次请求时间戳
  private pendingRequest: any = null     // 待处理的请求
  private symbol: string = 'BTC-USDT'   // 当前交易对
  private currentPeriod: string = '1d'   // 当前周期
  private exchange: string = 'okx'       // 当前交易所
  private hasMoreForward = true          // 是否还有历史数据
  private hasMoreBackward = false        // 是否还有最新数据

  constructor(chartInstance: any) {
    this.chartInstance = chartInstance;
  }
  private readonly INIT_LOAD_SIZE = 200       // 初始加载数量
  private readonly FORWARD_LOAD_SIZE = 100    // 向前（历史）加载数量
  private readonly BACKWARD_LOAD_SIZE = 50    // 向后（最新）加载数量
  private readonly REQUEST_DEBOUNCE_TIME = 300 // 请求防抖时间（毫秒）

  // 设置交易所信息
  setExchangeInfo(exchange: string) {
    this.exchange = exchange;
    console.log(`📊 设置交易所: ${exchange}`);
  }

  // 重置加载器状态（在切换数据源时调用）
  resetLoaderState() {
    this.currentData = []
    this.loadingType = null
    this.pendingRequest = null
    this.hasMoreForward = true
    this.hasMoreBackward = false
    console.log('🔄 加载器状态已重置')
  }

  // 初始化数据（优化版：继续请求接口）
  async initialize(period: string = '1d', symbol: string = 'BTC-USDT', exchange: string = 'okx') {
    this.currentPeriod = period;
    this.symbol = symbol;
    this.exchange = exchange;
    
    console.log(`🌐 智能分页加载器初始化: ${exchange} - ${symbol} - ${period}`);
    
    // 重置加载器状态
    this.resetLoaderState();
    
    return true;
  }


  // DataLoader接口实现（混合模式：本地数据 + API分页）
  getBars = (params: any) => {
    const { type, timestamp, callback } = params;

    console.log(`📊 收到${type}类型的数据请求, timestamp=${timestamp}, 当前数据量=${this.currentData.length}`);
    
    // 如果是初始加载且已有本地数据，直接返回
    if (type === 'init' && this.currentData.length > 0) {
      console.log('📊 使用本地数据进行初始加载');
      const hasMore = {
        forward: true,  // 假设还有更早的历史数据
        backward: false // 本地数据通常是静态的
      };
      callback(this.currentData, hasMore);
      return;
    }
    
    // 如果是分页请求但没有本地数据，直接返回空
    if ((type === 'forward' || type === 'backward') && this.currentData.length === 0) {
      console.log('⚠️ 无本地数据，无法进行分页');
      callback([], { forward: false, backward: false });
      return;
    }
    
    // 处理并发请求的策略
    if (this.loadingType !== null) {
      // 对于forward和backward请求，如果正在处理相同类型，则保存为待处理
      if (this.loadingType === type && (type === 'forward' || type === 'backward')) {
        this.pendingRequest = params; // 保存最新的请求
        console.log(`⏳ ${type}请求被缓存，等待当前请求完成`);
        return;
      }

      // 其他情况的重复init请求，忽略
      if (type === 'init') {
        console.log(`⚠️ 忽略重复的${type}请求`);
        return;
      }
    }

    // 防抖检查
    const now = Date.now();
    if (now - this.lastRequestTime < this.REQUEST_DEBOUNCE_TIME) {
      console.log(`🚫 ${type}请求被防抖限制`);
      return;
    }
    
    this.lastRequestTime = now;
    this.loadingType = type;
    
    // 根据类型发起不同的请求
    this.handleRequest(type, timestamp, callback);
  }

  // 处理请求逻辑（继续请求接口分页）
  private handleRequest(type: string, timestamp: number | null, callback: Function) {
    const requestParams: any = {
      symbol: this.symbol,
      period: this.currentPeriod,
      exchange: this.exchange,
      type: type
    };
    
    // 根据类型组装不同的参数
    switch (type) {
      case 'init':
        requestParams.limit = this.INIT_LOAD_SIZE;
        console.log('🚀 发起初始数据请求...');
        break;
        
      case 'forward':
        // 获取更早的历史数据：使用当前最早数据的时间戳
        if (this.currentData.length > 0) {
          const earliestData = this.currentData[0];
          if (this.exchange.toLowerCase() === 'okx') {
            // OKX: after参数表示获取此时间戳之前的数据
            requestParams.after = String(earliestData.timestamp);
          } else {
            requestParams.before = earliestData.timestamp;
          }
        }
        requestParams.limit = this.FORWARD_LOAD_SIZE;
        console.log('📈 发起历史数据请求...', requestParams.after || requestParams.before);
        break;
        
      case 'backward':
        // 获取更新的数据：使用当前最新数据的时间戳
        if (this.currentData.length > 0) {
          const latestData = this.currentData[this.currentData.length - 1];
          if (this.exchange.toLowerCase() === 'okx') {
            // OKX: before参数表示获取此时间戳之后的数据
            requestParams.before = String(latestData.timestamp);
          } else {
            requestParams.after = latestData.timestamp;
          }
        }
        requestParams.limit = this.BACKWARD_LOAD_SIZE;
        console.log('📊 发起最新数据请求...', requestParams.before || requestParams.after);
        break;
    }
    
    // 发起请求
    emit('request-more-data', requestParams);
    
    // 暂时返回空数据，等待外部数据回调
    const hasMore = {
      forward: this.hasMoreForward,
      backward: this.hasMoreBackward
    };
    
    callback([], hasMore);
    
    // 处理请求完成后的清理工作
    setTimeout(() => {
      this.loadingType = null;
      
      // 处理待处理的请求
      if (this.pendingRequest) {
        const pending = this.pendingRequest;
        this.pendingRequest = null;
        console.log(`🔄 处理待处理的${pending.type}请求`);
        // 延迟执行避免过快
        setTimeout(() => {
          this.getBars(pending);
        }, 100);
      }
    }, 500); // 给接口请求一些时间
  }

  // 设置当前数据（接收外部接口数据）
  setCurrentData(data: any[], type: string = 'init') {
    console.log(`📊 设置${type}数据: ${data.length}条`);
    
    switch (type) {
      case 'init':
        this.currentData = [...data];
        // 避免在周期切换时过度刷新图表
        if (this.chartInstance && this.currentData.length > 0) {
          console.log('🔄 同步更新图表数据');
          this.chartInstance.resetData();
          // 注意：resetData后，数据会通过DataLoader的getBars方法重新获取
        }
        break;
      case 'forward':
        // 历史数据追加到前面
        this.currentData = [...data, ...this.currentData];
        break;
      case 'backward':
        // 最新数据追加到后面
        this.currentData = [...this.currentData, ...data];
        break;
    }
    
    // 发送数据更新事件
    emit('data-loaded', this.currentData);
    emit('loading-status', `数据加载完成: ${this.currentData.length}条`);
    
    // 更新数据加载信息
    const loadingInfo = {
      totalData: this.currentData.length,
      currentlyLoaded: this.currentData.length,
      lastLoadType: type,
      lastLoadTime: new Date().toLocaleTimeString()
    };
    emit('loading-info', loadingInfo);
  }

  // 追加历史数据
  appendHistoryData(data: any[]) {
    if (data && data.length > 0) {
      this.setCurrentData(data, 'forward');
      this.hasMoreForward = data.length >= this.FORWARD_LOAD_SIZE; // 如果返回数据少于请求量，说明没有更多数据
    } else {
      this.hasMoreForward = false;
    }
  }

  // 追加最新数据
  appendLatestData(data: any[]) {
    if (data && data.length > 0) {
      this.setCurrentData(data, 'backward');
      this.hasMoreBackward = data.length >= this.BACKWARD_LOAD_SIZE; // 如果返回数据少于请求量，说明没有更多数据
    } else {
      this.hasMoreBackward = false;
    }
  }

  // 获取加载统计信息（优化版：接口分页）
  getLoadingStats() {
    return {
      当前数据量: this.currentData.length,
      交易所: this.exchange,
      交易对: this.symbol,
      时间周期: this.currentPeriod,
      历史数据可用: this.hasMoreForward,
      最新数据可用: this.hasMoreBackward,
      加载状态: this.loadingType || '空闲'
    };
  }
}

// 加载器实例
const loaderInstance = ref<SmartPaginationLoader | null>(null);

// 创建加载器实例
const createLoader = (chartInstance: any) => {
  if (chartInstance) {
    loaderInstance.value = new SmartPaginationLoader(chartInstance);
    return loaderInstance.value;
  }
  return null;
};

// 初始化加载器
const initializeLoader = async (period: string = '1d', symbol: string = 'BTC-USDT', exchange: string = 'okx') => {
  if (!loaderInstance.value) {
    emit('loading-error', '加载器未初始化');
    return false;
  }
  return await loaderInstance.value.initialize(period, symbol, exchange);
};

// 重置加载器状态
const resetLoader = () => {
  if (loaderInstance.value) {
    loaderInstance.value.resetLoaderState();
  }
};

// 获取加载统计信息
const getLoadingStats = () => {
  if (loaderInstance.value) {
    return loaderInstance.value.getLoadingStats();
  }
  return null;
};

// 获取DataLoader实例
const getDataLoader = () => {
  return loaderInstance.value;
};

// 设置K线数据（由业务页面调用）
const setKLineData = (data: any[], type: string = 'init') => {
  if (loaderInstance.value) {
    loaderInstance.value.setCurrentData(data, type);
  }
};

// 自动初始化功能
const autoInitialize = async () => {
  if (props.chartInstance && props.period) {
    console.log('🚀 SmartPaginationLoader 自动初始化开始...');
    try {
      // 等待一个tick确保图表完全准备好
      await nextTick();
      
      // 创建加载器实例
      const loader = createLoader(props.chartInstance);
      if (!loader) {
        throw new Error('创建加载器实例失败');
      }
      
      // 初始化加载器（不加载数据）
      const initSuccess = await initializeLoader(props.period, props.symbol || 'BTC-USDT');
      if (!initSuccess) {
        throw new Error('初始化加载器失败');
      }
      
      // 设置数据加载器到图表
      props.chartInstance.setDataLoader(loader);
      
      // 如果有初始K线数据，直接设置
      if (props.klineData && props.klineData.length > 0) {
        loader.setCurrentData(props.klineData, 'init');
      }
      
      console.log('✅ SmartPaginationLoader 自动初始化完成');
      emit('loading-status', '智能分页加载器自动初始化完成');
      
    } catch (err) {
      console.error('❌ SmartPaginationLoader 自动初始化失败:', err);
      emit('loading-error', `自动初始化失败: ${err}`);
    }
  }
};

// 监听K线数据变化，自动设置数据
watch(() => props.klineData, (newKLineData) => {
  if (newKLineData && Array.isArray(newKLineData) && newKLineData.length > 0 && loaderInstance.value) {
    console.log('📊 检测到K线数据更新:', newKLineData.length, '条记录');
    loaderInstance.value.setCurrentData(newKLineData, 'init');
  }
}, { deep: true, immediate: true });

// 监听chartInstance变化，自动初始化
watch(() => props.chartInstance, async (newChartInstance) => {
  if (newChartInstance) {
    // 延迟一下确保图表完全就绪
    setTimeout(() => {
      autoInitialize();
    }, 300);
  }
}, { immediate: false });

// 监听period变化，重新初始化
watch(() => props.period, async (newPeriod, oldPeriod) => {
  if (props.chartInstance && newPeriod && loaderInstance.value && newPeriod !== oldPeriod) {
    console.log(`🔄 时间周期变化: ${oldPeriod} → ${newPeriod}`);
    
    // 平滑切换：只重置数据状态，不重新初始化整个加载器
    if (loaderInstance.value) {
      loaderInstance.value.resetLoaderState();
      loaderInstance.value.currentPeriod = newPeriod;
    }
    
    // 延迟一下，让图表先完成period设置
    await nextTick();
    
    // 如果当前没有数据或者切换到新周期，触发数据重新加载
    if (!loaderInstance.value.currentData || loaderInstance.value.currentData.length === 0) {
      console.log('🚀 触发新周期数据加载');
      if (props.chartInstance) {
        props.chartInstance.resetData();
      }
    }
  }
}, { immediate: false });

// 暴露方法给父组件
defineExpose({
  createLoader,
  initializeLoader,
  resetLoader,
  getLoadingStats,
  getDataLoader,
  setKLineData, // 设置K线数据方法
  appendHistoryData: (data: any[]) => loaderInstance.value?.appendHistoryData(data), // 追加历史数据
  appendLatestData: (data: any[]) => loaderInstance.value?.appendLatestData(data), // 追加最新数据
  setExchangeInfo: (exchange: string) => loaderInstance.value?.setExchangeInfo(exchange), // 设置交易所
  loaderInstance: computed(() => loaderInstance.value),
  autoInitialize
});

// 组件销毁时清理
onUnmounted(() => {
  if (loaderInstance.value) {
    loaderInstance.value.resetLoaderState();
  }
});
</script>

<style scoped>
/* 此组件主要提供逻辑服务，无需样式 */
</style>
