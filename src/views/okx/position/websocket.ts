import { ref, onUnmounted } from 'vue'
import { subscribeOkxChannel, unsubscribeOkxChannel } from '@/utils/okxWebSocketManager'
import type { Api } from '@/typings/api'

export interface TickerData {
  instId: string
  last: string
  lastSz: string
  askPx: string
  askSz: string
  bidPx: string
  bidSz: string
  open24h: string
  high24h: string
  low24h: string
  vol24h: string
  volCcy24h: string
  ts: string
}

/**
 * WebSocket管理Hook
 */
export function usePositionWebSocket() {
  const tickerData = ref<Record<string, TickerData>>({})
  const subscribedChannels = ref<Set<string>>(new Set())

  /**
   * 订阅持仓行情数据
   */
  const subscribePositionTickers = (positions: Api.OkxPosition[]) => {
    // 取消之前的订阅
    unsubscribeAllTickers()

    // 订阅新的行情数据
    positions.forEach(position => {
      if (position.instId) {
        const channel = `tickers:${position.instId}`
        if (!subscribedChannels.value.has(channel)) {
          subscribeOkxChannel('tickers', { instId: position.instId }, (data: any) => {
            if (data && data.instId) {
              tickerData.value[data.instId] = data
            }
          })
          subscribedChannels.value.add(channel)
        }
      }
    })
  }

  /**
   * 取消所有行情订阅
   */
  const unsubscribeAllTickers = () => {
    subscribedChannels.value.forEach(channel => {
      const [channelType, instId] = channel.split(':')
      if (channelType === 'tickers' && instId) {
        unsubscribeOkxChannel('tickers', { instId })
      }
    })
    subscribedChannels.value.clear()
    tickerData.value = {}
  }

  /**
   * 获取指定交易对的当前价格
   */
  const getCurrentPrice = (instId: string): number => {
    const ticker = tickerData.value[instId]
    return ticker ? parseFloat(ticker.last) : 0
  }

  /**
   * 获取指定交易对的行情数据
   */
  const getTickerData = (instId: string): TickerData | null => {
    return tickerData.value[instId] || null
  }

  // 组件卸载时清理订阅
  onUnmounted(() => {
    unsubscribeAllTickers()
  })

  return {
    tickerData,
    subscribePositionTickers,
    unsubscribeAllTickers,
    getCurrentPrice,
    getTickerData
  }
}