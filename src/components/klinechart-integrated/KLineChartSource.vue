<template>
  <div 
    ref="containerRef" 
    class="klinechart-container"
    :style="{ width: chartConfig.width + 'px', height: chartConfig.height + 'px' }"
  >
    <!-- 图表将在这里初始化 -->
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { init, dispose } from '@/components/klinechart-source';
import type { Options } from '@/components/klinechart-source/Options';
import type { Chart } from '@/components/klinechart-source/Chart';
import type { ChartConfig, KLineData } from '@/components/myklinechart/types';

interface Props {
  config?: Partial<ChartConfig>;
  data?: KLineData[];
  styles?: Options['styles'];
}

const props = withDefaults(defineProps<Props>(), {
  config: () => ({}),
  data: () => [],
  styles: undefined
});

const emit = defineEmits<{
  'chart-ready': [chart: Chart];
  'data-loaded': [data: KLineData[]];
  'error': [error: Error];
}>();

// 响应式引用
const containerRef = ref<HTMLElement>();
let chart: Chart | null = null;

// 默认配置
const defaultConfig: Partial<ChartConfig> = {
  width: 800,
  height: 600
};

// 计算最终配置
const chartConfig = { ...defaultConfig, ...props.config };

// 初始化图表
const initChart = async () => {
  try {
    await nextTick();
    
    if (!containerRef.value) {
      throw new Error('容器元素不存在');
    }

    // 使用源码版本初始化图表
    const options: Options = {
      locale: 'zh-CN',
      timezone: 'Asia/Shanghai',
      styles: props.styles,
      // 其他配置...
    };

    chart = init(containerRef.value, options);
    
    if (!chart) {
      throw new Error('图表初始化失败');
    }

    // 如果有数据，加载数据
    if (props.data && props.data.length > 0) {
      // 转换数据格式（如果需要）
      const formattedData = props.data.map(item => ({
        timestamp: typeof item.timestamp === 'string' ? 
          new Date(item.timestamp).getTime() : item.timestamp,
        open: item.open,
        high: item.high,
        low: item.low,
        close: item.close,
        volume: item.volume
      }));

      chart.applyNewData(formattedData);
      emit('data-loaded', props.data);
    }

    // 触发图表准备就绪事件
    emit('chart-ready', chart);
    
  } catch (error) {
    console.error('K线图初始化失败:', error);
    emit('error', error as Error);
  }
};

// 销毁图表
const destroyChart = () => {
  if (chart && containerRef.value) {
    dispose(containerRef.value);
    chart = null;
  }
};

// 更新数据
const updateData = (newData: KLineData[]) => {
  if (!chart || !newData.length) return;
  
  try {
    const formattedData = newData.map(item => ({
      timestamp: typeof item.timestamp === 'string' ? 
        new Date(item.timestamp).getTime() : item.timestamp,
      open: item.open,
      high: item.high,
      low: item.low,
      close: item.close,
      volume: item.volume
    }));

    chart.applyNewData(formattedData);
    emit('data-loaded', newData);
  } catch (error) {
    console.error('数据更新失败:', error);
    emit('error', error as Error);
  }
};

// 监听数据变化
watch(() => props.data, (newData) => {
  if (newData && chart) {
    updateData(newData);
  }
}, { deep: true });

// 生命周期
onMounted(() => {
  initChart();
});

onUnmounted(() => {
  destroyChart();
});

// 暴露方法给父组件
defineExpose({
  chart,
  updateData,
  initChart,
  destroyChart
});
</script>

<style scoped>
.klinechart-container {
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}
</style>