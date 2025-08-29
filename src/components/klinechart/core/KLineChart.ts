import {
  KLineData,
  ChartConfig,
  ChartStyles,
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
  DragState,
  DragType,
  YAxisDragMode,
  YAxisDragConfig,
  PriceRange,
  VelocityPoint,
  ContinuousRenderState,
  MomentumConfig,
  ContextMenuConfig,
  ContextMenuContext,
  ContextMenuItem
} from '../types/index.ts';
import { LIGHT_THEME, getThemeStyles } from '../themes/index.ts';
import { DataUtils, CoordinateUtils, FormatUtils, PerformanceUtils } from '../utils/index.ts';

/**
 * 专业K线图表组件
 * @description 基于Canvas的高性能K线图表实现
 */
export class KLineChart implements IKLineChart {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private config: ChartConfig;
  private styles: ChartStyles;
  private data: KLineData[] = [];
  private state: ChartState;
  private eventHandlers = new Map<ChartEventType, ChartEventHandler[]>();
  private animationId: number | null = null;

  // 绘制区域
  private mainArea: DrawArea = { x: 0, y: 0, width: 0, height: 0 };
  private volumeArea: DrawArea = { x: 0, y: 0, width: 0, height: 0 };

  // 性能优化
  private renderThrottled: () => void;
  private resizeThrottled: (width: number, height: number) => void;
  private dragThrottled: (point: Point) => void;

  // 动画相关
  private animationFrameId: number | null = null;
  private lastFrameTime: number = 0;

  constructor(canvas: HTMLCanvasElement, config?: Partial<ChartConfig>, styles?: Partial<ChartStyles>) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;

    if (!this.ctx) {
      throw new Error('无法获取Canvas 2D渲染上下文');
    }

    // 初始化配置
    this.config = this.mergeConfig(config);
    this.styles = { ...LIGHT_THEME, ...styles };

    // 初始化状态
    this.state = this.createInitialState();

    // 性能优化
    this.renderThrottled = PerformanceUtils.rafThrottle(() => this.renderInternal({}));
    this.resizeThrottled = PerformanceUtils.throttle((width: number, height: number) => {
      this.resizeInternal(width, height);
    }, 100);
    this.dragThrottled = PerformanceUtils.throttle((point: Point) => {
      this.handleDragging(point);
    }, 16); // 约60fps

