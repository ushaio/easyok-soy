import { request } from '@/service/request';

/** 获取持仓列表 */
export function fetchGetExchangePositionList(params?: Api.Exchange.PositionSearchParams) {
  return request<Api.Exchange.PositionList>({
    url: '/exchange/position/list',
    method: 'get',
    params
  });
}

/** 新增持仓 */
export function fetchCreateExchangePosition(data: Api.Exchange.PositionOperateParams) {
  return request<boolean>({
    url: '/exchange/position',
    method: 'post',
    data
  });
}

/** 修改持仓 */
export function fetchUpdateExchangePosition(data: Api.Exchange.PositionOperateParams) {
  return request<boolean>({
    url: '/exchange/position',
    method: 'put',
    data
  });
}

/** 批量删除持仓 */
export function fetchBatchDeleteExchangePosition(rowIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/exchange/position/${rowIds.join(',')}`,
    method: 'delete'
  });
}

/** 同步交易所持仓数据 */
export function fetchSyncExchangePosition(exchangeCode: string) {
  return request<boolean>({
    url: '/exchange/position/sync',
    method: 'post',
    params: { exchangeCode }
  });
}
