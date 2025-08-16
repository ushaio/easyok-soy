import { request } from '@/service/request';

/** WebSocket消息DTO */
export interface WebSocketMessageDto {
  /** 需要推送到的session key 列表 */
  sessionKeys?: number[];
  /** 需要发送的消息 */
  message: string;
}

/** WebSocket发送消息响应 */
export interface WebSocketSendResponse {
  code: number;
  msg: string;
  data?: any;
}

/** 发送WebSocket消息 */
export function sendWebSocketMessage(params: WebSocketMessageDto) {
  return request<WebSocketSendResponse>({
    url: '/demo/websocket/send',
    method: 'get',
    params
  });
}