    this.initializeCanvas();
    this.bindEvents();
  }

  /**
   * 创建默认配置
   */
  private mergeConfig(userConfig?: Partial<ChartConfig>): ChartConfig {
    const defaultConfig: ChartConfig = {
      width: 800,
      height: 600,
      paddingLeft: 80,
      paddingRight: 80,
      paddingTop: 20,
      paddingBottom: 60,
      mainHeightRatio: 0.7,
      volumeHeightRatio: 0.25,
      showGrid: true,
      showCrosshair: true,
      showVolume: true,
      showLastPriceLine: true,
      yAxisScaleCount: 8,
      xAxisScaleCount: 6,
      candleMinWidth: 3,
      candleMaxWidth: 20,
      candleSpacing: 2,
      contextMenu: {
        enabled: true,
        items: []
      },
      yAxisDrag: {
        mode: YAxisDragMode.PAN,
        zoomSensitivity: 0.01,
        panSensitivity: 1.0,
        minRangeRatio: 0.001,
        maxRangeRatio: 10.0,
        showRangeTip: true
      }
    };

    return { ...defaultConfig, ...userConfig };
  }

  /**
   * 创建初始状态
   */
  private createInitialState(): ChartState {
    return {
      isDragging: false,
      dragStartPosition: null,
      visibleRange: {
        startIndex: 0,
        endIndex: 0,
        maxPrice: 0,
        minPrice: 0,
        maxVolume: 0
      },
      zoomState: {
        minScale: 0.1,
        maxScale: 10,
        scaleStep: 0.1,
        currentScale: 1
      },
      crosshairState: {
        visible: false,
        mousePosition: { x: 0, y: 0 },
        dataIndex: -1,
        data: null,
        price: 0,
        time: 0
      },
      dragState: {
        isDragging: false,
        dragType: DragType.NONE,
        startPoint: null,
        currentPoint: null,
        startDataRange: null,
        startPriceRange: null,
        cursor: 'default',
        velocityHistory: [],
        lastDragTime: 0,
        startTime: 0,
        yAxisDragConfig: {
          mode: YAxisDragMode.PAN, // 默认平移模式
          zoomSensitivity: 0.01,
          panSensitivity: 1.0,
          minRangeRatio: 0.001, // 最小范围为数据范围的0.1%
          maxRangeRatio: 10.0,  // 最大范围为数据范围的10倍
          showRangeTip: true
        },
        yAxisAccumulatedOffset: 0
      },
      continuousRender: {
        xOffset: 0,
        yOffset: 0,
        baseStartIndex: 0,
        basePriceRange: { min: 0, max: 0, range: 0 },
        isAnimating: false
      },
      momentumConfig: {
        friction: 0.95,
        minVelocity: 0.1,
        maxDuration: 2000,
        bounceStrength: 0.3
      },
      renderQuality: 'high' // 默认最高质量
    };
  }

  /**
   * 初始化画布
   */
  private initializeCanvas(): void {
    // 设置画布尺寸
    this.canvas.width = this.config.width * window.devicePixelRatio;
    this.canvas.height = this.config.height * window.devicePixelRatio;
    this.canvas.style.width = `${this.config.width}px`;
    this.canvas.style.height = `${this.config.height}px`;

    // 缩放上下文以适配高DPI显示器
    this.ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // 设置字体
    this.ctx.font = '12px Arial, sans-serif';
    this.ctx.textAlign = 'left';
    this.ctx.textBaseline = 'middle';

    this.calculateDrawAreas();
  }

  /**
   * 计算绘制区域
   */
  private calculateDrawAreas(): void {
    const { paddingLeft, paddingRight, paddingTop, paddingBottom, mainHeightRatio, volumeHeightRatio } = this.config;
    
    const availableWidth = this.config.width - paddingLeft - paddingRight;
    const availableHeight = this.config.height - paddingTop - paddingBottom;

    // 主图区域
    this.mainArea = {
      x: paddingLeft,
      y: paddingTop,
      width: availableWidth,
      height: availableHeight * mainHeightRatio
    };

    // 成交量区域
    if (this.config.showVolume) {
      this.volumeArea = {
        x: paddingLeft,
        y: this.mainArea.y + this.mainArea.height + 10,
        width: availableWidth,
        height: availableHeight * volumeHeightRatio
      };
    }
  }

  /**
   * 绑定事件
   */
  private bindEvents(): void {
    this.canvas.addEventListener('mousemove', this.handleMouseMove.bind(this));
    this.canvas.addEventListener('mousedown', this.handleMouseDown.bind(this));
    this.canvas.addEventListener('mouseup', this.handleMouseUp.bind(this));
    this.canvas.addEventListener('mouseleave', this.handleMouseLeave.bind(this));
    this.canvas.addEventListener('wheel', this.handleWheel.bind(this));
    this.canvas.addEventListener('click', this.handleClick.bind(this));
    this.canvas.addEventListener('dblclick', this.handleDoubleClick.bind(this));
    this.canvas.addEventListener('contextmenu', this.handleContextMenu.bind(this));

    // 键盘事件（需要让canvas获得焦点）
    this.canvas.setAttribute('tabindex', '0');
    this.canvas.addEventListener('keydown', this.handleKeyDown.bind(this));
    this.canvas.addEventListener('keyup', this.handleKeyUp.bind(this));
  }

  /**
   * 检测鼠标位置是否在主图表区域
   */
  private isInMainChartArea(point: Point): boolean {
    return (
      point.x >= this.mainArea.x && 
      point.x <= this.mainArea.x + this.mainArea.width &&
      point.y >= this.mainArea.y &&
      point.y <= this.mainArea.y + this.mainArea.height
    );
  }

  /**
   * 检测鼠标位置是否在X轴区域
   */
  private isInXAxisArea(point: Point): boolean {
    const xAxisArea = {
      x: this.mainArea.x,
      y: this.mainArea.y + this.mainArea.height,
      width: this.mainArea.width,
      height: 30 // X轴区域高度
    };
    
    return (
      point.x >= xAxisArea.x && 
      point.x <= xAxisArea.x + xAxisArea.width &&
      point.y >= xAxisArea.y &&
      point.y <= xAxisArea.y + xAxisArea.height
    );
  }

  /**
   * 检测鼠标位置是否在Y轴区域
   */
  private isInYAxisArea(point: Point): boolean {
    const yAxisLeftArea = {
      x: 0,
      y: this.mainArea.y,
      width: this.mainArea.x,
      height: this.mainArea.height
    };
    
    const yAxisRightArea = {
      x: this.mainArea.x + this.mainArea.width,
      y: this.mainArea.y,
      width: this.config.width - (this.mainArea.x + this.mainArea.width),
      height: this.mainArea.height
    };
    
    return (
      (point.x >= yAxisLeftArea.x && point.x <= yAxisLeftArea.x + yAxisLeftArea.width &&
       point.y >= yAxisLeftArea.y && point.y <= yAxisLeftArea.y + yAxisLeftArea.height) ||
      (point.x >= yAxisRightArea.x && point.x <= yAxisRightArea.x + yAxisRightArea.width &&
       point.y >= yAxisRightArea.y && point.y <= yAxisRightArea.y + yAxisRightArea.height)
    );
  }

  /**
   * 获取拖动类型（根据不同区域返回不同类型）
   */
  private getDragType(point: Point): DragType {
    if (this.isInMainChartArea(point)) {
      return DragType.CHART_AREA; // 主图表区域：仅支持水平拖动
    } else if (this.isInXAxisArea(point)) {
      return DragType.X_AXIS; // X轴区域：仅支持水平拖动
    } else if (this.isInYAxisArea(point)) {
      return DragType.Y_AXIS; // Y轴区域：仅支持垂直拖动
    }
    return DragType.NONE;
  }

  /**
   * 更新光标样式（根据拖动类型）
   */
  private updateCursor(dragType: DragType): void {
    let cursor = 'default';
    
    switch (dragType) {
      case DragType.CHART_AREA:
        cursor = this.state.dragState.isDragging ? 'grabbing' : 'grab';
        break;
      case DragType.X_AXIS:
        cursor = this.state.dragState.isDragging ? 'ew-resize' : 'ew-resize';
        break;
      case DragType.Y_AXIS:
        cursor = this.getYAxisCursor(dragType);
        break;
      default:
        cursor = 'crosshair';
        break;
    }

    this.canvas.style.cursor = cursor;
    this.state.dragState.cursor = cursor;
  }

  /**
   * 获取Y轴光标样式（根据拖动模式）
   */
  private getYAxisCursor(dragType: DragType): string {
    if (dragType !== DragType.Y_AXIS) return 'ns-resize';
    
    // 获取当前鼠标位置来确定模式
    const currentPoint = this.state.dragState.currentPoint;
    if (!currentPoint) return 'ns-resize';
    
    const mode = this.determineYAxisDragMode(currentPoint);
    const isDragging = this.state.dragState.isDragging;
    
    switch (mode) {
      case YAxisDragMode.ZOOM:
        return isDragging ? 'ns-resize' : 'zoom-in';
      case YAxisDragMode.PAN:
        return isDragging ? 'grabbing' : 'grab';
      default:
        return 'ns-resize';
    }
  }

  /**
   * 设置数据
   */
  setData(data: KLineData[]): void {
    // 验证和排序数据
    const validData = data.filter(DataUtils.validateKLineData);
    this.data = DataUtils.sortKLineData(validData);

    // 重置状态
    this.resetView();
    this.render({ fullRedraw: true });
  }

  /**
   * 更新数据
   */
  updateData(data: KLineData[]): void {
    const validData = data.filter(DataUtils.validateKLineData);
    this.data = DataUtils.mergeKLineData(this.data, validData);
    this.render({ recalculateRange: true });
  }

  /**
   * 添加数据
   */
  appendData(data: KLineData | KLineData[]): void {
    const newData = Array.isArray(data) ? data : [data];
    this.updateData(newData);
  }

  /**
   * 设置样式
   */
  setStyles(styles: Partial<ChartStyles>): void {
    this.styles = { ...this.styles, ...styles };
    this.render({ fullRedraw: true });
  }

  /**
   * 获取配置
   */
  getConfig(): ChartConfig {
    return { ...this.config };
  }

  /**
   * 设置配置
   */
  setConfig(config: Partial<ChartConfig>): void {
    this.config = { ...this.config, ...config };
    this.calculateDrawAreas();
    this.render({ fullRedraw: true });
  }

  /**
   * 设置右击菜单
   */
  setContextMenu(config: ContextMenuConfig): void {
    this.config.contextMenu = { ...this.config.contextMenu, ...config };
  }

  /**
   * 显示右击菜单（由外部组件实现）
   */
  showContextMenu(position: Point, context: ContextMenuContext): void {
    // 触发contextmenu事件，由Vue组件处理菜单显示
    this.emitEvent('contextmenu', { ...context, position } as any);
  }

  /**
   * 缩放
   */
  zoom(scale: number): void {
    const newScale = Math.max(
      this.state.zoomState.minScale,
      Math.min(this.state.zoomState.maxScale, scale)
    );

    if (newScale !== this.state.zoomState.currentScale) {
      this.state.zoomState.currentScale = newScale;
      this.render({ recalculateRange: true });
    }
  }

  /**
   * 移动
   */
  move(offset: number): void {
    const maxStartIndex = Math.max(0, this.data.length - this.getVisibleCandleCount());
    const newStartIndex = Math.max(0, Math.min(maxStartIndex, this.state.visibleRange.startIndex + offset));

    if (newStartIndex !== this.state.visibleRange.startIndex) {
      this.state.visibleRange.startIndex = newStartIndex;
      this.render({ recalculateRange: true });
    }
  }

  /**
   * 重置视图
   */
  resetView(): void {
    this.state.zoomState.currentScale = 1;
    const visibleCount = this.getVisibleCandleCount();
    this.state.visibleRange.startIndex = Math.max(0, this.data.length - visibleCount);
    this.state.visibleRange.endIndex = Math.min(this.data.length - 1, this.state.visibleRange.startIndex + visibleCount - 1);
    this.render({ fullRedraw: true });
  }

  /**
   * 获取十字线信息
   */
  getCrosshairInfo(): CrosshairInfo {
    return { ...this.state.crosshairState };
  }

  /**
   * 导出图片
   */
  exportImage(options?: ExportOptions): string {
    const opts = {
      format: 'png' as const,
      quality: 0.9,
      ...options
    };

    return this.canvas.toDataURL(`image/${opts.format}`, opts.quality);
  }

  /**
   * 调整大小
   */
  resize(width: number, height: number): void {
    this.resizeThrottled(width, height);
  }

  private resizeInternal(width: number, height: number): void {
    this.config.width = width;
    this.config.height = height;
    this.initializeCanvas();
    this.render({ fullRedraw: true });
  }

  /**
   * 渲染图表
   */
  render(options: RenderOptions = {}): void {
    this.renderInternal(options);
  }

  private renderInternal(options: RenderOptions = {}): void {
    if (!this.data || this.data.length === 0) {
      this.clearCanvas();
      return;
    }

    PerformanceUtils.startMeasure('render');

    // 只有在需要时才重新计算可见范围
    if (options.recalculateRange !== false) {
      this.calculateVisibleRange();
    }

    // 清空画布
    this.clearCanvas();

    // 绘制背景
    this.drawBackground();

    // 绘制网格
    if (this.config.showGrid) {
      this.drawGrid();
    }

    // 绘制K线
    this.drawCandles();

    // 绘制成交量
    if (this.config.showVolume) {
      this.drawVolume();
    }

    // 绘制坐标轴
    this.drawAxis();
    
    // 绘制最新价线
    if (this.config.showLastPriceLine) {
      this.drawLastPriceLine();
    }

    // 绘制十字线
    if (this.config.showCrosshair && this.state.crosshairState.visible) {
      this.drawCrosshair();
    }

    // 绘制拖动指示器
    this.drawDragIndicator();

    // 绘制Y轴价格范围提示（如果正在拖动Y轴）
    if (this.state.dragState.isDragging && this.state.dragState.dragType === DragType.Y_AXIS) {
      this.drawYAxisRangeTip();
    }

    const renderTime = PerformanceUtils.endMeasure('render');
    console.debug(`K线图渲染耗时: ${renderTime.toFixed(2)}ms`);
  }

  /**
   * 计算可见范围
   */
  private calculateVisibleRange(): void {
    const visibleCount = this.getVisibleCandleCount();
    const endIndex = Math.min(this.data.length - 1, this.state.visibleRange.startIndex + visibleCount - 1);
    
    // 计算新的数据范围，但保留现有的索引设置
    const newRange = DataUtils.calculateDataRange(
      this.data,
      this.state.visibleRange.startIndex,
      endIndex
    );
    
    // 只更新价格和成交量范围，保留手动设置的索引范围
    this.state.visibleRange.maxPrice = newRange.maxPrice;
    this.state.visibleRange.minPrice = newRange.minPrice;
    this.state.visibleRange.maxVolume = newRange.maxVolume;
    
    // 如果结束索引需要调整，才更新结束索引
    if (this.state.visibleRange.endIndex !== endIndex) {
      this.state.visibleRange.endIndex = endIndex;
    }
  }

  /**
   * 更新可见价格范围（仅更新价格，不更新索引）
   */
  private updateVisiblePriceRange(): void {
    if (this.data.length === 0) return;
    
    const visibleData = this.data.slice(this.state.visibleRange.startIndex, this.state.visibleRange.endIndex + 1);
    
    if (visibleData.length > 0) {
      this.state.visibleRange.minPrice = Math.min(...visibleData.map(d => d.low));
      this.state.visibleRange.maxPrice = Math.max(...visibleData.map(d => d.high));
      this.state.visibleRange.maxVolume = Math.max(...visibleData.map(d => d.volume));
    }
  }

  /**
   * 获取可见K线数量
   */
  private getVisibleCandleCount(): number {
    const candleWidth = Math.max(this.config.candleMinWidth, Math.min(this.config.candleMaxWidth, 8 * this.state.zoomState.currentScale));
    const totalWidth = candleWidth + this.config.candleSpacing;
    return Math.floor(this.mainArea.width / totalWidth);
  }

  /**
   * 清空画布
   */
  private clearCanvas(): void {
    this.ctx.fillStyle = this.styles.backgroundColor;
    this.ctx.fillRect(0, 0, this.config.width, this.config.height);
  }

  /**
   * 绘制背景
   */
  private drawBackground(): void {
    this.ctx.fillStyle = this.styles.backgroundColor;
    this.ctx.fillRect(0, 0, this.config.width, this.config.height);

    // 绘制主图区域边框
    this.drawAreaBorder(this.mainArea);
    
    // 绘制成交量区域边框
    if (this.config.showVolume) {
      this.drawAreaBorder(this.volumeArea);
    }
  }

  /**
   * 绘制区域边框
   */
  private drawAreaBorder(area: DrawArea): void {
    this.ctx.strokeStyle = this.styles.borderColor;
    this.ctx.lineWidth = 1;
    this.ctx.strokeRect(area.x, area.y, area.width, area.height);
  }

  /**
   * 绘制网格
   */
  private drawGrid(): void {
    this.ctx.strokeStyle = this.styles.gridColor;
    this.ctx.lineWidth = 1;
    this.ctx.setLineDash([2, 2]);

    // 绘制主图网格
    this.drawAreaGrid(this.mainArea, this.config.yAxisScaleCount, this.config.xAxisScaleCount);

    // 绘制成交量网格
    if (this.config.showVolume) {
      this.drawAreaGrid(this.volumeArea, 3, this.config.xAxisScaleCount);
    }

    this.ctx.setLineDash([]);
  }

  /**
   * 绘制区域网格
   */
  private drawAreaGrid(area: DrawArea, yLines: number, xLines: number): void {
    // 水平网格线
    for (let i = 1; i < yLines; i++) {
      const y = area.y + (area.height / yLines) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(area.x, y);
      this.ctx.lineTo(area.x + area.width, y);
      this.ctx.stroke();
    }

    // 垂直网格线
    for (let i = 1; i < xLines; i++) {
      const x = area.x + (area.width / xLines) * i;
      this.ctx.beginPath();
      this.ctx.moveTo(x, area.y);
      this.ctx.lineTo(x, area.y + area.height);
      this.ctx.stroke();
    }
  }

  /**
   * 绘制K线（优化版本，支持增量渲染和LOD）
   */
  private drawCandles(): void {
    const { startIndex, endIndex } = this.state.visibleRange;
    const candleWidth = this.getCandleWidth();
    const renderQuality = this.state.renderQuality;
    
    // 根据渲染质量调整绘制策略
    const shouldSkipDetails = renderQuality === 'low';
    const useSimplifiedRendering = renderQuality !== 'high';
    
    // 计算跳跃间隔（用于LOD）
    let skipInterval = 1;
    if (shouldSkipDetails) {
      const visibleCount = endIndex - startIndex + 1;
      skipInterval = Math.max(1, Math.floor(visibleCount / 200)); // 最多显示200根K线
    }

    // 虚拟化渲染：只渲染可视区域内的K线
    const viewportBuffer = Math.floor(candleWidth * 2); // 2个K线宽度的缓冲区
    const leftBoundary = this.mainArea.x - viewportBuffer;
    const rightBoundary = this.mainArea.x + this.mainArea.width + viewportBuffer;

    // 批量绘制优化
    this.ctx.save();
    
    for (let i = startIndex; i <= endIndex && i < this.data.length; i += skipInterval) {
      const candle = this.data[i];
      const x = CoordinateUtils.indexToX(
        i,
        startIndex,
        candleWidth,
        this.config.candleSpacing,
        this.mainArea
      );

      // 虚拟化检查：跳过不在视口的K线
      if (x < leftBoundary || x > rightBoundary) continue;

      // 根据渲染质量选择绘制方法
      if (shouldSkipDetails) {
        this.drawSimplifiedCandle(candle, x, candleWidth);
      } else {
        this.drawSingleCandle(candle, x, candleWidth, useSimplifiedRendering);
      }
    }
    
    this.ctx.restore();
    
    // 如果是高质量渲染且没有拖动，绘制额外细节
    if (renderQuality === 'high' && !this.state.dragState.isDragging) {
      this.drawCandleDetails(startIndex, endIndex, candleWidth);
    }
  }

  /**
   * 绘制简化的K线（用于高速拖动时的LOD）
   */
  private drawSimplifiedCandle(candle: KLineData, x: number, width: number): void {
    const { minPrice, maxPrice } = this.state.visibleRange;
    const isUp = candle.close >= candle.open;
    
    const openY = CoordinateUtils.priceToY(candle.open, minPrice, maxPrice, this.mainArea);
    const closeY = CoordinateUtils.priceToY(candle.close, minPrice, maxPrice, this.mainArea);
    const highY = CoordinateUtils.priceToY(candle.high, minPrice, maxPrice, this.mainArea);
    const lowY = CoordinateUtils.priceToY(candle.low, minPrice, maxPrice, this.mainArea);

    // 简化版本：只绘制主要形状，跳过边框和细节
    this.ctx.fillStyle = isUp ? this.styles.upColor : this.styles.downColor;
    this.ctx.strokeStyle = isUp ? this.styles.upColor : this.styles.downColor;
    this.ctx.lineWidth = 1;

    // 绘制影线（简化）
    this.ctx.beginPath();
    this.ctx.moveTo(x, highY);
    this.ctx.lineTo(x, lowY);
    this.ctx.stroke();

    // 绘制实体（简化）
    const rectHeight = Math.abs(closeY - openY);
    const rectY = Math.min(openY, closeY);
    
    if (rectHeight >= 1) {
      const rectX = x - width / 2;
      this.ctx.fillRect(rectX, rectY, width, rectHeight);
    }
  }

  /**
   * 绘制单根K线（增强版本）
   */
  private drawSingleCandle(candle: KLineData, x: number, width: number, simplified: boolean = false): void {
    const { minPrice, maxPrice } = this.state.visibleRange;
    const isUp = candle.close >= candle.open;
    
    const openY = CoordinateUtils.priceToY(candle.open, minPrice, maxPrice, this.mainArea);
    const closeY = CoordinateUtils.priceToY(candle.close, minPrice, maxPrice, this.mainArea);
    const highY = CoordinateUtils.priceToY(candle.high, minPrice, maxPrice, this.mainArea);
    const lowY = CoordinateUtils.priceToY(candle.low, minPrice, maxPrice, this.mainArea);

    // 绘制影线
    this.ctx.strokeStyle = isUp ? this.styles.upBorderColor : this.styles.downBorderColor;
    this.ctx.lineWidth = simplified ? 1 : 1;
    this.ctx.beginPath();
    this.ctx.moveTo(x, highY);
    this.ctx.lineTo(x, lowY);
    this.ctx.stroke();

    // 绘制实体
    const rectHeight = Math.abs(closeY - openY);
    const rectY = Math.min(openY, closeY);

    if (rectHeight < 1) {
      // 十字星
      this.ctx.strokeStyle = isUp ? this.styles.upBorderColor : this.styles.downBorderColor;
      this.ctx.lineWidth = 1;
      this.ctx.beginPath();
      this.ctx.moveTo(x - width / 2, rectY);
      this.ctx.lineTo(x + width / 2, rectY);
      this.ctx.stroke();
    } else {
      this.ctx.fillStyle = isUp ? this.styles.upColor : this.styles.downColor;
      
      if (!simplified) {
        this.ctx.strokeStyle = isUp ? this.styles.upBorderColor : this.styles.downBorderColor;
        this.ctx.lineWidth = 1;
      }

      const rectX = x - width / 2;
      this.ctx.fillRect(rectX, rectY, width, rectHeight);
      
      if (!simplified) {
        this.ctx.strokeRect(rectX, rectY, width, rectHeight);
      }
    }
  }

  /**
   * 绘制K线细节（仅在高质量模式下）
   */
  private drawCandleDetails(startIndex: number, endIndex: number, candleWidth: number): void {
    // 绘制价格标签、趋势线等详细信息
    // 这些细节只在静止或低速移动时显示
    
    // 示例：为重要的K线添加价格标签
    const importantCandles = this.findImportantCandles(startIndex, endIndex);
    
    this.ctx.font = '10px Arial, sans-serif';
    this.ctx.textAlign = 'center';
    
    importantCandles.forEach(({ index, type, price }) => {
      const x = CoordinateUtils.indexToX(
        index,
        startIndex,
        candleWidth,
        this.config.candleSpacing,
        this.mainArea
      );
      
      const { minPrice, maxPrice } = this.state.visibleRange;
      const y = CoordinateUtils.priceToY(price, minPrice, maxPrice, this.mainArea);
      
      // 绘制价格标签
      this.ctx.fillStyle = type === 'high' ? '#ff4757' : '#2ed573';
      this.ctx.globalAlpha = 0.7;
      this.ctx.fillText(FormatUtils.formatPrice(price, 2), x, y - 5);
      this.ctx.globalAlpha = 1.0;
    });
  }

  /**
   * 查找重要的K线（高点、低点等）
   */
  private findImportantCandles(startIndex: number, endIndex: number): Array<{index: number, type: string, price: number}> {
    const important: Array<{index: number, type: string, price: number}> = [];
    const windowSize = 5; // 查找窗口大小
    
    for (let i = startIndex + windowSize; i <= endIndex - windowSize && i < this.data.length; i++) {
      const current = this.data[i];
      let isLocalHigh = true;
      let isLocalLow = true;
      
      // 检查是否是局部高点或低点
      for (let j = -windowSize; j <= windowSize; j++) {
        const compareIndex = i + j;
        if (compareIndex < 0 || compareIndex >= this.data.length || compareIndex === i) continue;
        
        const compareCandle = this.data[compareIndex];
        if (compareCandle.high >= current.high) isLocalHigh = false;
        if (compareCandle.low <= current.low) isLocalLow = false;
      }
      
      if (isLocalHigh) {
        important.push({ index: i, type: 'high', price: current.high });
      }
      if (isLocalLow) {
        important.push({ index: i, type: 'low', price: current.low });
      }
    }
    
    return important;
  }

  /**
   * 绘制成交量
   */
  private drawVolume(): void {
    if (!this.config.showVolume) return;

    const { startIndex, endIndex, maxVolume } = this.state.visibleRange;
    const candleWidth = this.getCandleWidth();

    for (let i = startIndex; i <= endIndex && i < this.data.length; i++) {
      const candle = this.data[i];
      const x = CoordinateUtils.indexToX(
        i,
        startIndex,
        candleWidth,
        this.config.candleSpacing,
        this.mainArea
      );

      this.drawSingleVolume(candle, x, candleWidth, maxVolume);
    }
  }

  /**
   * 绘制单个成交量柱
   */
  private drawSingleVolume(candle: KLineData, x: number, width: number, maxVolume: number): void {
    const isUp = candle.close >= candle.open;
    const volumeHeight = (candle.volume / maxVolume) * this.volumeArea.height;
    const volumeY = this.volumeArea.y + this.volumeArea.height - volumeHeight;

    this.ctx.fillStyle = isUp ? this.styles.upColor : this.styles.downColor;
    this.ctx.globalAlpha = 0.6;
    this.ctx.fillRect(x - width / 2, volumeY, width, volumeHeight);
    this.ctx.globalAlpha = 1;
  }

  /**
   * 绘制坐标轴
   */
  private drawAxis(): void {
    this.ctx.fillStyle = this.styles.textColor;
    this.ctx.font = '11px Arial, sans-serif';

    // 绘制Y轴价格标签
    this.drawPriceLabels();

    // 绘制X轴时间标签
    this.drawTimeLabels();

    // 绘制成交量标签
    if (this.config.showVolume) {
      this.drawVolumeLabels();
    }
  }

  /**
   * 绘制价格标签
   */
  private drawPriceLabels(): void {
    const { minPrice, maxPrice } = this.state.visibleRange;
    const priceStep = (maxPrice - minPrice) / this.config.yAxisScaleCount;

    for (let i = 0; i <= this.config.yAxisScaleCount; i++) {
      const price = minPrice + priceStep * i;
      const y = CoordinateUtils.priceToY(price, minPrice, maxPrice, this.mainArea);
      const priceText = FormatUtils.formatPrice(price, 2);

      // 右侧标签
      this.ctx.textAlign = 'left';
      this.ctx.fillText(priceText, this.mainArea.x + this.mainArea.width + 5, y);

      // 左侧标签（可选）
      this.ctx.textAlign = 'right';
      this.ctx.fillText(priceText, this.mainArea.x - 5, y);
    }
  }

  /**
   * 绘制时间标签（智能动态更新版本）
   */
  private drawTimeLabels(): void {
    const { startIndex, endIndex } = this.state.visibleRange;
    const visibleCount = endIndex - startIndex + 1;
    
    // 智能计算时间间隔
    const timeInterval = this.calculateOptimalTimeInterval(visibleCount);
    const timeStep = Math.max(1, Math.floor(visibleCount / timeInterval.count));
    
    // 根据拖动速度调整标签密度
    const velocity = this.getCurrentDragVelocity();
    const densityFactor = this.calculateLabelDensity(velocity);
    const adjustedTimeStep = Math.max(timeStep, Math.floor(timeStep / densityFactor));

    this.ctx.textAlign = 'center';
    this.ctx.font = '11px Arial, sans-serif';
    
    // 预计算标签位置，避免重叠
    const labelPositions: Array<{x: number, text: string, alpha: number}> = [];
    
    for (let i = startIndex; i <= endIndex; i += adjustedTimeStep) {
      if (i >= this.data.length) break;

      const candle = this.data[i];
      const x = CoordinateUtils.indexToX(
        i,
        startIndex,
        this.getCandleWidth(),
        this.config.candleSpacing,
        this.mainArea
      );

      // 检查是否在可视范围内
      if (x < this.mainArea.x || x > this.mainArea.x + this.mainArea.width) continue;

      // 根据时间间隔类型格式化时间
      const timeText = this.formatTimeByInterval(candle.timestamp, timeInterval.type);
      
      // 计算标签透明度（基于拖动状态）
      const alpha = this.calculateLabelAlpha(velocity, i, startIndex, endIndex);
      
      labelPositions.push({ x, text: timeText, alpha });
    }

    // 绘制时间标签（支持淡入淡出动画）
    this.drawTimeLabelsWithAnimation(labelPositions);
  }

  /**
   * 计算最优时间间隔
   */
  private calculateOptimalTimeInterval(visibleCount: number): {type: string, count: number} {
    if (visibleCount <= 20) return { type: 'minute', count: 8 };
    if (visibleCount <= 100) return { type: 'hour', count: 6 };
    if (visibleCount <= 500) return { type: 'day', count: 5 };
    if (visibleCount <= 2000) return { type: 'week', count: 4 };
    return { type: 'month', count: 3 };
  }

  /**
   * 根据时间间隔类型格式化时间
   */
  private formatTimeByInterval(timestamp: number, intervalType: string): string {
    const date = new Date(timestamp);
    
    switch (intervalType) {
      case 'minute':
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      case 'hour':
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
      case 'day':
        return date.toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' });
      case 'week':
      case 'month':
        return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'short' });
      default:
        return date.toLocaleDateString('zh-CN');
    }
  }

  /**
   * 获取当前拖动速度
   */
  private getCurrentDragVelocity(): number {
    if (!this.state.dragState.isDragging || this.state.dragState.velocityHistory.length === 0) {
      return 0;
    }
    
    const recentVelocities = this.state.dragState.velocityHistory.slice(-3);
    const avgVelocity = recentVelocities.reduce((sum, v) => sum + Math.abs(v.vx), 0) / recentVelocities.length;
    return avgVelocity;
  }

  /**
   * 计算标签密度因子
   */
  private calculateLabelDensity(velocity: number): number {
    // 拖动越快，标签越稀疏
    if (velocity > 300) return 0.3; // 高速拖动，显示30%的标签
    if (velocity > 100) return 0.6; // 中速拖动，显示60%的标签
    return 1.0; // 低速或静止，显示所有标签
  }

  /**
   * 计算标签透明度
   */
  private calculateLabelAlpha(velocity: number, currentIndex: number, startIndex: number, endIndex: number): number {
    // 基础透明度
    let baseAlpha = 1.0;
    
    // 根据拖动速度调整
    if (velocity > 200) {
      baseAlpha = 0.6; // 高速拖动时标签半透明
    } else if (velocity > 50) {
      baseAlpha = 0.8; // 中速拖动时标签轻微透明
    }
    
    // 边缘标签渐隐效果
    const totalRange = endIndex - startIndex;
    const position = (currentIndex - startIndex) / totalRange;
    
    if (position < 0.05 || position > 0.95) {
      baseAlpha *= 0.5; // 边缘标签更透明
    }
    
    return Math.max(0.1, baseAlpha);
  }

  /**
   * 绘制带动画的时间标签
   */
  private drawTimeLabelsWithAnimation(labelPositions: Array<{x: number, text: string, alpha: number}>): void {
    const y = this.mainArea.y + this.mainArea.height + 15;
    
    labelPositions.forEach(label => {
      // 设置透明度
      this.ctx.globalAlpha = label.alpha;
      
      // 绘制标签背景（提高可读性）
      if (label.alpha > 0.7) {
        const textWidth = this.ctx.measureText(label.text).width;
        this.ctx.fillStyle = this.styles.backgroundColor + '80'; // 半透明背景
        this.ctx.fillRect(label.x - textWidth / 2 - 2, y - 8, textWidth + 4, 12);
      }
      
      // 绘制时间文字
      this.ctx.fillStyle = this.styles.textColor;
      this.ctx.fillText(label.text, label.x, y + 4);
    });
    
    // 重置透明度
    this.ctx.globalAlpha = 1.0;
  }

  /**
   * 绘制成交量标签
   */
  private drawVolumeLabels(): void {
    if (!this.config.showVolume) return;

    const { maxVolume } = this.state.visibleRange;
    const volumeStep = maxVolume / 3;

    this.ctx.textAlign = 'right';

    for (let i = 0; i <= 3; i++) {
      const volume = volumeStep * i;
      const y = this.volumeArea.y + this.volumeArea.height - (this.volumeArea.height / 3) * i;
      const volumeText = FormatUtils.formatVolume(volume);

      this.ctx.fillText(volumeText, this.volumeArea.x - 5, y);
    }
  }

  /**
   * 绘制最新价线
   */
  private drawLastPriceLine(): void {
    if (!this.data || this.data.length === 0) return;
    
    // 获取最新的K线数据
    const lastCandle = this.data[this.data.length - 1];
    const lastPrice = lastCandle.close;
    
    // 计算最新价在Y轴上的位置
    const { minPrice, maxPrice } = this.state.visibleRange;
    const priceY = CoordinateUtils.priceToY(lastPrice, minPrice, maxPrice, this.mainArea);
    
    // 如果价格不在可见范围内，不绘制
    if (priceY < this.mainArea.y || priceY > this.mainArea.y + this.mainArea.height) {
      return;
    }
    
    this.ctx.save();
    
    // 设置样式
    this.ctx.strokeStyle = this.styles.lastPriceLineColor;
    this.ctx.lineWidth = 1;
    this.ctx.setLineDash([4, 4]); // 虚线样式
    
    // 绘制水平虚线
    this.ctx.beginPath();
    this.ctx.moveTo(this.mainArea.x, priceY);
    this.ctx.lineTo(this.mainArea.x + this.mainArea.width, priceY);
    this.ctx.stroke();
    
    // 绘制价格标签背景和文本
    this.ctx.setLineDash([]); // 重置虚线
    this.ctx.font = '11px Arial, sans-serif';
    
    const priceText = FormatUtils.formatPrice(lastPrice, 2);
    const textWidth = this.ctx.measureText(priceText).width;
    const labelX = this.mainArea.x + this.mainArea.width + 2;
    const labelY = priceY;
    
    // 绘制标签背景
    this.ctx.fillStyle = this.styles.lastPriceLineColor;
    this.ctx.fillRect(labelX, labelY - 8, textWidth + 6, 16);
    
    // 绘制价格文字
    this.ctx.fillStyle = '#ffffff';
    this.ctx.textAlign = 'center';
    this.ctx.fillText(priceText, labelX + textWidth / 2 + 3, labelY + 4);
    
    // 可选：在左侧也显示价格标签
    const leftLabelX = this.mainArea.x - textWidth - 8;
    if (leftLabelX > 0) {
      this.ctx.fillStyle = this.styles.lastPriceLineColor;
      this.ctx.fillRect(leftLabelX, labelY - 8, textWidth + 6, 16);
      
      this.ctx.fillStyle = '#ffffff';
      this.ctx.fillText(priceText, leftLabelX + textWidth / 2 + 3, labelY + 4);
    }
    
    this.ctx.restore();
  }

  /**
   * 绘制十字线
   */
  private drawCrosshair(): void {
    const { mousePosition, dataIndex } = this.state.crosshairState;

    if (dataIndex < 0 || dataIndex >= this.data.length) return;

    const candle = this.data[dataIndex];
    if (!candle) return;

    this.ctx.strokeStyle = this.styles.crosshairColor;
    this.ctx.lineWidth = 1;
    this.ctx.setLineDash([3, 3]);

    // 垂直线 - 使用吸附后的X坐标（蜡烛中心）
    this.ctx.beginPath();
    this.ctx.moveTo(mousePosition.x, this.mainArea.y);
    this.ctx.lineTo(mousePosition.x, this.mainArea.y + this.mainArea.height);
    this.ctx.stroke();

    // 水平线 - 仍然跟随鼠标Y坐标
    this.ctx.beginPath();
    this.ctx.moveTo(this.mainArea.x, mousePosition.y);
    this.ctx.lineTo(this.mainArea.x + this.mainArea.width, mousePosition.y);
    this.ctx.stroke();

    this.ctx.setLineDash([]);

    // 绘制价格和时间标签
    this.drawCrosshairLabels(candle, mousePosition);
  }

  /**
   * 绘制十字线标签
   */
  private drawCrosshairLabels(candle: KLineData, position: Point): void {
    const { minPrice, maxPrice } = this.state.visibleRange;
    const price = CoordinateUtils.yToPrice(position.y, minPrice, maxPrice, this.mainArea);

    // 价格标签
    const priceText = FormatUtils.formatPrice(price, 2);
    const priceTextWidth = this.ctx.measureText(priceText).width;
    const priceLabelX = this.mainArea.x + this.mainArea.width + 2;
    const priceLabelY = position.y;

    this.ctx.fillStyle = this.styles.crosshairColor;
    this.ctx.fillRect(priceLabelX, priceLabelY - 10, priceTextWidth + 8, 20);
    
    this.ctx.fillStyle = this.styles.backgroundColor;
    this.ctx.textAlign = 'center';
    this.ctx.fillText(priceText, priceLabelX + priceTextWidth / 2 + 4, priceLabelY);

    // 时间标签 - 使用吸附后的X坐标（蜡烛中心）
    const timeText = FormatUtils.formatTime(candle.timestamp, 'datetime');
    const timeTextWidth = this.ctx.measureText(timeText).width;
    const timeLabelX = position.x - timeTextWidth / 2;
    const timeLabelY = this.mainArea.y + this.mainArea.height + 2;

    this.ctx.fillStyle = this.styles.crosshairColor;
    this.ctx.fillRect(timeLabelX - 4, timeLabelY, timeTextWidth + 8, 16);
    
    this.ctx.fillStyle = this.styles.backgroundColor;
    this.ctx.fillText(timeText, position.x, timeLabelY + 8);
  }

  /**
   * 绘制拖动指示器
   */
  private drawDragIndicator(): void {
    if (!this.state.dragState.isDragging) return;

    const { dragType, startPoint, currentPoint } = this.state.dragState;
    if (!startPoint || !currentPoint) return;

    this.ctx.save();
    
    // 设置拖动指示器样式
    this.ctx.strokeStyle = this.styles.crosshairColor;
    this.ctx.fillStyle = this.styles.crosshairColor + '20'; // 20% 透明度
    this.ctx.lineWidth = 2;
    this.ctx.setLineDash([5, 5]);

    switch (dragType) {
      case DragType.CHART_AREA:
        this.drawChartAreaDragIndicator(startPoint, currentPoint);
        break;
      case DragType.X_AXIS:
        this.drawXAxisDragIndicator(startPoint, currentPoint);
        break;
      case DragType.Y_AXIS:
        this.drawYAxisDragIndicator(startPoint, currentPoint);
        break;
    }

    this.ctx.restore();
  }

  /**
   * 绘制图表区域拖动指示器（只显示水平拖动）
   */
  private drawChartAreaDragIndicator(start: Point, current: Point): void {
    // 只绘制水平方向的拖动路径
    const deltaX = current.x - start.x;
    
    if (Math.abs(deltaX) > 10) {
      this.ctx.beginPath();
      // 使用水平线显示拖动方向
      this.ctx.moveTo(start.x, start.y);
      this.ctx.lineTo(current.x, start.y); // Y坐标保持不变，只显示水平移动
      this.ctx.stroke();
      
      // 绘制方向箭头
      const arrowSize = 8;
      const arrowX = current.x;
      const arrowY = start.y;
      
      this.ctx.beginPath();
      if (deltaX > 0) {
        // 向右箭头
        this.ctx.moveTo(arrowX - arrowSize, arrowY - arrowSize / 2);
        this.ctx.lineTo(arrowX, arrowY);
        this.ctx.lineTo(arrowX - arrowSize, arrowY + arrowSize / 2);
      } else {
        // 向左箭头
        this.ctx.moveTo(arrowX + arrowSize, arrowY - arrowSize / 2);
        this.ctx.lineTo(arrowX, arrowY);
        this.ctx.lineTo(arrowX + arrowSize, arrowY + arrowSize / 2);
      }
      this.ctx.stroke();
    }
  }

  /**
   * 绘制X轴拖动指示器
   */
  private drawXAxisDragIndicator(start: Point, current: Point): void {
    // 绘制水平拖动线
    this.ctx.beginPath();
    this.ctx.moveTo(this.config.paddingLeft, start.y);
    this.ctx.lineTo(this.config.width - this.config.paddingRight, start.y);
    this.ctx.stroke();

    // 绘制拖动距离指示
    if (Math.abs(current.x - start.x) > 10) {
      this.ctx.beginPath();
      this.ctx.moveTo(start.x, start.y);
      this.ctx.lineTo(current.x, start.y);
      this.ctx.stroke();
    }
  }

  /**
   * 绘制Y轴拖动指示器
   */
  private drawYAxisDragIndicator(start: Point, current: Point): void {
    // 绘制垂直拖动线
    this.ctx.beginPath();
    this.ctx.moveTo(start.x, this.config.paddingTop);
    this.ctx.lineTo(start.x, this.config.height - this.config.paddingBottom);
    this.ctx.stroke();

    // 绘制拖动距离指示
    if (Math.abs(current.y - start.y) > 10) {
      this.ctx.beginPath();
      this.ctx.moveTo(start.x, start.y);
      this.ctx.lineTo(start.x, current.y);
      this.ctx.stroke();
    }
  }

  /**
   * 获取K线宽度
   */
  private getCandleWidth(): number {
    const baseWidth = 8 * this.state.zoomState.currentScale;
    return Math.max(this.config.candleMinWidth, Math.min(this.config.candleMaxWidth, baseWidth));
  }

  // ========== 连续渲染和动画相关方法 ==========

  /**
   * 计算拖动速度
   */
  private calculateVelocity(currentPoint: Point, currentTime: number): VelocityPoint {
    const history = this.state.dragState.velocityHistory;
    
    if (history.length === 0) {
      return { vx: 0, vy: 0, timestamp: currentTime };
    }

    const lastPoint = history[history.length - 1];
    const deltaTime = currentTime - lastPoint.timestamp;
    
    if (deltaTime <= 0) {
      return { vx: 0, vy: 0, timestamp: currentTime };
    }

    // 计算像素/毫秒的速度
    const vx = (currentPoint.x - (this.state.dragState.currentPoint?.x || 0)) / deltaTime;
    const vy = (currentPoint.y - (this.state.dragState.currentPoint?.y || 0)) / deltaTime;

    return { vx, vy, timestamp: currentTime };
  }

  /**
   * 更新速度历史记录
   */
  private updateVelocityHistory(velocity: VelocityPoint): void {
    const history = this.state.dragState.velocityHistory;
    history.push(velocity);
    
    // 只保留最近100ms的历史记录
    const cutoffTime = velocity.timestamp - 100;
    this.state.dragState.velocityHistory = history.filter(v => v.timestamp > cutoffTime);
  }

  /**
   * 获取平均速度（用于惯性计算）
   */
  private getAverageVelocity(): VelocityPoint {
    const history = this.state.dragState.velocityHistory;
    
    if (history.length === 0) {
      return { vx: 0, vy: 0, timestamp: performance.now() };
    }

    // 计算最近几个速度点的平均值
    const recentHistory = history.slice(-5);
    const avgVx = recentHistory.reduce((sum, v) => sum + v.vx, 0) / recentHistory.length;
    const avgVy = recentHistory.reduce((sum, v) => sum + v.vy, 0) / recentHistory.length;

    return { vx: avgVx, vy: avgVy, timestamp: performance.now() };
  }

  /**
   * 连续渲染（基于偏移量）
   */
  private renderWithOffset(xOffset: number, yOffset: number): void {
    if (!this.data || this.data.length === 0) {
      this.clearCanvas();
      return;
    }

    // 更新连续渲染状态
    this.state.continuousRender.xOffset = xOffset;
    this.state.continuousRender.yOffset = yOffset;

    // 基于偏移量计算实际的显示范围
    this.updateVisibleRangeFromOffset();

    // 执行渲染（不重新计算范围，因为已经在updateVisibleRangeFromOffset中处理了）
    this.renderInternal({ recalculateRange: false });
  }

  /**
   * 基于偏移量更新可见范围（修复版本）
   */
  private updateVisibleRangeFromOffset(): void {
    const candleWidth = this.getCandleWidth() + this.config.candleSpacing;
    const continuousRender = this.state.continuousRender;
    
    // X轴偏移转换为索引偏移（右拖显示历史数据，左拖显示新数据）
    const indexOffset = Math.floor(continuousRender.xOffset / candleWidth);
    const newStartIndex = Math.max(0, continuousRender.baseStartIndex - indexOffset);
    
    // 计算可见K线数量
    const visibleCount = this.getVisibleCandleCount();
    const newEndIndex = Math.min(this.data.length - 1, newStartIndex + visibleCount - 1);
    
    // 更新可见范围索引
    this.state.visibleRange.startIndex = newStartIndex;
    this.state.visibleRange.endIndex = newEndIndex;
    
    // 计算新数据范围的价格范围（用于自适应）
    const newDataPriceRange = this.calculatePriceRangeForData(newStartIndex, newEndIndex);
    
    // 如果有Y轴偏移，应用偏移
    if (Math.abs(continuousRender.yOffset) > 0.1) {
      this.updatePriceRangeFromYOffset(continuousRender.yOffset);
    } else {
      // 如果X轴数据范围变化很大，需要重新调整Y轴范围以适应新数据
      if (this.shouldAdaptYAxisRange(newDataPriceRange)) {
        this.adaptYAxisToNewData(newDataPriceRange);
      }
    }
  }

  /**
   * 计算指定数据范围的价格范围
   */
  private calculatePriceRangeForData(startIndex: number, endIndex: number): { min: number; max: number; range: number } {
    if (startIndex < 0 || endIndex < 0 || startIndex >= this.data.length || endIndex >= this.data.length) {
      return { min: 0, max: 0, range: 0 };
    }

    let maxPrice = -Infinity;
    let minPrice = Infinity;

    // 计算当前可见数据的价格范围
    for (let i = startIndex; i <= endIndex; i++) {
      const item = this.data[i];
      if (item) {
        maxPrice = Math.max(maxPrice, item.high);
        minPrice = Math.min(minPrice, item.low);
      }
    }

    const range = maxPrice - minPrice;
    return { min: minPrice, max: maxPrice, range };
  }

  /**
   * 判断是否需要自适应Y轴范围
   */
  private shouldAdaptYAxisRange(newDataPriceRange: { min: number; max: number; range: number }): boolean {
    const currentRange = this.state.visibleRange;
    
    // 如果新数据的价格超出当前可见范围的80%，则需要自适应
    const currentPriceRange = currentRange.maxPrice - currentRange.minPrice;
    const overflow = (newDataPriceRange.max > currentRange.maxPrice ? newDataPriceRange.max - currentRange.maxPrice : 0) +
                     (newDataPriceRange.min < currentRange.minPrice ? currentRange.minPrice - newDataPriceRange.min : 0);
    
    return overflow > currentPriceRange * 0.2; // 超出20%则自适应
  }

  /**
   * 自适应Y轴到新数据
   */
  private adaptYAxisToNewData(newDataPriceRange: { min: number; max: number; range: number }): void {
    const currentRange = this.state.visibleRange;
    const buffer = newDataPriceRange.range * 0.1; // 10% 缓冲区
    
    // 平滑过渡到新的价格范围（避免突然跳跃）
    const targetMinPrice = newDataPriceRange.min - buffer;
    const targetMaxPrice = newDataPriceRange.max + buffer;
    
    // 使用插值进行平滑过渡
    const smoothingFactor = 0.3; // 30%的平滑过渡
    this.state.visibleRange.minPrice = currentRange.minPrice + (targetMinPrice - currentRange.minPrice) * smoothingFactor;
    this.state.visibleRange.maxPrice = currentRange.maxPrice + (targetMaxPrice - currentRange.maxPrice) * smoothingFactor;
  }

  /**
   * 基于Y偏移更新价格范围（增强版本）
   */
  private updatePriceRangeFromYOffset(yOffset: number): void {
    const basePriceRange = this.state.continuousRender.basePriceRange;
    const chartHeight = this.mainArea.height;
    
    if (chartHeight === 0 || basePriceRange.range === 0) return;
    
    // 计算价格偏移（正偏移显示高价格，负偏移显示低价格）
    const priceOffset = (yOffset / chartHeight) * basePriceRange.range;
    
    // 应用偏移，但要确保不会导致K线完全超出视图
    const newMinPrice = basePriceRange.min + priceOffset;
    const newMaxPrice = basePriceRange.max + priceOffset;
    
    // 检查新的价格范围是否会导致当前可见K线完全超出视图
    const currentDataRange = this.calculatePriceRangeForData(
      this.state.visibleRange.startIndex, 
      this.state.visibleRange.endIndex
    );
    
    // 如果当前数据完全超出新的价格范围，需要调整
    if (currentDataRange.max < newMinPrice || currentDataRange.min > newMaxPrice) {
      // 扩展价格范围以包含当前数据
      const expandedMin = Math.min(newMinPrice, currentDataRange.min - currentDataRange.range * 0.1);
      const expandedMax = Math.max(newMaxPrice, currentDataRange.max + currentDataRange.range * 0.1);
      
      this.state.visibleRange.minPrice = expandedMin;
      this.state.visibleRange.maxPrice = expandedMax;
    } else {
      // 正常应用偏移
      this.state.visibleRange.minPrice = newMinPrice;
      this.state.visibleRange.maxPrice = newMaxPrice;
    }
  }

  /**
   * 基于当前可见数据重新计算价格范围
   */
  private recalculatePriceRangeFromData(): void {
    const { startIndex, endIndex } = this.state.visibleRange;
    
    if (startIndex < 0 || endIndex < 0 || startIndex >= this.data.length || endIndex >= this.data.length) {
      return;
    }

    let maxPrice = -Infinity;
    let minPrice = Infinity;

    // 计算当前可见数据的价格范围
    for (let i = startIndex; i <= endIndex; i++) {
      const item = this.data[i];
      if (item) {
        maxPrice = Math.max(maxPrice, item.high);
        minPrice = Math.min(minPrice, item.low);
      }
    }

    // 添加价格范围的缓冲区
    const priceRange = maxPrice - minPrice;
    const buffer = priceRange * 0.1; // 10% 缓冲区

    // 更新价格范围
    this.state.visibleRange.minPrice = minPrice - buffer;
    this.state.visibleRange.maxPrice = maxPrice + buffer;
  }

  /**
   * 开始惯性动画
   */
  private startMomentumAnimation(velocity: VelocityPoint): void {
    if (this.state.continuousRender.isAnimating) {
      this.stopAnimation();
    }

    const config = this.state.momentumConfig;
    const startTime = performance.now();
    const initialVelocity = { ...velocity };

    // 设置动画状态
    this.state.continuousRender.isAnimating = true;

    const animateFrame = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / config.maxDuration, 1);

      // 计算当前速度（应用摩擦力）
      const friction = Math.pow(config.friction, elapsed);
      const currentVx = initialVelocity.vx * friction;
      const currentVy = initialVelocity.vy * friction;

      // 检查是否应该停止动画
      if (Math.abs(currentVx) < config.minVelocity && Math.abs(currentVy) < config.minVelocity) {
        this.stopAnimation();
        return;
      }

      // 计算新的偏移量
      const deltaTime = currentTime - this.lastFrameTime;
      const newXOffset = this.state.continuousRender.xOffset + currentVx * deltaTime;
      const newYOffset = this.state.continuousRender.yOffset + currentVy * deltaTime;

      // 检查边界并应用弹性效果
      const { constrainedX, constrainedY } = this.applyBoundaryConstraints(newXOffset, newYOffset);

      // 渲染新帧
      this.renderWithOffset(constrainedX, constrainedY);
      this.lastFrameTime = currentTime;

      // 继续动画
      if (progress < 1 && this.state.continuousRender.isAnimating) {
        this.animationFrameId = requestAnimationFrame(animateFrame);
      } else {
        this.stopAnimation();
      }
    };

    this.lastFrameTime = startTime;
    this.animationFrameId = requestAnimationFrame(animateFrame);
  }

  /**
   * 应用边界约束（增强版本）
   */
  private applyBoundaryConstraints(xOffset: number, yOffset: number): { constrainedX: number; constrainedY: number } {
    const candleWidth = this.getCandleWidth() + this.config.candleSpacing;
    
    // X轴边界：正偏移显示历史数据，负偏移显示新数据
    const maxXOffset = (this.data.length - this.getVisibleCandleCount()) * candleWidth; // 最历史数据边界
    const minXOffset = 0; // 最新数据边界

    // X轴边界处理（加入阻尼效果）
    let constrainedX = xOffset;
    const bounceStrength = this.state.momentumConfig.bounceStrength;
    
    if (xOffset > maxXOffset) {
      // 到达历史数据边界
      constrainedX = maxXOffset + (xOffset - maxXOffset) * bounceStrength;
      this.showBoundaryFeedback('left', 'history');
    } else if (xOffset < minXOffset) {
      // 到达最新数据边界
      constrainedX = minXOffset + (xOffset - minXOffset) * bounceStrength;
      this.showBoundaryFeedback('right', 'latest');
    }

    // Y轴边界处理（允许适度超出，增加阻尼效果）
    let constrainedY = yOffset;
    const maxYOffset = this.mainArea.height * 0.5; // 允许向上超出50%高度
    const minYOffset = -this.mainArea.height * 0.5; // 允许向下超出50%高度
    
    // 计算接近边界时的阻尼系数
    const dampingZone = this.mainArea.height * 0.1; // 10%高度的阻尼区域
    
    if (yOffset > maxYOffset - dampingZone) {
      // 接近上边界
      const dampingFactor = Math.max(0.1, 1 - (yOffset - (maxYOffset - dampingZone)) / dampingZone);
      constrainedY = yOffset * dampingFactor;
      
      if (yOffset > maxYOffset) {
        constrainedY = maxYOffset + (yOffset - maxYOffset) * bounceStrength;
        this.showBoundaryFeedback('top', 'price');
      }
    } else if (yOffset < minYOffset + dampingZone) {
      // 接近下边界
      const dampingFactor = Math.max(0.1, 1 - (Math.abs(yOffset) - Math.abs(minYOffset + dampingZone)) / dampingZone);
      constrainedY = yOffset * dampingFactor;
      
      if (yOffset < minYOffset) {
        constrainedY = minYOffset + (yOffset - minYOffset) * bounceStrength;
        this.showBoundaryFeedback('bottom', 'price');
      }
    }

    return { constrainedX, constrainedY };
  }

  /**
   * 显示边界反馈效果
   */
  private showBoundaryFeedback(direction: 'left' | 'right' | 'top' | 'bottom', type: 'history' | 'latest' | 'price'): void {
    // 触发边界到达事件
    this.emitEvent('boundaryReached', { direction, type, timestamp: Date.now() });
    
    // 可以在这里添加视觉反馈，比如边界闪烁效果
    this.drawBoundaryIndicator(direction, type);
  }

  /**
   * 绘制边界指示器
   */
  private drawBoundaryIndicator(direction: 'left' | 'right' | 'top' | 'bottom', type: string): void {
    this.ctx.save();
    
    // 设置边界指示器样式
    this.ctx.fillStyle = 'rgba(255, 193, 7, 0.3)'; // 警告色
    this.ctx.strokeStyle = 'rgba(255, 193, 7, 0.8)';
    this.ctx.lineWidth = 2;
    
    const indicatorSize = 20;
    
    switch (direction) {
      case 'left':
        // 左侧历史数据边界
        this.ctx.fillRect(this.mainArea.x - indicatorSize, this.mainArea.y, indicatorSize, this.mainArea.height);
        this.ctx.strokeRect(this.mainArea.x - indicatorSize, this.mainArea.y, indicatorSize, this.mainArea.height);
        break;
        
      case 'right':
        // 右侧最新数据边界
        this.ctx.fillRect(this.mainArea.x + this.mainArea.width, this.mainArea.y, indicatorSize, this.mainArea.height);
        this.ctx.strokeRect(this.mainArea.x + this.mainArea.width, this.mainArea.y, indicatorSize, this.mainArea.height);
        break;
        
      case 'top':
        // 顶部价格边界
        this.ctx.fillRect(this.mainArea.x, this.mainArea.y - indicatorSize, this.mainArea.width, indicatorSize);
        this.ctx.strokeRect(this.mainArea.x, this.mainArea.y - indicatorSize, this.mainArea.width, indicatorSize);
        break;
        
      case 'bottom':
        // 底部价格边界
        this.ctx.fillRect(this.mainArea.x, this.mainArea.y + this.mainArea.height, this.mainArea.width, indicatorSize);
        this.ctx.strokeRect(this.mainArea.x, this.mainArea.y + this.mainArea.height, this.mainArea.width, indicatorSize);
        break;
    }
    
    this.ctx.restore();
  }

  /**
   * 更新光标样式（增强版本）
   */
  private updateCursor(dragType: DragType): void {
    let cursor = 'default';
    
    switch (dragType) {
      case DragType.CHART_AREA:
        cursor = this.state.dragState.isDragging ? 'grabbing' : 'grab';
        break;
      case DragType.X_AXIS:
        cursor = 'ew-resize';
        break;
      case DragType.Y_AXIS:
        cursor = 'ns-resize';
        break;
      default:
        cursor = 'default';
    }
    
    this.canvas.style.cursor = cursor;
    this.state.dragState.cursor = cursor;
  }

  /**
   * 应用拖动视觉反馈
   */
  private applyDragVisualFeedback(): void {
    if (!this.state.dragState.isDragging) return;
    
    // 添加拖动时的样式类
    this.canvas.classList.add('chart-dragging');
    
    // 防止文本选择
    this.canvas.style.userSelect = 'none';
    this.canvas.style.webkitUserSelect = 'none';
  }

  /**
   * 移除拖动视觉反馈
   */
  private removeDragVisualFeedback(): void {
    this.canvas.classList.remove('chart-dragging');
    this.canvas.style.userSelect = '';
    this.canvas.style.webkitUserSelect = '';
  }

  /**
   * 停止动画
   */
  private stopAnimation(): void {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
    this.state.continuousRender.isAnimating = false;

    // 重置偏移量并同步到基础状态
    this.syncOffsetToBaseState();
  }

  /**
   * 同步偏移量到基础状态（增强版本）
   */
  private syncOffsetToBaseState(): void {
    const continuousRender = this.state.continuousRender;
    
    // 保存当前的Y轴价格范围
    const currentMinPrice = this.state.visibleRange.minPrice;
    const currentMaxPrice = this.state.visibleRange.maxPrice;
    
    // 检查当前可见数据范围
    const currentDataRange = this.calculatePriceRangeForData(
      this.state.visibleRange.startIndex,
      this.state.visibleRange.endIndex
    );
    
    // 如果有Y轴偏移，需要智能处理
    if (Math.abs(continuousRender.yOffset) > 0.1) {
      // 有Y轴偏移，检查当前范围是否仍然合理
      if (currentDataRange.min < currentMinPrice || currentDataRange.max > currentMaxPrice) {
        // 数据超出当前视图，需要调整范围以包含数据
        const buffer = currentDataRange.range * 0.05; // 5%缓冲
        this.state.visibleRange.minPrice = Math.min(currentMinPrice, currentDataRange.min - buffer);
        this.state.visibleRange.maxPrice = Math.max(currentMaxPrice, currentDataRange.max + buffer);
      } else {
        // 保持当前的Y轴价格范围
        this.state.visibleRange.minPrice = currentMinPrice;
        this.state.visibleRange.maxPrice = currentMaxPrice;
      }
    } else {
      // 没有Y轴偏移，检查是否需要自适应到新的数据范围
      if (currentDataRange.range > 0) {
        // 有数据，检查当前范围是否需要调整
        const currentRange = currentMaxPrice - currentMinPrice;
        const dataRangeDiff = Math.abs(currentDataRange.range - currentRange) / currentRange;
        
        if (dataRangeDiff > 0.3) {
          // 数据范围变化超过30%，需要重新计算
          this.recalculatePriceRangeFromData();
        } else {
          // 微调以确保包含所有数据
          const buffer = Math.max(currentDataRange.range * 0.05, (currentMaxPrice - currentMinPrice) * 0.02);
          this.state.visibleRange.minPrice = Math.min(currentMinPrice, currentDataRange.min - buffer);
          this.state.visibleRange.maxPrice = Math.max(currentMaxPrice, currentDataRange.max + buffer);
        }
      }
    }
    
    // 更新基础索引和价格范围
    continuousRender.baseStartIndex = this.state.visibleRange.startIndex;
    continuousRender.basePriceRange = {
      min: this.state.visibleRange.minPrice,
      max: this.state.visibleRange.maxPrice,
      range: this.state.visibleRange.maxPrice - this.state.visibleRange.minPrice
    };
    
    // 重置偏移量
    continuousRender.xOffset = 0;
    continuousRender.yOffset = 0;
    
    // 强制重新渲染以确保状态同步
    this.render({ fullRedraw: true });
  }

  // 事件处理方法
  private handleMouseMove(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const point: Point = { 
      x: event.clientX - rect.left, 
      y: event.clientY - rect.top 
    };

    // 更新当前鼠标点，用于光标和拖动模式判断
    this.state.dragState.currentPoint = { ...point };

    // 如果没有拖动，检测区域并更新光标
    if (!this.state.dragState.isDragging) {
      const dragType = this.getDragType(point);
      this.updateCursor(dragType);
      this.updateCrosshair(point);
    } else {
      // 处理连续拖动
      this.handleContinuousDrag(point);
    }

    this.emitEvent('mousemove', event);
  }

  /**
   * 处理连续拖动（优化的流畅拖动逻辑，支持方向限制）
   */
  private handleContinuousDrag(currentPoint: Point): void {
    if (!this.state.dragState.startPoint) return;

    const currentTime = performance.now();
    const dragType = this.state.dragState.dragType;
    
    // 更新当前点
    this.state.dragState.currentPoint = { ...currentPoint };

    // 计算原始拖动偏移量
    const rawDeltaX = currentPoint.x - this.state.dragState.startPoint.x;
    const rawDeltaY = -(currentPoint.y - this.state.dragState.startPoint.y);

    // 根据拖动类型限制拖动方向
    let deltaX = 0;
    let deltaY = 0;
    
    switch (dragType) {
      case DragType.CHART_AREA:
        // 主图表区域：只允许水平拖动
        deltaX = rawDeltaX;
        deltaY = 0; // 禁用垂直拖动
        break;
        
      case DragType.X_AXIS:
        // X轴区域：只允许水平拖动
        deltaX = rawDeltaX;
        deltaY = 0;
        break;
        
      case DragType.Y_AXIS:
        // Y轴区域：支持缩放和平移，根据拖动位置决定模式
        deltaX = 0; // 禁用水平拖动
        deltaY = this.processYAxisDrag(rawDeltaY, currentPoint);
        break;
        
      default:
        // 其他情况不允许拖动
        return;
    }

    // 应用启动阈值，避免误触
    const dragDistance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
    const startThreshold = 3; // 3像素启动阈值
    if (dragDistance < startThreshold && this.state.dragState.velocityHistory.length === 0) {
      return;
    }

    // 应用加速度曲线（非线性映射）
    const acceleratedDeltaX = this.applyAccelerationCurve(deltaX);
    const acceleratedDeltaY = this.applyAccelerationCurve(deltaY);

    // 计算和更新速度（基于实际允许的拖动方向）
    const velocity = this.calculateVelocity(currentPoint, currentTime);
    this.updateVelocityHistory(velocity);
    this.state.dragState.lastDragTime = currentTime;

    // 根据拖动速度调整渲染质量（LOD）
    this.adjustRenderQuality(Math.abs(velocity.vx) + Math.abs(velocity.vy));

    // Y轴拖动已经在processYAxisDrag中处理了渲染，其他拖动类型需要调用renderWithOffset
    if (dragType !== DragType.Y_AXIS) {
      // 立即应用连续偏移渲染（实时1:1响应）
      this.renderWithOffset(acceleratedDeltaX, acceleratedDeltaY);
    }

    // 触发拖动进行事件
    this.emitEvent('dragging', this.state.dragState.dragType, this.state.dragState.startPoint, currentPoint);
  }

  /**
   * 应用加速度曲线
   */
  private applyAccelerationCurve(delta: number): number {
    const absValue = Math.abs(delta);
    const sign = Math.sign(delta);
    
    // 使用easeOutCubic曲线提供更自然的拖动感受
    if (absValue < 10) {
      // 小范围移动时保持线性
      return delta;
    } else {
      // 大范围移动时应用非线性加速
      const normalizedValue = absValue / 100;
      const accelerated = 100 * (1 - Math.pow(1 - Math.min(normalizedValue, 1), 0.7));
      return sign * Math.max(accelerated, absValue * 0.8);
    }
  }

  /**
   * 根据拖动速度调整渲染质量（LOD）
   */
  private adjustRenderQuality(velocity: number): void {
    // 基于速度动态调整渲染精度
    if (velocity > 500) {
      // 高速拖动时降低渲染精度
      this.state.renderQuality = 'low';
    } else if (velocity > 200) {
      // 中速拖动时使用中等精度
      this.state.renderQuality = 'medium';
    } else {
      // 低速或静止时使用最高精度
      this.state.renderQuality = 'high';
    }
  }


  private handleMouseDown(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const point: Point = { 
      x: event.clientX - rect.left, 
      y: event.clientY - rect.top 
    };

    // 检测拖动类型
    const dragType = this.getDragType(point);
    
    if (dragType === DragType.NONE) return;

    const currentTime = performance.now();

    // 停止任何正在进行的动画
    this.stopAnimation();

    // 初始化连续渲染基础状态（确保基于当前实际可见数据）
    const continuousRender = this.state.continuousRender;
    continuousRender.baseStartIndex = this.state.visibleRange.startIndex;
    
    // 重新计算当前可见数据的实际价格范围，确保基础范围的准确性
    const actualDataRange = this.calculatePriceRangeForData(
      this.state.visibleRange.startIndex,
      this.state.visibleRange.endIndex
    );
    
    // 如果当前的价格范围与实际数据范围差异很大，需要同步
    const currentPriceRange = this.state.visibleRange.maxPrice - this.state.visibleRange.minPrice;
    const dataPriceRange = actualDataRange.max - actualDataRange.min;
    
    // 使用更合理的基础价格范围：优先使用当前视图范围，但确保包含所有可见数据
    let basePriceMin, basePriceMax;
    
    if (dataPriceRange > 0 && (actualDataRange.min < this.state.visibleRange.minPrice || 
                               actualDataRange.max > this.state.visibleRange.maxPrice)) {
      // 数据超出当前范围，需要扩展基础范围
      const buffer = dataPriceRange * 0.1;
      basePriceMin = Math.min(this.state.visibleRange.minPrice, actualDataRange.min - buffer);
      basePriceMax = Math.max(this.state.visibleRange.maxPrice, actualDataRange.max + buffer);
    } else {
      // 使用当前范围
      basePriceMin = this.state.visibleRange.minPrice;
      basePriceMax = this.state.visibleRange.maxPrice;
    }
    
    continuousRender.basePriceRange = {
      min: basePriceMin,
      max: basePriceMax,
      range: basePriceMax - basePriceMin
    };
    continuousRender.xOffset = 0;
    continuousRender.yOffset = 0;

    // 初始化拖动状态（保留Y轴拖动配置）
    const previousYAxisConfig = this.state.dragState.yAxisDragConfig;
    this.state.dragState = {
      isDragging: true,
      dragType,
      startPoint: { ...point },
      currentPoint: { ...point },
      startDataRange: { ...this.state.visibleRange },
      startPriceRange: {
        min: this.state.visibleRange.minPrice,
        max: this.state.visibleRange.maxPrice,
        range: this.state.visibleRange.maxPrice - this.state.visibleRange.minPrice
      },
      cursor: this.state.dragState.cursor,
      velocityHistory: [],
      lastDragTime: currentTime,
      startTime: currentTime,
      yAxisDragConfig: previousYAxisConfig, // 保留Y轴配置
      yAxisAccumulatedOffset: 0 // 重置累计偏移
    };

    // 兼容旧的拖动状态
    this.state.isDragging = true;
    this.state.dragStartPosition = { ...point };
    
    // 应用拖动视觉反馈
    this.applyDragVisualFeedback();
    
    // 更新光标
    this.updateCursor(dragType);
    
    // 触发拖动开始事件
    this.emitEvent('dragstart', dragType, point);
    
    this.emitEvent('mousedown', event);
  }

  private handleMouseUp(event: MouseEvent): void {
    const dragType = this.state.dragState.dragType;
    const wasDragging = this.state.dragState.isDragging;
    
    if (wasDragging && dragType !== DragType.NONE) {
      // 获取拖动结束时的平均速度
      const averageVelocity = this.getAverageVelocity();
      
      // 如果速度足够大，启动惯性动画
      const velocityMagnitude = Math.sqrt(averageVelocity.vx * averageVelocity.vx + averageVelocity.vy * averageVelocity.vy);
      if (velocityMagnitude > this.state.momentumConfig.minVelocity) {
        this.startMomentumAnimation(averageVelocity);
      } else {
        // 同步当前偏移到基础状态
        this.syncOffsetToBaseState();
      }
    }
    
    // 重置拖动状态
    this.state.dragState.isDragging = false;
    this.state.dragState.dragType = DragType.NONE;
    this.state.dragState.startPoint = null;
    this.state.dragState.currentPoint = null;
    this.state.dragState.startDataRange = null;
    this.state.dragState.startPriceRange = null;
    this.state.dragState.velocityHistory = [];

    // 兼容旧的状态
    this.state.isDragging = false;
    this.state.dragStartPosition = null;
    
    // 移除拖动视觉反馈
    this.removeDragVisualFeedback();
    
    // 重置渲染质量为最高
    this.state.renderQuality = 'high';
    
    // 检测当前区域并更新光标
    const rect = this.canvas.getBoundingClientRect();
    const point: Point = { 
      x: event.clientX - rect.left, 
      y: event.clientY - rect.top 
    };
    const newDragType = this.getDragType(point);
    this.updateCursor(newDragType);
    
    // 触发拖动结束事件
    if (dragType !== DragType.NONE) {
      this.emitEvent('dragend', dragType);
    }
    
    this.emitEvent('mouseup', event);
  }

  private handleMouseLeave(event: MouseEvent): void {
    this.state.crosshairState.visible = false;
    
    // 重置拖动状态
    this.state.dragState.isDragging = false;
    this.state.dragState.dragType = DragType.NONE;
    this.state.dragState.startPoint = null;
    this.state.dragState.currentPoint = null;
    this.state.dragState.startDataRange = null;
    this.state.dragState.startPriceRange = null;
    
    // 兼容旧状态
    this.state.isDragging = false;
    this.state.dragStartPosition = null;
    
    this.canvas.style.cursor = 'default';
    this.render();
    this.emitEvent('mouseleave', event);
  }

  private handleWheel(event: WheelEvent): void {
    event.preventDefault();
    
    const zoomDelta = event.deltaY > 0 ? -0.1 : 0.1;
    const newScale = this.state.zoomState.currentScale + zoomDelta;
    
    this.zoom(newScale);
    this.emitEvent('wheel', event);
  }

  private handleClick(event: MouseEvent): void {
    this.emitEvent('click', event, this.state.crosshairState);
  }

  private handleDoubleClick(event: MouseEvent): void {
    this.resetView();
    this.emitEvent('dblclick', event);
  }

  /**
   * 检查点是否在指定区域内
   */
  private isPointInArea(point: Point, area: DrawArea): boolean {
    return point.x >= area.x && 
           point.x <= area.x + area.width && 
           point.y >= area.y && 
           point.y <= area.y + area.height;
  }

  private handleContextMenu(event: MouseEvent): void {
    event.preventDefault();
    
    // 如果右击菜单未启用，直接返回
    if (!this.config.contextMenu.enabled) {
      return;
    }
    
    const rect = this.canvas.getBoundingClientRect();
    const point: Point = { 
      x: event.clientX - rect.left, 
      y: event.clientY - rect.top 
    };
    
    // 计算对应的数据索引和K线数据
    let dataIndex = -1;
    let candleData: KLineData | null = null;
    
    // 检查是否在主图区域内
    if (this.isPointInArea(point, this.mainArea)) {
      const { startIndex } = this.state.visibleRange;
      const candleWidth = this.getCandleWidth() + this.config.candleSpacing;
      const relativeX = point.x - this.mainArea.x;
      const candleIndex = Math.floor(relativeX / candleWidth);
      
      dataIndex = startIndex + candleIndex;
      if (dataIndex >= 0 && dataIndex < this.data.length) {
        candleData = this.data[dataIndex];
      }
    }
    
    // 构建上下文信息
    const context: ContextMenuContext = {
      mousePosition: point,
      dataIndex,
      candleData,
      chart: this
    };
    
    // 触发contextmenu事件，传递完整的上下文信息
    this.emitEvent('contextmenu', event, context);
  }

  private handleKeyDown(event: KeyboardEvent): void {
    switch (event.key) {
      case 'ArrowLeft':
        event.preventDefault();
        this.move(-1);
        break;
      case 'ArrowRight':
        event.preventDefault();
        this.move(1);
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.zoom(this.state.zoomState.currentScale + 0.1);
        break;
      case 'ArrowDown':
        event.preventDefault();
        this.zoom(this.state.zoomState.currentScale - 0.1);
        break;
      case 'Home':
        event.preventDefault();
        this.state.visibleRange.startIndex = 0;
        this.render({ recalculateRange: true });
        break;
      case 'End':
        event.preventDefault();
        this.resetView();
        break;
    }
  }

  /**
   * 更新十字线
   */
  private updateCrosshair(position: Point): void {
    if (!CoordinateUtils.isPointInArea(position, this.mainArea)) {
      this.state.crosshairState.visible = false;
      this.render();
      return;
    }

    const dataIndex = CoordinateUtils.xToIndex(
      position.x,
      this.state.visibleRange.startIndex,
      this.getCandleWidth(),
      this.config.candleSpacing,
      this.mainArea
    );

    if (dataIndex >= 0 && dataIndex < this.data.length) {
      const candle = this.data[dataIndex];
      const { minPrice, maxPrice } = this.state.visibleRange;
      const price = CoordinateUtils.yToPrice(position.y, minPrice, maxPrice, this.mainArea);

      // 计算吸附后的X坐标（蜡烛中心位置）
      const snappedX = CoordinateUtils.indexToX(
        dataIndex,
        this.state.visibleRange.startIndex,
        this.getCandleWidth(),
        this.config.candleSpacing,
        this.mainArea
      );

      // 创建吸附后的位置
      const snappedPosition: Point = {
        x: snappedX,
        y: position.y
      };

      this.state.crosshairState = {
        visible: true,
        mousePosition: snappedPosition, // 使用吸附后的位置
        dataIndex,
        data: candle,
        price,
        time: candle.timestamp
      };

      this.render();
    }
  }

  /**
   * 发射事件
   */
  private emitEvent(type: ChartEventType, event: MouseEvent, chartInfo?: CrosshairInfo | ContextMenuContext): void {
    const handlers = this.eventHandlers.get(type);
    if (handlers) {
      handlers.forEach(handler => handler(event, chartInfo));
    }
  }

  /**
   * 添加事件监听器
   */
  addEventListener(type: ChartEventType, handler: ChartEventHandler): void {
    if (!this.eventHandlers.has(type)) {
      this.eventHandlers.set(type, []);
    }
    this.eventHandlers.get(type)!.push(handler);
  }

  /**
   * 移除事件监听器
   */
  removeEventListener(type: ChartEventType, handler: ChartEventHandler): void {
    const handlers = this.eventHandlers.get(type);
    if (handlers) {
      const index = handlers.indexOf(handler);
      if (index > -1) {
        handlers.splice(index, 1);
      }
    }
  }

  /**
   * 销毁图表
   */
  destroy(): void {
    // 停止惯性动画
    this.stopAnimation();
    
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = null;
    }

    // 清理资源
    this.cleanup();

    // 清理事件监听器
    this.eventHandlers.clear();

    // 清空画布
    this.ctx.clearRect(0, 0, this.config.width, this.config.height);
  }

  /**
   * 数据缓存管理和清理
   */
  private cleanupDataCache(): void {
    // 实现数据回收逻辑
    const { startIndex, endIndex } = this.state.visibleRange;
    const bufferSize = Math.floor(this.getVisibleCandleCount() * 0.5); // 50% 缓冲区
    
    // 计算需要保留的数据范围
    const keepStartIndex = Math.max(0, startIndex - bufferSize);
    const keepEndIndex = Math.min(this.data.length - 1, endIndex + bufferSize);
    
    // 这里可以添加数据缓存清理逻辑
    // 例如清理不在可视范围内的预计算数据、图形对象等
  }

  /**
   * 渐进加载大量数据
   */
  private loadDataProgressively(newData: KLineData[]): void {
    const batchSize = 100; // 每批次处理100个数据点
    let currentIndex = 0;
    
    const processBatch = () => {
      const endIndex = Math.min(currentIndex + batchSize, newData.length);
      const batch = newData.slice(currentIndex, endIndex);
      
      // 处理当前批次的数据
      this.processBatchData(batch);
      
      currentIndex = endIndex;
      
      if (currentIndex < newData.length) {
        // 使用 requestIdleCallback 在浏览器空闲时处理下一批次
        if ((window as any).requestIdleCallback) {
          (window as any).requestIdleCallback(processBatch);
        } else {
          // 降级到 setTimeout
          setTimeout(processBatch, 16);
        }
      } else {
        // 数据加载完成，触发完成事件
        this.emitEvent('dataLoadComplete', { totalItems: newData.length });
      }
    };
    
    processBatch();
  }

  /**
   * 处理批次数据
   */
  private processBatchData(batch: KLineData[]): void {
    // 验证和处理数据
    const validData = batch.filter(item => 
      item && 
      typeof item.open === 'number' && 
      typeof item.high === 'number' && 
      typeof item.low === 'number' && 
      typeof item.close === 'number' &&
      typeof item.volume === 'number' &&
      typeof item.timestamp === 'number'
    );
    
    // 添加到主数据数组
    this.data.push(...validData);
    
    // 触发增量更新
    this.emitEvent('dataUpdated', { 
      newItems: validData.length,
      totalItems: this.data.length 
    });
  }

  /**
   * 清理资源（在组件销毁时调用）
   */
  public cleanup(): void {
    // 停止所有动画
    this.stopAnimation();
    
    // 清理画布
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    // 清空数据
    this.data = [];
    
    // 重置状态
    this.state = this.createInitialState();
  }

  /**
   * 处理Y轴专用拖动逻辑（支持缩放和平移）
   */
  private processYAxisDrag(rawDeltaY: number, currentPoint: Point): number {
    const dragConfig = this.state.dragState.yAxisDragConfig;
    
    // 判断拖动模式：根据拖动位置决定是缩放还是平移
    const yAxisMode = this.determineYAxisDragMode(currentPoint);
    
    // 累计偏移量用于连续拖动
    this.state.dragState.yAxisAccumulatedOffset += rawDeltaY;
    
    let processedDeltaY = 0;
    
    switch (yAxisMode) {
      case YAxisDragMode.ZOOM:
        processedDeltaY = this.handleYAxisZoom(rawDeltaY);
        break;
      case YAxisDragMode.PAN:
        processedDeltaY = this.handleYAxisPan(rawDeltaY);
        break;
    }
    
    return processedDeltaY;
  }

  /**
   * 确定Y轴拖动模式（基于拖动位置和手势）
   */
  private determineYAxisDragMode(point: Point): YAxisDragMode {
    // 检查键盘修饰符（如果有的话）
    const dragConfig = this.state.dragState.yAxisDragConfig;
    
    // 基于拖动位置的模式识别
    const chartCenter = this.mainArea.y + this.mainArea.height / 2;
    const distanceFromCenter = Math.abs(point.y - chartCenter);
    const centerZoneRatio = 0.6; // 中央60%区域用于平移
    const zoneThreshold = this.mainArea.height * (1 - centerZoneRatio) / 2;
    
    // 基础模式判断：中央区域平移，边缘区域缩放
    let baseMode = distanceFromCenter > zoneThreshold ? YAxisDragMode.ZOOM : YAxisDragMode.PAN;
    
    // 检查拖动速度和距离，快速拖动倾向于平移
    const dragVelocity = this.calculateCurrentDragVelocity();
    const fastDragThreshold = 300; // 像素/秒
    
    if (dragVelocity > fastDragThreshold) {
      baseMode = YAxisDragMode.PAN;
    }
    
    // 检查拖动持续时间，长按倾向于缩放
    const dragDuration = performance.now() - this.state.dragState.startTime;
    const longPressDuration = 200; // 毫秒
    
    if (dragDuration > longPressDuration && distanceFromCenter > zoneThreshold * 0.5) {
      baseMode = YAxisDragMode.ZOOM;
    }
    
    return baseMode;
  }

  /**
   * 计算当前拖动速度
   */
  private calculateCurrentDragVelocity(): number {
    const velocityHistory = this.state.dragState.velocityHistory;
    if (velocityHistory.length === 0) return 0;
    
    // 使用最近几个速度点的平均值
    const recentCount = Math.min(3, velocityHistory.length);
    const recentVelocities = velocityHistory.slice(-recentCount);
    
    const totalVelocity = recentVelocities.reduce((sum, v) => sum + Math.abs(v.vy), 0);
    return totalVelocity / recentCount;
  }

  /**
   * 处理Y轴缩放拖动
   */
  private handleYAxisZoom(deltaY: number): number {
    const dragConfig = this.state.dragState.yAxisDragConfig;
    const currentPriceRange = this.state.visibleRange.maxPrice - this.state.visibleRange.minPrice;
    
    // 计算缩放因子（正deltaY = 向上拖 = 放大视图 = 缩小价格范围）
    // 注意：实际拖动时，向上是负deltaY，所以需要反转
    const zoomFactor = 1 - (deltaY * dragConfig.zoomSensitivity);
    const newPriceRange = currentPriceRange * zoomFactor;
    
    // 获取全部数据的价格范围用于限制
    const fullDataRange = this.calculateFullDataPriceRange();
    const minAllowedRange = fullDataRange.range * dragConfig.minRangeRatio;
    const maxAllowedRange = fullDataRange.range * dragConfig.maxRangeRatio;
    
    // 限制缩放范围
    const clampedNewRange = Math.max(minAllowedRange, Math.min(maxAllowedRange, newPriceRange));
    
    // 计算价格范围的中心点
    const centerPrice = (this.state.visibleRange.minPrice + this.state.visibleRange.maxPrice) / 2;
    
    // 应用新的价格范围，保持中心点不变
    const halfRange = clampedNewRange / 2;
    this.state.visibleRange.minPrice = centerPrice - halfRange;
    this.state.visibleRange.maxPrice = centerPrice + halfRange;
    
    // 显示实时范围提示
    if (dragConfig.showRangeTip) {
      this.showPriceRangeTip(clampedNewRange, fullDataRange.range);
    }
    
    // 触发渲染
    this.renderInternal({ recalculateRange: false });
    
    // 返回0，因为我们直接修改了价格范围
    return 0;
  }

  /**
   * 处理Y轴平移拖动
   */
  private handleYAxisPan(deltaY: number): number {
    const dragConfig = this.state.dragState.yAxisDragConfig;
    const currentPriceRange = this.state.visibleRange.maxPrice - this.state.visibleRange.minPrice;
    
    // 计算平移距离（负deltaY = 向上拖 = 显示更低价格）
    // 注意：Y轴是反向的，向上拖动deltaY是负的
    const panDistance = -(deltaY * dragConfig.panSensitivity * currentPriceRange) / this.mainArea.height;
    
    // 直接应用平移
    this.state.visibleRange.minPrice += panDistance;
    this.state.visibleRange.maxPrice += panDistance;
    
    // 显示实时价格提示
    if (dragConfig.showRangeTip) {
      this.showPricePanTip(this.state.visibleRange.minPrice, this.state.visibleRange.maxPrice);
    }
    
    // 触发渲染
    this.renderInternal({ recalculateRange: false });
    
    // 返回0，因为我们直接修改了价格范围
    return 0;
  }

  /**
   * 计算全部数据的价格范围
   */
  private calculateFullDataPriceRange(): PriceRange {
    if (!this.data || this.data.length === 0) {
      return { min: 0, max: 1, range: 1 };
    }
    
    let min = Infinity;
    let max = -Infinity;
    
    this.data.forEach(candle => {
      min = Math.min(min, candle.low);
      max = Math.max(max, candle.high);
    });
    
    return {
      min,
      max,
      range: max - min
    };
  }

  /**
   * 显示价格范围缩放提示
   */
  private showPriceRangeTip(currentRange: number, fullRange: number): void {
    const zoomRatio = (fullRange / currentRange).toFixed(1);
    const rangeInfo = `范围: ${FormatUtils.formatPrice(currentRange, 2)} (${zoomRatio}x)`;
    
    // 这里可以触发事件给UI层显示提示
    this.emitEvent('yAxisRangeChanged', {
      type: 'zoom',
      range: currentRange,
      zoomRatio: parseFloat(zoomRatio),
      info: rangeInfo
    });
  }

  /**
   * 显示价格平移提示
   */
  private showPricePanTip(minPrice: number, maxPrice: number): void {
    const rangeInfo = `${FormatUtils.formatPrice(minPrice, 2)} - ${FormatUtils.formatPrice(maxPrice, 2)}`;
    
    // 触发事件给UI层显示提示
    this.emitEvent('yAxisRangeChanged', {
      type: 'pan',
      minPrice,
      maxPrice,
      info: rangeInfo
    });
  }

  /**
   * 绘制Y轴价格范围实时提示
   */
  private drawYAxisRangeTip(): void {
    if (!this.state.dragState.yAxisDragConfig.showRangeTip) return;
    
    const currentPoint = this.state.dragState.currentPoint;
    if (!currentPoint) return;
    
    const mode = this.determineYAxisDragMode(currentPoint);
    const { minPrice, maxPrice } = this.state.visibleRange;
    const range = maxPrice - minPrice;
    
    // 准备显示的信息
    let tipText = '';
    let tipSubText = '';
    
    if (mode === YAxisDragMode.ZOOM) {
      const fullDataRange = this.calculateFullDataPriceRange();
      const zoomRatio = (fullDataRange.range / range).toFixed(1);
      tipText = `缩放: ${zoomRatio}x`;
      tipSubText = `范围: ${FormatUtils.formatPrice(range, 2)}`;
    } else {
      tipText = `价格区间`;
      tipSubText = `${FormatUtils.formatPrice(minPrice, 2)} - ${FormatUtils.formatPrice(maxPrice, 2)}`;
    }
    
    // 绘制提示背景
    const tipWidth = 180;
    const tipHeight = 60;
    const tipX = this.config.width - tipWidth - 20;
    const tipY = 20;
    
    // 半透明背景
    this.ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
    this.ctx.fillRect(tipX, tipY, tipWidth, tipHeight);
    
    // 边框
    this.ctx.strokeStyle = mode === YAxisDragMode.ZOOM ? '#ff9800' : '#2196f3';
    this.ctx.lineWidth = 2;
    this.ctx.strokeRect(tipX, tipY, tipWidth, tipHeight);
    
    // 绘制文本
    this.ctx.fillStyle = '#ffffff';
    this.ctx.font = 'bold 14px Arial, sans-serif';
    this.ctx.textAlign = 'center';
    this.ctx.textBaseline = 'middle';
    
    // 主标题
    this.ctx.fillText(tipText, tipX + tipWidth / 2, tipY + 20);
    
    // 副标题
    this.ctx.font = '12px Arial, sans-serif';
    this.ctx.fillStyle = '#cccccc';
    this.ctx.fillText(tipSubText, tipX + tipWidth / 2, tipY + 40);
    
    // 模式指示器
    const indicatorSize = 8;
    const indicatorX = tipX + 10;
    const indicatorY = tipY + 10;
    
    if (mode === YAxisDragMode.ZOOM) {
      // 绘制缩放图标
      this.ctx.fillStyle = '#ff9800';
      this.ctx.fillRect(indicatorX, indicatorY, indicatorSize, indicatorSize);
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 1;
      this.ctx.strokeRect(indicatorX + 2, indicatorY + 2, indicatorSize - 4, indicatorSize - 4);
    } else {
      // 绘制平移图标
      this.ctx.fillStyle = '#2196f3';
      this.ctx.beginPath();
      this.ctx.arc(indicatorX + indicatorSize / 2, indicatorY + indicatorSize / 2, indicatorSize / 2, 0, 2 * Math.PI);
      this.ctx.fill();
      
      // 箭头
      this.ctx.strokeStyle = '#fff';
      this.ctx.lineWidth = 2;
      this.ctx.beginPath();
      this.ctx.moveTo(indicatorX + 2, indicatorY + indicatorSize / 2);
      this.ctx.lineTo(indicatorX + indicatorSize - 2, indicatorY + indicatorSize / 2);
      this.ctx.moveTo(indicatorX + indicatorSize / 2, indicatorY + 2);
      this.ctx.lineTo(indicatorX + indicatorSize / 2, indicatorY + indicatorSize - 2);
      this.ctx.stroke();
    }
  }

  // Y轴拖动控制的公共接口
  
  /**
   * 设置Y轴拖动配置
   */
  public setYAxisDragConfig(config: Partial<YAxisDragConfig>): void {
    this.state.dragState.yAxisDragConfig = {
      ...this.state.dragState.yAxisDragConfig,
      ...config
    };
    
    // 同时更新配置中的Y轴拖动设置
    this.config.yAxisDrag = {
      ...this.config.yAxisDrag,
      ...config
    };
  }

  /**
   * 获取当前Y轴拖动模式
   */
  public getYAxisDragMode(): YAxisDragMode {
    return this.state.dragState.yAxisDragConfig.mode;
  }

  /**
   * 手动设置Y轴拖动模式
   */
  public setYAxisDragMode(mode: YAxisDragMode): void {
    this.state.dragState.yAxisDragConfig.mode = mode;
    this.config.yAxisDrag.mode = mode;
    
    // 如果正在拖动，立即更新光标
    if (this.state.dragState.isDragging && this.state.dragState.dragType === DragType.Y_AXIS) {
      this.updateCursor(DragType.Y_AXIS);
    }
    
    // 触发模式切换事件
    this.emitEvent('yAxisModeChanged', { mode, timestamp: Date.now() });
  }

  // 键盘事件处理
  
  /**
   * 处理键盘按下事件
   */
  private handleKeyDown(event: KeyboardEvent): void {
    // Z键切换到缩放模式
    if (event.key.toLowerCase() === 'z' && !event.repeat) {
      this.setYAxisDragMode(YAxisDragMode.ZOOM);
      event.preventDefault();
    }
    
    // P键切换到平移模式
    if (event.key.toLowerCase() === 'p' && !event.repeat) {
      this.setYAxisDragMode(YAxisDragMode.PAN);
      event.preventDefault();
    }
    
    // Ctrl+R 重置价格范围到数据范围
    if (event.ctrlKey && event.key.toLowerCase() === 'r') {
      this.resetYAxisRange();
      event.preventDefault();
    }
  }

  /**
   * 处理键盘释放事件
   */
  private handleKeyUp(event: KeyboardEvent): void {
    // 可以在这里处理按键释放后的逻辑
    this.emitEvent('keyup', event);
  }

  /**
   * 重置Y轴价格范围到数据范围
   */
  private resetYAxisRange(): void {
    const fullDataRange = this.calculateFullDataPriceRange();
    const buffer = fullDataRange.range * 0.05; // 5% 缓冲区
    
    this.state.visibleRange.minPrice = fullDataRange.min - buffer;
    this.state.visibleRange.maxPrice = fullDataRange.max + buffer;
    
    // 强制重新渲染
    this.render({ fullRedraw: true });
    
    // 触发范围重置事件
    this.emitEvent('yAxisRangeReset', {
      minPrice: this.state.visibleRange.minPrice,
      maxPrice: this.state.visibleRange.maxPrice,
      fullRange: fullDataRange
    });
  }
}