// 配置
export interface OkxWebSocketConfig {
  url?: string;
  maxReconnectAttempts?: number;
  reconnectInterval?: number;
  onMessage?: (data: any) => void;
  onConnected?: () => void;
  onDisconnected?: () => void;
  onError?: (error: any) => void;
}

// 状态
export interface OkxWebSocketState {
  isConnected: boolean;
  reconnectAttempts: number;
  lastError?: string;
  isReconnecting: boolean;
  lastPongTime: number;
}

// 订阅参数
export interface OkxSubscribeArg {
  channel: string;
  instId?: string;
  instType?: string;
}

// WebSocket类
export class OkxWebSocket {
  private ws: WebSocket | null = null;
  private config: OkxWebSocketConfig;
  private state: OkxWebSocketState = {
    isConnected: false,
    reconnectAttempts: 0,
    isReconnecting: false,
    lastPongTime: 0
  };

  private subscribedChannels = new Set<string>(); // 已订阅的频道
  private reconnectTimer: number | null = null; // 重连定时器
  private pingTimer: number | null = null; // ping定时器
  private healthCheckTimer: number | null = null; // 健康检查定时器
  private connectTimeoutTimer: number | null = null; // 连接超时定时器
  private readonly PING_INTERVAL = 10000; // 10秒发送一次ping
  private readonly PONG_TIMEOUT = 10000; // 10秒内没收到pong就重连
  private readonly MAX_RECONNECT_DELAY = 30000; // 最大重连延迟30秒
  private readonly MIN_RECONNECT_DELAY = 1000; // 最小重连延迟1秒
  private lastReconnectTime = 0; // 上次重连时间
  private readonly RECONNECT_COOLDOWN = 5000; // 重连冷却时间5秒
  private readonly HEALTH_CHECK_INTERVAL = 5000; // 健康检查间隔5秒
  private readonly MAX_MISSED_PONGS = 3; // 最大允许的连续未收到pong次数
  private readonly CONNECT_TIMEOUT = 10000; // 连接超时时间10秒
  private missedPongs = 0; // 连续未收到pong次数

  // WebSocket服务器地址
  private readonly WS_URL = 'wss://ws.okx.com:8443/ws/v5/public';

  // 构造函数 初始化配置
  constructor(config: OkxWebSocketConfig = {}) {
    this.config = {
      url: this.WS_URL,
      maxReconnectAttempts: 5,
      reconnectInterval: 3000,
      ...config
    };
  }

  // 私有方法 获取WebSocket地址
  private getUrl(): string {
    return this.config.url || this.WS_URL;
  }

  // 连接WebSocket
  connect() {
    // 如果正在重连中，则不重复连接
    if (this.state.isReconnecting) {
      console.log('已经在重连中，跳过新的连接尝试');
      return;
    }

    // 检查重连冷却时间
    const now = Date.now();
    if (now - this.lastReconnectTime < this.RECONNECT_COOLDOWN) {
      console.log('重连冷却中，跳过新的连接尝试');
      return;
    }

    if (this.ws) {
      console.log('关闭现有连接');
      this.ws.close();
      this.ws = null;
    }

    try {
      const url = this.getUrl();
      console.log(`尝试连接OKX WebSocket: ${url}`);

      this.state.isReconnecting = true;
      this.ws = new WebSocket(url);

      console.log('WebSocket实例已创建，等待连接...');

      // 设置连接超时
      this.connectTimeoutTimer = window.setTimeout(() => {
        if (this.ws && this.ws.readyState !== WebSocket.OPEN) {
          console.log('WebSocket连接超时');
          this.ws.close();
        }
      }, this.CONNECT_TIMEOUT);

      this.ws.onopen = () => {
        if (this.connectTimeoutTimer) {
          clearTimeout(this.connectTimeoutTimer);
          this.connectTimeoutTimer = null;
        }

        console.log('OKX WebSocket连接成功');
        this.state.isConnected = true;
        this.state.reconnectAttempts = 0;
        this.state.lastError = undefined;
        this.state.isReconnecting = false;
        this.state.lastPongTime = Date.now();
        this.missedPongs = 0;
        this.lastReconnectTime = Date.now();
        this.config.onConnected?.();
        this.startPingPong();
        this.startHealthCheck();
        this.resubscribeChannels();
      };

      this.ws.onclose = event => {
        if (this.connectTimeoutTimer) {
          clearTimeout(this.connectTimeoutTimer);
          this.connectTimeoutTimer = null;
        }

        console.log('OKX WebSocket连接关闭', event.code, event.reason);
        this.state.isConnected = false;
        this.state.isReconnecting = false;
        this.stopPingPong();
        this.stopHealthCheck();

        this.handleReconnect();
        this.config.onDisconnected?.();
      };

      this.ws.onerror = error => {
        if (this.connectTimeoutTimer) {
          clearTimeout(this.connectTimeoutTimer);
          this.connectTimeoutTimer = null;
        }

        console.error('OKX WebSocket错误:', error);
        this.state.isConnected = false;
        this.state.lastError = '连接错误';
        this.state.isReconnecting = false;
        this.config.onError?.(error);
      };

      this.ws.onmessage = event => {
        try {
          console.log('接收到WebSocket消息:', event.data.slice(0, 200));

          // 处理文本ping消息
          if (event.data === 'pong') {
            // console.log('收到pong文本响应');
            this.handlePong();
            return;
          }

          const data = JSON.parse(event.data);

          // 处理事件类型的pong消息
          if (data.event === 'pong') {
            console.log('收到pong事件响应');
            this.handlePong();
            return;
          }

          // 处理订阅响应
          if (data.event === 'subscribe') {
            console.log('订阅成功响应:', data);
            return;
          }

          // 处理订阅错误
          if (data.event === 'error') {
            console.error('订阅错误响应:', data);
            this.state.lastError = data.msg || '订阅错误';
            return;
          }

          // 通知应用层
          console.log('转发消息到应用层');
          this.config.onMessage?.(data);
        } catch (error) {
          console.error('解析WebSocket消息出错:', error, event.data.slice(0, 100));
        }
      };
    } catch (error) {
      console.error('创建WebSocket实例出错:', error);
      this.state.lastError = '创建连接失败';
      this.state.isReconnecting = false;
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
    this.state.isConnected = false;
    this.state.isReconnecting = false;
    this.subscribedChannels.clear();
  }

  // 重连处理
  private handleReconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
    }

