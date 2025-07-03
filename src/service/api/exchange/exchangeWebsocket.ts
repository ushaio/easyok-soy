import { request } from '@/service/request';

/** WebSocket连接信息 */
export interface WebSocketConnection {
  /** 用户ID */
  userId: number;
  /** API ID */
  apiId: number;
  /** API名称 */
  remark: string;
  /** 是否已连接 */
  connected: boolean;
  /** 连接时间 */
  connectTime: string;
  /** 最后活跃时间 */
  lastActiveTime: string;
  /** 订阅数量 */
  subscriptions: number;
  /** 订阅详情 */
  subscriptionDetails: SubscriptionDetail[];
  /** 客户端IP */
  clientIp: string;
}

/** 订阅详情 */
export interface SubscriptionDetail {
  /** 频道 */
  channel: string;
  /** 产品ID */
  instId: string;
  /** 订阅时间 */
  subscribeTime: string;
}

/** WebSocket消息 */
export interface WebSocketMessage {
  /** 操作类型 */
  op: string;
  /** 参数 */
  args: any[];
}

/** 创建WebSocket连接 */
export function fetchCreateWebSocket(apiId: number) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/create/${apiId}`,
    method: 'post'
  });
}

/** 关闭WebSocket连接 */
export function fetchCloseWebSocket(apiId: number) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/close/${apiId}`,
    method: 'post'
  });
}

/** 检查WebSocket连接状态 */
export function fetchCheckWebSocketStatus(apiId: number) {
  return request<string>({
    url: `/exchanges/okx/websocket/status/${apiId}`,
    method: 'get'
  });
}

/** 发送WebSocket消息 */
export function fetchSendWebSocketMessage(apiId: number, message: WebSocketMessage) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/send/${apiId}`,
    method: 'post',
    data: message
  });
}

/** 订阅K线数据 */
export function fetchSubscribeKline(apiId: number, instId: string, interval: string) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/subscribe/kline/${apiId}`,
    method: 'post',
    params: { instId, interval }
  });
}

/** 取消订阅K线数据 */
export function fetchUnsubscribeKline(apiId: number, instId: string, interval: string) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/unsubscribe/kline/${apiId}`,
    method: 'post',
    params: { instId, interval }
  });
}

/** 订阅账户greeks频道 */
export function fetchSubscribeAccountGreeks(apiId: number) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/subscribe/account-greeks/${apiId}`,
    method: 'post'
  });
}

/** 订阅账户余额和持仓频道 */
export function fetchSubscribeBalanceAndPosition(apiId: number) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/subscribe/balance-position/${apiId}`,
    method: 'post'
  });
}

/** 订阅持仓信息 */
export function fetchSubscribePositions(apiId: number) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/subscribe/positions/${apiId}`,
    method: 'post'
  });
}

/** 订阅账户余额 */
export function fetchSubscribeBalance(apiId: number) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/subscribe/balance/${apiId}`,
    method: 'post'
  });
}

/** 订阅订单信息 */
export function fetchSubscribeOrders(apiId: number) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/subscribe/orders/${apiId}`,
    method: 'post'
  });
}

/** 订阅行情信息 */
export function fetchSubscribeTickers(apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/okx/websocket/subscribe/tickers/${apiId}`,
    method: 'post',
    params: { instId }
  });
}

/** 订阅成交信息 */
export function fetchSubscribeTrades(exchangeCode: string, apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/subscribe/trades/${apiId}`,
    method: 'post',
    params: { instId }
  });
}

/** 订阅订单簿 */
export function fetchSubscribeBooks(exchangeCode: string, apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/subscribe/books/${apiId}`,
    method: 'post',
    params: { instId }
  });
}

/** 订阅5档订单簿 */
export function fetchSubscribeBooks5(exchangeCode: string, apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/subscribe/books5/${apiId}`,
    method: 'post',
    params: { instId }
  });
}

/** 订阅标记价格 */
export function fetchSubscribeMarkPrice(exchangeCode: string, apiId: number, instId: string) {
  return request<boolean>({
    url: `/exchanges/${exchangeCode}/websocket/subscribe/mark-price/${apiId}`,
    method: 'post',
    params: { instId }
  });
}

/** 获取WebSocket连接列表 */
export function fetchGetWebSocketConnections(exchangeCode: string) {
  return request<WebSocketConnection[]>({
    url: `/exchanges/${exchangeCode}/websocket/connections`,
    method: 'get'
  });
}

/** 获取当前用户的WebSocket连接列表 */
export function fetchGetMyWebSocketConnections(exchangeCode: string) {
  return request<WebSocketConnection[]>({
    url: `/exchanges/${exchangeCode}/websocket/my-connections`,
    method: 'get'
  });
}

/** 获取WebSocket连接详情 */
export function fetchGetWebSocketConnectionDetail(exchangeCode: string, userId: number, apiId: number) {
  return request<WebSocketConnection>({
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
