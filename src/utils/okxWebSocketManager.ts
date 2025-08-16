// OKX WebSocket 统一管理器
// 优化版本：简化管理，提升性能，增强稳定性

import { OkxWebSocket, createOkxWebSocket, type OkxSubscribeArg } from './okxWebSocket';

// WebSocket连接类型
export type WebSocketType = 'public' | 'business';

// WebSocket URL 配置
const WS_URLS = {
  public: 'wss://ws.okx.com:8443/ws/v5/public',
  business: 'wss://ws.okx.com:8443/ws/v5/business'
};

// 根据频道类型判断需要连接的WebSocket类型
function getWebSocketTypeForChannel(channel: string): WebSocketType {
  // K线相关频道使用business连接
  if (channel.includes('candle') || channel.includes('mark-price-candle') || channel.includes('index-candle')) {
    return 'business';
  }
  
  // 行情数据使用public连接
  return 'public';
}

// 订阅回调函数类型
export type SubscriptionCallback = (data: any) => void;

// 订阅管理项
interface SubscriptionItem {
  id: string; // 订阅ID
  callback: SubscriptionCallback; // 回调函数
  component: string; // 组件名称（用于调试）
  wsType: WebSocketType; // WebSocket类型
}

// 频道订阅管理
interface ChannelSubscription {
  arg: OkxSubscribeArg; // OKX订阅参数
  wsType: WebSocketType; // WebSocket类型
  subscribers: Map<string, SubscriptionItem>; // 订阅者列表
}

// WebSocket实例管理
interface WebSocketInstance {
  ws: OkxWebSocket | null;
  isConnected: boolean;
  isConnecting: boolean;
  lastError?: string;
  reconnectAttempts: number;
}

/**
 * OKX WebSocket 全局管理器
 * 支持多种连接类型，每种类型单独维护连接
 */
export class OkxWebSocketManager {
  private static instance: OkxWebSocketManager | null = null;
  
  // 多个WebSocket实例管理
  private wsInstances: Map<WebSocketType, WebSocketInstance> = new Map();
  
  // 频道订阅管理：key为频道唯一标识，value为订阅信息
  private channelSubscriptions = new Map<string, ChannelSubscription>();
  
  // 连接状态回调（按类型分组）
  private connectionCallbacks: {
    [K in WebSocketType]: {
      onConnected: Array<() => void>;
      onDisconnected: Array<() => void>;
      onError: Array<(error: any) => void>;
    }
  } = {
    public: {
      onConnected: [],
      onDisconnected: [],
      onError: []
    },
    business: {
      onConnected: [],
      onDisconnected: [],
      onError: []
    }
  };

  private constructor() {
    console.log('[WebSocketManager] 创建多类型WebSocket管理器实例');
    
    // 初始化WebSocket实例状态
    this.wsInstances.set('public', {
      ws: null,
      isConnected: false,
      isConnecting: false,
      reconnectAttempts: 0
    });
    
    this.wsInstances.set('business', {
      ws: null,
      isConnected: false,
      isConnecting: false,
      reconnectAttempts: 0
    });
  }

  /**
   * 获取单例实例
   */
  public static getInstance(): OkxWebSocketManager {
    if (!OkxWebSocketManager.instance) {
      OkxWebSocketManager.instance = new OkxWebSocketManager();
    }
    return OkxWebSocketManager.instance;
  }

