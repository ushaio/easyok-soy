import { ref } from 'vue';

export interface OkxWebSocketConfig {
  url?: string;
  maxReconnectAttempts?: number;
  reconnectInterval?: number;
  onMessage?: (data: any) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
  onError?: (error: any) => void;
}

export interface OkxWebSocketState {
  isConnected: boolean;
  reconnectAttempts: number;
  lastError?: string;
  isReconnecting: boolean;
  lastPongTime: number;
  currentUrlIndex: number;
}

export interface OkxSubscribeArg {
  channel: string;
  instId?: string;
  instType?: string;
}

export class OkxWebSocket {
  private ws: WebSocket | null = null;
  private config: OkxWebSocketConfig;
  private state = ref<OkxWebSocketState>({
    isConnected: false,
    reconnectAttempts: 0,
    isReconnecting: false,
    lastPongTime: 0,
    currentUrlIndex: 0
  });
  private subscribedChannels = new Set<string>();
  private reconnectTimer: number | null = null;
  private pingTimer: number | null = null;
  private healthCheckTimer: number | null = null;
  private connectTimeoutTimer: number | null = null;
  private readonly PING_INTERVAL = 10000; // 10秒发送一次ping
  private readonly PONG_TIMEOUT = 10000; // 10秒内没收到pong就重连
  private readonly MAX_RECONNECT_DELAY = 30000; // 最大重连延迟30秒
  private readonly MIN_RECONNECT_DELAY = 1000; // 最小重连延迟1秒
  private lastReconnectTime = 0;
  private readonly RECONNECT_COOLDOWN = 5000; // 重连冷却时间5秒
  private readonly HEALTH_CHECK_INTERVAL = 5000; // 健康检查间隔5秒
  private readonly MAX_MISSED_PONGS = 3; // 最大允许的连续未收到pong次数
  private readonly CONNECT_TIMEOUT = 10000; // 连接超时时间10秒
  private missedPongs = 0;

  // WebSocket服务器地址列表
  private readonly WS_URLS = [
    'wss://ws.okx.com:8443/ws/v5/public',
    'wss://ws.okx.com:8443/ws/v5/public?brokerId=9999',
    'wss://ws.okx.com:8443/ws/v5/public?brokerId=9999&channel=public',
    'wss://ws.okx.com:8443/ws/v5/public?brokerId=9999&channel=public&protocol=ws'
  ];

  constructor(config: OkxWebSocketConfig = {}) {
    this.config = {
      url: this.WS_URLS[0],
      maxReconnectAttempts: 5,
      reconnectInterval: 3000,
      ...config
    };
  }

  // 获取当前WebSocket地址
  private getCurrentUrl(): string {
    return this.WS_URLS[this.state.value.currentUrlIndex];
  }

  // 切换到下一个WebSocket地址
  private switchToNextUrl() {
    this.state.value.currentUrlIndex = (this.state.value.currentUrlIndex + 1) % this.WS_URLS.length;
    console.log(`Switching to WebSocket URL: ${this.getCurrentUrl()}`);
  }

