<template>
  <div class="chart-wrapper">
    <!-- 图表容器 -->
    <div id="k-line-chart-container" class="chart-content"></div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, nextTick, ref, watch } from 'vue'

interface Props {
  chartData?: any[]
  symbol?: string
  period?: string
  indicators?: Record<string, boolean>
}

interface Emits {
  (e: 'chartReady', chart: any): void
  (e: 'chartError', error: any): void
}

const props = withDefaults(defineProps<Props>(), {
  chartData: () => [],
  symbol: '',
  period: '1m',
  indicators: () => ({})
})

const emit = defineEmits<Emits>()

let chart: any = null
const chartContainer = ref<HTMLElement>()

onMounted(async () => {
  await nextTick()
  initChart()
})

onUnmounted(() => {
  if (chart) {
    chart.dispose()
    chart = null
  }
})

// 监听数据变化
watch(
  () => props.chartData,
  (newData) => {
    if (chart && newData) {
      updateChartData(newData)
    }
  },
  { deep: true }
)

// 监听交易对变化
watch(
  () => props.symbol,
  () => {
    if (chart) {
      clearChart()
    }
  }
)

// 监听周期变化
watch(
  () => props.period,
  () => {
    if (chart) {
      clearChart()
    }
  }
)

// 监听指标变化
watch(
  () => props.indicators,
  (newIndicators) => {
    if (chart) {
      updateIndicators(newIndicators)
    }
  },
  { deep: true }
)

async function initChart() {
  try {
    // 动态导入klinecharts
    const { init, dispose } = await import('klinecharts')
    
    const container = document.getElementById('k-line-chart-container')
    if (!container) {
      throw new Error('Chart container not found')
    }

    // 初始化图表
    chart = init(container, {
      grid: {
        show: true,
        horizontal: {
          show: true,
          size: 1,
          color: '#f0f0f0',
          style: 'dashed'
        },
        vertical: {
          show: true,
          size: 1,
          color: '#f0f0f0',
          style: 'dashed'
        }
      },
      candle: {
        margin: {
          top: 0.2,
          bottom: 0.1
        },
        type: 'candle_solid',
        bar: {
          upColor: '#26A69A',
          downColor: '#EF5350',
          noChangeColor: '#888888'
        },
        tooltip: {
          showRule: 'always',
          showType: 'standard',
          labels: ['时间', '开盘', '收盘', '最高', '最低', '成交量'],
          values: null,
          defaultValue: 'n/a',
          rect: {
            position: 'fixed',
            paddingLeft: 0,
            paddingRight: 0,
            paddingTop: 0,
            paddingBottom: 6,
            offsetLeft: 8,
            offsetTop: 8,
            offsetRight: 8,
            offsetBottom: 8,
            borderRadius: 4,
            borderSize: 1,
            borderColor: '#f2f3f5',
            backgroundColor: 'rgba(247, 248, 249, 0.8)'
          }
        }
      },
      yAxis: {
        show: true,
        size: 'auto',
        position: 'right',
        type: 'normal',
        inside: false,
        reverse: false,
        tick: {
          show: true,
          text: {
            show: true,
            color: '#888888',
            size: 12,
            family: 'Helvetica Neue',
            weight: 'normal'
          }
        }
      },
      xAxis: {
        show: true,
        size: 'auto',
        position: 'bottom',
        type: 'time',
        inside: false,
        reverse: false,
        tick: {
          show: true,
          text: {
            show: true,
            color: '#888888',
            size: 12,
            family: 'Helvetica Neue',
            weight: 'normal'
          }
        }
      }
    })

    // 初始化数据
    if (props.chartData && props.chartData.length > 0) {
      updateChartData(props.chartData)
    }

    // 初始化指标
    updateIndicators(props.indicators)

    emit('chartReady', chart)
  } catch (error) {
    console.error('初始化图表失败:', error)
    emit('chartError', error)
  }
}

function updateChartData(data: any[]) {
  if (!chart || !data || data.length === 0) return
  
  try {
    chart.applyNewData(data)
  } catch (error) {
    console.error('更新图表数据失败:', error)
    emit('chartError', error)
  }
}

function clearChart() {
  if (!chart) return
  
  try {
    chart.clearData()
  } catch (error) {
    console.error('清除图表数据失败:', error)
  }
}

function updateIndicators(indicators: Record<string, boolean>) {
  if (!chart) return
  
  try {
    // 移除所有现有指标
    chart.removeIndicator()
    
    // 添加激活的指标
    Object.entries(indicators).forEach(([name, active]) => {
      if (active) {
        chart.createIndicator(name)
      }
    })
  } catch (error) {
    console.error('更新指标失败:', error)
  }
}

// 暴露图表实例供父组件使用
defineExpose({
  chart,
  updateData: updateChartData,
  clearData: clearChart,
  updateIndicators
})
</script>

<style scoped>
.chart-wrapper {
  flex: 1;
  height: 500px;
  min-height: 400px;
  position: relative;
}

.chart-content {
  width: 100%;
  height: 100%;
  border-radius: 4px;
  overflow: hidden;
}

#k-line-chart-container {
  width: 100%;
  height: 100%;
}
</style>