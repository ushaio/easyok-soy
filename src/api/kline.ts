import { request } from '../service/request';

// K线数据接口
export interface KlineData {
  id?: string;
  symbolId?: string;
  symbol: string;
  timestamp: number;
  openPrice: number;
  highPrice: number;
  lowPrice: number;
  closePrice: number;
  volume?: number;
  quoteVolume?: number;
  tradeCount?: number;
  takerBuyVolume?: number;
  takerBuyQuoteVolume?: number;
  dataSource?: string;
  status?: string;
  remark?: string;
}

// 数据状态接口
export interface DataStatus {
  needUpdate: boolean;
  lastUpdateTime?: number;
  currentTime: number;
  timeSinceLastUpdate?: number;
}

// 更新结果接口
export interface UpdateResult {
  updatedCount: number;
  needUpdate: boolean;
  lastUpdateTime?: number;
}

/**
 * 获取K线数据（支持OKX分页参数）
 */
export function getKlineData(params: {
  exchange: string;
  symbol: string;
  timeframe: string;
  limit?: number;
  after?: string;   // OKX: 请求此时间戳之前（更旧的数据）的分页内容
  before?: string;  // OKX: 请求此时间戳之后（更新的数据）的分页内容 
  forceRefresh?: boolean;
}) {
  const requestParams: any = {
    limit: 300,
    forceRefresh: false,
    ...params
  };
  
  // OKX交易所特殊处理：确保分页参数正确传递
  if (params.exchange?.toLowerCase() === 'okx') {
    if (params.after) {
      requestParams.after = params.after;
    }
    if (params.before) {
      requestParams.before = params.before;
    }
  }
  
  return request<{
    data: KlineData[];
    hasMore?: {
      forward: boolean;  // 是否还有更早的数据
      backward: boolean; // 是否还有更新的数据
    };
  }>({
    url: `/exchange/${params.exchange}/kline/data`,
    method: 'get',
    params: requestParams
  });
}

/**
 * 获取分页K线数据（统一接口，兼容不同交易所）
 */
export function getPaginatedKlineData(params: {
  exchange: string;
  symbol: string;
  timeframe: string;
  limit?: number;
  after?: string;   // 获取此时间戳之前的数据（历史数据）
  before?: string;  // 获取此时间戳之后的数据（最新数据）
  type?: 'init' | 'forward' | 'backward'; // 加载类型
}) {
  return getKlineData(params);
}

/**
 * 转换K线数据格式为图表数据
 */
export function convertKlineDataToChartFormat(klineData: KlineData[]) {
  // 安全检查：确保传入的是数组
  if (!Array.isArray(klineData)) {
    console.warn('convertKlineDataToChartFormat: 传入的数据不是数组格式', klineData);
    return [];
  }

  console.log('convertKlineDataToChartFormat: 开始转换，总数据条数:', klineData.length);
  console.log('convertKlineDataToChartFormat: 第一条数据结构:', klineData[0]);

  const result = klineData
    .filter(item => {
      // 验证数据完整性
      if (!item || typeof item !== 'object') {
        console.warn('convertKlineDataToChartFormat: 无效的数据项', item);
        return false;
      }

      // 检查必要字段
      const requiredFields = ['timestamp', 'openPrice', 'highPrice', 'lowPrice', 'closePrice'];
      const missingFields = requiredFields.filter(field => {
        const value = item[field as keyof KlineData];
        return (
          value === undefined ||
          value === null ||
          value === '' ||
          (typeof value === 'number' && isNaN(value)) ||
          (typeof value === 'string' && (value === '' || isNaN(Number(value))))
        );
      });

      if (missingFields.length > 0) {
        console.warn('convertKlineDataToChartFormat: 数据项缺少必要字段', {
          item: {
            timestamp: item.timestamp,
            openPrice: item.openPrice,
            highPrice: item.highPrice,
            lowPrice: item.lowPrice,
            closePrice: item.closePrice
          },
          missingFields
        });
        return false;
      }

      return true;
    })
    .map(item => ({
      timestamp: item.timestamp,
      open: Number(item.openPrice),
      high: Number(item.highPrice),
      low: Number(item.lowPrice),
      close: Number(item.closePrice),
      volume: Number(item.volume || 0),
      turnover: Number(item.quoteVolume || Number(item.closePrice) * Number(item.volume || 0))
    }));

  console.log('convertKlineDataToChartFormat: 转换完成，有效数据条数:', result.length);
  if (result.length > 0) {
    console.log('convertKlineDataToChartFormat: 第一条转换后的数据:', result[0]);
  }

  return result;
}

/**
 * 获取时间框架的毫秒间隔
 */
export function getTimeframeInterval(timeframe: string): number {
  const intervals: Record<string, number> = {
    '1m': 60 * 1000,
    '3m': 3 * 60 * 1000,
    '5m': 5 * 60 * 1000,
    '10m': 10 * 60 * 1000,
    '15m': 15 * 60 * 1000,
    '30m': 30 * 60 * 1000,
    '1h': 60 * 60 * 1000,
    '2h': 2 * 60 * 60 * 1000,
    '4h': 4 * 60 * 60 * 1000,
    '6h': 6 * 60 * 60 * 1000,
    '8h': 8 * 60 * 60 * 1000,
    '12h': 12 * 60 * 60 * 1000,
    '1d': 24 * 60 * 60 * 1000,
    '3d': 3 * 24 * 60 * 60 * 1000,
    '1w': 7 * 24 * 60 * 60 * 1000,
    '1M': 30 * 24 * 60 * 60 * 1000,
    '1y': 365 * 24 * 60 * 60 * 1000
  };

  return intervals[timeframe] || 60 * 1000;
}
