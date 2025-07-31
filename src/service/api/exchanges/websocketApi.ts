import { request } from '@/service/request';

/** WebSocket连接管理相关接口 */

/** 创建WebSocket连接 */
export function fetchCreateWebSocket(exchangeCode: string, apiId: number) {
  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/create/${apiId}`,
    method: 'post'
  });
}

/** 关闭WebSocket连接 */
export function fetchCloseWebSocket(exchangeCode: string, apiId: number) {
  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/close/${apiId}`,
    method: 'post'
  });
}

/** 检查WebSocket连接状态 */
export function fetchCheckWebSocketStatus(exchangeCode: string, apiId: number) {
  return request<string>({
    url: `/exchanges/${exchangeCode}/websocket/status/${apiId}`,
    method: 'get'
  });
}

/** 发送消息 */
export function fetchSendMessage(exchangeCode: string, apiId: number, message: any) {
  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/send/${apiId}`,
    method: 'post',
    data: message
  });
}

/** 订阅参数接口 */
export interface SubscribeParams {
  instId?: string;
  interval?: string;
  exchangeCode: string;
  apiId: number;
}

/** 订阅K线数据 */
export function fetchSubscribeKline(params: SubscribeParams) {
  const { exchangeCode, apiId, instId, interval } = params;
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'kline',
    instId,
    interval
  });
}

/** 取消订阅K线数据 */
export function fetchUnsubscribeKline(params: SubscribeParams) {
  const { exchangeCode, apiId, instId, interval } = params;
  return fetchUnsubscribe(exchangeCode, apiId, {
    channel: 'kline',
    instId,
    interval
  });
}

/** 订阅账户greeks频道 */
export function fetchSubscribeAccountGreeks(exchangeCode: string, apiId: number) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'account-greeks'
  });
}

/** 订阅账户余额和持仓频道 */
export function fetchSubscribeBalanceAndPosition(exchangeCode: string, apiId: number) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'balance-position'
  });
}

/** 订阅持仓信息 */
export function fetchSubscribePositions(exchangeCode: string, apiId: number) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'positions'
  });
}

/** 订阅账户余额 */
export function fetchSubscribeBalance(exchangeCode: string, apiId: number) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'balance'
  });
}

/** 订阅订单信息 */
export function fetchSubscribeOrders(exchangeCode: string, apiId: number) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'orders'
  });
}

/** 订阅行情信息 */
export function fetchSubscribeTickers(exchangeCode: string, apiId: number, instId: string) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'tickers',
    instId
  });
}

/** 订阅成交信息 */
export function fetchSubscribeTrades(exchangeCode: string, apiId: number, instId: string) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'trades',
    instId
  });
}

/** 订阅订单簿 */
export function fetchSubscribeBooks(exchangeCode: string, apiId: number, instId: string) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'books',
    instId
  });
}

/** 订阅5档订单簿 */
export function fetchSubscribeBooks5(exchangeCode: string, apiId: number, instId: string) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'books5',
    instId
  });
}

/** 订阅标记价格 */
export function fetchSubscribeMarkPrice(exchangeCode: string, apiId: number, instId: string) {
  return fetchSubscribe(exchangeCode, apiId, {
    channel: 'mark-price',
    instId
  });
}

/** WebSocket订阅选项接口 */
export interface WebSocketSubscribeOptions {
  channel: string;
  instId?: string;
  interval?: string;
  channelType?: 'public' | 'private' | 'business';
}

/** 通用订阅接口 */
export function fetchSubscribe(exchangeCode: string, apiId: number, options: WebSocketSubscribeOptions) {
  const params: any = { channel: options.channel };
  if (options.instId) params.instId = options.instId;
  if (options.interval) params.interval = options.interval;

  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/subscribe/${apiId}`,
    method: 'post',
    params
  });
}

/** 通用取消订阅接口 */
export function fetchUnsubscribe(exchangeCode: string, apiId: number, options: WebSocketSubscribeOptions) {
  const params: any = { channel: options.channel };
  if (options.instId) params.instId = options.instId;
  if (options.interval) params.interval = options.interval;

  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/unsubscribe/${apiId}`,
    method: 'post',
    params
  });
}

/** 获取WebSocket连接列表 */
export function fetchListConnections(exchangeCode: string) {
  return request<Api.Exchanges.WebSocketConnectionList>({
    url: `/exchanges/${exchangeCode}/websocket/connections`,
    method: 'get'
  });
}

/** 获取当前用户的WebSocket连接列表 */
export function fetchListMyConnections(exchangeCode: string, channelType?: string) {
  const params: Record<string, any> = {};
  if (channelType && channelType !== 'all') {
    params.channelType = channelType;
  }

  return request<Api.Exchanges.WebSocketConnectionList>({
    url: `/exchanges/${exchangeCode}/websocket/my-connections`,
    method: 'get',
    params
  });
}

/** 获取WebSocket连接详情 */
export function fetchGetConnectionDetail(exchangeCode: string, userId: number, apiId: number) {
  return request<Api.Exchanges.WebSocketConnection>({
    url: `/exchanges/${exchangeCode}/websocket/detail/${userId}/${apiId}`,
    method: 'get'
  });
}

/** 断开WebSocket连接 */
export function fetchDisconnectWebSocket(exchangeCode: string, userId: number, apiId: number) {
  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/disconnect/${userId}/${apiId}`,
    method: 'post'
  });
}

/** 重新连接WebSocket */
export function fetchReconnectWebSocket(exchangeCode: string, userId: number, apiId: number) {
  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/reconnect/${userId}/${apiId}`,
    method: 'post'
  });
}

/** 获取WebSocket频道列表 */
export function fetchWebSocketChannels(exchangeCode: string) {
  return request<Api.Conn.SmWsChannel[]>({
    url: `/exchanges/${exchangeCode}/websocket/channels`,
    method: 'get'
  });
}

/** 获取用户API的频道订阅状态 */
export function fetchUserChannelSubscriptions(exchangeCode: string, apiId: number | string) {
  return request<any[]>({
    url: `/exchanges/${exchangeCode}/websocket/subscriptions/${apiId}`,
    method: 'get'
  });
}