  /**
   * 连接指定类型的WebSocket
   */
  public async connect(wsType: WebSocketType = 'public'): Promise<boolean> {
    const instance = this.wsInstances.get(wsType)!;
    
    if (instance.isConnected) {
      console.log(`[WebSocketManager] ${wsType} 连接已存在，跳过重连`);
      return true;
    }

    if (instance.isConnecting) {
      console.log(`[WebSocketManager] ${wsType} 正在连接中，等待连接完成`);
      return this.waitForConnection(wsType);
    }

    instance.isConnecting = true;
    
    try {
      console.log(`[WebSocketManager] 开始建立 ${wsType} WebSocket连接`);
      
      // 如果已有实例，先清理
      if (instance.ws) {
        instance.ws.disconnect();
        instance.ws = null;
      }

      instance.ws = createOkxWebSocket({
        url: WS_URLS[wsType],
        
        onConnected: () => {
          console.log(`[WebSocketManager] ${wsType} WebSocket连接成功`);
          instance.isConnected = true;
          instance.isConnecting = false;
          instance.reconnectAttempts = 0;
          instance.lastError = undefined;
          
          // 重新订阅该类型的所有频道
          this.resubscribeChannelsByType(wsType);
          
          // 通知该类型的连接回调
          this.connectionCallbacks[wsType].onConnected.forEach(callback => {
            try {
              callback();
            } catch (error) {
              console.error(`[WebSocketManager] ${wsType} 连接回调执行失败:`, error);
            }
          });
        },
        
        onDisconnected: () => {
          console.log(`[WebSocketManager] ${wsType} WebSocket连接断开`);
          instance.isConnected = false;
          instance.isConnecting = false;
          
          // 通知该类型的断开连接回调
          this.connectionCallbacks[wsType].onDisconnected.forEach(callback => {
            try {
              callback();
            } catch (error) {
              console.error(`[WebSocketManager] ${wsType} 断开连接回调执行失败:`, error);
            }
          });
        },
        
        onError: (error) => {
          console.error(`[WebSocketManager] ${wsType} WebSocket连接错误:`, error);
          instance.isConnected = false;
          instance.isConnecting = false;
          instance.lastError = '连接错误';
          instance.reconnectAttempts++;
          
          // 通知该类型的错误回调
          this.connectionCallbacks[wsType].onError.forEach(callback => {
            try {
              callback(error);
            } catch (err) {
              console.error(`[WebSocketManager] ${wsType} 错误回调执行失败:`, err);
            }
          });
        },
        
        onMessage: (data) => {
          this.handleMessage(data, wsType);
        }
      });

      instance.ws.connect();
      
      // 等待连接建立
      return this.waitForConnection(wsType);
      
    } catch (error) {
      console.error(`[WebSocketManager] 创建 ${wsType} WebSocket连接失败:`, error);
      instance.isConnecting = false;
      instance.lastError = '创建连接失败';
      return false;
    }
  }

  /**
   * 等待指定类型的连接建立
   */
  private waitForConnection(wsType: WebSocketType): Promise<boolean> {
    return new Promise((resolve) => {
      const instance = this.wsInstances.get(wsType)!;
      
      const checkConnection = () => {
        if (instance.isConnected) {
          resolve(true);
        } else if (!instance.isConnecting) {
          // 连接失败
          resolve(false);
        } else {
          // 继续等待
          setTimeout(checkConnection, 100);
        }
      };
      
      checkConnection();
    });
  }

  /**
   * 断开指定类型的WebSocket连接
   */
  public disconnect(wsType?: WebSocketType): void {
    if (wsType) {
      // 断开指定类型的连接
      const instance = this.wsInstances.get(wsType)!;
      console.log(`[WebSocketManager] 断开 ${wsType} WebSocket连接`);
      
      if (instance.ws) {
        instance.ws.disconnect();
        instance.ws = null;
      }
      
      instance.isConnected = false;
      instance.isConnecting = false;
    } else {
      // 断开所有连接
      console.log('[WebSocketManager] 断开所有WebSocket连接');
      
      for (const [type, instance] of this.wsInstances) {
        if (instance.ws) {
          instance.ws.disconnect();
          instance.ws = null;
        }
        
        instance.isConnected = false;
        instance.isConnecting = false;
      }
    }
    
    // 清空订阅
    this.channelSubscriptions.clear();
  }