    if (this.state.reconnectAttempts < this.config.maxReconnectAttempts!) {
      this.state.reconnectAttempts = this.state.reconnectAttempts + 1;
      // 使用指数退避算法计算重连延迟
      const delay = Math.min(
        this.MIN_RECONNECT_DELAY * 2 ** (this.state.reconnectAttempts - 1),
        this.MAX_RECONNECT_DELAY
      );

      console.log(
        `Attempting to reconnect (${this.state.reconnectAttempts}/${this.config.maxReconnectAttempts}) after ${delay}ms`
      );

      this.reconnectTimer = window.setTimeout(() => {
        this.connect();
      }, delay);
    } else {
      this.state.lastError = '重连次数超过限制';
      console.error('Max reconnection attempts reached');
    }
  }

  // 重新订阅之前的频道
  private resubscribeChannels() {
    if (this.subscribedChannels.size > 0) {
      const channels = Array.from(this.subscribedChannels).map(key => {
        console.log('重新订阅频道键:', key);
        const parts = key.split('-');

        // 处理 index-candle1m-BTC-USD 格式（指数K线）
        if (parts.length >= 3 && parts[0] === 'index' && parts[1].startsWith('candle')) {
          const channelName = `${parts[0]}-${parts[1]}`; // index-candle1m
          const instId = parts.slice(2).join('-'); // BTC-USD
          return {
            channel: channelName,
            instId: instId
          };
        }

        // 处理 mark-price-candle1m-BTC-USDT-SWAP 格式（标记价格K线）
        if (parts.length >= 4 && parts[0] === 'mark' && parts[1] === 'price' && parts[2].startsWith('candle')) {
          const channelName = `${parts[0]}-${parts[1]}-${parts[2]}`; // mark-price-candle1m
          const instId = parts.slice(3).join('-'); // BTC-USDT-SWAP
          return {
            channel: channelName,
            instId: instId
          };
        }

        // 如果是 index-tickers-BTC-USDT 格式
        if (parts.length >= 3 && parts[0] === 'index' && parts[1] === 'tickers') {
          return {
            channel: 'index-tickers',
            instId: parts.slice(2).join('-') // 重新组合交易对ID
          };
        }

        // 如果是 tickers-SPOT 格式
        if (parts.length === 2 && parts[0] === 'tickers') {
          return {
            channel: 'tickers',
            instType: parts[1]
          };
        }

        // 如果是 mark-price-BTC-USDT 格式
        if (parts.length >= 3 && parts[0] === 'mark' && parts[1] === 'price') {
          return {
            channel: 'mark-price',
            instId: parts.slice(2).join('-')
          };
        }

        // 默认处理方式（向后兼容）
        const [channel, ...rest] = parts;
        return {
          channel,
          instId: rest.length > 0 ? rest.join('-') : undefined,
          instType: rest.length === 0 ? 'SPOT' : undefined
        };
      });
      
      console.log('重新订阅频道列表:', channels);
      this.subscribe(channels);
    }
  }

  // 开始ping-pong检测
  private startPingPong() {
    this.stopPingPong();
    this.pingTimer = window.setInterval(() => {
      if (this.ws && this.state.isConnected) {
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
      if (this.ws && this.state.isConnected) {
        const now = Date.now();
        const timeSinceLastPong = now - this.state.lastPongTime;

        if (timeSinceLastPong > this.PONG_TIMEOUT) {
          this.missedPongs += 1;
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
    if (this.ws && this.state.isConnected) {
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
    this.state.lastPongTime = Date.now();
    this.missedPongs = 0;
    this.state.isConnected = true;
    this.state.reconnectAttempts = 0;
  }

  // 订阅频道
  subscribe(args: OkxSubscribeArg[]) {
    if (!this.ws || !this.state.isConnected) {
      console.warn('WebSocket未连接，无法订阅');
      return;
    }

    try {
      // 过滤掉已经订阅的频道，避免重复订阅
      const newArgs = args.filter(arg => {
        const channelKey = this.getChannelKey(arg);
        return !this.subscribedChannels.has(channelKey);
      });

      if (newArgs.length === 0) {
        console.log('所有频道都已订阅，跳过重复订阅');
        return;
      }

      const subscribeMsg = {
        op: 'subscribe',
        args: newArgs
      };

      // 记录订阅的频道
      newArgs.forEach(arg => {
        const channelKey = this.getChannelKey(arg);
        this.subscribedChannels.add(channelKey);
      });

      const message = JSON.stringify(subscribeMsg);
      console.log(`发送订阅请求: ${message}`);
      this.ws.send(message);
    } catch (error) {
      console.error('订阅频道失败:', error);
      this.state.lastError = '订阅失败';
    }
  }

  // 订阅单个交易对的mark-price
  subscribeMarkPrice(instId: string) {
    this.subscribe([
      {
        channel: 'mark-price',
        instId
      }
    ]);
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
    this.subscribe([
      {
        channel: 'tickers',
        instType
      }
    ]);
  }

  // 取消订阅
  unsubscribe(args: OkxSubscribeArg[]) {
    if (!this.ws || !this.state.isConnected) {
      console.warn('WebSocket未连接，无法取消订阅');
      return;
    }

    try {
      const unsubscribeMsg = {
        op: 'unsubscribe',
        args
      };

      // 移除订阅记录
      args.forEach(arg => {
        const channelKey = this.getChannelKey(arg);
        this.subscribedChannels.delete(channelKey);
      });

      const message = JSON.stringify(unsubscribeMsg);
      console.log(`发送取消订阅请求: ${message}`);
      this.ws.send(message);
    } catch (error) {
      console.error('取消订阅失败:', error);
    }
  }

  // 取消订阅单个交易对的mark-price
  unsubscribeMarkPrice(instId: string) {
    this.unsubscribe([
      {
        channel: 'mark-price',
        instId
      }
    ]);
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
    // 对于K线频道，需要特殊处理
    if (arg.channel.includes('candle')) {
      return `${arg.channel}-${arg.instId || ''}`;
    }
    
    // 对于其他频道，使用原来的逻辑
    return `${arg.channel}-${arg.instId || arg.instType || ''}`;
  }

  // 获取连接状态
  getState() {
    return this.state;
  }

  // 检查是否已连接
  isConnected() {
    return this.state.isConnected;
  }

  // 获取最后错误信息
  getLastError() {
    return this.state.lastError;
  }

  // 获取已订阅的频道列表
  getSubscribedChannels() {
    return Array.from(this.subscribedChannels);
  }
}

// 创建实例 确保每次都创建新实例，避免回调覆盖问题
export const createOkxWebSocket = (config?: OkxWebSocketConfig) => {
  // 确保每次都创建新实例，避免回调覆盖问题
  console.log('创建新的WebSocket实例');
  try {
    const instance = new OkxWebSocket(config);
    return instance;
  } catch (error) {
    console.error('创建WebSocket实例失败:', error);
    throw error;
  }
};

// 获取当前实例（已废弃，保留兼容性）
export const getOkxWebSocket = () => {
  throw new Error('getOkxWebSocket方法已废弃，请使用createOkxWebSocket创建新实例');
};
