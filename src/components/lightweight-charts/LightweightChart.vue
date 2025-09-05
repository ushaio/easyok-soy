<!--
  Lightweight Charts 组件封装
  基于TradingView的lightweight-charts库
  提供轻量级、高性能的金融图表功能
-->
<template>
  <div 
    ref="chartContainer" 
    class="lightweight-chart-container"
    :style="{ width, height }"
  >
    <!-- 图表将在这里渲染 -->
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { 
  createChart, 
  IChartApi, 
  ISeriesApi, 
  CandlestickData, 
  LineData, 
  ColorType,
  CandlestickSeries,
  LineSeries,
  AreaSeries,
  HistogramSeries
} from 'lightweight-charts';

// 定义组件名
defineOptions({
  name: 'LightweightChart'
});

// 定义Props接口
interface Props {
  width?: string | number;
  height?: string | number;
  data?: CandlestickData[] | LineData[];
  chartType?: 'candlestick' | 'line' | 'area' | 'histogram';
  theme?: 'light' | 'dark';
  options?: any;
}

// 定义Props默认值
const props = withDefaults(defineProps<Props>(), {
  width: '100%',
  height: '400px',
  data: () => [],
  chartType: 'candlestick',
  theme: 'light',
  options: () => ({})
});

// 定义Events
const emit = defineEmits<{
  'chart-ready': [chart: IChartApi];
  'chart-click': [event: any];
  'crosshair-move': [event: any];
  'time-scale-visible-range-changed': [event: any];
}>();

// 响应式变量
const chartContainer = ref<HTMLElement>();
let chart: IChartApi | null = null;
let series: ISeriesApi<any> | null = null;

// 计算样式
const width = computed(() => {
  if (typeof props.width === 'number') return `${props.width}px`;
  return props.width;
});

const height = computed(() => {
  if (typeof props.height === 'number') return `${props.height}px`;
  return props.height;
});

// 创建图表
const createLightweightChart = async () => {
  if (!chartContainer.value) return;

  try {
    // 基础图表配置
    const chartOptions = {
      layout: {
        background: { 
          type: ColorType.Solid, 
          color: props.theme === 'dark' ? '#1e1e1e' : '#ffffff' 
        },
        textColor: props.theme === 'dark' ? '#d1d4dc' : '#191919',
      },
      grid: {
        vertLines: {
          color: props.theme === 'dark' ? '#2a2a2a' : '#e1e3e6',
        },
        horzLines: {
          color: props.theme === 'dark' ? '#2a2a2a' : '#e1e3e6',
        },
      },
      crosshair: {
        mode: 0, // Normal crosshair mode
      },
      rightPriceScale: {
        borderColor: props.theme === 'dark' ? '#2a2a2a' : '#e1e3e6',
      },
      timeScale: {
        borderColor: props.theme === 'dark' ? '#2a2a2a' : '#e1e3e6',
        timeVisible: true,
        secondsVisible: false,
      },
      ...props.options
    };

    // 创建图表实例
    chart = createChart(chartContainer.value, chartOptions);

    // 创建系列
    createSeries();

    // 设置数据
    if (props.data && props.data.length > 0) {
      setData(props.data);
    }

    // 绑定事件
    bindEvents();

    // 触发就绪事件
    emit('chart-ready', chart);

    console.log('✅ Lightweight Chart 创建成功');

  } catch (error) {
    console.error('❌ Lightweight Chart 创建失败:', error);
  }
};

// 创建图表系列
const createSeries = () => {
  if (!chart) return;

  try {
    // 清除旧系列
    if (series) {
      chart.removeSeries(series);
      series = null;
      console.log('🗑️ 已清除旧图表系列');
    }

    switch (props.chartType) {
      case 'candlestick':
        series = chart.addSeries(CandlestickSeries, {
          upColor: '#00D562',
          downColor: '#FF4976',
          borderDownColor: '#FF4976',
          borderUpColor: '#00D562',
          wickDownColor: '#FF4976',
          wickUpColor: '#00D562',
        });
        break;
      
      case 'line':
        series = chart.addSeries(LineSeries, {
          color: '#2563eb',
          lineWidth: 2,
        });
        break;
      
      case 'area':
        series = chart.addSeries(AreaSeries, {
          lineColor: '#2563eb',
          topColor: 'rgba(37, 99, 235, 0.4)',
          bottomColor: 'rgba(37, 99, 235, 0.05)',
        });
        break;
      
      case 'histogram':
        series = chart.addSeries(HistogramSeries, {
          color: '#26a69a',
          priceFormat: {
            type: 'volume',
          },
          priceScaleId: '',
        });
        break;
      
      default:
        series = chart.addSeries(CandlestickSeries);
    }
    
    console.log(`📊 创建${props.chartType}系列成功`);
    
  } catch (error) {
    console.error('❌ 创建图表系列失败:', error);
  }
};

