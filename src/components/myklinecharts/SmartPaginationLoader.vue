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

// 智能分页加载器类（简化版，由业务页面提供数据）
class SmartPaginationLoader {
  private allData: any[] = []            // 完整数据集
  private loadedData: any[] = []         // 已加载到图表的数据
  private currentStartIndex = 0          // 当前加载的起始索引
  private currentEndIndex = 0            // 当前加载的结束索引
  private loadingType: string | null = null  // 当前正在加载的类型
  private chartInstance: any = null      // 图表实例引用
  private lastRequestTime = 0            // 上次请求时间戳
  private pendingRequest: any = null     // 待处理的请求
  private preloadedForward: any[] = []   // 预加载的历史数据
  private preloadedBackward: any[] = []  // 预加载的最新数据
  private isPreloading = false           // 是否正在预加载
  private symbol: string = 'BTC-USDT'   // 当前交易对
  private currentPeriod: string = '1d'   // 当前周期

  constructor(chartInstance: any) {
    this.chartInstance = chartInstance;
  }
  private readonly INIT_LOAD_SIZE = 200       // 初始加载数量
  private readonly FORWARD_LOAD_SIZE = 100    // 向前（历史）加载数量
  private readonly BACKWARD_LOAD_SIZE = 50    // 向后（最新）加载数量
  private readonly PRELOAD_TRIGGER_DISTANCE = 50  // 距离边界多少条数据时触发预加载
  private readonly PRELOAD_SIZE = 100         // 预加载数量

  // 设置K线数据（由业务页面提供）
  setKLineData(data: any[]) {
    if (Array.isArray(data) && data.length > 0) {
      console.log('📊 设置K线数据:', data.length, '条记录');
      this.allData = [...data].sort((a, b) => a.timestamp - b.timestamp);
      // 数据设置后，自动初始加载
      this.handleInitLoad();
    }
  }

  // 处理初始加载（简化版）
  private handleInitLoad() {
    if (this.allData.length === 0) return;
    
    const totalCount = this.allData.length;
    const loadSize = Math.min(this.INIT_LOAD_SIZE, totalCount);

    // 从最新数据开始加载
    this.currentStartIndex = Math.max(0, totalCount - loadSize);
    this.currentEndIndex = totalCount;

    this.loadedData = this.allData.slice(this.currentStartIndex, this.currentEndIndex);

    console.log(`✅ 初始加载完成: ${this.loadedData.length}条数据`);

    // 通知图表更新数据
    if (this.chartInstance && this.chartInstance.applyNewData) {
      this.chartInstance.applyNewData(this.loadedData);
    }
  }

  // 重置加载器状态（在切换数据源时调用）
  resetLoaderState() {
    this.loadedData = []
    this.currentStartIndex = 0
    this.currentEndIndex = 0
    this.loadingType = null
    this.pendingRequest = null
    this.preloadedForward = []
    this.preloadedBackward = []
    this.isPreloading = false
    console.log('🔄 加载器状态已重置')
  }

  // 初始化数据（简化版，不加载内部数据）
  async initialize(period: string = '1d', symbol: string = 'BTC-USDT') {
    this.currentPeriod = period;
    this.symbol = symbol;
    
    console.log('🌐 等待业务页面提供K线数据...');
    
    // 重置加载器状态
    this.resetLoaderState();
    
    // 设置可视范围监听，用于预加载
    this.setupVisibleRangeListener();
    
    return true;
  }

  // 设置可视范围监听器（用于预加载）
  private setupVisibleRangeListener() {
    if (!this.chartInstance) return

    this.chartInstance.subscribeAction('onVisibleRangeChange', (range: any) => {
      if (!range || this.isPreloading || this.loadingType !== null) return

      const { from, to } = range
      const currentLoadedCount = this.currentEndIndex - this.currentStartIndex

      // 检查是否接近左边界（历史数据），触发预加载
      if (from < this.PRELOAD_TRIGGER_DISTANCE && this.currentStartIndex > 0) {
        this.preloadForward()
      }

      // 检查是否接近右边界（最新数据），触发预加载
      if (currentLoadedCount - to < this.PRELOAD_TRIGGER_DISTANCE && this.currentEndIndex < this.allData.length) {
        this.preloadBackward()
      }
    })
  }

  // 预加载历史数据
  private preloadForward() {
    if (this.preloadedForward.length > 0 || this.currentStartIndex <= 0) return

    this.isPreloading = true
    const preloadSize = Math.min(this.PRELOAD_SIZE, this.currentStartIndex)
    const preloadStartIndex = this.currentStartIndex - preloadSize

    // 异步预加载
    setTimeout(() => {
      this.preloadedForward = this.allData.slice(preloadStartIndex, this.currentStartIndex)
      console.log(`📦 预加载${this.preloadedForward.length}条历史数据`)
      this.isPreloading = false
    }, 100)
  }