  /**
   * 订阅频道 - 优化版本
   */
  public subscribe(
    arg: OkxSubscribeArg, 
    callback: SubscriptionCallback, 
    componentName: string = 'unknown'
  ): string {
    const wsType = getWebSocketTypeForChannel(arg.channel);
    const channelKey = this.getChannelKey(arg);
    const subscriptionId = this.generateSubscriptionId();
    
    console.log(`[WebSocketManager] 订阅频道: ${channelKey} (${wsType})`);
    
    // 获取或创建频道订阅
    let channelSub = this.channelSubscriptions.get(channelKey);
    if (!channelSub) {
      channelSub = {
        arg,
        wsType,
        subscribers: new Map()
      };
      this.channelSubscriptions.set(channelKey, channelSub);
    }
    
    // 添加订阅者
    channelSub.subscribers.set(subscriptionId, {
      id: subscriptionId,
      callback,
      component: componentName,
      wsType
    });
    
    // 如果这是第一个订阅者，发送订阅请求
    if (channelSub.subscribers.size === 1) {
      this.sendSubscribeRequest(channelSub);
    }
    
    return subscriptionId;
  }

  /**
   * 批量订阅频道 - 新增方法
   */
  public batchSubscribe(
    args: OkxSubscribeArg[], 
    callback: SubscriptionCallback, 
    componentName: string = 'unknown'
  ): string[] {
    const subscriptionIds: string[] = [];
    
    // 按WebSocket类型分组
    const groupedArgs = new Map<WebSocketType, OkxSubscribeArg[]>();
    
    args.forEach(arg => {
      const wsType = getWebSocketTypeForChannel(arg.channel);
      if (!groupedArgs.has(wsType)) {
        groupedArgs.set(wsType, []);
      }
      groupedArgs.get(wsType)!.push(arg);
    });
    
    // 分组订阅
    groupedArgs.forEach((groupArgs, wsType) => {
      groupArgs.forEach(arg => {
        const subscriptionId = this.subscribe(arg, callback, componentName);
        subscriptionIds.push(subscriptionId);
      });
    });
    
    return subscriptionIds;
  }

  /**
   * 发送订阅请求到服务器
   */
  private sendSubscribeRequest(channelSub: ChannelSubscription): void {
    const instance = this.wsInstances.get(channelSub.wsType)!;
    
    if (!instance.isConnected || !instance.ws) {
      console.warn(`[WebSocketManager] ${channelSub.wsType} WebSocket未连接，延迟发送订阅请求`);
      // 尝试连接
      this.connect(channelSub.wsType).then(connected => {
        if (connected && instance.ws) {
          instance.ws.subscribe([channelSub.arg]);
        }
      });
      return;
    }
    
    console.log(`[WebSocketManager] 发送订阅请求到 ${channelSub.wsType}:`, channelSub.arg);
    instance.ws.subscribe([channelSub.arg]);
  }

  /**
   * 取消订阅
   */
  public unsubscribe(subscriptionId: string): void {
    console.log(`[WebSocketManager] 取消订阅: ${subscriptionId}`);
    
    for (const [channelKey, channelSub] of this.channelSubscriptions) {
      if (channelSub.subscribers.has(subscriptionId)) {
        // 移除订阅者
        channelSub.subscribers.delete(subscriptionId);
        
        // 如果没有订阅者了，取消服务器端订阅
        if (channelSub.subscribers.size === 0) {
          this.sendUnsubscribeRequest(channelSub);
          this.channelSubscriptions.delete(channelKey);
        }
        
        return;
      }
    }
    
    console.warn(`[WebSocketManager] 未找到订阅ID: ${subscriptionId}`);
  }

  /**
   * 按组件名取消订阅
   */
  public unsubscribeByComponent(componentName: string): void {
    console.log(`[WebSocketManager] 取消组件订阅: ${componentName}`);
    
    const subscriptionIds: string[] = [];
    
    for (const channelSub of this.channelSubscriptions.values()) {
      for (const [subId, subscriber] of channelSub.subscribers) {
        if (subscriber.component === componentName) {
          subscriptionIds.push(subId);
        }
      }
    }
    
    subscriptionIds.forEach(id => this.unsubscribe(id));
  }