// 设置数据
const setData = (data: CandlestickData[] | LineData[]) => {
  if (!series || !data || data.length === 0) return;

  try {
    // 标准化时间戳函数
    const normalizeTime = (time: any): number => {
      if (typeof time === 'number') {
        // 如果是毫秒时间戳，转换为秒级时间戳
        return time > 9999999999 ? Math.floor(time / 1000) : time;
      }
      if (typeof time === 'string') {
        return Math.floor(new Date(time).getTime() / 1000);
      }
      return time;
    };

    // 确保数据按时间升序排序并标准化时间戳
    const sortedData = [...data]
      .map(item => ({
        ...item,
        time: normalizeTime(item.time)
      }))
      .sort((a, b) => a.time - b.time);
    
    console.log(`🔄 数据排序前: ${data.length} 条，排序后: ${sortedData.length} 条`);
    if (sortedData.length > 0) {
      console.log('📅 时间范围:', {
        first: sortedData[0].time,
        last: sortedData[sortedData.length - 1].time,
        firstFormatted: new Date(sortedData[0].time * 1000).toLocaleString(),
        lastFormatted: new Date(sortedData[sortedData.length - 1].time * 1000).toLocaleString()
      });
    }
    
    series.setData(sortedData);
    
    // 自动适配视图
    if (chart) {
      chart.timeScale().fitContent();
    }
    
    console.log(`📈 设置图表数据成功: ${data.length}条`);
    
  } catch (error) {
    console.error('❌ 设置图表数据失败:', error);
  }
};

// 更新数据
const updateData = (newData: CandlestickData | LineData) => {
  if (!series) return;

  try {
    series.update(newData);
  } catch (error) {
    console.error('❌ 更新图表数据失败:', error);
  }
};

// 绑定事件
const bindEvents = () => {
  if (!chart) return;

  // 图表点击事件
  chart.subscribeClick((param) => {
    emit('chart-click', param);
  });

  // 十字线移动事件
  chart.subscribeCrosshairMove((param) => {
    emit('crosshair-move', param);
  });

  // 时间轴可见范围变化事件
  chart.timeScale().subscribeVisibleTimeRangeChange((timeRange) => {
    emit('time-scale-visible-range-changed', timeRange);
  });
};

// 调整图表大小
const resizeChart = () => {
  if (!chart || !chartContainer.value) return;
  
  // 获取容器的实际尺寸
  const containerWidth = chartContainer.value.clientWidth || chartContainer.value.offsetWidth;
  const containerHeight = chartContainer.value.clientHeight || chartContainer.value.offsetHeight;
  
  console.log('📏 调整图表尺寸:', { 
    containerWidth, 
    containerHeight,
    clientWidth: chartContainer.value.clientWidth,
    offsetWidth: chartContainer.value.offsetWidth
  });
  
  if (containerWidth > 0 && containerHeight > 0) {
    chart.applyOptions({
      width: containerWidth,
      height: containerHeight,
    });
    
    // 确保图表重新绘制
    chart.timeScale().fitContent();
    console.log('✅ 图表尺寸已调整');
  } else {
    console.warn('⚠️ 容器尺寸为0，跳过调整');
  }
};

// 销毁图表
const destroyChart = () => {
  if (chart) {
    chart.remove();
    chart = null;
    series = null;
    console.log('🗑️ Lightweight Chart 已销毁');
  }
};

// 监听数据变化
watch(() => props.data, (newData) => {
  if (newData && newData.length > 0) {
    setData(newData);
  }
}, { deep: true });

// 监听图表类型变化
watch(() => props.chartType, () => {
  if (chart) {
    // 重新创建系列
    createSeries();
    if (props.data && props.data.length > 0) {
      setData(props.data);
    }
  }
});

// 监听主题变化
watch(() => props.theme, () => {
  if (chart) {
    // 重新创建图表以应用新主题
    destroyChart();
    nextTick(() => {
      createLightweightChart();
    });
  }
});

// 组件挂载
onMounted(async () => {
  await nextTick();
  createLightweightChart();
  
  // 监听窗口大小变化
  window.addEventListener('resize', resizeChart);
});

// 组件销毁
onUnmounted(() => {
  window.removeEventListener('resize', resizeChart);
  destroyChart();
});

// 暴露方法给父组件
defineExpose({
  chart: () => chart,
  series: () => series,
  setData,
  updateData,
  resizeChart,
  destroyChart
});
</script>

<script lang="ts">
import { computed } from 'vue';
</script>

<style scoped>
.lightweight-chart-container {
  position: relative;
  overflow: hidden;
}
</style>