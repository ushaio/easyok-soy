/**
 * 技术指标模块
 * @description 提供各种技术指标的计算和绘制功能
 */

import type { KLineData, Point } from '../types';

/** 技术指标类型 */
export type IndicatorType = 
  | 'MA'    // 移动平均线
  | 'EMA'   // 指数移动平均线
  | 'BOLL'  // 布林带
  | 'MACD'  // MACD
  | 'RSI'   // RSI
  | 'KDJ'   // KDJ
  | 'VOL'   // 成交量
  | 'ATR'   // 平均真实波幅
  | 'CCI'   // 顺势指标
  | 'WILLR'; // 威廉指标

/** 指标配置 */
export interface IndicatorConfig {
  /** 指标类型 */
  type: IndicatorType;
  /** 是否可见 */
  visible: boolean;
  /** 指标参数 */
  params: Record<string, any>;
  /** 线条颜色 */
  color: string;
  /** 线条宽度 */
  lineWidth: number;
  /** 指标名称 */
  name?: string;
}

/** 指标计算结果 */
export interface IndicatorResult {
  /** 指标类型 */
  type: IndicatorType;
  /** 计算结果数组 */
  values: number[];
  /** 时间戳数组 */
  timestamps: number[];
  /** 额外数据（如布林带的上中下轨） */
  extra?: Record<string, number[]>;
}

/** 指标基类 */
export abstract class BaseIndicator {
  protected config: IndicatorConfig;
  protected data: KLineData[];

  constructor(config: IndicatorConfig, data: KLineData[]) {
    this.config = config;
    this.data = data;
  }

  /** 计算指标 */
  abstract calculate(): IndicatorResult;

  /** 绘制指标 */
  abstract draw(ctx: CanvasRenderingContext2D, area: any): void;

  /** 获取指标名称 */
  getName(): string {
    return this.config.name || this.config.type;
  }

  /** 是否可见 */
  isVisible(): boolean {
    return this.config.visible;
  }
}

/** 移动平均线指标 */
export class MAIndicator extends BaseIndicator {
  calculate(): IndicatorResult {
    const period = this.config.params.period || 20;
    const values: number[] = [];
    const timestamps: number[] = [];

    for (let i = 0; i < this.data.length; i++) {
      if (i < period - 1) {
        values.push(NaN);
        timestamps.push(this.data[i].timestamp);
        continue;
      }

      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += this.data[i - j].close;
      }
      
      values.push(sum / period);
      timestamps.push(this.data[i].timestamp);
    }

    return {
      type: 'MA',
      values,
      timestamps
    };
  }

  draw(ctx: CanvasRenderingContext2D, area: any): void {
    const result = this.calculate();
    const points: Point[] = [];

    // 转换坐标
    for (let i = 0; i < result.values.length; i++) {
      if (!isNaN(result.values[i])) {
        const x = area.getXByIndex(i);
        const y = area.getYByValue(result.values[i]);
        points.push({ x, y });
      }
    }

    // 绘制线条
    if (points.length > 1) {
      ctx.strokeStyle = this.config.color;
      ctx.lineWidth = this.config.lineWidth;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      
      ctx.stroke();
    }
  }
}

/** 指数移动平均线指标 */
export class EMAIndicator extends BaseIndicator {
  calculate(): IndicatorResult {
    const period = this.config.params.period || 20;
    const multiplier = 2 / (period + 1);
    const values: number[] = [];
    const timestamps: number[] = [];

    for (let i = 0; i < this.data.length; i++) {
      if (i === 0) {
        values.push(this.data[i].close);
      } else {
        const ema = (this.data[i].close * multiplier) + (values[i - 1] * (1 - multiplier));
        values.push(ema);
      }
      timestamps.push(this.data[i].timestamp);
    }

    return {
      type: 'EMA',
      values,
      timestamps
    };
  }

  draw(ctx: CanvasRenderingContext2D, area: any): void {
    const result = this.calculate();
    const points: Point[] = [];

    // 转换坐标
    for (let i = 0; i < result.values.length; i++) {
      const x = area.getXByIndex(i);
      const y = area.getYByValue(result.values[i]);
      points.push({ x, y });
    }

    // 绘制线条
    if (points.length > 1) {
      ctx.strokeStyle = this.config.color;
      ctx.lineWidth = this.config.lineWidth;
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      
      for (let i = 1; i < points.length; i++) {
        ctx.lineTo(points[i].x, points[i].y);
      }
      
      ctx.stroke();
    }
  }
}

