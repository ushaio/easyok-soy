import { request } from '@/service/request';

// 定义单个交易所的资产数据接口
interface ExchangeAssetData {
  exchangeCode: string;
  totalBal: string;
  ts: string;
  updateTime: string;
  funding: string;
  trading: string;
  earn: string;
  classic?: string;
  ccy: string;
}

// 定义多交易所响应格式
interface MultiExchangeAssetResponse {
  [exchangeCode: string]: ExchangeAssetData;
}

// 定义标准响应类型
interface AssetValuationResponse {
  code: number;
  msg: string;
  data: MultiExchangeAssetResponse;
}

/**
 * 获取总资产估值（通过交易所类型）
 * @param currency 货币类型，默认为USDT
 * @param exchangeCode 交易所代码，默认为okx
 * @returns 估值结果
 */
export function getExchangeAssetValuation(currency: string = 'USDT', exchangeCode: string = 'okx') {
  return request<AssetValuationResponse>({
    url: '/exchange/asset/asset-valuation',
    method: 'get',
    params: { currency, exchangeCode }
  });
}

/**
 * 获取欧易资产详情
 * @param currency 货币类型，默认为USDT
 * @param exchangeCode 交易所代码，默认为okx
 * @returns 资产详情结果
 */
export function getExchangeAssetDetail(currency: string = 'USDT', exchangeCode: string = 'okx') {
  return request<AssetValuationResponse>({
    url: '/exchange/asset/asset-detail',
    method: 'get',
    params: { currency, exchangeCode }
  });
}

/**
 * 获取欧易持仓数据
 * @param exchangeCode 交易所代码，默认为okx
 * @param apiId 指定的API ID
 * @returns 持仓数据结果
 */
export function getExchangePositions(exchangeCode: string = 'okx', apiId?: string | number) {
  return request<{
    code: number;
    msg: string;
    data: any[];
  }>({
    url: '/exchange/asset/positions',
    method: 'get',
    params: { exchangeCode, apiId }
  });
}