  // 预加载最新数据
  private preloadBackward() {
    if (this.preloadedBackward.length > 0 || this.currentEndIndex >= this.allData.length) return

    this.isPreloading = true
    const remainingCount = this.allData.length - this.currentEndIndex
    const preloadSize = Math.min(this.PRELOAD_SIZE, remainingCount)
    const preloadEndIndex = this.currentEndIndex + preloadSize

    // 异步预加载
    setTimeout(() => {
      this.preloadedBackward = this.allData.slice(this.currentEndIndex, preloadEndIndex)
      console.log(`📦 预加载${this.preloadedBackward.length}条最新数据`)
      this.isPreloading = false
    }, 100)
  }

  // DataLoader接口实现（简化版）
  getBars = (params: any) => {
    const { type, timestamp, callback } = params;

    if (this.allData.length === 0) {
      // 如果没有数据，请求业务页面提供数据
      if (type === 'init') {
        console.log('📊 请求业务页面提供K线数据...');
        emit('request-more-data', {
          symbol: this.symbol,
          period: this.currentPeriod,
          limit: this.INIT_LOAD_SIZE
        });
      }
      callback([], { forward: false, backward: false });
      return;
    }

    // 如果有数据，按照原有逻辑处理
    this.getInternalBars(params);
  }

  // 内部数据处理逻辑（保留原有分页功能）
  private getInternalBars = (params: any) => {
    const { type, timestamp, callback } = params

    // 处理并发请求的策略
    if (this.loadingType !== null) {
      // 对于forward和backward请求，如果正在处理相同类型，则保存为待处理
      if (this.loadingType === type && (type === 'forward' || type === 'backward')) {
        this.pendingRequest = params // 保存最新的请求
        return
      }

      // 如果是init请求正在进行，但又来了forward/backward请求
      if (this.loadingType === 'init' && (type === 'forward' || type === 'backward')) {
        this.pendingRequest = params // 保存请求
        return
      }

      // 其他情况的重复init请求，忽略
      if (type === 'init') {
        return
      }
    }

    // 检查是否有预加载的数据可以立即使用
    const hasPreloadedData =
      (type === 'forward' && this.preloadedForward.length > 0) ||
      (type === 'backward' && this.preloadedBackward.length > 0)

    // 如果有预加载数据，减少延迟以提高响应速度
    const delay = hasPreloadedData ? 10 : 300

    // 标记当前加载类型
    this.loadingType = type
    this.lastRequestTime = Date.now()

    // 模拟异步加载延迟（预加载数据时延迟更短）
    setTimeout(() => {
      try {
        switch (type) {
          case 'init':
            this.handleInitLoad(callback)
            break

          case 'forward':
            this.handleForwardLoad(timestamp, callback)
            break

          case 'backward':
            this.handleBackwardLoad(timestamp, callback)
            break

          default:
            callback([], false)
        }
      } finally {
        this.loadingType = null

        // 处理待处理的请求
        if (this.pendingRequest) {
          const pending = this.pendingRequest
          this.pendingRequest = null
          // 延迟一点执行，避免太快
          setTimeout(() => {
            this.getBars(pending)
          }, 50)
        }
      }
    }, delay) // 根据是否有预加载数据调整延迟
  }

  // 处理初始加载
  private handleInitLoad(callback: Function) {
    // 如果已经有加载过的数据（比如缩放导致的重新init），返回现有数据
    if (this.loadedData.length > 0) {
      callback(this.loadedData, {
        forward: this.currentStartIndex > 0,
        backward: this.currentEndIndex < this.allData.length
      })
      return
    }

    const totalCount = this.allData.length
    const loadSize = Math.min(this.INIT_LOAD_SIZE, totalCount)

    // 从最新数据开始加载
    this.currentStartIndex = Math.max(0, totalCount - loadSize)
    this.currentEndIndex = totalCount

    this.loadedData = this.allData.slice(this.currentStartIndex, this.currentEndIndex)

    console.log(`✅ 初始加载完成: ${this.loadedData.length}条数据`)

    // 发送加载状态事件
    emit('loading-status', `初始加载完成：${this.loadedData.length}/${totalCount}条数据`)

    // 更新数据加载信息
    const loadingInfo = {
      totalData: totalCount,
      currentlyLoaded: this.loadedData.length,
      lastLoadType: 'init',
      lastLoadTime: new Date().toLocaleTimeString()
    }
    emit('loading-info', loadingInfo)

    callback(this.loadedData, {
      forward: this.currentStartIndex > 0,  // 还有更早的历史数据
      backward: false                        // 静态数据，没有更新的数据
    })
  }

