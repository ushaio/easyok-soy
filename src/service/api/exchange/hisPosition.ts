import { request } from '@/service/request';

/** 获取历史持仓列表 */
export function fetchGetExchangeHistoryPositionList(params?: Api.Exchange.HistoryPositionSearchParams) {
  const { exchangeCode = 'okx', ...otherParams } = params || {};
  return request<Api.Exchange.HistoryPositionList>({
    url: `/exchange/${exchangeCode}/his-position/list`,
    method: 'get',
    params: otherParams
  });
}

/** 同步历史持仓数据 */
export function fetchSyncExchangeHistoryPosition(exchangeCode: string) {
  return request<boolean>({
    url: `/exchange/${exchangeCode}/his-position/sync`,
    method: 'post',
    data: { exchangeCode }
  });
}
