import axios from 'axios';

// OKX API基础配置
const OKX_BASE_URL = 'https://www.okx.com';

// 创建axios实例
const okxApi = axios.create({
  baseURL: OKX_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// K线数据接口返回类型 - OKX返回的是数组格式 [ts,o,h,l,c,confirm]
export type OKXKlineData = [string, string, string, string, string, string];

// API响应类型
export interface OKXApiResponse<T> {
  code: string;
  msg: string;
  data: T;
}

// K线数据请求参数
export interface KlineParams {
  instId: string;   // 现货指数，如 BTC-USD
  bar?: string;     // 时间粒度，默认1m
  limit?: string;   // 分页返回的结果集数量，最大100，默认100
  after?: string;   // 请求此时间戳之前（更旧的数据）的分页内容
  before?: string;  // 请求此时间戳之后（更新的数据）的分页内容
}

// 获取指数K线数据
export async function getIndexCandles(params: KlineParams): Promise<OKXKlineData[]> {
  try {
    const response = await okxApi.get<OKXApiResponse<OKXKlineData[]>>('/api/v5/market/index-candles', {
      params: {
        instId: params.instId,
        bar: params.bar || '1m',
        limit: params.limit || '100',
        after: params.after,
        before: params.before
      }
    });

    console.log('OKX API原始响应:', response.data);

    if (response.data.code === '0') {
      return response.data.data || [];
    } else {
      throw new Error(`OKX API错误: ${response.data.msg}`);
    }
  } catch (error: any) {
    console.error('获取OKX K线数据失败:', error);
    // 如果是网络错误或CORS错误，提供更友好的错误信息
    if (error.code === 'ERR_NETWORK' || error.message.includes('CORS')) {
      throw new Error('网络连接失败，请检查网络或联系开发者');
    }
    throw error;
  }
}

// 获取指数历史K线数据
export async function getHistoryIndexCandles(params: KlineParams): Promise<OKXKlineData[]> {
  try {
    const response = await okxApi.get<OKXApiResponse<OKXKlineData[]>>('/api/v5/market/history-index-candles', {
      params: {
        instId: params.instId,
        bar: params.bar || '1m', 
        limit: params.limit || '100',
        after: params.after,
        before: params.before
      }
    });

    if (response.data.code === '0') {
      return response.data.data || [];
    } else {
      throw new Error(`OKX API错误: ${response.data.msg}`);
    }
  } catch (error: any) {
    console.error('获取OKX历史K线数据失败:', error);
    throw error;
  }
}

// 将交易对ID转换为OKX指数格式
export function convertToOKXInstId(instrumentId: string): string {
  if (!instrumentId) return 'BTC-USD';
  
  // 移除可能的交易对后缀，转换为指数格式
  // 例如: BTC-USDT -> BTC-USD, ETH-USDT -> ETH-USD
  const baseCurrency = instrumentId.split('-')[0];
  return `${baseCurrency}-USD`;
}

// 将周期参数转换为OKX API格式
export function convertPeriodToOKXBar(period: string): string {
  const periodMap: Record<string, string> = {
    '1s': '1m',    // OKX最小周期是1分钟
    '1m': '1m',
    '3m': '3m', 
    '5m': '5m',
    '15m': '15m',
    '30m': '30m',
    '1h': '1H',
    '2h': '2H',
    '4h': '4H',
    '6h': '6H',
    '8h': '12H',   // OKX没有8小时，使用12小时
    '12h': '12H',
    '1d': '1D',
    '3d': '1D',    // OKX没有3天，使用1天
    '1w': '1W',
    '1M': '1M'
  };
  
  return periodMap[period] || '1m';
} 