import { request } from '@/service/request';

/**
 * 行情数据响应接口
 */
interface MarketResponse {
  code: number;
  msg: string;
  data: any[];
}

/**
 * 获取OKX所有产品行情数据
 * @param instType 产品类型，例如：SPOT(现货)，SWAP(永续)，FUTURES(交割)，默认为SPOT
 * @returns 产品行情数据
 */
export function getOkxTickers(instType: string = 'SPOT') {
  return request<MarketResponse>({
    url: '/exchange/market/tickers',
    method: 'get',
    params: { instType }
  });
}

/**
 * 获取OKX单个产品行情数据
 * @param instId 产品ID，例如：BTC-USDT
 * @returns 产品行情数据
 */
export function getOkxTickerByInstId(instId: string) {
  return request<MarketResponse>({
    url: '/exchange/market/ticker',
    method: 'get',
    params: { instId }
  });
}

/**
 * 获取OKX所有产品K线数据
 * @param instId 产品ID，例如：BTC-USDT
 * @param bar K线周期，例如：1m,3m,5m,15m,30m,1H,2H,4H,6H,12H,1D,1W,1M,3M,6M,1Y
 * @param limit 返回的结果集数量，默认100
 * @returns K线数据
 */
export function getOkxCandles(instId: string, bar: string = '1D', limit: number = 100) {
  return request<MarketResponse>({
    url: '/exchange/market/candles',
    method: 'get',
    params: { instId, bar, limit }
  });
}

/**
 * 获取OKX产品深度数据
 * @param instId 产品ID，例如：BTC-USDT
 * @param sz 返回深度档位数量，最大400，默认为5
 * @returns 深度数据
 */
export function getOkxDepth(instId: string, sz: number = 5) {
  return request<MarketResponse>({
    url: '/exchange/market/books',
    method: 'get',
    params: { instId, sz }
  });
}

/**
 * 获取OKX所有可交易产品基础信息
 * @param instType 产品类型，例如：SPOT(现货)，SWAP(永续)，FUTURES(交割)，默认为SPOT
 * @returns 产品基础信息
 */
export function getOkxInstruments(instType: string = 'SPOT') {
  return request<MarketResponse>({
    url: '/exchange/market/instruments',
    method: 'get',
    params: { instType }
  });
}
