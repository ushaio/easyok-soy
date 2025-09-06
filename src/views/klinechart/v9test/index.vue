<script lang="ts" setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { init, dispose, version } from '@/components/klinecharts-v9'
import type { Chart } from '@/components/klinecharts-v9'
import { NCard, NButton, NSpace, NText, useMessage } from 'naive-ui'

// 页面标题
defineOptions({
  name: 'KLineChartV9Test'
})

const message = useMessage()

// 图表实例引用
const chartRef = ref<Chart | null>(null)
const containerRef = ref<HTMLElement>()

// 测试数据
const klineData = [
  { close: 4976.16, high: 4977.99, low: 4970.12, open: 4972.89, timestamp: 1587660000000, volume: 204 },
  { close: 4977.33, high: 4979.94, low: 4971.34, open: 4973.20, timestamp: 1587660060000, volume: 194 },
  { close: 4977.93, high: 4977.93, low: 4974.20, open: 4976.53, timestamp: 1587660120000, volume: 197 },
  { close: 4966.77, high: 4968.53, low: 4962.20, open: 4963.88, timestamp: 1587660180000, volume: 28 },
  { close: 4961.56, high: 4972.61, low: 4961.28, open: 4961.28, timestamp: 1587660240000, volume: 184 },
  { close: 4964.19, high: 4964.74, low: 4961.42, open: 4961.64, timestamp: 1587660300000, volume: 191 },
  { close: 4968.93, high: 4972.70, low: 4964.55, open: 4966.96, timestamp: 1587660360000, volume: 105 },
  { close: 4979.31, high: 4979.61, low: 4973.99, open: 4977.06, timestamp: 1587660420000, volume: 35 },
  { close: 4977.02, high: 4981.66, low: 4975.14, open: 4981.66, timestamp: 1587660480000, volume: 135 },
  { close: 4985.09, high: 4988.62, low: 4980.30, open: 4986.72, timestamp: 1587660540000, volume: 76 },
  // 增加更多测试数据
  { close: 4990.25, high: 4995.33, low: 4985.09, open: 4985.09, timestamp: 1587660600000, volume: 89 },
  { close: 4987.44, high: 4992.15, low: 4982.30, open: 4990.25, timestamp: 1587660660000, volume: 156 },
  { close: 4995.78, high: 4998.12, low: 4987.44, open: 4987.44, timestamp: 1587660720000, volume: 201 },
  { close: 5001.23, high: 5005.67, low: 4995.78, open: 4995.78, timestamp: 1587660780000, volume: 178 },
  { close: 4998.45, high: 5001.23, low: 4994.55, open: 5001.23, timestamp: 1587660840000, volume: 143 }
]