  // 连接WebSocket
  connect() {
    // 如果正在重连中，则不重复连接
    if (this.state.value.isReconnecting) {
      console.log('Already reconnecting, skip new connection attempt');
      return;
    }

    // 检查重连冷却时间
    const now = Date.now();
    if (now - this.lastReconnectTime < this.RECONNECT_COOLDOWN) {
      console.log('Reconnect cooldown, skip new connection attempt');
      return;
    }

    if (this.ws) {
      this.ws.close();
    }

    try {
      this.state.value.isReconnecting = true;
      this.ws = new WebSocket(this.getCurrentUrl());
      
      // 设置连接超时
      this.connectTimeoutTimer = window.setTimeout(() => {
        if (this.ws && this.ws.readyState !== WebSocket.OPEN) {
          console.log('WebSocket connection timeout');
          this.ws.close();
          this.switchToNextUrl();
        }
      }, this.CONNECT_TIMEOUT);
      
      this.ws.onopen = () => {
        if (this.connectTimeoutTimer) {
          clearTimeout(this.connectTimeoutTimer);
          this.connectTimeoutTimer = null;
        }
        
        console.log('Okx WebSocket connected');
        this.state.value.isConnected = true;
        this.state.value.reconnectAttempts = 0;
        this.state.value.lastError = undefined;
        this.state.value.isReconnecting = false;
        this.state.value.lastPongTime = Date.now();
        this.missedPongs = 0;
        this.lastReconnectTime = Date.now();
        this.config.onConnected?.();
        this.startPingPong();
        this.startHealthCheck();
        this.resubscribeChannels();
      };

      this.ws.onclose = (event) => {
        if (this.connectTimeoutTimer) {
          clearTimeout(this.connectTimeoutTimer);
          this.connectTimeoutTimer = null;
        }

        console.log('Okx WebSocket disconnected', event.code, event.reason);
        this.state.value.isConnected = false;
        this.state.value.isReconnecting = false;
        this.stopPingPong();
        this.stopHealthCheck();
        
        // 如果连接失败，尝试切换URL
        if (event.code === 1006 || event.code === 1015) {
          this.switchToNextUrl();
        }
        
        this.handleReconnect();
        this.config.onDisconnected?.();
      };

      this.ws.onerror = (error) => {
        if (this.connectTimeoutTimer) {
          clearTimeout(this.connectTimeoutTimer);
          this.connectTimeoutTimer = null;
        }

        console.error('Okx WebSocket error:', error);
        this.state.value.isConnected = false;
        this.state.value.lastError = '连接错误';
        this.state.value.isReconnecting = false;
        this.config.onError?.(error);
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          // 处理pong消息
          if (data.event === 'pong') {
            this.handlePong();
            return;
          }
          this.config.onMessage?.(data);
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };
    } catch (error) {
      console.error('Error creating WebSocket:', error);
      this.state.value.lastError = '创建连接失败';
      this.state.value.isReconnecting = false;
      this.switchToNextUrl();
      this.handleReconnect();
    }
  }

  // 断开连接
  disconnect() {
    this.stopPingPong();
    this.stopHealthCheck();
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.state.value.isConnected = false;
    this.state.value.isReconnecting = false;
    this.subscribedChannels.clear();
  }

