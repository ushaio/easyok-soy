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
        startTime: 0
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
      }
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
  }

  /**
   * 检测鼠标位置是否在可拖动区域
   */
  private isInDraggableArea(point: Point): boolean {
    // 主图表区域都支持拖动
    return (
      point.x >= this.config.paddingLeft && 
      point.x <= this.config.width - this.config.paddingRight &&
      point.y >= this.config.paddingTop &&
      point.y <= this.config.height - this.config.paddingBottom
    );
  }

  /**
   * 获取拖动类型（简化为统一的图表区域拖动）
   */
  private getDragType(point: Point): DragType {
    if (this.isInDraggableArea(point)) {
      return DragType.CHART_AREA;
    }
    return DragType.NONE;
  }

  /**
   * 更新光标样式
   */
  private updateCursor(dragType: DragType): void {
    let cursor = 'default';
    
    switch (dragType) {
      case DragType.CHART_AREA:
        cursor = this.state.dragState.isDragging ? 'grabbing' : 'grab';
        break;
      default:
        cursor = 'crosshair';
        break;
    }

    this.canvas.style.cursor = cursor;
    this.state.dragState.cursor = cursor;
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
   * 绘制K线
   */
  private drawCandles(): void {
    const { startIndex, endIndex } = this.state.visibleRange;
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

      this.drawSingleCandle(candle, x, candleWidth);
    }
  }

  /**
   * 绘制单根K线
   */
  private drawSingleCandle(candle: KLineData, x: number, width: number): void {
    const { minPrice, maxPrice } = this.state.visibleRange;
    const isUp = candle.close >= candle.open;
    
    const openY = CoordinateUtils.priceToY(candle.open, minPrice, maxPrice, this.mainArea);
    const closeY = CoordinateUtils.priceToY(candle.close, minPrice, maxPrice, this.mainArea);
    const highY = CoordinateUtils.priceToY(candle.high, minPrice, maxPrice, this.mainArea);
    const lowY = CoordinateUtils.priceToY(candle.low, minPrice, maxPrice, this.mainArea);

    // 绘制影线
    this.ctx.strokeStyle = isUp ? this.styles.upBorderColor : this.styles.downBorderColor;
    this.ctx.lineWidth = 1;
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
      this.ctx.strokeStyle = isUp ? this.styles.upBorderColor : this.styles.downBorderColor;
      this.ctx.lineWidth = 1;

      const rectX = x - width / 2;
      this.ctx.fillRect(rectX, rectY, width, rectHeight);
      this.ctx.strokeRect(rectX, rectY, width, rectHeight);
    }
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
   * 绘制时间标签
   */
  private drawTimeLabels(): void {
    const { startIndex, endIndex } = this.state.visibleRange;
    const timeStep = Math.max(1, Math.floor((endIndex - startIndex) / this.config.xAxisScaleCount));

    this.ctx.textAlign = 'center';

    for (let i = startIndex; i <= endIndex; i += timeStep) {
      if (i >= this.data.length) break;

      const candle = this.data[i];
      const x = CoordinateUtils.indexToX(
        i,
        startIndex,
        this.getCandleWidth(),
        this.config.candleSpacing,
        this.mainArea
      );

      const timeText = FormatUtils.formatTime(candle.timestamp, 'time');
      const y = this.mainArea.y + this.mainArea.height + 15;

      this.ctx.fillText(timeText, x, y);
    }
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
   * 绘制图表区域拖动指示器
   */
  private drawChartAreaDragIndicator(start: Point, current: Point): void {
    // 绘制拖动路径箭头
    const deltaX = current.x - start.x;
    const deltaY = current.y - start.y;
    
    if (Math.abs(deltaX) > 10 || Math.abs(deltaY) > 10) {
      this.ctx.beginPath();
      this.ctx.moveTo(start.x, start.y);
      this.ctx.lineTo(current.x, current.y);
      this.ctx.stroke();

      // 绘制箭头头部
      const angle = Math.atan2(deltaY, deltaX);
      const arrowLength = 10;
      
      this.ctx.beginPath();
      this.ctx.moveTo(current.x, current.y);
      this.ctx.lineTo(
        current.x - arrowLength * Math.cos(angle - Math.PI / 6),
        current.y - arrowLength * Math.sin(angle - Math.PI / 6)
      );
      this.ctx.moveTo(current.x, current.y);
      this.ctx.lineTo(
        current.x - arrowLength * Math.cos(angle + Math.PI / 6),
        current.y - arrowLength * Math.sin(angle + Math.PI / 6)
      );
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
   * 基于偏移量更新可见范围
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
    
    // 重新计算基于新数据范围的价格范围
    this.recalculatePriceRangeFromData();
    
    // Y轴偏移转换为价格范围偏移
    this.updatePriceRangeFromYOffset(continuousRender.yOffset);
  }

  /**
   * 基于Y偏移更新价格范围
   */
  private updatePriceRangeFromYOffset(yOffset: number): void {
    const basePriceRange = this.state.continuousRender.basePriceRange;
    const chartHeight = this.mainArea.height;
    
    if (chartHeight === 0 || basePriceRange.range === 0) return;
    
    // 计算价格偏移（正偏移显示高价格，负偏移显示低价格）
    const priceOffset = (yOffset / chartHeight) * basePriceRange.range;
    
    this.state.visibleRange.minPrice = basePriceRange.min + priceOffset;
    this.state.visibleRange.maxPrice = basePriceRange.max + priceOffset;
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
   * 应用边界约束
   */
  private applyBoundaryConstraints(xOffset: number, yOffset: number): { constrainedX: number; constrainedY: number } {
    const candleWidth = this.getCandleWidth() + this.config.candleSpacing;
    
    // X轴边界：正偏移显示历史数据，负偏移显示新数据
    const maxXOffset = (this.data.length - this.getVisibleCandleCount()) * candleWidth; // 最历史数据边界
    const minXOffset = 0; // 最新数据边界

    // X轴边界处理
    let constrainedX = xOffset;
    if (xOffset > maxXOffset) {
      constrainedX = maxXOffset + (xOffset - maxXOffset) * this.state.momentumConfig.bounceStrength;
    } else if (xOffset < minXOffset) {
      constrainedX = minXOffset + (xOffset - minXOffset) * this.state.momentumConfig.bounceStrength;
    }

    // Y轴边界处理（允许适度超出）
    let constrainedY = yOffset;
    const maxYOffset = this.mainArea.height * 0.5; // 允许向上超出50%高度
    const minYOffset = -this.mainArea.height * 0.5; // 允许向下超出50%高度
    
    if (yOffset > maxYOffset) {
      constrainedY = maxYOffset + (yOffset - maxYOffset) * this.state.momentumConfig.bounceStrength;
    } else if (yOffset < minYOffset) {
      constrainedY = minYOffset + (yOffset - minYOffset) * this.state.momentumConfig.bounceStrength;
    }

    return { constrainedX, constrainedY };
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
   * 同步偏移量到基础状态
   */
  private syncOffsetToBaseState(): void {
    const continuousRender = this.state.continuousRender;
    
    // 重新计算基于当前数据范围的价格范围
    this.recalculatePriceRangeFromData();
    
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
  }

  // 事件处理方法
  private handleMouseMove(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const point: Point = { 
      x: event.clientX - rect.left, 
      y: event.clientY - rect.top 
    };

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
   * 处理连续拖动（新的流畅拖动逻辑）
   */
  private handleContinuousDrag(currentPoint: Point): void {
    if (!this.state.dragState.startPoint) return;

    const currentTime = performance.now();
    
    // 更新当前点
    this.state.dragState.currentPoint = { ...currentPoint };

    // 计算拖动偏移量（修正方向以符合用户直觉）
    const deltaX = currentPoint.x - this.state.dragState.startPoint.x; // X方向：右拖显示新数据
    const deltaY = -(currentPoint.y - this.state.dragState.startPoint.y); // Y方向：下拖显示高价格

    // 计算和更新速度
    const velocity = this.calculateVelocity(currentPoint, currentTime);
    this.updateVelocityHistory(velocity);
    this.state.dragState.lastDragTime = currentTime;

    // 立即应用连续偏移渲染
    this.renderWithOffset(deltaX, deltaY);

    // 触发拖动进行事件
    this.emitEvent('dragging', this.state.dragState.dragType, this.state.dragState.startPoint, currentPoint);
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

    // 同步当前状态到基础状态（为新的拖动做准备）
    this.syncOffsetToBaseState();

    // 初始化拖动状态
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
      startTime: currentTime
    };

    // 兼容旧的拖动状态
    this.state.isDragging = true;
    this.state.dragStartPosition = { ...point };
    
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

    // 清理事件监听器
    this.eventHandlers.clear();

    // 清空画布
    this.ctx.clearRect(0, 0, this.config.width, this.config.height);
  }
}