// 初始化图表
const initChart = () => {
  try {
    console.log('🚀 开始初始化 KLineChart v9.8.10')
    console.log('📊 KLineChart 版本:', version())
    
    if (!containerRef.value) {
      throw new Error('图表容器未找到')
    }

    // 创建图表实例
    const chart = init(containerRef.value, {
      // 基本配置
      watermark: {
        show: true,
        text: 'KLineChart v9.8.10 源码测试'
      },
      // 网格配置
      grid: {
        show: true,
        horizontal: {
          show: true,
          size: 1,
          color: '#E9E9E9',
          style: 'solid'
        },
        vertical: {
          show: true,
          size: 1,
          color: '#E9E9E9',
          style: 'solid'
        }
      },
      // 蜡烛图配置
      candle: {
        margin: {
          bottom: 6,
          top: 6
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
          labels: ['时间: ', '开: ', '收: ', '高: ', '低: ', '成交量: '],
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
            borderRadius: 4,
            borderSize: 1,
            borderColor: '#3f4254',
            backgroundColor: 'rgba(17, 17, 17, .3)'
          },
          text: {
            size: 12,
            family: 'Helvetica Neue',
            weight: 'normal',
            color: '#D9D9D9',
            marginLeft: 8,
            marginTop: 6,
            marginRight: 8,
            marginBottom: 0
          }
        }
      },
      // x轴配置
      xAxis: {
        show: true,
        height: null,
        axisLine: {
          show: true,
          color: '#888888',
          size: 1
        },
        tickLine: {
          show: true,
          size: 1,
          length: 3,
          color: '#888888'
        },
        tickText: {
          show: true,
          color: '#D9D9D9',
          family: 'Helvetica Neue',
          weight: 'normal',
          size: 12,
          marginStart: 4,
          marginEnd: 4
        }
      },
      // y轴配置
      yAxis: {
        show: true,
        width: null,
        position: 'right',
        type: 'normal',
        inside: false,
        reverse: false,
        axisLine: {
          show: true,
          color: '#888888',
          size: 1
        },
        tickLine: {
          show: true,
          size: 1,
          length: 3,
          color: '#888888'
        },
        tickText: {
          show: true,
          color: '#D9D9D9',
          family: 'Helvetica Neue',
          weight: 'normal',
          size: 12,
          marginStart: 4,
          marginEnd: 4
        }
      },
      // 十字光标配置
      crosshair: {
        show: true,
        horizontal: {
          show: true,
          line: {
            show: true,
            style: 'dash',
            dashValue: [4, 2],
            size: 1,
            color: '#888888'
          },
          text: {
            show: true,
            color: '#D9D9D9',
            size: 12,
            family: 'Helvetica Neue',
            weight: 'normal',
            paddingLeft: 2,
            paddingRight: 2,
            paddingTop: 2,
            paddingBottom: 2,
            borderSize: 1,
            borderColor: '#686D76',
            borderRadius: 2,
            backgroundColor: '#373a43'
          }
        },
        vertical: {
          show: true,
          line: {
            show: true,
            style: 'dash',
            dashValue: [4, 2],
            size: 1,
            color: '#888888'
          },
          text: {
            show: true,
            color: '#D9D9D9',
            size: 12,
            family: 'Helvetica Neue',
            weight: 'normal',
            paddingLeft: 2,
            paddingRight: 2,
            paddingTop: 2,
            paddingBottom: 2,
            borderSize: 1,
            borderColor: '#686D76',
            borderRadius: 2,
            backgroundColor: '#373a43'
          }
        }
      }
    })

    if (!chart) {
      throw new Error('图表初始化失败')
    }

    chartRef.value = chart
    console.log('✅ KLineChart 初始化成功:', chart)
    message.success('KLineChart 初始化成功！')
    
    return chart
  } catch (error) {
    console.error('❌ KLineChart 初始化失败:', error)
    message.error(`图表初始化失败: ${error instanceof Error ? error.message : '未知错误'}`)
    return null
  }
}

// 加载数据
const loadData = () => {
  if (!chartRef.value) {
    message.warning('请先初始化图表')
    return
  }

  try {
    console.log('📊 开始加载K线数据...', klineData.length + '条')
    chartRef.value.applyNewData(klineData)
    console.log('✅ K线数据加载完成')
    message.success(`成功加载 ${klineData.length} 条K线数据！`)
  } catch (error) {
    console.error('❌ K线数据加载失败:', error)
    message.error(`数据加载失败: ${error instanceof Error ? error.message : '未知错误'}`)
  }
}

// 清空数据
const clearData = () => {
  if (!chartRef.value) {
    message.warning('请先初始化图表')
    return
  }

  try {
    chartRef.value.applyNewData([])
    console.log('🗑️ 图表数据已清空')
    message.success('图表数据已清空！')
  } catch (error) {
    console.error('❌ 清空数据失败:', error)
    message.error(`清空数据失败: ${error instanceof Error ? error.message : '未知错误'}`)
  }
}

// 添加单条数据
const appendData = () => {
  if (!chartRef.value) {
    message.warning('请先初始化图表')
    return
  }

  try {
    const lastTimestamp = klineData[klineData.length - 1].timestamp + 60000 // 加1分钟
    const newData = {
      close: 5000 + Math.random() * 100 - 50,
      high: 5000 + Math.random() * 120,
      low: 5000 - Math.random() * 80,
      open: 5000 + Math.random() * 60 - 30,
      timestamp: lastTimestamp,
      volume: Math.floor(Math.random() * 300) + 50
    }
    
    // 修正数据确保逻辑正确
    newData.high = Math.max(newData.high, newData.open, newData.close)
    newData.low = Math.min(newData.low, newData.open, newData.close)

    chartRef.value.updateData(newData)
    klineData.push(newData)
    
    console.log('➕ 新增K线数据:', newData)
    message.success('成功添加新K线数据！')
  } catch (error) {
    console.error('❌ 添加数据失败:', error)
    message.error(`添加数据失败: ${error instanceof Error ? error.message : '未知错误'}`)
  }
}

