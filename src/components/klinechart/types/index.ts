/**
 * K线图表类型定义
 * @description 专业的金融K线图表类型定义，提供完整的类型安全支持
 */

/** K线数据点 */
export interface KLineData {
  /** 时间戳 (毫秒) */
  timestamp: number;
  /** 开盘价 */
  open: number;
  /** 最高价 */
  high: number;
  /** 最低价 */
  low: number;
  /** 收盘价 */
  close: number;
  /** 成交量 */
  volume: number;
  /** 成交额 */
  turnover?: number;
}

/** 图表样式配置 */
export interface ChartStyles {
  /** 背景色 */
  backgroundColor: string;
  /** 网格线颜色 */
  gridColor: string;
  /** 文字颜色 */
  textColor: string;
  /** 边框颜色 */
  borderColor: string;
  /** 涨色 */
  upColor: string;
  /** 跌色 */
  downColor: string;
  /** 涨色边框 */
  upBorderColor: string;
  /** 跌色边框 */
  downBorderColor: string;
  /** 十字线颜色 */
  crosshairColor: string;
  /** 成交量柱颜色 */
  volumeColor: string;
}

/** 图表配置 */
export interface ChartConfig {
  /** 画布宽度 */
  width: number;
  /** 画布高度 */
  height: number;
  /** 左边距 */
  paddingLeft: number;
  /** 右边距 */
  paddingRight: number;
  /** 上边距 */
  paddingTop: number;
  /** 下边距 */
  paddingBottom: number;
  /** 主图高度比例 (0-1) */
  mainHeightRatio: number;
  /** 成交量图高度比例 (0-1) */
  volumeHeightRatio: number;
  /** 是否显示网格 */
  showGrid: boolean;
  /** 是否显示十字线 */
  showCrosshair: boolean;
  /** 是否显示成交量 */
  showVolume: boolean;
  /** Y轴刻度数量 */
  yAxisScaleCount: number;
  /** X轴刻度数量 */
  xAxisScaleCount: number;
  /** K线最小宽度 */
  candleMinWidth: number;
  /** K线最大宽度 */
  candleMaxWidth: number;
  /** K线间距 */
  candleSpacing: number;
}

/** 坐标点 */
export interface Point {
  x: number;
  y: number;
}

