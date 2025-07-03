/**
 * namespace Exchanges
 *
 * backend api module: "Exchanges WebSocket"
 */
declare namespace Api {
  namespace Exchanges {
    /** WebSocket连接信息 */
    type WebSocketConnection = {
      /** 用户ID */
      userId: number;
      /** API ID */
      apiId: number;
      /** 交易所代码 */
      exchangeCode: string;
      /** 连接状态 */
      status: string;
      /** 频道类型 */
      channelType: 'public' | 'private' | 'business';
      /** 连接时间 */
      connectTime?: string;
      /** 最后活跃时间 */
      lastActiveTime?: string;
      /** 订阅的频道列表 */
      subscribedChannels?: string[];
      /** 备注 */
      remark?: string;
    };

    /** WebSocket连接列表 */
    type WebSocketConnectionList = WebSocketConnection[];

    /** WebSocket消息 */
    type WebSocketMessage = {
      /** 操作类型 */
      op: string;
      /** 参数 */
      args: any[];
    };

    /** 订阅参数 */
    type SubscribeParams = {
      /** 交易对 */
      instId?: string;
      /** 时间间隔 */
      interval?: string;
      /** 频道名称 */
      channel?: string;
    };
  }
}