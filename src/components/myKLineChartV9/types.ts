/**
 * MyKLineChartV9 类型定义
 *
 * 为 MyKLineChartV9 组件提供 TypeScript 类型支持
 */

// 重新导出 KLineChart 核心类型
export type { Chart, KLineData } from '@/components/klinecharts-v9';

// K线数据接口
export interface KLineDataItem {
  timestamp: number;
  open: number;
  close: number;
  high: number;
  low: number;
  volume?: number;
  turnover?: number;
}

// 数据加载器接口
export interface DataLoader {
  // 同步加载数据（显示加载状态）
  loadData?: (period: string) => Promise<KLineDataItem[]>;
  // 静默加载数据（无加载状态）
  loadDataSilently?: (period: string) => Promise<KLineDataItem[]>;
  // 历史数据加载
  loadMoreData?: (period: string, afterTimestamp: number) => Promise<KLineDataItem[]>;
}

// 图表配置选项
export interface MyKLineChartOptions {
  // 基础配置
  locale?: string;
  timezone?: string;
  thousandsSeparator?: string;
  decimalFoldThreshold?: number;

  // 样式配置
  theme?: 'light' | 'dark' | string | object;

  // 图表行为配置
  zoomEnabled?: boolean;
  scrollEnabled?: boolean;
  crosshairEnabled?: boolean;

  // 价格和成交量精度
  pricePrecision?: number;
  volumePrecision?: number;

  // 偏移距离配置
  offsetRightDistance?: number;
  maxOffsetLeftDistance?: number;
  maxOffsetRightDistance?: number;

  // 蜡烛柱宽度
  barSpace?: number;

  // 最小可见蜡烛数
  leftMinVisibleBarCount?: number;
  rightMinVisibleBarCount?: number;

  // 数据加载器配置
  dataLoader?: DataLoader;
}

// 指标配置接口
export interface IndicatorConfig {
  name: string;
  shortName?: string;
  precision?: number;
  calcParams?: any[];
  visible?: boolean;
  paneOptions?: {
    id?: string;
    height?: number;
    minHeight?: number;
    dragEnabled?: boolean;
    position?: 'top' | 'bottom';
    gap?: {
      top?: number;
      bottom?: number;
    };
    axisOptions?: {
      name?: string;
      scrollZoomEnabled?: boolean;
    };
  };
}

// 覆盖物配置接口
export interface OverlayConfig {
  name: string;
  id?: string;
  groupId?: string;
  lock?: boolean;
  visible?: boolean;
  zLevel?: number;
  mode?: 'normal' | 'weak_magnet' | 'strong_magnet';
  modeSensitivity?: number;
  points: Array<{
    timestamp?: number;
    dataIndex?: number;
    value?: number;
  }>;
  extendData?: any;
  styles?: object;
  // 事件回调
  onDrawStart?: (event: any) => boolean;
  onDrawing?: (event: any) => boolean;
  onDrawEnd?: (event: any) => boolean;
  onClick?: (event: any) => boolean;
  onDoubleClick?: (event: any) => boolean;
  onRightClick?: (event: any) => boolean;
  onPressedMoveStart?: (event: any) => boolean;
  onPressedMoving?: (event: any) => boolean;
  onPressedMoveEnd?: (event: any) => boolean;
  onMouseEnter?: (event: any) => boolean;
  onMouseLeave?: (event: any) => boolean;
  onRemoved?: (event: any) => boolean;
  onSelected?: (event: any) => boolean;
  onDeselected?: (event: any) => boolean;
}

// 图表事件接口
export interface ChartEvents {
  onDataReady?: () => void;
  onZoom?: (data?: any) => void;
  onScroll?: (data?: any) => void;
  onVisibleRangeChange?: (data?: any) => void;
  onCrosshairChange?: (data?: any) => void;
  onCandleBarClick?: (data?: any) => void;
  onTooltipIconClick?: (data?: any) => void;
  onPaneDrag?: (data?: any) => void;
}

// 可见范围接口
export interface VisibleRange {
  from: number;
  to: number;
  realFrom: number;
  realTo: number;
}

// 坐标点接口
export interface Coordinate {
  x: number;
  y: number;
}

// 数值转换接口
export interface ValueConvert {
  dataIndex?: number;
  timestamp?: number;
  value?: number;
}

// 坐标查找器接口
export interface CoordinateFinder {
  paneId?: string;
  absolute?: boolean;
}

// 加载数据回调参数
export interface LoadDataParams {
  type: 'forward' | 'backward';
  data: KLineDataItem | null;
  callback: (dataList: KLineDataItem[], more?: boolean) => void;
}

// 组件状态接口
export interface MyKLineChartState {
  isInitialized: boolean;
  isDataLoaded: boolean;
  visibleRange: VisibleRange;
  currentIndicators: Map<string, string>; // name -> paneId
  currentOverlays: Set<string>; // overlay ids
}

// 组件实例暴露的方法接口
export interface MyKLineChartInstance {
  // 图表实例和状态
  chartInstance: any;
  state: MyKLineChartState;