/** 布林带指标 */
export class BOLLIndicator extends BaseIndicator {
  calculate(): IndicatorResult {
    const period = this.config.params.period || 20;
    const multiplier = this.config.params.multiplier || 2;
    const upper: number[] = [];
    const middle: number[] = [];
    const lower: number[] = [];
    const timestamps: number[] = [];

    for (let i = 0; i < this.data.length; i++) {
      if (i < period - 1) {
        upper.push(NaN);
        middle.push(NaN);
        lower.push(NaN);
        timestamps.push(this.data[i].timestamp);
        continue;
      }

      // 计算移动平均
      let sum = 0;
      for (let j = 0; j < period; j++) {
        sum += this.data[i - j].close;
      }
      const ma = sum / period;

      // 计算标准差
      let variance = 0;
      for (let j = 0; j < period; j++) {
        variance += Math.pow(this.data[i - j].close - ma, 2);
      }
      const std = Math.sqrt(variance / period);

      middle.push(ma);
      upper.push(ma + multiplier * std);
      lower.push(ma - multiplier * std);
      timestamps.push(this.data[i].timestamp);
    }

    return {
      type: 'BOLL',
      values: middle,
      timestamps,
      extra: {
        upper,
        lower
      }
    };
  }

  draw(ctx: CanvasRenderingContext2D, area: any): void {
    const result = this.calculate();
    const upperPoints: Point[] = [];
    const middlePoints: Point[] = [];
    const lowerPoints: Point[] = [];

    // 转换坐标
    for (let i = 0; i < result.values.length; i++) {
      if (!isNaN(result.values[i])) {
        const x = area.getXByIndex(i);
        
        if (result.extra?.upper) {
          upperPoints.push({ x, y: area.getYByValue(result.extra.upper[i]) });
        }
        middlePoints.push({ x, y: area.getYByValue(result.values[i]) });
        if (result.extra?.lower) {
          lowerPoints.push({ x, y: area.getYByValue(result.extra.lower[i]) });
        }
      }
    }

    // 绘制布林带
    if (upperPoints.length > 1 && lowerPoints.length > 1) {
      // 绘制上轨
      ctx.strokeStyle = this.config.color;
      ctx.lineWidth = this.config.lineWidth;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(upperPoints[0].x, upperPoints[0].y);
      for (let i = 1; i < upperPoints.length; i++) {
        ctx.lineTo(upperPoints[i].x, upperPoints[i].y);
      }
      ctx.stroke();

      // 绘制中轨
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(middlePoints[0].x, middlePoints[0].y);
      for (let i = 1; i < middlePoints.length; i++) {
        ctx.lineTo(middlePoints[i].x, middlePoints[i].y);
      }
      ctx.stroke();

      // 绘制下轨
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(lowerPoints[0].x, lowerPoints[0].y);
      for (let i = 1; i < lowerPoints.length; i++) {
        ctx.lineTo(lowerPoints[i].x, lowerPoints[i].y);
      }
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
}

/** 指标工厂类 */
export class IndicatorFactory {
  static createIndicator(config: IndicatorConfig, data: KLineData[]): BaseIndicator {
    switch (config.type) {
      case 'MA':
        return new MAIndicator(config, data);
      case 'EMA':
        return new EMAIndicator(config, data);
      case 'BOLL':
        return new BOLLIndicator(config, data);
      default:
        throw new Error(`不支持的指标类型: ${config.type}`);
    }
  }
}

/** 指标管理器 */
export class IndicatorManager {
  private indicators: Map<string, BaseIndicator> = new Map();
  private data: KLineData[] = [];

  /** 添加指标 */
  addIndicator(config: IndicatorConfig): void {
    const indicator = IndicatorFactory.createIndicator(config, this.data);
    this.indicators.set(config.name || config.type, indicator);
  }

  /** 移除指标 */
  removeIndicator(name: string): void {
    this.indicators.delete(name);
  }

  /** 更新数据 */
  updateData(data: KLineData[]): void {
    this.data = data;
    // 重新创建所有指标实例
    const configs = Array.from(this.indicators.values()).map(indicator => ({
      type: indicator.constructor.name.replace('Indicator', '').toUpperCase() as IndicatorType,
      visible: indicator.isVisible(),
      params: {},
      color: '#000000',
      lineWidth: 1,
      name: indicator.getName()
    }));
    
    this.indicators.clear();
    configs.forEach(config => this.addIndicator(config));
  }

  /** 获取所有指标 */
  getIndicators(): BaseIndicator[] {
    return Array.from(this.indicators.values());
  }

  /** 绘制所有指标 */
  drawAll(ctx: CanvasRenderingContext2D, area: any): void {
    this.indicators.forEach(indicator => {
      if (indicator.isVisible()) {
        indicator.draw(ctx, area);
      }
    });
  }
}
