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
  ExportOptions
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
    this.renderThrottled = PerformanceUtils.rafThrottle(() => this.renderInternal());
    this.resizeThrottled = PerformanceUtils.throttle((width: number, height: number) => {
      this.resizeInternal(width, height);
    }, 100);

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
    this.state.visibleRange.startIndex = Math.max(0, this.data.length - this.getVisibleCandleCount());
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
    this.renderThrottled();
  }

  private renderInternal(): void {
    if (!this.data || this.data.length === 0) {
      this.clearCanvas();
      return;
    }

    PerformanceUtils.startMeasure('render');

    // 计算可见范围
    this.calculateVisibleRange();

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

    const renderTime = PerformanceUtils.endMeasure('render');
    console.debug(`K线图渲染耗时: ${renderTime.toFixed(2)}ms`);
  }

  /**
   * 计算可见范围
   */
  private calculateVisibleRange(): void {
    const visibleCount = this.getVisibleCandleCount();
    const endIndex = Math.min(this.data.length - 1, this.state.visibleRange.startIndex + visibleCount - 1);
    
    this.state.visibleRange = DataUtils.calculateDataRange(
      this.data,
      this.state.visibleRange.startIndex,
      endIndex
    );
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
   * 获取K线宽度
   */
  private getCandleWidth(): number {
    const baseWidth = 8 * this.state.zoomState.currentScale;
    return Math.max(this.config.candleMinWidth, Math.min(this.config.candleMaxWidth, baseWidth));
  }

  // 事件处理方法
  private handleMouseMove(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.updateCrosshair({ x, y });

    if (this.state.isDragging && this.state.dragStartPosition) {
      const deltaX = x - this.state.dragStartPosition.x;
      const movePixels = deltaX;
      const candleWidth = this.getCandleWidth() + this.config.candleSpacing;
      const moveCandles = Math.floor(movePixels / candleWidth);

      if (Math.abs(moveCandles) >= 1) {
        this.move(-moveCandles);
        this.state.dragStartPosition.x = x;
      }
    }

    this.emitEvent('mousemove', event);
  }

  private handleMouseDown(event: MouseEvent): void {
    const rect = this.canvas.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    this.state.isDragging = true;
    this.state.dragStartPosition = { x, y };
    
    this.canvas.style.cursor = 'grabbing';
    this.emitEvent('mousedown', event);
  }

  private handleMouseUp(event: MouseEvent): void {
    this.state.isDragging = false;
    this.state.dragStartPosition = null;
    this.canvas.style.cursor = 'crosshair';
    this.emitEvent('mouseup', event);
  }

  private handleMouseLeave(event: MouseEvent): void {
    this.state.crosshairState.visible = false;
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