  // 重连处理
  private handleReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    if (this.state.value.reconnectAttempts < this.config.maxReconnectAttempts!) {
      this.state.value.reconnectAttempts++;
      // 使用指数退避算法计算重连延迟
      const delay = Math.min(
        this.MIN_RECONNECT_DELAY * Math.pow(2, this.state.value.reconnectAttempts - 1),
        this.MAX_RECONNECT_DELAY
      );
      
      console.log(`Attempting to reconnect (${this.state.value.reconnectAttempts}/${this.config.maxReconnectAttempts}) after ${delay}ms`);
      
      this.reconnectTimer = window.setTimeout(() => {
        this.connect();
      }, delay);
    } else {
      this.state.value.lastError = '重连次数超过限制';
      console.error('Max reconnection attempts reached');
    }
  }

  // 重新订阅之前的频道
  private resubscribeChannels() {
    if (this.subscribedChannels.size > 0) {
      const channels = Array.from(this.subscribedChannels).map(key => {
        const [channel, instId] = key.split('-');
        return {
          channel,
          instId: instId || undefined,
          instType: instId ? undefined : 'SPOT'
        };
      });
      this.subscribe(channels);
    }
  }

  // 开始ping-pong检测
  private startPingPong() {
    this.stopPingPong();
    this.pingTimer = window.setInterval(() => {
      if (this.ws && this.state.value.isConnected) {
        this.sendPing();
      }
    }, this.PING_INTERVAL);
  }

  // 停止ping-pong检测
  private stopPingPong() {
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  // 开始健康检查
  private startHealthCheck() {
    this.stopHealthCheck();
    this.healthCheckTimer = window.setInterval(() => {
      if (this.ws && this.state.value.isConnected) {
        const now = Date.now();
        const timeSinceLastPong = now - this.state.value.lastPongTime;
        
        if (timeSinceLastPong > this.PONG_TIMEOUT) {
          this.missedPongs++;
          console.log(`Missed pong response (${this.missedPongs}/${this.MAX_MISSED_PONGS})`);
          
          if (this.missedPongs >= this.MAX_MISSED_PONGS) {
            console.log('Too many missed pongs, reconnecting...');
            this.ws.close();
          }
        }
      }
    }, this.HEALTH_CHECK_INTERVAL);
  }

  // 停止健康检查
  private stopHealthCheck() {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
      this.healthCheckTimer = null;
    }
  }

  // 发送ping消息
  private sendPing() {
    if (this.ws && this.state.value.isConnected) {
      try {
        this.ws.send('ping');
      } catch (error) {
        console.error('Error sending ping:', error);
        this.ws.close();
      }
    }
  }

  // 处理pong消息
  private handlePong() {
    this.state.value.lastPongTime = Date.now();
    this.missedPongs = 0;
    this.state.value.isConnected = true;
    this.state.value.reconnectAttempts = 0;
  }

  // 订阅频道
  subscribe(args: OkxSubscribeArg[]) {
    if (!this.ws || !this.state.value.isConnected) {
      console.warn('WebSocket not connected, cannot subscribe');
      return;
    }

    try {
      const subscribeMsg = {
        op: 'subscribe',
        args
      };

      // 记录订阅的频道
      args.forEach(arg => {
        const channelKey = this.getChannelKey(arg);
        this.subscribedChannels.add(channelKey);
      });

      this.ws.send(JSON.stringify(subscribeMsg));
    } catch (error) {
      console.error('Error subscribing to channels:', error);
      this.state.value.lastError = '订阅失败';
    }
  }

  // 订阅单个交易对的mark-price
  subscribeMarkPrice(instId: string) {
    this.subscribe([{
      channel: 'mark-price',
      instId
    }]);
  }

  // 订阅多个交易对的mark-price
  subscribeMarkPrices(instIds: string[]) {
    const args = instIds.map(instId => ({
      channel: 'mark-price',
      instId
    }));
    this.subscribe(args);
  }

  // 订阅tickers频道
  subscribeTickers(instType: string = 'SPOT') {
    this.subscribe([{
      channel: 'tickers',
      instType
    }]);
  }

  // 取消订阅
  unsubscribe(args: OkxSubscribeArg[]) {
    if (!this.ws || !this.state.value.isConnected) return;

    const unsubscribeMsg = {
      op: 'unsubscribe',
      args
    };

    // 移除订阅记录
    args.forEach(arg => {
      const channelKey = this.getChannelKey(arg);
      this.subscribedChannels.delete(channelKey);
    });

    this.ws.send(JSON.stringify(unsubscribeMsg));
  }

  // 取消订阅单个交易对的mark-price
  unsubscribeMarkPrice(instId: string) {
    this.unsubscribe([{
      channel: 'mark-price',
      instId
    }]);
  }

  // 取消订阅多个交易对的mark-price
  unsubscribeMarkPrices(instIds: string[]) {
    const args = instIds.map(instId => ({
      channel: 'mark-price',
      instId
    }));
    this.unsubscribe(args);
  }

  // 获取频道唯一标识
  private getChannelKey(arg: OkxSubscribeArg): string {
    return `${arg.channel}-${arg.instId || arg.instType || ''}`;
  }

  // 获取连接状态
  getState() {
    return this.state;
  }

  // 检查是否已连接
  isConnected() {
    return this.state.value.isConnected;
  }

  // 获取最后错误信息
  getLastError() {
    return this.state.value.lastError;
  }

  // 获取已订阅的频道列表
  getSubscribedChannels() {
    return Array.from(this.subscribedChannels);
  }
}

// 创建单例实例
let instance: OkxWebSocket | null = null;

export const createOkxWebSocket = (config?: OkxWebSocketConfig) => {
  if (!instance) {
    instance = new OkxWebSocket(config);
  }
  return instance;
};

export const getOkxWebSocket = () => {
  if (!instance) {
    throw new Error('OkxWebSocket instance not initialized');
  }
  return instance;
}; 