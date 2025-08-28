import { KLineData, DataRange, Point } from '../types';

/**
 * K线图表工具类
 * @description 提供K线图表相关的计算和工具函数
 */

/**
 * 数据计算工具
 */
export class DataUtils {
  /**
   * 计算可见数据范围
   * @param data K线数据数组
   * @param startIndex 起始索引
   * @param endIndex 结束索引
   * @returns 数据范围信息
   */
  static calculateDataRange(
    data: KLineData[],
    startIndex: number,
    endIndex: number
  ): DataRange {
    if (!data || data.length === 0) {
      return {
        startIndex: 0,
        endIndex: 0,
        maxPrice: 0,
        minPrice: 0,
        maxVolume: 0
      };
    }

    const start = Math.max(0, startIndex);
    const end = Math.min(data.length - 1, endIndex);
    
    let maxPrice = -Infinity;
    let minPrice = Infinity;
    let maxVolume = 0;

    for (let i = start; i <= end; i++) {
      const item = data[i];
      if (item) {
        maxPrice = Math.max(maxPrice, item.high);
        minPrice = Math.min(minPrice, item.low);
        maxVolume = Math.max(maxVolume, item.volume);
      }
    }

    // 添加价格范围的缓冲区
    const priceRange = maxPrice - minPrice;
    const buffer = priceRange * 0.1; // 10% 缓冲区
    
    return {
      startIndex: start,
      endIndex: end,
      maxPrice: maxPrice + buffer,
      minPrice: minPrice - buffer,
      maxVolume
    };
  }

  /**
   * 根据时间戳查找数据索引
   * @param data K线数据数组
   * @param timestamp 时间戳
   * @returns 数据索引
   */
  static findIndexByTimestamp(data: KLineData[], timestamp: number): number {
    if (!data || data.length === 0) return -1;

    let left = 0;
    let right = data.length - 1;

    while (left <= right) {
      const mid = Math.floor((left + right) / 2);
      const midTimestamp = data[mid].timestamp;

      if (midTimestamp === timestamp) {
        return mid;
      } else if (midTimestamp < timestamp) {
        left = mid + 1;
      } else {
        right = mid - 1;
      }
    }

    // 返回最接近的索引
    return left < data.length ? left : data.length - 1;
  }

  /**
   * 验证K线数据格式
   * @param data 待验证的数据
   * @returns 是否为有效的K线数据
   */
  static validateKLineData(data: any): data is KLineData {
    return (
      typeof data === 'object' &&
      typeof data.timestamp === 'number' &&
      typeof data.open === 'number' &&
      typeof data.high === 'number' &&
      typeof data.low === 'number' &&
      typeof data.close === 'number' &&
      typeof data.volume === 'number' &&
      data.high >= Math.max(data.open, data.close) &&
      data.low <= Math.min(data.open, data.close)
    );
  }

  /**
   * 排序K线数据（按时间戳）
   * @param data K线数据数组
   * @returns 排序后的数据数组
   */
  static sortKLineData(data: KLineData[]): KLineData[] {
    return [...data].sort((a, b) => a.timestamp - b.timestamp);
  }

  /**
   * 合并K线数据
   * @param oldData 原有数据
   * @param newData 新数据
   * @returns 合并后的数据
   */
  static mergeKLineData(oldData: KLineData[], newData: KLineData[]): KLineData[] {
    const merged = [...oldData, ...newData];
    const uniqueMap = new Map<number, KLineData>();

    // 去重，保留最新数据
    merged.forEach(item => {
      uniqueMap.set(item.timestamp, item);
    });

    return Array.from(uniqueMap.values()).sort((a, b) => a.timestamp - b.timestamp);
  }
}

/**
 * 坐标转换工具
 */
export class CoordinateUtils {
  /**
   * 价格坐标转换为画布Y坐标
   * @param price 价格
   * @param minPrice 最低价
   * @param maxPrice 最高价
   * @param drawArea 绘制区域
   * @returns Y坐标
   */
  static priceToY(
    price: number,
    minPrice: number,
    maxPrice: number,
    drawArea: { y: number; height: number }
  ): number {
    if (maxPrice === minPrice) return drawArea.y + drawArea.height / 2;
    
    const ratio = (price - minPrice) / (maxPrice - minPrice);
    return drawArea.y + drawArea.height - (ratio * drawArea.height);
  }

  /**
   * 画布Y坐标转换为价格
   * @param y Y坐标
   * @param minPrice 最低价
   * @param maxPrice 最高价
   * @param drawArea 绘制区域
   * @returns 价格
   */
  static yToPrice(
    y: number,
    minPrice: number,
    maxPrice: number,
    drawArea: { y: number; height: number }
  ): number {
    if (maxPrice === minPrice) return minPrice;
    
    const ratio = (drawArea.y + drawArea.height - y) / drawArea.height;
    return minPrice + ratio * (maxPrice - minPrice);
  }

  /**
   * 数据索引转换为画布X坐标
   * @param index 数据索引
   * @param startIndex 起始索引
   * @param candleWidth K线宽度
   * @param spacing K线间距
   * @param drawArea 绘制区域
   * @returns X坐标
   */
  static indexToX(
    index: number,
    startIndex: number,
    candleWidth: number,
    spacing: number,
    drawArea: { x: number }
  ): number {
    const relativeIndex = index - startIndex;
    return drawArea.x + relativeIndex * (candleWidth + spacing) + candleWidth / 2;
  }