  /**
   * 发送取消订阅请求到服务器
   */
  private sendUnsubscribeRequest(channelSub: ChannelSubscription): void {
    const instance = this.wsInstances.get(channelSub.wsType)!;
    
    if (!instance.isConnected || !instance.ws) {
      console.warn(`[WebSocketManager] ${channelSub.wsType} WebSocket未连接，无法发送取消订阅请求`);
      return;
    }
    
    console.log(`[WebSocketManager] 发送取消订阅请求到 ${channelSub.wsType}:`, channelSub.arg);
    instance.ws.unsubscribe([channelSub.arg]);
  }

  /**
   * 处理WebSocket消息
   */
  private handleMessage(data: any, wsType: WebSocketType): void {
    // 处理订阅相关消息
    if (data.event === 'subscribe') {
      console.log(`[WebSocketManager] ${wsType} 订阅成功:`, data.arg);
      return;
    }
    
    if (data.event === 'unsubscribe') {
      console.log(`[WebSocketManager] ${wsType} 取消订阅成功:`, data.arg);
      return;
    }
    
    if (data.event === 'error') {
      console.error(`[WebSocketManager] ${wsType} 订阅错误:`, data);
      return;
    }
    
    // 处理数据推送
    if (data.arg && data.data) {
      const channelKey = this.getChannelKey(data.arg);
      const channelSub = this.channelSubscriptions.get(channelKey);
      
      if (channelSub) {
        // 分发数据给所有订阅者
        channelSub.subscribers.forEach(subscriber => {
          try {
            subscriber.callback(data);
          } catch (error) {
            console.error(`[WebSocketManager] 订阅回调执行失败 (${subscriber.component}):`, error);
          }
        });
      } else {
        console.warn(`[WebSocketManager] 收到未订阅频道的数据:`, channelKey);
      }
    }
  }

  /**
   * 重新订阅指定类型的所有频道
   */
  private resubscribeChannelsByType(wsType: WebSocketType): void {
    console.log(`[WebSocketManager] 重新订阅 ${wsType} 类型的频道`);
    
    for (const channelSub of this.channelSubscriptions.values()) {
      if (channelSub.wsType === wsType && channelSub.subscribers.size > 0) {
        this.sendSubscribeRequest(channelSub);
      }
    }
  }

  /**
   * 生成频道唯一标识
   */
  private getChannelKey(arg: OkxSubscribeArg): string {
    if (arg.instId) {
      return `${arg.channel}-${arg.instId}`;
    } else if (arg.instType) {
      return `${arg.channel}-${arg.instType}`;
    } else {
      return arg.channel;
    }
  }

