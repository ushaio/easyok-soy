// K线图数据管理
import { ref, onUnmounted, watch, readonly } from 'vue';
import { generateMockData, debounce, type MockDataOptions } from '@/utils/myKLineChartsUtil';
import type { DataSourceConfig } from '../types';

export function useChartData(
  symbol: string,
  period: string,
  dataSourceConfig: DataSourceConfig = {}
) {
  const data = ref<any[]>([]);
  const loading = ref(false);
  const error = ref<string>('');
  const lastUpdateTime = ref<Date | null>(null);
  
  let updateTimer: NodeJS.Timeout | null = null;

  const {
    loadData: customLoadData,
    enableRealtime = false,
    updateInterval = 3000
  } = dataSourceConfig;

  // 默认数据加载函数（生成模拟数据）
  const defaultLoadData = async (symbolStr: string, periodStr: string): Promise<any[]> => {
    // 模拟网络延迟
    await new Promise(resolve => setTimeout(resolve, Math.random() * 500 + 100));
    
    // 生成模拟数据
    const mockData = generateMockData(1000, {
      basePrice: 43000,
      volatility: 0.02,
      trend: 'random'
    });
    
    return mockData;
  };

  // 加载历史数据
  const loadHistoricalData = async () => {
    try {
      loading.value = true;
      error.value = '';

      const loadFn = customLoadData || defaultLoadData;
      const result = await loadFn(symbol, period);
      
      data.value = result || [];
      lastUpdateTime.value = new Date();
      
      return result;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : '数据加载失败';
      error.value = errorMsg;
      throw new Error(errorMsg);
    } finally {
      loading.value = false;
    }
  };

  // 更新最新数据（实时数据）
  const updateLatestData = debounce(async () => {
    if (!enableRealtime || data.value.length === 0) return;

    try {
      // 这里应该调用实际的实时数据API
      // 目前使用模拟数据
      const latestPrice = data.value[data.value.length - 1];
      if (latestPrice) {
        const updatedPrice = {
          ...latestPrice,
          close: latestPrice.close + (Math.random() - 0.5) * 100,
          high: Math.max(latestPrice.high, latestPrice.close),
          low: Math.min(latestPrice.low, latestPrice.close),
          volume: latestPrice.volume + Math.random() * 1000,
          timestamp: Date.now()
        };

        // 更新最后一条数据
        data.value[data.value.length - 1] = updatedPrice;
        lastUpdateTime.value = new Date();
      }
    } catch (err) {
      console.warn('实时数据更新失败:', err);
    }
  }, 500);

  // 开始实时更新
  const startRealTimeUpdate = () => {
    if (!enableRealtime) return;

    stopRealTimeUpdate();
    updateTimer = setInterval(() => {
      updateLatestData();
    }, updateInterval);
  };

  // 停止实时更新
  const stopRealTimeUpdate = () => {
    if (updateTimer) {
      clearInterval(updateTimer);
      updateTimer = null;
    }
  };

  // 刷新数据
  const refreshData = async () => {
    await loadHistoricalData();
    if (enableRealtime) {
      startRealTimeUpdate();
    }
  };

  // 监听symbol和period变化，重新加载数据
  watch(
    [() => symbol, () => period],
    () => {
      refreshData();
    },
    { immediate: true }
  );

  // 清理定时器
  onUnmounted(() => {
    stopRealTimeUpdate();
  });

  return {
    data: readonly(data),
    loading: readonly(loading),
    error: readonly(error),
    lastUpdateTime: readonly(lastUpdateTime),
    loadHistoricalData,
    updateLatestData,
    refreshData,
    startRealTimeUpdate,
    stopRealTimeUpdate
  };
}