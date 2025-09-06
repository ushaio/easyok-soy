/**
 * MyKLineChartV9 工具函数
 *
 * 提供数据转换和处理相关的工具函数
 */

import type { KLineData } from '@/service/api/exchange/kline';
import type { KLineDataItem } from './types';

/**
 * 将API返回的K线数据转换为图表所需格式
 * @param apiData API返回的原始K线数据数组
 * @returns 转换后的图表数据数组
 */
export function transformKLineData(apiData: KLineData[]): KLineDataItem[] {
  if (!Array.isArray(apiData) || apiData.length === 0) {
    console.warn('⚠️ transformKLineData: Empty or invalid data received');
    return [];
  }

  const transformedData = apiData.map((item, index) => {
    try {
      // 数据类型转换和验证
      const timestamp = typeof item.timestamp === 'string' ? Number.parseInt(item.timestamp, 10) : item.timestamp;
      const open = typeof item.open === 'string' ? Number.parseFloat(item.open) : item.open;
      const close = typeof item.close === 'string' ? Number.parseFloat(item.close) : item.close;
      const high = typeof item.high === 'string' ? Number.parseFloat(item.high) : item.high;
      const low = typeof item.low === 'string' ? Number.parseFloat(item.low) : item.low;
      const volume = item.volume ? (typeof item.volume === 'string' ? Number.parseFloat(item.volume) : item.volume) : 0;
      const turnover = item.turnover
        ? typeof item.turnover === 'string'
          ? Number.parseFloat(item.turnover)
          : item.turnover
        : 0;

      // 验证必需字段
      if (
        Number.isNaN(timestamp) ||
        Number.isNaN(open) ||
        Number.isNaN(close) ||
        Number.isNaN(high) ||
        Number.isNaN(low)
      ) {
        console.error(`❌ Invalid data at index ${index}:`, item);
        throw new Error(`Invalid K-line data at index ${index}`);
      }

      // 验证价格逻辑（high >= max(open, close), low <= min(open, close)）
      if (high < Math.max(open, close) || low > Math.min(open, close)) {
        console.warn(`⚠️ Price logic inconsistency at index ${index}:`, { open, close, high, low });
      }

      return {
        timestamp,
        open,
        close,
        high,
        low,
        volume,
        turnover
      } as KLineDataItem;
    } catch (error) {
      console.error(`❌ Failed to transform data at index ${index}:`, error, item);
      throw error;
    }
  });

  // 按时间戳排序（升序）
  const sortedData = transformedData.sort((a, b) => a.timestamp - b.timestamp);

  console.log(`✅ Transformed ${apiData.length} K-line records successfully`);

  return sortedData;
}

/**
 * 验证K线数据格式
 * @param data 待验证的数据
 * @returns 验证结果
 */
export function validateKLineData(data: any[]): { isValid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!Array.isArray(data)) {
    errors.push('Data must be an array');
    return { isValid: false, errors };
  }

  if (data.length === 0) {
    return { isValid: true, errors: [] };
  }

  data.forEach((item, index) => {
    if (!item || typeof item !== 'object') {
      errors.push(`Item at index ${index} is not an object`);
      return;
    }

    // 检查必需字段
    const requiredFields = ['timestamp', 'open', 'close', 'high', 'low'];
    requiredFields.forEach(field => {
      if (!(field in item) || item[field] === null || item[field] === undefined) {
        errors.push(`Missing required field '${field}' at index ${index}`);
      }
    });

    // 检查数据类型
    if (item.timestamp && typeof item.timestamp !== 'number' && typeof item.timestamp !== 'string') {
      errors.push(`Invalid timestamp type at index ${index}`);
    }

    const priceFields = ['open', 'close', 'high', 'low'];
    priceFields.forEach(field => {
      if (item[field] && typeof item[field] !== 'number' && typeof item[field] !== 'string') {
        errors.push(`Invalid ${field} type at index ${index}`);
      }
    });
  });

  return { isValid: errors.length === 0, errors };
}

/**
 * 格式化时间戳为可读格式
 * @param timestamp 时间戳（毫秒）
 * @returns 格式化后的时间字符串
 */
export function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

/**
 * 计算K线数据的统计信息
 * @param data K线数据数组
 * @returns 统计信息
 */
export function calculateKLineStats(data: KLineDataItem[]) {
  if (!data || data.length === 0) {
    return {
      count: 0,
      timeRange: null,
      priceRange: null,
      volumeRange: null
    };
  }

  const prices = data.flatMap(item => [item.open, item.close, item.high, item.low]);
  const volumes = data.map(item => item.volume || 0);
  const timestamps = data.map(item => item.timestamp);

  return {
    count: data.length,
    timeRange: {
      start: Math.min(...timestamps),
      end: Math.max(...timestamps),
      startFormatted: formatTimestamp(Math.min(...timestamps)),
      endFormatted: formatTimestamp(Math.max(...timestamps))
    },
    priceRange: {
      min: Math.min(...prices),
      max: Math.max(...prices)
    },
    volumeRange: {
      min: Math.min(...volumes),
      max: Math.max(...volumes)
    }
  };
}
