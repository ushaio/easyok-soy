import { request } from '@/service/request';

// K线数据接口类型定义
export interface KLineData {
  timestamp: number;
  open: number;
  close: number;
  high: number;
  low: number;
  volume?: number;
  turnover?: number;
  confirm?: string; // '0':未完结, '1':已完结
  exchange?: string;
}

// K线请求参数
export interface KLineParams {
  instId?: string; // OKX: 产品ID如BTC-USDT, BTC-USD
  symbol?: string; // 币安: 交易对如BTCUSDT
  bar?: string; // OKX: 时间粒度 1m,5m,15m,30m,1H,4H,1D等
  interval?: string; // 币安: 时间间隔
  after?: string; // 分页游标-请求此时间戳之前的数据
  before?: string; // 分页游标-请求此时间戳之后的数据
  limit?: number; // 返回数据条数，默认100，最大1000
}

// API响应数据结构
export interface KLineApiResponse {
  code: string;
  msg: string;
  exchange: string;
  count: number;
  data: KLineData[];
}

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
    method: 'post',
    data: params // 直接传参数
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
 * 获取现货K线数据（通用方法，根据K线类型调用相应接口）
 * @param exchangeCode 交易所代码
 * @param klineType K线类型: 'spot'(现货), 'index'(指数), 'mark'(标记价格)
 * @param params 请求参数
 */
export function fetchKLineData(exchangeCode: string, klineType: string, params: KLineParams) {
  switch (klineType) {
    case 'index':
      return fetchIndexCandles(exchangeCode, params);
    case 'mark':
      return fetchMarkPriceCandles(exchangeCode, params);
    case 'spot':
    default:
      // 现货K线可以使用指数K线接口，但需要传入现货交易对
      return fetchIndexCandles(exchangeCode, params);
  }
}

/**
 * 获取K线API帮助信息
 * @param exchangeCode 交易所代码
 */
export function fetchKLineApiHelp(exchangeCode: string) {
  return request({
    url: `/exchange/${exchangeCode}/kline/help`,
    method: 'get'
  });
}

// 时间粒度映射
export const TIME_GRANULARITY_MAPPING = {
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
export function convertTimeGranularity(exchangeCode: string, period: { span: number; type: string }) {
  const mapping = TIME_GRANULARITY_MAPPING[exchangeCode as keyof typeof TIME_GRANULARITY_MAPPING];
  if (!mapping) return '1m';

  const key =
    period.type === 'minute'
      ? `${period.span}m`
      : period.type === 'hour'
        ? `${period.span}h`
        : period.type === 'day'
          ? `${period.span}d`
          : period.type === 'week'
            ? `${period.span}w`
            : period.type === 'month'
              ? `${period.span}M`
              : '1m';

  return mapping[key as keyof typeof mapping] || '1m';
}

/**
 * 构建K线请求参数
 * @param exchangeCode 交易所代码
 * @param symbol 交易对
 * @param period 时间周期
 * @param limit 数据条数限制
 */
export function buildKLineParams(
  exchangeCode: string,
  symbol: string,
  period: { span: number; type: string },
  limit: number = 300
): KLineParams {
  const bar = convertTimeGranularity(exchangeCode, period);

  if (exchangeCode === 'okx') {
    return {
      instId: symbol,
      bar,
      limit
    };
  } else if (exchangeCode === 'binance') {
    return {
      symbol: symbol.replace('-', ''),
      interval: bar,
      limit
    };
  } else if (exchangeCode === 'huobi') {
    return {
      symbol: symbol.toLowerCase().replace('-', ''),
      period: bar,
      size: limit
    };
  }

  return {
    instId: symbol,
    bar,
    limit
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
  // TODO: 实现WebSocket连接和订阅逻辑
  // const wsUrl = `ws://localhost:8080/exchange/${exchangeCode}/kline/ws`;
  // const ws = new WebSocket(wsUrl);
  // ws.onmessage = (event) => {
  //   const klineData = JSON.parse(event.data);
  //   onMessage(klineData);
  // };
  console.log('WebSocket订阅功能待实现:', { exchangeCode, params });
}
