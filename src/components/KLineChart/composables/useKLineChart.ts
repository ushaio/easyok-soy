// K线图核心逻辑管理
import { ref, onMounted, onUnmounted, nextTick, watch, readonly, type Ref } from 'vue';
import { init, dispose } from '@/components/klinechart-source';
import { useThemeStore } from '@/store/modules/theme';
import type { 
  SymbolInfo, 
  ChartOptions, 
  ChartInstance, 
  ChartType, 
  PeriodOption 
} from '../types';

export function useKLineChart(
  containerRef: Ref<HTMLElement | null>,
  symbol: SymbolInfo,
  options: ChartOptions = {}
) {
  const chartInstance = ref<ChartInstance | null>(null);
  const loading = ref(false);
  const error = ref<string>('');
  const themeStore = useThemeStore();
  
  // 默认配置
  const defaultOptions = {
    height: 400,
    showGrid: true,
    showCrosshair: true,
    locale: 'zh-CN',
    timezone: 'Asia/Shanghai',
    ...options
  };

  // 时间周期选项
  const periodOptions: PeriodOption[] = [
    { label: '分时', value: '1m', type: 'minute', span: 1 },
    { label: '5分钟', value: '5m', type: 'minute', span: 5 },
    { label: '15分钟', value: '15m', type: 'minute', span: 15 },
    { label: '30分钟', value: '30m', type: 'minute', span: 30 },
    { label: '1小时', value: '1h', type: 'hour', span: 1 },
    { label: '4小时', value: '4h', type: 'hour', span: 4 },
    { label: '日线', value: '1d', type: 'day', span: 1 },
    { label: '周线', value: '1w', type: 'week', span: 1 },
    { label: '月线', value: '1M', type: 'month', span: 1 }
  ];

  // 初始化图表
  const initChart = async () => {
    if (!containerRef.value) {
      throw new Error('图表容器未找到');
    }

    try {
      loading.value = true;
      error.value = '';

      // 清理现有实例
      if (chartInstance.value) {
        dispose(containerRef.value);
        chartInstance.value = null;
      }

      // 创建新图表实例
      const chart = init(containerRef.value, {
        locale: defaultOptions.locale,
        timezone: defaultOptions.timezone,
        styles: {
          grid: {
            show: defaultOptions.showGrid,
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
          },
          crosshair: {
            show: defaultOptions.showCrosshair
          }
        }
      });

      if (!chart) {
        throw new Error('图表初始化失败');
      }

      // 设置Symbol信息
      chart.setSymbol?.({
        ticker: symbol.ticker,
        pricePrecision: symbol.pricePrecision ?? 2,
        volumePrecision: symbol.volumePrecision ?? 0
      });

      chartInstance.value = chart;
      return chart;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : '图表初始化失败';
      error.value = errorMsg;
      throw new Error(errorMsg);
    } finally {
      loading.value = false;
    }
  };

  // 设置时间周期
  const setPeriod = (periodValue: string) => {
    const periodConfig = periodOptions.find(p => p.value === periodValue);
    if (periodConfig && chartInstance.value) {
      chartInstance.value.setPeriod?.({
        type: periodConfig.type,
        span: periodConfig.span
      });
    }
  };

  // 设置图表类型
  const setChartType = (type: ChartType) => {
    if (chartInstance.value) {
      chartInstance.value.setChartType?.(type);
    }
  };

  // 加载数据
  const loadData = (data: any[], more = false) => {
    if (chartInstance.value && data.length > 0) {
      chartInstance.value.applyNewData?.(data, more);
    }
  };

  // 更新单条数据
  const updateData = (data: any) => {
    if (chartInstance.value) {
      chartInstance.value.updateData?.(data);
    }
  };

  // 调整图表大小
  const resizeChart = () => {
    if (chartInstance.value) {
      chartInstance.value.resize?.();
    }
  };

  // 销毁图表
  const destroyChart = () => {
    if (containerRef.value && chartInstance.value) {
      dispose(containerRef.value);
      chartInstance.value = null;
    }
  };

  // 监听主题变化
  watch(
    () => themeStore.darkMode,
    () => {
      // 主题变化时重新初始化图表
      nextTick(() => {
        if (chartInstance.value) {
          initChart();
        }
      });
    }
  );

  // 生命周期管理
  onMounted(() => {
    nextTick(() => {
      initChart();
    });
  });

  onUnmounted(() => {
    destroyChart();
  });

  return {
    chartInstance: readonly(chartInstance),
    loading: readonly(loading),
    error: readonly(error),
    periodOptions,
    initChart,
    setPeriod,
    setChartType,
    loadData,
    updateData,
    resizeChart,
    destroyChart
  };
}