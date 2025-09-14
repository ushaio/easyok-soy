import { request } from '@/service/request';

/** 获取历史持仓列表 */
export function fetchGetExchangeHistoryPositionList(params?: Api.Exchange.HistoryPositionSearchParams) {
  return request<Api.Exchange.HistoryPositionList>({
    url: '/exchange/his-position/list',
    method: 'get',
    params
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