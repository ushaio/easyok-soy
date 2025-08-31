/**
 * K线图核心逻辑组合式函数
 */

import { ref, onMounted, onUnmounted, shallowRef } from 'vue';
import { init, dispose } from '@/components/klinechart-source';
import type { Chart } from '@/components/klinechart-source';
import type { KLineData, ChartConfig } from '../types';
import { DEFAULT_CONFIG, MOCK_DATA_CONFIG } from '../constants';

export function useKlineChart(containerId: string, config?: Partial<ChartConfig>) {
  // 图表实例
  const chartInstance = shallowRef<Chart | null>(null);
  
  // 加载状态
  const loading = ref(false);
  const error = ref('');
  
  // 当前配置
  const currentConfig = ref<ChartConfig>({
    ...DEFAULT_CONFIG,
    ...config
  });

  /**
   * 生成模拟K线数据
   */
  const generateMockData = (count: number = MOCK_DATA_CONFIG.dataPoints): KLineData[] => {
    const data: KLineData[] = [];
    const now = Date.now();
    const interval = 24 * 60 * 60 * 1000; // 1天
    
    let lastClose = MOCK_DATA_CONFIG.basePrice;
    
    for (let i = count - 1; i >= 0; i--) {
      const timestamp = now - (i * interval);
      const volatility = 0.02; // 2% 波动率
      
      // 生成开盘价（基于上一个收盘价）
      const open = lastClose * (1 + (Math.random() - 0.5) * volatility);
      
      // 生成最高价和最低价
      const highLowRange = open * (Math.random() * 0.03 + 0.01); // 1-4% 范围
      const high = open + highLowRange * Math.random();
      const low = open - highLowRange * Math.random();
      
      // 生成收盘价（在高低价之间）
      const close = low + (high - low) * Math.random();
      
      // 生成成交量
      const volume = MOCK_DATA_CONFIG.volumeBase + 
        (Math.random() - 0.5) * MOCK_DATA_CONFIG.volumeRange;
      
      data.push({
        timestamp,
        open,
        high,
        low,
        close,
        volume,
        turnover: volume * close
      });
      
      lastClose = close;
    }
    
    return data;
  };

  /**
   * 初始化图表
   */
  const initChart = async () => {
    try {
      loading.value = true;
      error.value = '';
      
      // 获取容器元素
      const container = document.getElementById(containerId);
      if (!container) {
        throw new Error(`Container element with id "${containerId}" not found`);
      }
      
      // 创建图表实例 - 添加初始化配置（根据 index copy.vue）
      chartInstance.value = init(container, {
        locale: 'zh-CN',
        timezone: 'Asia/Shanghai',
        styles: {
          grid: {
            show: true,
            horizontal: {
              show: true,
              size: 1,
              color: '#e5e5e5',
              style: 'dashed'
            },
            vertical: {
              show: true,
              size: 1,
              color: '#e5e5e5',
              style: 'dashed'
            }
          }
        }
      });
      
      if (!chartInstance.value) {
        throw new Error('Failed to initialize chart');
      }
      
      // 创建默认的VOL指标（成交量指标）
      try {
        chartInstance.value.createIndicator({
          name: 'VOL',
          calcParams: [5, 10, 20]
        }, false, {
          height: 80,
          minHeight: 50,
          dragEnabled: true
        });
      } catch (err) {
        console.warn('Failed to create VOL indicator:', err);
      }
      
      // 设置图表样式
      applyChartStyles();
      
      // 加载初始数据
      await loadInitialData();
      
    } catch (err) {
      error.value = err instanceof Error ? err.message : 'Failed to initialize chart';
      console.error('Chart initialization error:', err);
    } finally {
      loading.value = false;
    }
  };

  /**
   * 应用图表样式
   */
  const applyChartStyles = () => {
    if (!chartInstance.value) return;
    
    // 设置网格显示
    chartInstance.value.setStyles({
      grid: {
        show: currentConfig.value.showGrid ?? true,
        horizontal: {
          show: currentConfig.value.showGrid ?? true,
          size: 1,
          color: 'rgba(150, 150, 150, 0.1)',
          style: 'dash',
          dashValue: [2, 2]
        },
        vertical: {
          show: currentConfig.value.showGrid ?? true,
          size: 1,
          color: 'rgba(150, 150, 150, 0.1)',
          style: 'dash',
          dashValue: [2, 2]
        }
      },
      crosshair: {
        show: currentConfig.value.showCrosshair ?? true,
        horizontal: {
          show: true,
          line: {
            show: true,
            style: 'dash',
            dashValue: [4, 2],
            size: 1,
            color: 'rgba(150, 150, 150, 0.8)'
          }
        },
        vertical: {
          show: true,
          line: {
            show: true,
            style: 'dash',
            dashValue: [4, 2],
            size: 1,
            color: 'rgba(150, 150, 150, 0.8)'
          }
        }
      }
    });
  };

  /**
   * 加载初始数据
   */
  const loadInitialData = async () => {
    // 这里暂时使用模拟数据，后续会替换为真实数据源
    const mockData = generateMockData();
    updateData(mockData);
  };

  /**
   * 更新图表数据
   */
  const updateData = (data: KLineData[]) => {
    if (!chartInstance.value || !data.length) return;
    
    // 转换数据格式
    const formattedData = data.map(item => ({
      timestamp: item.timestamp,
      open: item.open,
      high: item.high,
      low: item.low,
      close: item.close,
      volume: item.volume,
      turnover: item.turnover
    }));
    
    // 创建数据加载器 - 使用 getBars 方法（根据 index copy.vue 的实现）
    const dataLoader = {
      getBars: (params: any) => {
        const { type, callback } = params;
        
        // 根据不同的加载类型处理
        if (type === 'init') {
          // 初始加载，返回所有数据
          callback(formattedData, false);
        } else {
          // 其他类型（forward/backward），暂时返回空
          callback([], false);
        }
      }
    };
    
    // 设置数据加载器到图表
    chartInstance.value.setDataLoader(dataLoader);
  };

  /**
   * 追加数据
   */
  const appendData = (data: KLineData | KLineData[]) => {
    if (!chartInstance.value) return;
    
    // 获取现有数据
    const existingData = chartInstance.value.getDataList() || [];
    const dataArray = Array.isArray(data) ? data : [data];
    
    // 合并数据
    const allData = [...existingData, ...dataArray];
    
    // 使用updateData更新所有数据
    updateData(allData);
  };

  /**
   * 清空图表
   */
  const clearChart = () => {
    if (!chartInstance.value) return;
    
    // 设置空数据加载器
    const emptyDataLoader = {
      getBars: (params: any) => {
        params.callback([], false);
      }
    };
    
    chartInstance.value.setDataLoader(emptyDataLoader);
  };

  /**
   * 导出图片
   */
  const exportImage = async (): Promise<Blob> => {
    if (!chartInstance.value) {
      throw new Error('Chart not initialized');
    }
    
    const dataUrl = chartInstance.value.getConvertPictureUrl();
    const response = await fetch(dataUrl);
    return response.blob();
  };

  /**
   * 更新配置
   */
  const updateConfig = (config: Partial<ChartConfig>) => {
    currentConfig.value = {
      ...currentConfig.value,
      ...config
    };
    
    // 应用新的样式配置
    applyChartStyles();
  };

  /**
   * 获取当前配置
   */
  const getConfig = (): ChartConfig => {
    return { ...currentConfig.value };
  };

  /**
   * 销毁图表
   */
  const destroyChart = () => {
    if (chartInstance.value) {
      dispose(containerId);
      chartInstance.value = null;
    }
  };

  // 生命周期钩子
  onMounted(() => {
    initChart();
  });

  onUnmounted(() => {
    destroyChart();
  });

  return {
    // 状态
    chartInstance,
    loading,
    error,
    currentConfig,
    
    // 方法
    initChart,
    updateData,
    appendData,
    clearChart,
    exportImage,
    updateConfig,
    getConfig,
    destroyChart
  };
}