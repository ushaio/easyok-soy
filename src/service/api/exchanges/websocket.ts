import { request } from '@/service/request';

/** WebSocket连接管理相关接口 */

/** 创建WebSocket连接 */
export function fetchCreateWebSocket(exchangeCode: string, apiId: number) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/create/${apiId}`,
    method: 'post'
  });
}

/** 关闭WebSocket连接 */
export function fetchCloseWebSocket(exchangeCode: string, apiId: number) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/close/${apiId}`,
    method: 'post'
  });
}

/** 检查WebSocket连接状态 */
export function fetchCheckWebSocketStatus(exchangeCode: string, apiId: number) {
  return request<string>({
    url: `/exchanges/websocket/${exchangeCode}/status/${apiId}`,
    method: 'get'
  });
}

/** 发送消息 */
export function fetchSendMessage(exchangeCode: string, apiId: number, message: any) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/send/${apiId}`,
    method: 'post',
    data: message
  });
}

/** 订阅K线数据 */
export function fetchSubscribeKline(exchangeCode: string, apiId: number, instId: string, interval: string) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/kline/${apiId}`,
    method: 'post',
    params: { instId, interval }
  });
}

/** 取消订阅K线数据 */
export function fetchUnsubscribeKline(exchangeCode: string, apiId: number, instId: string, interval: string) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/unsubscribe/kline/${apiId}`,
    method: 'post',
    params: { instId, interval }
  });
}

/** 订阅账户greeks频道 */
export function fetchSubscribeAccountGreeks(exchangeCode: string, apiId: number) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/account-greeks/${apiId}`,
    method: 'post'
  });
}

/** 订阅账户余额和持仓频道 */
export function fetchSubscribeBalanceAndPosition(exchangeCode: string, apiId: number) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/balance-position/${apiId}`,
    method: 'post'
  });
}

/** 订阅持仓信息 */
export function fetchSubscribePositions(exchangeCode: string, apiId: number) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/positions/${apiId}`,
    method: 'post'
  });
}

/** 订阅账户余额 */
export function fetchSubscribeBalance(exchangeCode: string, apiId: number) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/balance/${apiId}`,
    method: 'post'
  });
}

/** 订阅订单信息 */
export function fetchSubscribeOrders(exchangeCode: string, apiId: number) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/orders/${apiId}`,
    method: 'post'
  });
}

/** 订阅行情信息 */
export function fetchSubscribeTickers(exchangeCode: string, apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/tickers/${apiId}`,
    method: 'post',
    params: { instId }
  });
}

/** 订阅成交信息 */
export function fetchSubscribeTrades(exchangeCode: string, apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/trades/${apiId}`,
    method: 'post',
    params: { instId }
  });
}

/** 订阅订单簿 */
export function fetchSubscribeBooks(exchangeCode: string, apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/books/${apiId}`,
    method: 'post',
    params: { instId }
  });
}

/** 订阅5档订单簿 */
export function fetchSubscribeBooks5(exchangeCode: string, apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/books5/${apiId}`,
    method: 'post',
    params: { instId }
  });
}

/** 订阅标记价格 */
export function fetchSubscribeMarkPrice(exchangeCode: string, apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/subscribe/mark-price/${apiId}`,
    method: 'post',
    params: { instId }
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
    url: `/exchanges/websocket/${exchangeCode}/subscribe/${apiId}`,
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
    url: `/exchanges/websocket/${exchangeCode}/unsubscribe/${apiId}`,
    method: 'post',
    params
  });
}

/** 获取WebSocket连接列表 */
export function fetchListConnections(exchangeCode: string) {
  return request<Api.Exchanges.WebSocketConnectionList>({
    url: `/exchanges/websocket/${exchangeCode}/connections`,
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
    url: `/exchanges/websocket/${exchangeCode}/my-connections`,
    method: 'get',
    params
  });
}

/** 获取WebSocket连接详情 */
export function fetchGetConnectionDetail(exchangeCode: string, userId: number, apiId: number) {
  return request<Api.Exchanges.WebSocketConnection>({
    url: `/exchanges/websocket/${exchangeCode}/detail/${userId}/${apiId}`,
    method: 'get'
  });
}

/** 断开WebSocket连接 */
export function fetchDisconnectWebSocket(exchangeCode: string, userId: number, apiId: number) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/disconnect/${userId}/${apiId}`,
    method: 'post'
  });
}

/** 重新连接WebSocket */
export function fetchReconnectWebSocket(exchangeCode: string, userId: number, apiId: number) {
  return request<boolean>({
    url: `/exchanges/websocket/${exchangeCode}/reconnect/${userId}/${apiId}`,
    method: 'post'
  });
}
