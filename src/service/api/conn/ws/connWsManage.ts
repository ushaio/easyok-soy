import { request } from '@/service/request';

/**
 * WebSocket连接管理API
 */

/** 获取WebSocket连接状态 */
export function fetchWsConnectionStatus(exchangeCode: string) {
  return request<string>({
    url: `/conn/ws/manage/${exchangeCode}/status`,
    method: 'get'
  });
}

/** 创建WebSocket连接 */
export function createWsConnection(exchangeCode: string) {
  return request<boolean>({
    url: `/conn/ws/manage/${exchangeCode}/create`,
    method: 'post'
  });
}

/** 关闭WebSocket连接 */
export function closeWsConnection(exchangeCode: string) {
  return request<boolean>({
    url: `/conn/ws/manage/${exchangeCode}/close`,
    method: 'post'
  });
}

/** 获取在线用户列表 */
export function fetchOnlineUsers() {
  return request<Set<number>>({
    url: '/conn/ws/manage/online-users',
    method: 'get'
  });
}

/** 获取用户订阅列表 */
export function fetchUserSubscriptions(exchangeCode: string) {
  return request<any[]>({
    url: `/conn/ws/manage/${exchangeCode}/subscriptions`,
    method: 'get'
  });
}

/** 订阅频道 */
export function subscribeChannel(
  exchangeCode: string,
  params: {
    channel: string;
    instId?: string;
    interval?: string;
  }
) {
  return request<boolean>({
    url: `/conn/ws/manage/${exchangeCode}/subscribe`,
    method: 'post',
    params
  });
}

/** 取消订阅频道 */
export function unsubscribeChannel(
  exchangeCode: string,
  params: {
    channel: string;
    instId?: string;
    interval?: string;
  }
) {
  return request<boolean>({
    url: `/conn/ws/manage/${exchangeCode}/unsubscribe`,
    method: 'post',
    params
  });
}

/** 断开指定用户的WebSocket连接 */
export function disconnectUserWebSocket(exchangeCode: string, userId: string | number, apiId: string | number) {
  return request<boolean>({
    url: `/conn/ws/manage/${exchangeCode}/disconnect/${userId}/${apiId}`,
    method: 'post'
  });
}

/** 重新连接指定用户的WebSocket */
export function reconnectUserWebSocket(exchangeCode: string, userId: string | number, apiId: string | number) {
  return request<boolean>({
    url: `/conn/ws/manage/${exchangeCode}/reconnect/${userId}/${apiId}`,
    method: 'post'
  });
}

/** 手动触发全量重新订阅默认频道 */
export function manualResubscribe() {
  return request<void>({
    url: '/conn/ws/manage/auto-subscribe/manual-resubscribe',
    method: 'post'
  });
}

/** 为当前用户指定交易所重新订阅默认频道 */
export function resubscribeForUser(exchangeCode: string) {
  return request<void>({
    url: `/conn/ws/manage/auto-subscribe/resubscribe/${exchangeCode}`,
    method: 'post'
  });
}

/** 获取自动订阅服务状态 */
export function getAutoSubscribeStatus() {
  return request<string>({
    url: '/conn/ws/manage/auto-subscribe/status',
    method: 'get'
  });
}

/** 获取指定交易所的所有可用频道 */
export function getAvailableChannels(exchangeCode: string) {
  return request<Api.Conn.SmWsChannel[]>({
    url: `/conn/ws/manage/channels/${exchangeCode}`,
    method: 'get'
  });
}

/** 获取指定交易所的默认订阅频道 */
export function getDefaultChannels(exchangeCode: string) {
  return request<Api.Conn.SmWsChannel[]>({
    url: `/conn/ws/manage/channels/${exchangeCode}/default`,
    method: 'get'
  });
}

/** 发送WebSocket消息 */
export function sendWebSocketMessage(message: string) {
  return request<void>({
    url: '/conn/ws/manage/route-message',
    method: 'post',
    data: message
  });
}

/** 验证WebSocket消息格式 */
export function validateWebSocketMessage(message: string) {
  return request<Record<string, boolean>>({
    url: '/conn/ws/manage/validate-message',
    method: 'post',
    data: message
  });
}

/** 向指定用户发送消息 */
export function sendMessageToUser(userId: string | number, message: string) {
  return request<void>({
    url: '/conn/ws/manage/send-message',
    method: 'post',
    params: { userId, message }
  });
}

/** 群发消息 */
export function broadcastMessage(message: string) {
  return request<void>({
    url: '/conn/ws/manage/broadcast',
    method: 'post',
    params: { message }
  });
}

/** 检查用户是否在线 */
export function isUserOnline(userId: string | number) {
  return request<boolean>({
    url: `/conn/ws/manage/user/${userId}/online`,
    method: 'get'
  });
}
