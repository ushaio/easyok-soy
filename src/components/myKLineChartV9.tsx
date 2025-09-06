/**
 * MyKLineChartV9 - KLineChart v9.8.10 封装组件
 * 
 * 基于官方KLineChart v9 API封装，提供更易用的Vue组件接口
 * 支持常用的K线图功能：数据加载、指标添加、样式配置等
 */

import { 
  nextTick, 
  onMounted, 
  onUnmounted, 
  reactive, 
  ref, 
  watch, 
  defineComponent,
  type PropType,
  type Ref
} from 'vue'
import { init, dispose, version } from '@/components/klinecharts-v9'
import type { Chart, KLineData } from '@/components/klinecharts-v9'

// 组件配置接口
export interface MyKLineChartOptions {
  // 基础配置
  locale?: string
  timezone?: string
  thousandsSeparator?: string
  decimalFoldThreshold?: number
  
  // 样式配置
  theme?: 'light' | 'dark' | string | object
  
  // 图表行为配置
  zoomEnabled?: boolean
  scrollEnabled?: boolean
  crosshairEnabled?: boolean
  
  // 价格和成交量精度
  pricePrecision?: number
  volumePrecision?: number
  
  // 偏移距离
  offsetRightDistance?: number
  maxOffsetLeftDistance?: number
  maxOffsetRightDistance?: number
  
  // 蜡烛柱宽度
  barSpace?: number
  
  // 最小可见蜡烛数
  leftMinVisibleBarCount?: number
  rightMinVisibleBarCount?: number
}

// 指标配置接口
export interface IndicatorConfig {
  name: string
  shortName?: string
  precision?: number
  calcParams?: any[]
  visible?: boolean
  paneOptions?: {
    id?: string
    height?: number
    minHeight?: number
    dragEnabled?: boolean
    position?: 'top' | 'bottom'
    gap?: {
      top?: number
      bottom?: number
    }
  }
}

// 覆盖物配置接口
export interface OverlayConfig {
  name: string
  id?: string
  groupId?: string
  points: Array<{
    timestamp?: number
    dataIndex?: number
    value?: number
  }>
  styles?: object
  lock?: boolean
  visible?: boolean
  mode?: 'normal' | 'weak_magnet' | 'strong_magnet'
}

// 事件类型
export interface ChartEvents {
  onDataReady?: () => void
  onZoom?: (data?: any) => void
  onScroll?: (data?: any) => void
  onVisibleRangeChange?: (data?: any) => void
  onCrosshairChange?: (data?: any) => void
  onCandleBarClick?: (data?: any) => void
  onTooltipIconClick?: (data?: any) => void
  onPaneDrag?: (data?: any) => void
}