  // 处理向前加载（加载历史数据）
  private handleForwardLoad(timestamp: number | null, callback: Function) {
    if (this.currentStartIndex <= 0) {
      callback([], { forward: false, backward: false })
      return
    }

    let historyData: any[] = []
    let newStartIndex = this.currentStartIndex

    // 优先使用预加载的数据
    if (this.preloadedForward.length > 0) {
      historyData = this.preloadedForward
      newStartIndex = this.currentStartIndex - historyData.length
      this.preloadedForward = [] // 清空预加载数据
      console.log(`⚡ 瞬间加载${historyData.length}条历史数据`)
    } else {
      // 没有预加载数据，正常加载
      const loadSize = Math.min(this.FORWARD_LOAD_SIZE, this.currentStartIndex)
      newStartIndex = this.currentStartIndex - loadSize
      historyData = this.allData.slice(newStartIndex, this.currentStartIndex)
      console.log(`📊 加载${historyData.length}条历史数据`)
    }

    // 更新索引
    this.currentStartIndex = newStartIndex
    this.loadedData = [...historyData, ...this.loadedData]

    // 发送加载状态事件
    emit('loading-status', `加载历史数据：${historyData.length}条，总计${this.currentEndIndex - this.currentStartIndex}/${this.allData.length}条`)

    // 更新数据加载信息
    const loadingInfo = {
      totalData: this.allData.length,
      currentlyLoaded: this.currentEndIndex - this.currentStartIndex,
      lastLoadType: 'forward',
      lastLoadTime: new Date().toLocaleTimeString()
    }
    emit('loading-info', loadingInfo)

    // 立即触发下一次预加载
    setTimeout(() => this.preloadForward(), 50)

    callback(historyData, {
      forward: newStartIndex > 0,  // 是否还有更早的数据
      backward: false
    })
  }

  // 处理向后加载（加载最新数据）
  private handleBackwardLoad(timestamp: number | null, callback: Function) {
    if (this.currentEndIndex >= this.allData.length) {
      callback([], { forward: false, backward: false })
      return
    }

    let newData: any[] = []
    let newEndIndex = this.currentEndIndex

    // 优先使用预加载的数据
    if (this.preloadedBackward.length > 0) {
      newData = this.preloadedBackward
      newEndIndex = this.currentEndIndex + newData.length
      this.preloadedBackward = [] // 清空预加载数据
      console.log(`⚡ 瞬间加载${newData.length}条最新数据`)
    } else {
      // 没有预加载数据，正常加载
      const remainingCount = this.allData.length - this.currentEndIndex
      const loadSize = Math.min(this.BACKWARD_LOAD_SIZE, remainingCount)
      newEndIndex = this.currentEndIndex + loadSize
      newData = this.allData.slice(this.currentEndIndex, newEndIndex)
      console.log(`📊 加载${newData.length}条最新数据`)
    }

    // 更新索引
    this.currentEndIndex = newEndIndex
    this.loadedData = [...this.loadedData, ...newData]

    // 发送加载状态事件
    emit('loading-status', `加载最新数据：${newData.length}条，总计${this.currentEndIndex - this.currentStartIndex}/${this.allData.length}条`)

    // 更新数据加载信息
    const loadingInfo = {
      totalData: this.allData.length,
      currentlyLoaded: this.currentEndIndex - this.currentStartIndex,
      lastLoadType: 'backward',
      lastLoadTime: new Date().toLocaleTimeString()
    }
    emit('loading-info', loadingInfo)

    // 立即触发下一次预加载
    setTimeout(() => this.preloadBackward(), 50)

    callback(newData, {
      forward: false,
      backward: newEndIndex < this.allData.length  // 是否还有更新的数据
    })
  }

  // 获取加载统计信息
  getLoadingStats() {
    return {
      总数据量: this.allData.length,
      已加载: this.currentEndIndex - this.currentStartIndex,
      加载范围: `[${this.currentStartIndex}, ${this.currentEndIndex})`,
      进度: `${((this.currentEndIndex - this.currentStartIndex) / this.allData.length * 100).toFixed(1)}%`
    }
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
const initializeLoader = async (period: string = '1d') => {
  if (!loaderInstance.value) {
    emit('loading-error', '加载器未初始化');
    return false;
  }
  return await loaderInstance.value.initialize(period);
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
const setKLineData = (data: any[]) => {
  if (loaderInstance.value) {
    loaderInstance.value.setKLineData(data);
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
        loader.setKLineData(props.klineData);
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
    loaderInstance.value.setKLineData(newKLineData);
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
watch(() => props.period, async (newPeriod) => {
  if (props.chartInstance && newPeriod && loaderInstance.value) {
    console.log(`🔄 时间周期变化为 ${newPeriod}，重新初始化数据...`);
    resetLoader();
    await autoInitialize();
  }
});

// 暴露方法给父组件
defineExpose({
  createLoader,
  initializeLoader,
  resetLoader,
  getLoadingStats,
  getDataLoader,
  setKLineData, // 设置K线数据方法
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