  /**
   * 生成订阅ID
   */
  private generateSubscriptionId(): string {
    return `sub_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * 添加连接状态回调
   */
     public addConnectionCallback(
     wsType: WebSocketType,
     type: 'connected' | 'disconnected' | 'error', 
     callback: (...args: any[]) => void
   ): void {
     const callbackList = type === 'connected' ? this.connectionCallbacks[wsType].onConnected :
                         type === 'disconnected' ? this.connectionCallbacks[wsType].onDisconnected :
                         this.connectionCallbacks[wsType].onError;
     callbackList.push(callback);
   }

   /**
    * 移除连接状态回调
    */
   public removeConnectionCallback(
     wsType: WebSocketType,
     type: 'connected' | 'disconnected' | 'error', 
     callback: (...args: any[]) => void
   ): void {
     const callbackList = type === 'connected' ? this.connectionCallbacks[wsType].onConnected :
                         type === 'disconnected' ? this.connectionCallbacks[wsType].onDisconnected :
                         this.connectionCallbacks[wsType].onError;
     const index = callbackList.indexOf(callback);
     if (index > -1) {
       callbackList.splice(index, 1);
     }
   }

  /**
   * 获取连接状态
   */
  public getState(wsType?: WebSocketType): any {
    if (wsType) {
      const instance = this.wsInstances.get(wsType)!;
      return {
        type: wsType,
        isConnected: instance.isConnected,
        isConnecting: instance.isConnecting,
        lastError: instance.lastError,
        reconnectAttempts: instance.reconnectAttempts
      };
    } else {
      // 返回所有类型的状态
      const states: any = {};
      for (const [type, instance] of this.wsInstances) {
        states[type] = {
          isConnected: instance.isConnected,
          isConnecting: instance.isConnecting,
          lastError: instance.lastError,
          reconnectAttempts: instance.reconnectAttempts
        };
      }
      return states;
    }
  }

  /**
   * 检查连接状态
   */
  public isConnected(wsType?: WebSocketType): boolean {
    if (wsType) {
      return this.wsInstances.get(wsType)?.isConnected || false;
    } else {
      // 检查是否有任何连接
      for (const instance of this.wsInstances.values()) {
        if (instance.isConnected) {
          return true;
        }
      }
      return false;
    }
  }

  /**
   * 获取已订阅频道列表
   */
  public getSubscribedChannels(): Array<{channelKey: string, subscriberCount: number, wsType: WebSocketType}> {
    const channels: Array<{channelKey: string, subscriberCount: number, wsType: WebSocketType}> = [];
    
    for (const [channelKey, channelSub] of this.channelSubscriptions) {
      channels.push({
        channelKey,
        subscriberCount: channelSub.subscribers.size,
        wsType: channelSub.wsType
      });
    }
    
    return channels;
  }

  /**
   * 获取订阅统计信息
   */
  public getSubscriptionStats(): {
    totalChannels: number;
    totalSubscribers: number;
    byType: {
      [K in WebSocketType]: {
        channels: number;
        subscribers: number;
        connected: boolean;
      }
    };
    channelDetails: Array<{
      channel: string;
      wsType: WebSocketType;
      subscribers: Array<{id: string, component: string}>;
    }>;
  } {
    let totalChannels = 0;
    let totalSubscribers = 0;
    const byType: any = {
      public: { channels: 0, subscribers: 0, connected: false },
      business: { channels: 0, subscribers: 0, connected: false }
    };
    const channelDetails: any[] = [];
    
    // 统计连接状态
    for (const [type, instance] of this.wsInstances) {
      byType[type].connected = instance.isConnected;
    }
    
    // 统计订阅信息
    for (const [channelKey, channelSub] of this.channelSubscriptions) {
      const subscriberCount = channelSub.subscribers.size;
      const wsType = channelSub.wsType;
      
      totalChannels++;
      totalSubscribers += subscriberCount;
      byType[wsType].channels++;
      byType[wsType].subscribers += subscriberCount;
      
      channelDetails.push({
        channel: channelKey,
        wsType,
        subscribers: Array.from(channelSub.subscribers.values()).map(sub => ({
          id: sub.id,
          component: sub.component
        }))
      });
    }
    
    return {
      totalChannels,
      totalSubscribers,
      byType,
      channelDetails
    };
  }
}

// 导出管理器实例
export const okxWebSocketManager = OkxWebSocketManager.getInstance();

// 便捷方法：订阅频道（自动选择WebSocket类型）
export const subscribeOkxChannel = (
  arg: OkxSubscribeArg, 
  callback: SubscriptionCallback, 
  componentName?: string
): string => {
  return okxWebSocketManager.subscribe(arg, callback, componentName || 'unknown');
};

// 便捷方法：取消订阅
export const unsubscribeOkxChannel = (subscriptionId: string): void => {
  okxWebSocketManager.unsubscribe(subscriptionId);
};

// 便捷方法：按组件取消订阅
export const unsubscribeOkxByComponent = (componentName: string): void => {
  okxWebSocketManager.unsubscribeByComponent(componentName);
};

// 便捷方法：连接WebSocket（根据需要自动选择类型）
export const connectOkxWebSocket = async (wsType?: WebSocketType): Promise<boolean> => {
  if (wsType) {
    return okxWebSocketManager.connect(wsType);
  } else {
    // 如果没有指定类型，默认连接public
    return okxWebSocketManager.connect('public');
  }
};

// 便捷方法：断开WebSocket连接
export const disconnectOkxWebSocket = (wsType?: WebSocketType): void => {
  okxWebSocketManager.disconnect(wsType);
}; 