export default defineComponent({
  name: 'MyKLineChartV9',
  
  props: {
    // K线数据
    data: {
      type: Array as PropType<KLineData[]>,
      default: () => []
    },
    
    // 图表配置
    options: {
      type: Object as PropType<MyKLineChartOptions>,
      default: () => ({})
    },
    
    // 指标列表
    indicators: {
      type: Array as PropType<IndicatorConfig[]>,
      default: () => []
    },
    
    // 覆盖物列表
    overlays: {
      type: Array as PropType<OverlayConfig[]>,
      default: () => []
    },
    
    // 图表高度
    height: {
      type: [String, Number],
      default: '400px'
    },
    
    // 图表宽度
    width: {
      type: [String, Number],
      default: '100%'
    },
    
    // 是否加载更多数据
    loadMore: {
      type: Boolean,
      default: false
    },
    
    // 事件处理
    events: {
      type: Object as PropType<ChartEvents>,
      default: () => ({})
    },
    
    // 是否自动调整大小
    autoResize: {
      type: Boolean,
      default: true
    }
  },
  
  emits: [
    'chart-ready',
    'data-loaded',
    'load-more-data',
    'indicator-created',
    'overlay-created',
    'zoom',
    'scroll',
    'crosshair-change',
    'candle-click'
  ],
  
  setup(props, { emit, expose }) {
    const chartContainer: Ref<HTMLElement | null> = ref(null)
    const chartInstance: Ref<Chart | null> = ref(null)
    const chartId = `klinechart_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    
    // 响应式状态
    const state = reactive({
      isInitialized: false,
      isDataLoaded: false,
      visibleRange: { from: 0, to: 0, realFrom: 0, realTo: 0 },
      currentIndicators: new Map<string, string>(), // name -> paneId
      currentOverlays: new Set<string>() // overlay ids
    })
    
    // 初始化图表
    const initChart = async () => {
      if (!chartContainer.value) {
        console.error('❌ Chart container not found')
        return
      }
      
      try {
        console.log('🚀 Initializing MyKLineChartV9, version:', version())
        
        // 合并初始化选项
        const initOptions: any = {
          locale: props.options.locale || 'zh-CN',
          timezone: props.options.timezone,
          thousandsSeparator: props.options.thousandsSeparator,
          decimalFoldThreshold: props.options.decimalFoldThreshold
        }
        
        // 设置样式主题
        if (props.options.theme) {
          initOptions.styles = props.options.theme
        }
        
        // 初始化图表实例
        const chart = init(chartId, initOptions)
        if (!chart) {
          throw new Error('Failed to initialize chart')
        }
        
        chartInstance.value = chart
        state.isInitialized = true
        
        console.log('✅ Chart initialized successfully')
        emit('chart-ready', chart)
        
        // 应用配置
        await applyChartOptions()
        
        // 订阅事件
        subscribeEvents()
        
        // 加载数据
        if (props.data && props.data.length > 0) {
          await loadData(props.data)
        }
        
        // 创建指标
        if (props.indicators && props.indicators.length > 0) {
          await createIndicators()
        }
        
        // 创建覆盖物
        if (props.overlays && props.overlays.length > 0) {
          await createOverlays()
        }
        
      } catch (error) {
        console.error('❌ Chart initialization failed:', error)
        throw error
      }
    }
    
    // 应用图表配置
    const applyChartOptions = async () => {
      if (!chartInstance.value) return
      
      const chart = chartInstance.value
      const options = props.options
      
      // 设置精度
      if (options.pricePrecision !== undefined || options.volumePrecision !== undefined) {
        chart.setPriceVolumePrecision(
          options.pricePrecision ?? 2,
          options.volumePrecision ?? 0
        )
      }
      
      // 设置缩放和滚动
      if (options.zoomEnabled !== undefined) {
        chart.setZoomEnabled(options.zoomEnabled)
      }
      
      if (options.scrollEnabled !== undefined) {
        chart.setScrollEnabled(options.scrollEnabled)
      }
      
      // 设置偏移距离
      if (options.offsetRightDistance !== undefined) {
        chart.setOffsetRightDistance(options.offsetRightDistance)
      }
      
      if (options.maxOffsetLeftDistance !== undefined) {
        chart.setMaxOffsetLeftDistance(options.maxOffsetLeftDistance)
      }
      
      if (options.maxOffsetRightDistance !== undefined) {
        chart.setMaxOffsetRightDistance(options.maxOffsetRightDistance)
      }
      
      // 设置蜡烛柱宽度
      if (options.barSpace !== undefined) {
        chart.setBarSpace(options.barSpace)
      }
      
      // 设置最小可见蜡烛数
      if (options.leftMinVisibleBarCount !== undefined) {
        chart.setLeftMinVisibleBarCount(options.leftMinVisibleBarCount)
      }
      
      if (options.rightMinVisibleBarCount !== undefined) {
        chart.setRightMinVisibleBarCount(options.rightMinVisibleBarCount)
      }
      
      // 设置时区
      if (options.timezone) {
        chart.setTimezone(options.timezone)
      }
    }
    
    // 加载数据
    const loadData = async (data: KLineData[]) => {
      if (!chartInstance.value || !data || data.length === 0) return
      
      try {
        console.log('📊 Loading data, count:', data.length)
        chartInstance.value.applyNewData(data, props.loadMore)
        state.isDataLoaded = true
        emit('data-loaded', data)
        console.log('✅ Data loaded successfully')
      } catch (error) {
        console.error('❌ Failed to load data:', error)
        throw error
      }
    }
    
    // 更新数据
    const updateData = (data: KLineData) => {
      if (!chartInstance.value) return
      
      try {
        chartInstance.value.updateData(data)
      } catch (error) {
        console.error('❌ Failed to update data:', error)
      }
    }
    
    // 创建指标
    const createIndicators = async () => {
      if (!chartInstance.value || !props.indicators) return
      
      for (const indicator of props.indicators) {
        try {
          const paneId = chartInstance.value.createIndicator(
            indicator.name,
            false, // isStack
            indicator.paneOptions || null
          )
          
          if (paneId) {
            state.currentIndicators.set(indicator.name, paneId)
            emit('indicator-created', { name: indicator.name, paneId })
            console.log('✅ Indicator created:', indicator.name, 'in pane:', paneId)
          }
          
          // 覆盖指标配置
          if (indicator.shortName || indicator.precision !== undefined || indicator.calcParams || indicator.visible !== undefined) {
            const override: any = { name: indicator.name }
            if (indicator.shortName) override.shortName = indicator.shortName
            if (indicator.precision !== undefined) override.precision = indicator.precision
            if (indicator.calcParams) override.calcParams = indicator.calcParams
            if (indicator.visible !== undefined) override.visible = indicator.visible
            
            chartInstance.value.overrideIndicator(override, paneId)
          }
        } catch (error) {
          console.error(`❌ Failed to create indicator ${indicator.name}:`, error)
        }
      }
    }
    
    // 创建覆盖物
    const createOverlays = async () => {
      if (!chartInstance.value || !props.overlays) return
      
      for (const overlay of props.overlays) {
        try {
          const overlayId = chartInstance.value.createOverlay(overlay)
          
          if (overlayId) {
            state.currentOverlays.add(overlayId)
            emit('overlay-created', { name: overlay.name, id: overlayId })
            console.log('✅ Overlay created:', overlay.name, 'id:', overlayId)
          }
        } catch (error) {
          console.error(`❌ Failed to create overlay ${overlay.name}:`, error)
        }
      }
    }
    
    // 订阅事件
    const subscribeEvents = () => {
      if (!chartInstance.value) return
      
      const chart = chartInstance.value
      const events = props.events
      
      // 数据就绪事件
      if (events.onDataReady) {
        chart.subscribeAction('onDataReady', events.onDataReady)
      }
      
      // 缩放事件
      if (events.onZoom) {
        chart.subscribeAction('onZoom', (data) => {
          events.onZoom?.(data)
          emit('zoom', data)
        })
      }
      
      // 滚动事件
      if (events.onScroll) {
        chart.subscribeAction('onScroll', (data) => {
          events.onScroll?.(data)
          emit('scroll', data)
        })
      }
      
      // 可见范围变化事件
      if (events.onVisibleRangeChange) {
        chart.subscribeAction('onVisibleRangeChange', (data) => {
          events.onVisibleRangeChange?.(data)
          state.visibleRange = chart.getVisibleRange()
        })
      }
      
      // 十字光标变化事件
      if (events.onCrosshairChange) {
        chart.subscribeAction('onCrosshairChange', (data) => {
          events.onCrosshairChange?.(data)
          emit('crosshair-change', data)
        })
      }
      
      // 蜡烛点击事件
      if (events.onCandleBarClick) {
        chart.subscribeAction('onCandleBarClick', (data) => {
          events.onCandleBarClick?.(data)
          emit('candle-click', data)
        })
      }
      
      // 提示图标点击事件
      if (events.onTooltipIconClick) {
        chart.subscribeAction('onTooltipIconClick', events.onTooltipIconClick)
      }
      
      // 面板拖拽事件
      if (events.onPaneDrag) {
        chart.subscribeAction('onPaneDrag', events.onPaneDrag)
      }
      
      // 设置加载更多数据回调
      if (props.loadMore) {
        chart.setLoadDataCallback((params) => {
          emit('load-more-data', params)
        })
      }
    }
    
    // 调整图表大小
    const resize = () => {
      if (chartInstance.value && state.isInitialized) {
        chartInstance.value.resize()
      }
    }
    
    // 监听数据变化
    watch(
      () => props.data,
      (newData) => {
        if (newData && newData.length > 0 && state.isInitialized) {
          loadData(newData)
        }
      },
      { deep: true }
    )
    
    // 监听配置变化
    watch(
      () => props.options,
      () => {
        if (state.isInitialized) {
          applyChartOptions()
        }
      },
      { deep: true }
    )
    
    // 监听窗口大小变化
    let resizeObserver: ResizeObserver | null = null
    
    onMounted(async () => {
      await nextTick()
      await initChart()
      
      // 设置自动调整大小
      if (props.autoResize && chartContainer.value) {
        resizeObserver = new ResizeObserver(() => {
          resize()
        })
        resizeObserver.observe(chartContainer.value)
      }
    })
    
    onUnmounted(() => {
      if (chartInstance.value) {
        // 取消所有事件订阅
        const eventTypes = ['onDataReady', 'onZoom', 'onScroll', 'onVisibleRangeChange', 'onCrosshairChange', 'onCandleBarClick', 'onTooltipIconClick', 'onPaneDrag']
        eventTypes.forEach(type => {
          chartInstance.value?.unsubscribeAction(type as any)
        })
        
        // 销毁图表
        dispose(chartId)
        chartInstance.value = null
      }
      
      // 清理ResizeObserver
      if (resizeObserver) {
        resizeObserver.disconnect()
        resizeObserver = null
      }
      
      console.log('🔄 Chart disposed')
    })
    
    // 暴露的方法
    expose({
      // 图表实例和状态
      chartInstance,
      state,
      
      // 基础操作方法
      resize,
      loadData,
      updateData,
      
      // 指标操作
      createIndicator: (config: IndicatorConfig) => {
        if (chartInstance.value) {
          const paneId = chartInstance.value.createIndicator(config.name, false, config.paneOptions || null)
          if (paneId) {
            state.currentIndicators.set(config.name, paneId)
            return paneId
          }
        }
        return null
      },
      
      removeIndicator: (name: string) => {
        const paneId = state.currentIndicators.get(name)
        if (chartInstance.value && paneId) {
          chartInstance.value.removeIndicator(paneId, name)
          state.currentIndicators.delete(name)
        }
      },
      
      // 覆盖物操作
      createOverlay: (config: OverlayConfig) => {
        if (chartInstance.value) {
          const overlayId = chartInstance.value.createOverlay(config)
          if (overlayId) {
            state.currentOverlays.add(overlayId)
            return overlayId
          }
        }
        return null
      },
      
      removeOverlay: (id: string) => {
        if (chartInstance.value && state.currentOverlays.has(id)) {
          chartInstance.value.removeOverlay(id)
          state.currentOverlays.delete(id)
        }
      },
      
      // 导航方法
      scrollByDistance: (distance: number, animationDuration?: number) => {
        chartInstance.value?.scrollByDistance(distance, animationDuration)
      },
      
      scrollToRealTime: (animationDuration?: number) => {
        chartInstance.value?.scrollToRealTime(animationDuration)
      },
      
      scrollToDataIndex: (dataIndex: number, animationDuration?: number) => {
        chartInstance.value?.scrollToDataIndex(dataIndex, animationDuration)
      },
      
      scrollToTimestamp: (timestamp: number, animationDuration?: number) => {
        chartInstance.value?.scrollToTimestamp(timestamp, animationDuration)
      },
      
      // 缩放方法
      zoomAtCoordinate: (scale: number, coordinate?: { x: number; y: number }, animationDuration?: number) => {
        chartInstance.value?.zoomAtCoordinate(scale, coordinate, animationDuration)
      },
      
      zoomAtDataIndex: (scale: number, dataIndex: number, animationDuration?: number) => {
        chartInstance.value?.zoomAtDataIndex(scale, dataIndex, animationDuration)
      },
      
      // 坐标转换
      convertToPixel: (value: any, finder: any) => {
        return chartInstance.value?.convertToPixel(value, finder)
      },
      
      convertFromPixel: (coordinate: any, finder: any) => {
        return chartInstance.value?.convertFromPixel(coordinate, finder)
      },
      
      // 获取信息
      getDataList: () => {
        return chartInstance.value?.getDataList() || []
      },
      
      getVisibleRange: () => {
        return chartInstance.value?.getVisibleRange() || state.visibleRange
      },
      
      // 图片导出
      getConvertPictureUrl: (includeOverlay?: boolean, type?: string, backgroundColor?: string) => {
        return chartInstance.value?.getConvertPictureUrl(includeOverlay, type, backgroundColor)
      }
    })
    
    return {
      chartContainer,
      chartId,
      state
    }
  },
  
  render() {
    const heightStyle = typeof this.height === 'number' ? `${this.height}px` : this.height
    const widthStyle = typeof this.width === 'number' ? `${this.width}px` : this.width
    
    return (
      <div class="my-kline-chart-v9">
        <div
          ref="chartContainer"
          id={this.chartId}
          style={{
            width: widthStyle,
            height: heightStyle,
            backgroundColor: '#ffffff',
            borderRadius: '4px'
          }}
        />
      </div>
    )
  }
})