// 重置缩放
const resetZoom = () => {
  if (!chartRef.value) {
    message.warning('请先初始化图表')
    return
  }

  try {
    // 通过重新设置可见范围来重置缩放
    chartRef.value.scrollToDataIndex(0)
    console.log('🔄 图表缩放已重置')
    message.success('图表缩放已重置！')
  } catch (error) {
    console.error('❌ 重置缩放失败:', error)
    message.error(`重置缩放失败: ${error instanceof Error ? error.message : '未知错误'}`)
  }
}

// 销毁图表
const destroyChart = () => {
  if (chartRef.value) {
    try {
      dispose(chartRef.value)
      chartRef.value = null
      console.log('🗑️ 图表已销毁')
      message.success('图表已销毁！')
    } catch (error) {
      console.error('❌ 销毁图表失败:', error)
      message.error(`销毁图表失败: ${error instanceof Error ? error.message : '未知错误'}`)
    }
  }
}

// 生命周期管理
onMounted(() => {
  console.log('🚀 KLineChart v9.8.10 源码测试页面已加载')
  console.log('📊 KLineChart 版本:', version())
  
  // 延迟初始化，确保DOM已渲染
  setTimeout(() => {
    const chart = initChart()
    if (chart) {
      // 自动加载测试数据
      setTimeout(() => {
        loadData()
      }, 100)
    }
  }, 100)
})

onUnmounted(() => {
  console.log('🔄 页面卸载，清理图表资源')
  if (chartRef.value) {
    dispose(chartRef.value)
  }
})
</script>

<template>
  <div class="klinechart-v9-test">
    <!-- 页面标题和信息 -->
    <n-card class="info-card" :bordered="false">
      <div class="info-content">
        <n-text tag="h2" type="primary">
          KLineChart v9.8.10 源码测试
        </n-text>
        <n-text depth="3" tag="div" style="margin-top: 8px;">
          使用本地集成的 KLineChart v9.8.10 源码进行基础功能测试
        </n-text>
        <n-text depth="3" tag="div" style="margin-top: 4px;">
          导入路径: @/components/klinecharts-v9
        </n-text>
      </div>
    </n-card>

    <!-- 控制面板 -->
    <n-card class="control-card" :bordered="false">
      <n-space>
        <n-button type="primary" @click="initChart">
          重新初始化
        </n-button>
        <n-button type="info" @click="loadData">
          加载数据
        </n-button>
        <n-button type="success" @click="appendData">
          添加数据
        </n-button>
        <n-button type="warning" @click="clearData">
          清空数据
        </n-button>
        <n-button type="default" @click="resetZoom">
          重置缩放
        </n-button>
        <n-button type="error" @click="destroyChart">
          销毁图表
        </n-button>
      </n-space>
    </n-card>

    <!-- 图表容器 -->
    <n-card class="chart-card" :bordered="false">
      <div 
        ref="containerRef"
        id="klinechart-container" 
        class="chart-container"
      />
    </n-card>

    <!-- 状态信息 -->
    <n-card class="status-card" :bordered="false">
      <n-text depth="3" style="font-size: 12px;">
        图表状态: {{ chartRef ? '已初始化' : '未初始化' }} | 
        数据条数: {{ klineData.length }} | 
        容器ID: klinechart-container
      </n-text>
    </n-card>
  </div>
</template>

<style scoped>
.klinechart-v9-test {
  padding: 20px;
  background: var(--bg-color, #f5f5f5);
  min-height: 100vh;
}

.info-card,
.control-card,
.chart-card,
.status-card {
  margin-bottom: 16px;
}

.info-content {
  text-align: center;
}

.chart-container {
  width: 100%;
  height: 600px;
  background: #ffffff;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
}

/* 暗色主题适配 */
:global(.dark) .klinechart-v9-test {
  background: #1a1a1a;
}

:global(.dark) .chart-container {
  background: #2d2d2d;
  border-color: #404040;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .klinechart-v9-test {
    padding: 10px;
  }
  
  .chart-container {
    height: 400px;
  }
}
</style>