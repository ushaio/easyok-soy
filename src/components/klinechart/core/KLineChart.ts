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
  PriceRange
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
      yAxisScaleCount: 8,
      xAxisScaleCount: 6,
      candleMinWidth: 3,
      candleMaxWidth: 20,
      candleSpacing: 2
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
        cursor: 'default'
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
   * 检测鼠标位置属于哪个区域
   */
  private detectMouseArea(point: Point): DragType {
    const xAxisHeight = 40; // X轴区域高度
    const yAxisWidth = 60;  // Y轴区域宽度
    
    // X轴区域检测 - 扩大检测范围
    if (point.x >= this.config.paddingLeft && 
        point.x <= this.config.width - this.config.paddingRight &&
        point.y >= this.config.height - this.config.paddingBottom && 
        point.y <= this.config.height) {
      return DragType.X_AXIS;
    }

    // Y轴区域检测 - 扩大检测范围  
    if (point.x >= 0 && 
        point.x <= this.config.paddingLeft &&
        point.y >= this.config.paddingTop &&
        point.y <= this.config.height - this.config.paddingBottom) {
      return DragType.Y_AXIS;
    }

    // 右侧Y轴区域检测 - 增加右侧Y轴拖动支持
    if (point.x >= this.config.width - this.config.paddingRight && 
        point.x <= this.config.width &&
        point.y >= this.config.paddingTop &&
        point.y <= this.config.height - this.config.paddingBottom) {
      return DragType.Y_AXIS;
    }

    // 图表主区域检测
    if (point.x >= this.config.paddingLeft && 
        point.x <= this.config.width - this.config.paddingRight &&
        point.y >= this.config.paddingTop &&
        point.y <= this.config.height - this.config.paddingBottom) {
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
      case DragType.X_AXIS:
        cursor = 'ew-resize';
        break;
      case DragType.Y_AXIS:
        cursor = 'ns-resize';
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
   * 设置配置
   */
  setConfig(config: Partial<ChartConfig>): void {
    this.config = { ...this.config, ...config };
    this.calculateDrawAreas();
    this.render({ fullRedraw: true });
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

    // 垂直线
    this.ctx.beginPath();
    this.ctx.moveTo(mousePosition.x, this.mainArea.y);
    this.ctx.lineTo(mousePosition.x, this.mainArea.y + this.mainArea.height);
    this.ctx.stroke();

    // 水平线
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

    // 时间标签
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

  // 事件处理方法
  private handleMouseMove(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const point: Point = { 
      x: event.clientX - rect.left, 
      y: event.clientY - rect.top 
    };

    // 如果没有拖动，检测区域并更新光标
    if (!this.state.dragState.isDragging) {
      const dragType = this.detectMouseArea(point);
      this.updateCursor(dragType);
      this.updateCrosshair(point);
    } else {
      // 直接处理拖动逻辑，不使用节流
      this.handleDragging(point);
    }

    this.emitEvent('mousemove', event);
  }

  /**
   * 处理拖动逻辑
   */
  private handleDragging(currentPoint: Point): void {
    if (!this.state.dragState.startPoint) return;

    // 更新当前点
    this.state.dragState.currentPoint = { ...currentPoint };

    const deltaX = currentPoint.x - this.state.dragState.startPoint.x;
    const deltaY = currentPoint.y - this.state.dragState.startPoint.y;

    // 触发拖动进行事件
    this.emitEvent('dragging', this.state.dragState.dragType, this.state.dragState.startPoint, currentPoint);

    switch (this.state.dragState.dragType) {
      case DragType.CHART_AREA:
        this.handleChartAreaDrag(deltaX, deltaY);
        break;
      case DragType.X_AXIS:
        this.handleXAxisDrag(deltaX);
        break;
      case DragType.Y_AXIS:
        this.handleYAxisDrag(deltaY);
        break;
    }
  }

  /**
   * 处理图表区域拖动
   */
  private handleChartAreaDrag(deltaX: number, deltaY: number): void {
    // X轴拖动（水平平移）
    this.handleXAxisDrag(deltaX);
    
    // Y轴拖动（垂直平移）
    this.handleYAxisDrag(deltaY);
  }

  /**
   * 处理X轴拖动（水平平移）
   */
  private handleXAxisDrag(deltaX: number): void {
    if (!this.state.dragState.startDataRange || Math.abs(deltaX) < 1) return;

    const candleWidth = this.getCandleWidth() + this.config.candleSpacing;
    
    // 计算总的移动数量（基于起始状态）
    const totalMoveCandles = deltaX / candleWidth;

    // 降低阈值，让拖动更敏感
    if (Math.abs(totalMoveCandles) >= 0.2) {
      // 基于初始状态计算新的索引位置
      const newStartIndex = Math.max(0, 
        this.state.dragState.startDataRange.startIndex - Math.round(totalMoveCandles)
      );
      
      // 计算可见数据的数量
      const visibleCount = this.state.dragState.startDataRange.endIndex - this.state.dragState.startDataRange.startIndex + 1;
      const newEndIndex = Math.min(this.data.length - 1, newStartIndex + visibleCount - 1);

      // 确保新的索引范围有效
      if (newStartIndex >= 0 && newEndIndex < this.data.length && newStartIndex <= newEndIndex) {
        
        // 只有当索引真正改变时才更新
        if (newStartIndex !== this.state.visibleRange.startIndex || newEndIndex !== this.state.visibleRange.endIndex) {
          console.debug(`X轴拖动详情:`, {
            deltaX: deltaX.toFixed(1),
            totalMoveCandles: totalMoveCandles.toFixed(2),
            原始范围: `${this.state.dragState.startDataRange.startIndex}-${this.state.dragState.startDataRange.endIndex}`,
            当前范围: `${this.state.visibleRange.startIndex}-${this.state.visibleRange.endIndex}`,
            新范围: `${newStartIndex}-${newEndIndex}`,
            数据总数: this.data.length
          });

          // 直接更新可见范围的索引
          this.state.visibleRange.startIndex = newStartIndex;
          this.state.visibleRange.endIndex = newEndIndex;
          
          // 立即触发渲染，使用recalculateRange确保价格范围也得到更新
          this.render({ recalculateRange: true });
        }
      } else {
        console.debug(`X轴拖动边界检查失败:`, {
          newStartIndex,
          newEndIndex,
          dataLength: this.data.length,
          检查结果: {
            'newStartIndex >= 0': newStartIndex >= 0,
            'newEndIndex < this.data.length': newEndIndex < this.data.length,
            'newStartIndex <= newEndIndex': newStartIndex <= newEndIndex
          }
        });
      }
    }
  }

  /**
   * 处理Y轴拖动（垂直平移）
   */
  private handleYAxisDrag(deltaY: number): void {
    if (!this.state.dragState.startPriceRange || Math.abs(deltaY) < 5) return;

    const chartHeight = this.mainArea.height;
    const priceRange = this.state.dragState.startPriceRange.range;
    
    // 计算价格变化（注意方向：向上拖动应该增加价格）
    const priceChange = (-deltaY / chartHeight) * priceRange;
    
    // 基于起始价格范围计算新的价格范围
    const newMinPrice = this.state.dragState.startPriceRange.min + priceChange;
    const newMaxPrice = this.state.dragState.startPriceRange.max + priceChange;
    
    console.debug(`Y轴拖动详情:`, {
      deltaY: deltaY.toFixed(1),
      priceChange: priceChange.toFixed(2),
      原始价格范围: `${this.state.dragState.startPriceRange.min.toFixed(2)}-${this.state.dragState.startPriceRange.max.toFixed(2)}`,
      当前价格范围: `${this.state.visibleRange.minPrice.toFixed(2)}-${this.state.visibleRange.maxPrice.toFixed(2)}`,
      新价格范围: `${newMinPrice.toFixed(2)}-${newMaxPrice.toFixed(2)}`
    });
    
    // 获取当前可见数据的实际价格范围用于边界控制
    const visibleData = this.data.slice(this.state.visibleRange.startIndex, this.state.visibleRange.endIndex + 1);
    if (visibleData.length > 0) {
      const dataMin = Math.min(...visibleData.map(d => d.low));
      const dataMax = Math.max(...visibleData.map(d => d.high));
      const dataRange = dataMax - dataMin;
      const buffer = dataRange * 0.1;
      
      // 软边界控制 - 允许一定程度的超出，但限制过度拖动
      const allowedMin = dataMin - buffer * 3;
      const allowedMax = dataMax + buffer * 3;
      
      if (newMaxPrice > allowedMax || newMinPrice < allowedMin) {
        console.debug('Y轴拖动达到边界限制');
        return;
      }
    }
    
    // 更新价格范围
    this.state.visibleRange.minPrice = newMinPrice;
    this.state.visibleRange.maxPrice = newMaxPrice;
    
    // 立即重绘，不重新计算数据范围
    this.render({ recalculateRange: false });
  }

  private handleMouseDown(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const point: Point = { 
      x: event.clientX - rect.left, 
      y: event.clientY - rect.top 
    };

    // 检测鼠标点击区域
    const dragType = this.detectMouseArea(point);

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
      cursor: this.state.dragState.cursor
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
    
    // 重置拖动状态
    this.state.dragState.isDragging = false;
    this.state.dragState.dragType = DragType.NONE;
    this.state.dragState.startPoint = null;
    this.state.dragState.currentPoint = null;
    this.state.dragState.startDataRange = null;
    this.state.dragState.startPriceRange = null;

    // 兼容旧的状态
    this.state.isDragging = false;
    this.state.dragStartPosition = null;
    
    // 检测当前区域并更新光标
    const rect = this.canvas.getBoundingClientRect();
    const point: Point = { 
      x: event.clientX - rect.left, 
      y: event.clientY - rect.top 
    };
    const newDragType = this.detectMouseArea(point);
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

  private handleContextMenu(event: MouseEvent): void {
    event.preventDefault();
    this.emitEvent('contextmenu', event, this.state.crosshairState);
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

      this.state.crosshairState = {
        visible: true,
        mousePosition: position,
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
  private emitEvent(type: ChartEventType, event: MouseEvent, chartInfo?: CrosshairInfo): void {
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