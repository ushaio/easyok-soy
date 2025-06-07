import { request } from '@/service/request';

/** 获取交易品种信息列表 */
export function fetchGetExchangeInstrumentList(params?: Api.Exchange.InstrumentSearchParams) {
  return request<Api.Exchange.InstrumentList>({
    url: '/exchange/instrument/list',
    method: 'get',
    params
  });
}

/** 获取交易对收藏列表 */
export function fetchGetExchangeInstrumentCollectList(params?: Api.Exchange.InstrumentSearchParams) {
  return request<Api.Exchange.InstrumentList>({
    url: '/exchange/instrument/collectList',
    method: 'get',
    params
  });
}

/** 收藏/取消收藏交易对 */
export function fetchCollectExchangeInstrument(exchangeCode: string, instrumentId: string) {
  return request<{ data: string; message: string }>({
    url: '/exchange/instrument/collect',
    method: 'post',
    params: {
      exchangeCode,
      instrumentId
    }
  });
}

/** 获取用户收藏状态 */
export function fetchGetCollectStatus(exchangeCode: string) {
  return request<{ data: Set<string>; message: string }>({
    url: '/exchange/instrument/collectStatus',
    method: 'get',
    params: {
      exchangeCode
    }
  });
}

/** 同步交易对数据 */
export function fetchSyncExchangeInstrument(exchangeCode: string) {
  return request<boolean>({
    url: '/exchange/instrument/sync',
    method: 'get',
    params: {
      exchangeCode
    }
  });
}

/** 新增交易品种信息 */
export function fetchCreateExchangeInstrument(data: Api.Exchange.InstrumentOperateParams) {
  return request<boolean>({
    url: '/exchange/instrument',
    method: 'post',
    data
  });
}

/** 修改交易品种信息 */
export function fetchUpdateExchangeInstrument(data: Api.Exchange.InstrumentOperateParams) {
  return request<boolean>({
    url: '/exchange/instrument',
    method: 'put',
    data
  });
}

/** 批量删除交易品种信息 */
export function fetchBatchDeleteExchangeInstrument(rowIds: CommonType.IdType[]) {
  return request<boolean>({
    url: `/exchange/instrument/${rowIds.join(',')}`,
    method: 'delete'
  });
}