/** 绘制区域 */
export interface DrawArea {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** 缩放配置 */
export interface ZoomConfig {
  /** 最小缩放比例 */
  minScale: number;
  /** 最大缩放比例 */
  maxScale: number;
  /** 缩放步长 */
  scaleStep: number;
  /** 当前缩放比例 */
  currentScale: number;
}

/** 十字线信息 */
export interface CrosshairInfo {
  /** 是否显示 */
  visible: boolean;
  /** 鼠标位置 */
  mousePosition: Point;
  /** 对应的数据索引 */
  dataIndex: number;
  /** 对应的数据 */
  data: KLineData | null;
  /** 价格 */
  price: number;
  /** 时间 */
  time: number;
}

/** 事件类型 */
export type ChartEventType = 
  | 'mousemove' 
  | 'mousedown' 
  | 'mouseup' 
  | 'mouseleave' 
  | 'mouseenter'
  | 'wheel'
  | 'click'
  | 'dblclick'
  | 'contextmenu';

/** 事件处理器 */
export type ChartEventHandler = (event: MouseEvent, chartInfo?: CrosshairInfo) => void;

/** 数据范围 */
export interface DataRange {
  /** 起始索引 */
  startIndex: number;
  /** 结束索引 */
  endIndex: number;
  /** 最高价 */
  maxPrice: number;
  /** 最低价 */
  minPrice: number;
  /** 最大成交量 */
  maxVolume: number;
}

/** 价格精度配置 */
export interface PricePrecision {
  /** 价格小数位数 */
  price: number;
  /** 成交量小数位数 */
  volume: number;
}

/** 主题类型 */
export type ThemeType = 'light' | 'dark';

/** 预设主题 */
export interface ThemePreset {
  name: string;
  type: ThemeType;
  styles: ChartStyles;
}

/** 技术指标类型 */
export type IndicatorType = 
  | 'MA'    // 移动平均线
  | 'EMA'   // 指数移动平均线
  | 'BOLL'  // 布林带
  | 'MACD'  // MACD
  | 'RSI'   // RSI
  | 'KDJ'   // KDJ
  | 'VOL';  // 成交量

/** 技术指标配置 */
export interface IndicatorConfig {
  type: IndicatorType;
  visible: boolean;
  params: Record<string, any>;
  color: string;
  lineWidth: number;
}

/** 渲染选项 */
export interface RenderOptions {
  /** 是否重新计算数据范围 */
  recalculateRange?: boolean;
  /** 是否重新绘制背景 */
  redrawBackground?: boolean;
  /** 是否重新绘制所有内容 */
  fullRedraw?: boolean;
}

/** 图表状态 */
export interface ChartState {
  /** 是否正在拖拽 */
  isDragging: boolean;
  /** 拖拽起始位置 */
  dragStartPosition: Point | null;
  /** 当前可见数据范围 */
  visibleRange: DataRange;
  /** 缩放状态 */
  zoomState: ZoomConfig;
  /** 十字线状态 */
  crosshairState: CrosshairInfo;
  /** 拖动状态 */
  dragState: DragState;
}

/** 拖动状态 */
export interface DragState {
  /** 是否正在拖动 */
  isDragging: boolean;
  /** 拖动类型 */
  dragType: DragType;
  /** 拖动起始点 */
  startPoint: Point | null;
  /** 拖动当前点 */
  currentPoint: Point | null;
  /** 拖动起始时的数据范围 */
  startDataRange: DataRange | null;
  /** 拖动起始时的价格范围 */
  startPriceRange: PriceRange | null;
  /** 光标样式 */
  cursor: string;
}

/** 拖动类型 */
export enum DragType {
  /** 无拖动 */
  NONE = 'none',
  /** 图表区域拖动 - 同时支持X和Y轴 */
  CHART_AREA = 'chart_area',
  /** X轴拖动 - 只支持水平移动 */
  X_AXIS = 'x_axis',
  /** Y轴拖动 - 只支持垂直移动 */
  Y_AXIS = 'y_axis'
}

/** 价格范围 */
export interface PriceRange {
  /** 最低价 */
  min: number;
  /** 最高价 */
  max: number;
  /** 价格范围 */
  range: number;
}

/** 导出接口 */
export interface ExportOptions {
  /** 导出格式 */
  format: 'png' | 'jpeg' | 'webp';
  /** 图片质量 (0-1) */
  quality?: number;
  /** 导出宽度 */
  width?: number;
  /** 导出高度 */
  height?: number;
  /** 背景色 */
  backgroundColor?: string;
}

/** 图表实例接口 */
export interface IKLineChart {
  /** 设置数据 */
  setData(data: KLineData[]): void;
  /** 更新数据 */
  updateData(data: KLineData[]): void;
  /** 添加数据 */
  appendData(data: KLineData | KLineData[]): void;
  /** 设置样式 */
  setStyles(styles: Partial<ChartStyles>): void;
  /** 设置配置 */
  setConfig(config: Partial<ChartConfig>): void;
  /** 缩放 */
  zoom(scale: number): void;
  /** 移动 */
  move(offset: number): void;
  /** 重置视图 */
  resetView(): void;
  /** 获取十字线信息 */
  getCrosshairInfo(): CrosshairInfo;
  /** 导出图片 */
  exportImage(options?: ExportOptions): string;
  /** 销毁图表 */
  destroy(): void;
  /** 重新渲染 */
  render(options?: RenderOptions): void;
  /** 调整大小 */
  resize(width: number, height: number): void;
}