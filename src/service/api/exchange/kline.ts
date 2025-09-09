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

// K线请求参数 - 统一格式
export interface KLineParams {
  symbol: string; // 交易对 (统一格式)
  timeframe: string; // 时间粒度 (统一格式)
  limit?: number; // 返回数据条数，默认100，最大1000
  after?: string; // 分页游标-请求此时间戳之前的数据
  before?: string; // 分页游标-请求此时间戳之后的数据
}

// API响应数据结构 - 更宽松的类型定义，支持多种响应格式
export interface KLineApiResponse {
  code?: string | number | null; // 支持字符串、数字和null类型
  msg?: string;
  message?: string;
  exchange?: string;
  count?: number;
  data?: KLineData[] | null;
  // 支持其他可能的响应字段
  success?: boolean;
  result?: KLineData[];
  // 支持任意额外字段
  [key: string]: any;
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
 * 处理K线API响应，统一不同响应格式
 * @param response API原始响应
 * @returns 标准化的K线数据数组
 */
function processKLineResponse(response: KLineApiResponse): KLineData[] {
  console.log('📡 Processing K-line API response:', {
    responseType: typeof response,
    isArray: Array.isArray(response),
    hasCode: 'code' in response,
    codeValue: response.code,
    hasData: 'data' in response,
    dataLength: response.data?.length || 0
  });

  let data: KLineData[] = [];
  let isSuccess = false;
  let successPath = '';

  // 检查不同的成功标识
  if (response.success === true) {
    // 格式1: { success: true, data: [...] }
    isSuccess = true;
    successPath = 'success===true';
    data = response.data || response.result || [];
  } else if (response.code !== undefined) {
    // 格式2: { code: '0'/'200'/200, data: [...] }
    const code = String(response.code);
    if (code === '0' || code === '200' || code === 'success') {
      isSuccess = true;
      successPath = `code=${code}`;
      data = response.data || response.result || [];
    }
  } else if (Array.isArray(response)) {
    // 格式3: 直接返回数组 [...]
    isSuccess = true;
    successPath = 'directArray';
    data = response as unknown as KLineData[];
  } else if (response.data && Array.isArray(response.data)) {
    // 格式4: 有数据数组就认为成功
    isSuccess = true;
    successPath = 'hasDataArray';
    data = response.data;
  }

  console.log('📊 Response processing result:', {
    isSuccess,
    successPath,
    dataCount: data.length
  });

  if (!isSuccess) {
    const errorMsg = response.msg || response.message || '接口返回错误';
    throw new Error(`API Error: code=${response.code}, msg=${errorMsg}`);
  }

  return data;
}

/**
 * 获取现货K线数据（通用方法，根据K线类型调用相应接口）
 * @param exchangeCode 交易所代码
 * @param klineType K线类型: 'spot'(现货), 'index'(指数), 'mark'(标记价格)
 * @param params 请求参数
 * @returns 处理后的K线数据数组
 */
export async function fetchKLineData(
  exchangeCode: string,
  klineType: string,
  params: KLineParams
): Promise<KLineData[]> {
  try {
    console.log('🔄 Fetching K-line data:', { exchangeCode, klineType, params });

    let response: KLineApiResponse;

    switch (klineType) {
      case 'index':
        response = await fetchIndexCandles(exchangeCode, params);
        break;
      case 'mark':
        response = await fetchMarkPriceCandles(exchangeCode, params);
        break;
      case 'spot':
      default:
        // 现货K线使用历史数据接口
        response = await fetchHistoryCandles(exchangeCode, params);
        break;
    }

    const data = processKLineResponse(response);

    console.log('✅ K-line data fetched successfully:', {
      count: data.length,
      firstItem: data[0],
      lastItem: data[data.length - 1]
    });

    return data;
  } catch (error: any) {
    console.error('❌ Failed to fetch K-line data:', {
      error,
      message: error.message,
      params: { exchangeCode, klineType, params }
    });
    throw error;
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
 * @param symbol 交易对 (各交易所格式)
 * @param timeframe 时间周期 (标准格式)
 * @param limit 数据条数限制
 * @param after 分页参数 - 请求此时间戳之前的数据
 */
export function buildKLineParams(
  exchangeCode: string,
  symbol: string,
  timeframe: string,
  limit: number = 500,
  after?: string
): KLineParams {
  // 转换时间粒度到交易所格式
  const mapping = TIME_GRANULARITY_MAPPING[exchangeCode as keyof typeof TIME_GRANULARITY_MAPPING];
  const convertedTimeframe = mapping?.[timeframe as keyof typeof mapping] || timeframe;

  return {
    symbol,
    timeframe: convertedTimeframe,
    limit,
    ...(after && { after })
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
