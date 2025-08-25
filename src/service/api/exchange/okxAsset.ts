import { request } from '@/service/request';

// 定义钱包明细接口
interface WalletDetails {
  funding?: string; // 资金钱包
  trading?: string; // 交易钱包
  classic?: string; // 经典钱包
  earn?: string; // 赚币钱包
}

// 定义资产数据接口
interface AssetData {
  totalBal: string; // 总资产
  details?: WalletDetails; // 钱包明细
}

// 定义嵌套的API响应格式
interface OkxApiResponse {
  code: string; // API返回的code是字符串 "0"
  msg: string;
  data: AssetData[];
}

// 定义我们的标准响应类型
interface AssetValuationResponse {
  code: number;
  msg: string;
  data:
    | OkxApiResponse
    | {
        totalAsset: number;
        change24h?: number;
        [key: string]: any;
      };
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
