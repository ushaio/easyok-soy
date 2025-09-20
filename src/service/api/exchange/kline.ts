import { request } from '@/service/request';

// 使用全局API类型定义
export type KLineData = API.KLineChart.KLineDataItem;
export type KLineParams = API.KLineChart.KLineParams;
export type KLineApiResponse = API.KLineChart.KLineResponse;

/**
 * 获取指数K线数据
 * @param exchangeCode 交易所代码 (okx, binance, huobi)
 * @param params 请求参数
 */
export function fetchIndexCandles(exchangeCode: string, params: KLineParams) {
  return request<KLineApiResponse>({
    url: `/exchange/${exchangeCode}/kline/index-candles`,
    method: 'post',
    data: params // 直接传参数，不包装在对象中
  });
}

/**
 * 获取指数历史K线数据
 * @param exchangeCode 交易所代码
 * @param params 请求参数
 */
export function fetchHistoryIndexCandles(exchangeCode: string, params: KLineParams) {
  return request<KLineApiResponse>({
    url: `/exchange/${exchangeCode}/kline/history-index-candles`,
    method: 'post',
    data: params // 直接传参数
  });
}

/**
 * 获取标记价格K线数据
 * @param exchangeCode 交易所代码
 * @param params 请求参数
 */
export function fetchMarkPriceCandles(exchangeCode: string, params: KLineParams) {
  return request<KLineApiResponse>({
    url: `/exchange/${exchangeCode}/kline/mark-price-candles`,
    method: 'post',
    data: params // 直接传参数
  });
}

/**
 * 获取历史K线数据（✅）
 * @param exchangeCode 交易所代码
 * @param params 请求参数
 */
export function fetchHistoryCandles(exchangeCode: string, params: KLineParams) {
  return request<KLineApiResponse>({
    url: `/exchange/${exchangeCode}/kline/data`,
    method: 'get',
    params // 使用 params 传递查询参数
  });
}

/**
 * 获取标记价格历史K线数据
 * @param exchangeCode 交易所代码
 * @param params 请求参数
 */
export function fetchHistoryMarkPriceCandles(exchangeCode: string, params: KLineParams) {
  return request<KLineApiResponse>({
    url: `/exchange/${exchangeCode}/kline/history-mark-price-candles`,
    method: 'post',
    data: params // 直接传参数
  });
}

/**
 * 获取K线API帮助信息
 * @param exchangeCode 交易所代码
 */
export function fetchKLineApiHelp(exchangeCode: string) {
  return request<API.KLineChart.KLineHelpResponse>({
    url: `/exchange/${exchangeCode}/kline/help`,
    method: 'get'
  });
}

// 时间粒度映射
export const TIME_GRANULARITY_MAPPING: API.KLineChart.TimeGranularityMapping = {
  okx: {
    '1m': '1m',
    '3m': '3m',
    '5m': '5m',
    '15m': '15m',
    '30m': '30m',
    '1h': '1H',
    '4h': '4H',
    '1d': '1D',
    '1w': '1W',
    '1M': '1M'
  },
  binance: {
    '1m': '1m',
    '3m': '3m',
    '5m': '5m',
    '15m': '15m',
    '30m': '30m',
    '1h': '1h',
    '4h': '4h',
    '1d': '1d',
    '1w': '1w',
    '1M': '1M'
  },
  huobi: {
    '1m': '1min',
    '3m': '3min',
    '5m': '5min',
    '15m': '15min',
    '30m': '30min',
    '1h': '60min',
    '4h': '4hour',
    '1d': '1day',
    '1w': '1week',
    '1M': '1mon'
  }
};

/**
 * 转换时间粒度格式
 * @param exchangeCode 交易所代码
 * @param period 标准时间粒度对象 {span: number, type: string}
 */
export function convertTimeGranularity(exchangeCode: string, period: API.KLineChart.TimePeriod) {
  const mapping = TIME_GRANULARITY_MAPPING[exchangeCode as keyof typeof TIME_GRANULARITY_MAPPING];
  if (!mapping) return '1m';

  let key: string;

  switch (period.type) {
    case 'minute':
      key = `${period.span}m`;
      break;
    case 'hour':
      key = `${period.span}h`;
      break;
    case 'day':
      key = `${period.span}d`;
      break;
    case 'week':
      key = `${period.span}w`;
      break;
    case 'month':
      key = `${period.span}M`;
      break;
    default:
      key = '1m';
      break;
  }

  return mapping[key as keyof typeof mapping] || '1m';
}

/**
 * 构建K线请求参数 - 统一参数格式
 * @param exchangeCode 交易所代码
 * @param config 配置参数
 */
export function buildKLineParams(
  exchangeCode: string,
  config: {
    symbol: string;
    timeframe: string;
    limit?: number;
    after?: string;
    before?: string;
  }
): KLineParams {
  const { symbol, timeframe, limit = 500, after, before } = config;

  // 转换时间粒度到交易所格式
  const mapping = TIME_GRANULARITY_MAPPING[exchangeCode as keyof typeof TIME_GRANULARITY_MAPPING];
  const convertedTimeframe = mapping?.[timeframe as keyof typeof mapping] || timeframe;

  return {
    symbol,
    timeframe: convertedTimeframe,
    limit,
    ...(after && { after }),
    ...(before && { before })
  };
}

/**
 * WebSocket 实时K线数据订阅接口（预留，待实现）
 * @param exchangeCode 交易所代码
 * @param params 订阅参数
 * @param onMessage 数据回调函数
 */
export function subscribeKLineWebSocket(
  exchangeCode: string,
  params: {
    instId: string;
    klineType: 'spot' | 'index' | 'mark';
    bar: string;
  },
  onMessage: (data: KLineData) => void
) {
  // TODO1: 实现WebSocket连接和订阅逻辑
  // const wsUrl = `ws://localhost:8080/exchange/${exchangeCode}/kline/ws`;
  // const ws = new WebSocket(wsUrl);
  // ws.onmessage = (event) => {
  //   const klineData = JSON.parse(event.data);
  //   onMessage(klineData);
  // };
  console.log('WebSocket订阅功能待实现:', {
    exchangeCode,
    params,
    hasCallback: typeof onMessage === 'function'
  });
}