  // 基础操作方法
  resize: () => void;
  loadData: (data: KLineDataItem[]) => Promise<void>;
  updateData: (data: KLineDataItem) => void;

  // 指标操作
  createIndicator: (config: IndicatorConfig) => string | null;
  removeIndicator: (name: string) => void;

  // 覆盖物操作
  createOverlay: (config: OverlayConfig) => string | null;
  removeOverlay: (id: string) => void;

  // 导航方法
  scrollByDistance: (distance: number, animationDuration?: number) => void;
  scrollToRealTime: (animationDuration?: number) => void;
  scrollToDataIndex: (dataIndex: number, animationDuration?: number) => void;
  scrollToTimestamp: (timestamp: number, animationDuration?: number) => void;

  // 缩放方法
  zoomAtCoordinate: (scale: number, coordinate?: Coordinate, animationDuration?: number) => void;
  zoomAtDataIndex: (scale: number, dataIndex: number, animationDuration?: number) => void;

  // 坐标转换
  convertToPixel: (value: ValueConvert | ValueConvert[], finder: CoordinateFinder) => Coordinate | Coordinate[];
  convertFromPixel: (coordinate: Coordinate | Coordinate[], finder: CoordinateFinder) => ValueConvert | ValueConvert[];

  // 获取信息
  getDataList: () => KLineDataItem[];
  getVisibleRange: () => VisibleRange;

  // 图片导出
  getConvertPictureUrl: (includeOverlay?: boolean, type?: string, backgroundColor?: string) => string;
}

// 常用指标预设
export const COMMON_INDICATORS = {
  // 移动平均线
  MA: { name: 'MA', shortName: 'MA', calcParams: [5, 10, 20, 60] },
  EMA: { name: 'EMA', shortName: 'EMA', calcParams: [12, 26] },

  // 布林带
  BOLL: { name: 'BOLL', shortName: 'BOLL', calcParams: [20, 2] },

  // 成交量指标
  VOL: { name: 'VOL', shortName: 'VOL', series: 'volume' as const },

  // 动量指标
  MACD: { name: 'MACD', shortName: 'MACD', calcParams: [12, 26, 9] },
  RSI: { name: 'RSI', shortName: 'RSI', calcParams: [14] },
  KDJ: { name: 'KDJ', shortName: 'KDJ', calcParams: [9, 3, 3] },

  // 威廉指标
  WR: { name: 'WR', shortName: 'WR', calcParams: [14] },

  // 随机指标
  STOCH: { name: 'STOCH', shortName: 'STOCH', calcParams: [9, 3, 3] },

  // 平均真实波幅
  ATR: { name: 'ATR', shortName: 'ATR', calcParams: [14] },

  // 商品通道指数
  CCI: { name: 'CCI', shortName: 'CCI', calcParams: [14] }
} as const;

// 常用覆盖物类型
export const OVERLAY_TYPES = {
  // 线条类
  SEGMENT: 'segment', // 线段
  RAY: 'ray', // 射线
  LINE: 'line', // 直线
  ARROW: 'arrow', // 箭头

  // 形状类
  RECT: 'rect', // 矩形
  CIRCLE: 'circle', // 圆形
  ARC: 'arc', // 弧形
  POLYGON: 'polygon', // 多边形

  // 文本类
  TEXT: 'text', // 文本

  // 分析工具
  FIBONACCI_RETRACEMENT: 'fibonacciRetracement', // 斐波那契回调
  FIBONACCI_EXTENSION: 'fibonacciExtension', // 斐波那契扩展
  PRICE_CHANNEL_LINE: 'priceChannelLine', // 价格通道线
  PARALLEL_STRAIGHT_LINE: 'parallelStraightLine' // 平行直线
} as const;

// 主题配置
export const CHART_THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
} as const;

// 图表默认配置 - 提供完整的默认值
export const DEFAULT_OPTIONS: Required<Omit<MyKLineChartOptions, 'maxOffsetLeftDistance' | 'maxOffsetRightDistance'>> &
  Pick<MyKLineChartOptions, 'maxOffsetLeftDistance' | 'maxOffsetRightDistance'> = {
  // 基础配置
  locale: 'zh-CN',
  timezone: undefined,
  thousandsSeparator: ',',
  decimalFoldThreshold: 3,

  // 样式主题
  theme: CHART_THEMES.LIGHT,

  // 图表行为配置
  zoomEnabled: true,
  scrollEnabled: true,
  crosshairEnabled: true,

  // 价格和成交量精度
  pricePrecision: 2,
  volumePrecision: 0,

  // 偏移距离配置
  offsetRightDistance: 50,
  maxOffsetLeftDistance: undefined,
  maxOffsetRightDistance: undefined,

  // 蜡烛柱宽度
  barSpace: 8,

  // 最小可见蜡烛数
  leftMinVisibleBarCount: 5,
  rightMinVisibleBarCount: 5
};
