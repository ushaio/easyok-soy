/**
 * KLineChart 源码整合版本入口文件
 * @description 整合官方源码与自定义组件的混合实现
 */

// 导入官方源码版本的核心功能
import {
  version, init, dispose,
  registerFigure, getSupportedFigures, getFigureClass,
  registerIndicator, getSupportedIndicators,
  registerOverlay, getSupportedOverlays, getOverlayClass,
  registerLocale, getSupportedLocales,
  registerStyles,
  registerXAxis, registerYAxis,
  utils
} from '../klinechart-source/index.js';

// 导入官方类型定义
import type {
  LineType, PolygonType, TooltipShowRule, TooltipShowType, FeatureType, 
  TooltipFeaturePosition, CandleTooltipRectPosition, CandleType, FormatDateType,
  DomPosition, ActionType, IndicatorSeries, OverlayMode
} from '../klinechart-source/index.js';

// 导入原有的自定义组件和类型
import { KLineChartVue } from '../myklinechart/index.js';
import type {
  KLineData, ChartConfig, ChartStyles, IKLineChart, Point, DrawArea,
  DataRange, CrosshairInfo, ChartState, ZoomConfig, ChartEventType,
  ChartEventHandler, RenderOptions, ExportOptions, PricePrecision,
  ThemeType, ThemePreset, IndicatorType, IndicatorConfig
} from '../myklinechart/types/index.js';

// 导出官方源码功能
export {
  // 核心API
  version, init, dispose,
  
  // 扩展注册功能
  registerFigure, getSupportedFigures, getFigureClass,
  registerIndicator, getSupportedIndicators,
  registerOverlay, getSupportedOverlays, getOverlayClass,
  registerLocale, getSupportedLocales,
  registerStyles,
  registerXAxis, registerYAxis,
  
  // 工具函数
  utils
};

// 导出官方类型定义
export type {
  LineType, PolygonType, TooltipShowRule, TooltipShowType, FeatureType,
  TooltipFeaturePosition, CandleTooltipRectPosition, CandleType, FormatDateType,
  DomPosition, ActionType, IndicatorSeries, OverlayMode
};

// 导出自定义组件和类型
export { KLineChartVue };
export type {
  KLineData, ChartConfig, ChartStyles, IKLineChart, Point, DrawArea,
  DataRange, CrosshairInfo, ChartState, ZoomConfig, ChartEventType,
  ChartEventHandler, RenderOptions, ExportOptions, PricePrecision,
  ThemeType, ThemePreset, IndicatorType, IndicatorConfig
};

// 创建一个便捷的初始化函数，结合了官方API和自定义配置
export function createKLineChart(
  container: HTMLElement | string,
  config?: Partial<ChartConfig>
) {
  // 使用官方源码的init函数
  const chart = init(container, {
    // 将自定义配置映射到官方配置格式
    locale: 'zh-CN',
    timezone: 'Asia/Shanghai',
    ...config
  });
  
  return chart;
}

/**
 * 版本信息
 */
export const VERSION = '1.0.0-source-integrated';

/**
 * 检查是否为源码版本
 */
export const IS_SOURCE_VERSION = true;