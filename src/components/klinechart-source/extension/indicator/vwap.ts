/**
 * VWAP - Volume Weighted Average Price 成交量加权平均价
 * 自定义指标实现
 */

import type { IndicatorTemplate } from '../../component/Indicator'

interface Vwap {
  vwap?: number
  volume: number
  high: number
  low: number
  close: number
}

const vwap: IndicatorTemplate<Vwap, number> = {
  name: 'VWAP',
  shortName: 'VWAP',
  series: 'price',
  calcParams: [], // VWAP 通常不需要参数
  precision: 2,
  shouldOhlc: true,
  figures: [
    {
      key: 'vwap',
      title: 'VWAP: ',
      type: 'line',
      styles: ({ indicator, defaultStyles }) => {
        return { 
          color: '#FF6B35', // 橙红色
          style: 'solid',
          size: 2
        }
      }
    }
  ],
  calc: (dataList, indicator) => {
    let cumulativeTPV = 0; // 累计典型价格*成交量
    let cumulativeVolume = 0; // 累计成交量
    
    return dataList.reduce((prev, kLineData, i) => {
      const { high, low, close, volume, timestamp } = kLineData;
      
      // 计算典型价格 (High + Low + Close) / 3
      const typicalPrice = (high + low + close) / 3;
      
      // 累计典型价格*成交量
      cumulativeTPV += typicalPrice * volume;
      
      // 累计成交量
      cumulativeVolume += volume;
      
      // 计算VWAP
      const vwapValue = cumulativeVolume > 0 ? cumulativeTPV / cumulativeVolume : close;
      
      prev[timestamp] = { 
        high, 
        low, 
        close,
        volume, 
        vwap: vwapValue 
      };
      
      return prev;
    }, {});
  }
}

export default vwap