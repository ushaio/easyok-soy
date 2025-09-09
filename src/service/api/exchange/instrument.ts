import { request } from '@/service/request';

/** 获取交易品种信息列表 */
export function fetchGetExchangeInstrumentList(
  exchangeCode: string = 'OKX',
  params?: Api.Exchange.InstrumentSearchParams
) {
  return request<Api.Exchange.InstrumentList>({
    url: `/exchange/${exchangeCode}/instrument/list`,
    method: 'get',
    params
  });
}

/** 获取交易对收藏列表 */
export function fetchGetExchangeInstrumentCollectList(
  exchangeCode: string = 'OKX',
  params?: Api.Exchange.InstrumentSearchParams
) {
  return request<Api.Exchange.InstrumentList>({
    url: `/exchange/${exchangeCode}/instrument/collectList`,
    method: 'get',
    params
  });
}

/** 收藏/取消收藏交易对 */
export function fetchCollectExchangeInstrument(exchangeCode: string, instId: string) {
  return request<{ data: string; message: string }>({
    url: `/exchange/${exchangeCode}/instrument/collect`,
    method: 'post',
    params: {
      instId
    }
  });
}

/** 获取用户收藏状态 */
export function fetchGetCollectStatus(exchangeCode: string) {
  return request<{ data: Set<string>; message: string }>({
    url: `/exchange/${exchangeCode}/instrument/collectStatus`,
    method: 'get'
  });
}

/** 同步交易对数据 */
export function fetchSyncExchangeInstrument(exchangeCode: string) {
  return request<boolean>({
    url: `/exchange/${exchangeCode}/instrument/sync`,
    method: 'get'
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

// ==================== 行情数据订阅相关接口 ====================

/** 订阅行情数据 */
export function fetchSubscribeMarketData(exchangeCode: string, instIds: string[]) {
  return request<boolean>({
    url: `/exchange/${exchangeCode}/instrument/market/subscribe`,
    method: 'post',
    data: instIds
  });
}

/** 取消订阅行情数据 */
export function fetchUnsubscribeMarketData(exchangeCode: string, instIds: string[]) {
  return request<boolean>({
    url: `/exchange/${exchangeCode}/instrument/market/unsubscribe`,
    method: 'post',
    data: instIds
  });
}

/** 订阅K线数据 */
export function fetchSubscribeKlineData(exchangeCode: string, instId: string, interval: string) {
  return request<boolean>({
    url: `/exchange/${exchangeCode}/instrument/market/kline/subscribe`,
    method: 'post',
    params: { instId, interval }
  });
}

/** 取消订阅K线数据 */
export function fetchUnsubscribeKlineData(exchangeCode: string, instId: string, interval: string) {
  return request<boolean>({
    url: `/exchange/${exchangeCode}/instrument/market/kline/unsubscribe`,
    method: 'post',
    params: { instId, interval }
  });
}

/** 获取订阅状态 */
export function fetchGetSubscriptionStatus(exchangeCode: string) {
  return request<{ data: Record<string, any>; message: string }>({
    url: `/exchange/${exchangeCode}/instrument/market/subscription/status`,
    method: 'get'
  });
}

/** 批量订阅收藏的交易对 */
export function fetchSubscribeFavoriteInstruments(exchangeCode: string) {
  return request<boolean>({
    url: `/exchange/${exchangeCode}/instrument/market/subscribe/favorites`,
    method: 'post'
  });
}

/** 启动WebSocket连接 */
export function fetchStartWebSocketConnection(exchangeCode: string) {
  return request<boolean>({
    url: `/exchange/${exchangeCode}/instrument/websocket/start`,
    method: 'post'
  });
}

/** 停止WebSocket连接 */
export function fetchStopWebSocketConnection(exchangeCode: string) {
  return request<boolean>({
    url: `/exchange/${exchangeCode}/instrument/websocket/stop`,
    method: 'post'
  });
}

/** 检查WebSocket连接状态 */
export function fetchCheckWebSocketStatus(exchangeCode: string) {
  return request<{ data: string; message: string }>({
    url: `/exchange/${exchangeCode}/instrument/websocket/status`,
    method: 'get'
  });
}
