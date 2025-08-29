/**
 * K线图表组件入口文件
 * @description 导出所有组件、类型和工具函数
 */

// 核心类
export { KLineChart } from './core/KLineChart.js';

// Vue组件
export { default as KLineChartVue } from './KLineChartVue.vue';

// 类型定义
export type {
  KLineData,
  ChartStyles,
  ChartConfig,
  IKLineChart,
  Point,
  DrawArea,
  DataRange,
  CrosshairInfo,
  ChartState,
  ZoomConfig,
  ChartEventType,
  ChartEventHandler,
  RenderOptions,
  ExportOptions,
  PricePrecision,
  ThemeType,
  ThemePreset,
  IndicatorType,
  IndicatorConfig
} from './types/index.js';

// 主题和样式
export {
  LIGHT_THEME,
  DARK_THEME,
  CLASSIC_THEME,
  PROFESSIONAL_THEME,
  MINIMAL_THEME,
  THEME_PRESETS,
  getThemeStyles,
  getDefaultTheme,
  mergeThemeStyles,
  generateGradientColors,
  adjustColorAlpha,
  getContrastColor
} from './themes/index.js';

// 工具函数
export {
  DataUtils,
  CoordinateUtils,
  FormatUtils,
  PerformanceUtils
} from './utils/index.js';

/**
 * 创建K线图表实例
 * @param canvas Canvas元素
 * @param config 图表配置
 * @param styles 图表样式
 * @returns K线图表实例
 */
export function createKLineChart(
  canvas: HTMLCanvasElement,
  config?: Partial<ChartConfig>,
  styles?: Partial<ChartStyles>
): KLineChart {
  return new KLineChart(canvas, config, styles);
}

/**
 * 版本信息
 */
export const VERSION = '1.0.0';