  /**
   * 画布X坐标转换为数据索引
   * @param x X坐标
   * @param startIndex 起始索引
   * @param candleWidth K线宽度
   * @param spacing K线间距
   * @param drawArea 绘制区域
   * @returns 数据索引
   */
  static xToIndex(
    x: number,
    startIndex: number,
    candleWidth: number,
    spacing: number,
    drawArea: { x: number }
  ): number {
    const relativeX = x - drawArea.x;
    const relativeIndex = Math.floor(relativeX / (candleWidth + spacing));
    return startIndex + relativeIndex;
  }

  /**
   * 检查点是否在区域内
   * @param point 点坐标
   * @param area 区域
   * @returns 是否在区域内
   */
  static isPointInArea(
    point: Point,
    area: { x: number; y: number; width: number; height: number }
  ): boolean {
    return (
      point.x >= area.x &&
      point.x <= area.x + area.width &&
      point.y >= area.y &&
      point.y <= area.y + area.height
    );
  }
}

/**
 * 格式化工具
 */
export class FormatUtils {
  /**
   * 格式化价格显示
   * @param price 价格
   * @param precision 精度
   * @returns 格式化后的价格字符串
   */
  static formatPrice(price: number, precision: number = 2): string {
    if (isNaN(price) || !isFinite(price)) return '--';
    
    if (price >= 10000) {
      return price.toLocaleString('zh-CN', {
        minimumFractionDigits: precision,
        maximumFractionDigits: precision
      });
    }
    
    return price.toFixed(precision);
  }

  /**
   * 格式化成交量显示
   * @param volume 成交量
   * @returns 格式化后的成交量字符串
   */
  static formatVolume(volume: number): string {
    if (isNaN(volume) || !isFinite(volume)) return '--';
    
    if (volume >= 1000000000) {
      return `${(volume / 1000000000).toFixed(2)}B`;
    } else if (volume >= 1000000) {
      return `${(volume / 1000000).toFixed(2)}M`;
    } else if (volume >= 1000) {
      return `${(volume / 1000).toFixed(2)}K`;
    }
    
    return volume.toFixed(0);
  }

  /**
   * 格式化时间显示
   * @param timestamp 时间戳
   * @param format 格式类型
   * @returns 格式化后的时间字符串
   */
  static formatTime(
    timestamp: number,
    format: 'time' | 'date' | 'datetime' = 'time'
  ): string {
    const date = new Date(timestamp);
    
    switch (format) {
      case 'time':
        return date.toLocaleTimeString('zh-CN', { 
          hour: '2-digit', 
          minute: '2-digit' 
        });
      case 'date':
        return date.toLocaleDateString('zh-CN', {
          month: '2-digit',
          day: '2-digit'
        });
      case 'datetime':
        return date.toLocaleString('zh-CN', {
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit'
        });
      default:
        return date.toLocaleTimeString();
    }
  }

  /**
   * 格式化涨跌幅
   * @param current 当前价格
   * @param previous 前一价格
   * @returns 格式化后的涨跌幅字符串
   */
  static formatChange(current: number, previous: number): {
    value: string;
    percent: string;
    direction: 'up' | 'down' | 'neutral';
  } {
    if (isNaN(current) || isNaN(previous) || previous === 0) {
      return {
        value: '--',
        percent: '--',
        direction: 'neutral'
      };
    }

    const change = current - previous;
    const changePercent = (change / previous) * 100;
    const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'neutral';

    return {
      value: `${change >= 0 ? '+' : ''}${change.toFixed(2)}`,
      percent: `${changePercent >= 0 ? '+' : ''}${changePercent.toFixed(2)}%`,
      direction
    };
  }
}

/**
 * 性能工具
 */
export class PerformanceUtils {
  private static performanceMarks = new Map<string, number>();

  /**
   * 开始性能测量
   * @param name 测量名称
   */
  static startMeasure(name: string): void {
    this.performanceMarks.set(name, performance.now());
  }

  /**
   * 结束性能测量
   * @param name 测量名称
   * @returns 耗时（毫秒）
   */
  static endMeasure(name: string): number {
    const startTime = this.performanceMarks.get(name);
    if (startTime === undefined) return 0;

    const endTime = performance.now();
    const duration = endTime - startTime;
    this.performanceMarks.delete(name);
    
    return duration;
  }

  /**
   * 节流函数
   * @param func 要节流的函数
   * @param delay 延迟时间（毫秒）
   * @returns 节流后的函数
   */
  static throttle<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let lastCall = 0;
    return (...args: Parameters<T>) => {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        func.apply(this, args);
      }
    };
  }

  /**
   * 防抖函数
   * @param func 要防抖的函数
   * @param delay 延迟时间（毫秒）
   * @returns 防抖后的函数
   */
  static debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number
  ): (...args: Parameters<T>) => void {
    let timeoutId: number | undefined;
    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => func.apply(this, args), delay);
    };
  }

  /**
   * 请求动画帧节流
   * @param func 要执行的函数
   * @returns 节流后的函数
   */
  static rafThrottle<T extends (...args: any[]) => any>(
    func: T
  ): (...args: Parameters<T>) => void {
    let rafId: number | null = null;
    return (...args: Parameters<T>) => {
      if (rafId === null) {
        rafId = requestAnimationFrame(() => {
          func.apply(this, args);
          rafId = null;
        });
      }
    };
  }
}