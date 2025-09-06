<script lang="ts" setup>
import { onMounted, onUnmounted } from 'vue';
import { dispose, init, version } from '@/components/klinecharts-v9-built';

// 页面标题
defineOptions({
  name: 'KLineChartV9Test'
});

console.log('🚀 KLineChart版本:', version());

onMounted(() => {
  console.log('📍 onMounted 执行');
  
  // 延迟初始化，确保DOM完全渲染
  setTimeout(() => {
    console.log('📍 开始初始化图表');
    
    // 检查DOM元素是否存在
    const container = document.getElementById('chart');
    console.log('📍 容器元素:', container);
    
    if (!container) {
      console.error('❌ 找不到ID为"chart"的容器元素');
      return;
    }
    
    // 初始化图表
    const chart = init('chart');
    console.log('📍 图表实例:', chart);
    
    if (!chart) {
      console.error('❌ 图表初始化失败');
      return;
    }
    
    console.log('✅ 图表初始化成功，开始加载数据');
    
    // 加载数据
    chart.applyNewData([
      { close: 4976.16, high: 4977.99, low: 4970.12, open: 4972.89, timestamp: 1587660000000, volume: 204 },
      { close: 4977.33, high: 4979.94, low: 4971.34, open: 4973.2, timestamp: 1587660060000, volume: 194 },
      { close: 4977.93, high: 4977.93, low: 4974.2, open: 4976.53, timestamp: 1587660120000, volume: 197 },
      { close: 4966.77, high: 4968.53, low: 4962.2, open: 4963.88, timestamp: 1587660180000, volume: 28 },
      { close: 4961.56, high: 4972.61, low: 4961.28, open: 4961.28, timestamp: 1587660240000, volume: 184 },
      { close: 4964.19, high: 4964.74, low: 4961.42, open: 4961.64, timestamp: 1587660300000, volume: 191 },
      { close: 4968.93, high: 4972.7, low: 4964.55, open: 4966.96, timestamp: 1587660360000, volume: 105 },
      { close: 4979.31, high: 4979.61, low: 4973.99, open: 4977.06, timestamp: 1587660420000, volume: 35 },
      { close: 4977.02, high: 4981.66, low: 4975.14, open: 4981.66, timestamp: 1587660480000, volume: 135 },
      { close: 4985.09, high: 4988.62, low: 4980.3, open: 4986.72, timestamp: 1587660540000, volume: 76 }
    ]);
    
    console.log('✅ 数据加载完成');
  }, 100); // 延迟100ms确保DOM渲染完成
});

onUnmounted(() => {
  console.log('🔄 组件卸载，清理图表');
  dispose('chart');
});
</script>

<template>
  <div class="klinechart-v9-test">
    <h2>KLineChart v9.8.10 源码测试（构建版本）</h2>
    <div id="chart" style="width: 600px; height: 600px; border: 1px solid #ccc;" />
  </div>
</template>

<style scoped>
.klinechart-v9-test {
  padding: 20px;
}

#chart {
  background-color: #ffffff;
  border-radius: 4px;
}

/* 暗色主题适配 */
:global(.dark) #chart {
  background-color: #2d2d2d;
  border-color: #555;
}
</style>
