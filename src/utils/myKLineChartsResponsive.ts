/**
 * K线图响应式处理工具类
 * 提取自 klinechartsource demo 页面
 */

import { debounce } from './myKLineChartsUtils';

/**
 * K线图响应式管理器
 * 负责处理图表的尺寸自适应和响应式布局
 */
export class KLineChartResponsiveManager {
  private chartInstance: any = null;
  private containerElement: HTMLElement | null = null;
  private resizeObserver: ResizeObserver | null = null;
  private windowResizeHandler: (() => void) | null = null;
  private lastWidth: number = 0;
  private lastHeight: number = 0;
  private isDestroyed: boolean = false;

  constructor(chartInstance: any, containerElement: HTMLElement) {
    this.chartInstance = chartInstance;
    this.containerElement = containerElement;
  }

  /**
   * 设置响应式监听
   */
  setup(): void {
    if (!this.chartInstance || !this.containerElement || this.isDestroyed) {
      console.warn('⚠️ 响应式管理器设置失败：图表实例或容器元素无效');
      return;
    }

    // 记录初始容器尺寸
    this.lastWidth = this.containerElement.clientWidth;
    this.lastHeight = this.containerElement.clientHeight;

    // 初始布局检查 - 确保图表有正确的初始尺寸
    if (this.lastWidth > 0 && this.lastHeight > 0) {
      console.log(`🔧 初始容器尺寸: ${this.lastWidth}x${this.lastHeight}`);
      
      // 立即进行一次resize确保布局正确
      setTimeout(() => {
        if (this.chartInstance && !this.isDestroyed) {
          this.chartInstance.resize();
          console.log('✅ 完成初始布局调整');
        }
      }, 50);
    }

    // 创建防抖的resize处理函数
    const handleResize = debounce(this.handleContainerResize.bind(this), 150);

    // 1. 监听容器大小变化（ResizeObserver）
    if (window.ResizeObserver && !this.resizeObserver) {
      this.resizeObserver = new ResizeObserver((entries) => {
        if (this.isDestroyed) return;
        
        for (const entry of entries) {
          if (entry.target === this.containerElement) {
            // 检查是否真的需要resize
            const { width, height } = entry.contentRect;
            if (width > 0 && height > 0) {
              handleResize();
            }
          }
        }
      });
      
      this.resizeObserver.observe(this.containerElement);
      console.log('✅ 已启用ResizeObserver监听容器大小变化');
    }

    // 2. 监听窗口大小变化（window resize）
    if (!this.windowResizeHandler) {
      this.windowResizeHandler = handleResize;
      window.addEventListener('resize', this.windowResizeHandler);
      console.log('✅ 已启用window resize监听');
    }
  }

  /**
   * 处理容器尺寸变化
   */
  private handleContainerResize(): void {
    if (!this.chartInstance || !this.containerElement || this.isDestroyed) {
      return;
    }

    const currentWidth = this.containerElement.clientWidth;
    const currentHeight = this.containerElement.clientHeight;

    // 只有在尺寸真正变化时才执行resize
    if (currentWidth !== this.lastWidth || currentHeight !== this.lastHeight) {
      console.log(`📏 容器尺寸变化: ${this.lastWidth}x${this.lastHeight} -> ${currentWidth}x${currentHeight}`);
      
      this.lastWidth = currentWidth;
      this.lastHeight = currentHeight;

      // 确保容器有有效尺寸再执行resize
      if (currentWidth > 0 && currentHeight > 0) {
        this.chartInstance.resize();
        console.log('✅ 图表尺寸已调整');
      }
    }
  }

  /**
   * 手动触发图表重新调整尺寸
   */
  manualResize(): void {
    if (this.chartInstance && this.containerElement && !this.isDestroyed) {
      const width = this.containerElement.clientWidth;
      const height = this.containerElement.clientHeight;
      
      if (width > 0 && height > 0) {
        console.log(`🔧 手动调整图表尺寸: ${width}x${height}`);
        this.chartInstance.resize();
        
        // 更新记录的尺寸
        this.lastWidth = width;
        this.lastHeight = height;
      }
    }
  }

  /**
   * 获取当前容器尺寸
   */
  getCurrentSize(): { width: number; height: number } {
    if (!this.containerElement) {
      return { width: 0, height: 0 };
    }
    
    return {
      width: this.containerElement.clientWidth,
      height: this.containerElement.clientHeight
    };
  }

  /**
   * 检查容器是否有有效尺寸
   */
  hasValidSize(): boolean {
    const { width, height } = this.getCurrentSize();
    return width > 0 && height > 0;
  }

  /**
   * 等待容器获得有效尺寸
   */
  waitForValidSize(timeout: number = 5000): Promise<boolean> {
    return new Promise((resolve) => {
      const startTime = Date.now();
      
      const checkSize = () => {
        if (this.isDestroyed) {
          resolve(false);
          return;
        }
        
        if (this.hasValidSize()) {
          resolve(true);
          return;
        }
        
        if (Date.now() - startTime > timeout) {
          console.warn('⚠️ 等待容器有效尺寸超时');
          resolve(false);
          return;
        }
        
        setTimeout(checkSize, 50);
      };
      
      checkSize();
    });
  }

  /**
   * 清理响应式监听
   */
  cleanup(): void {
    this.isDestroyed = true;
    
    // 清理ResizeObserver
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
      console.log('🧹 已清理ResizeObserver');
    }

    // 清理window resize监听
    if (this.windowResizeHandler) {
      window.removeEventListener('resize', this.windowResizeHandler);
      this.windowResizeHandler = null;
      console.log('🧹 已清理window resize监听');
    }

    // 清理引用
    this.chartInstance = null;
    this.containerElement = null;
  }

  /**
   * 检查是否已被销毁
   */
  isDestroyed_(): boolean {
    return this.isDestroyed;
  }
}

/**
 * 创建响应式管理器的工厂函数
 */
export const createResponsiveManager = (
  chartInstance: any, 
  containerElement: HTMLElement
): KLineChartResponsiveManager => {
  return new KLineChartResponsiveManager(chartInstance, containerElement);
};

/**
 * 等待元素可见并具有有效尺寸
 */
export const waitForElementReady = (
  element: HTMLElement,
  timeout: number = 3000
): Promise<boolean> => {
  return new Promise((resolve) => {
    const startTime = Date.now();
    
    const checkReady = () => {
      // 检查元素是否在DOM中且可见
      if (!document.contains(element)) {
        setTimeout(checkReady, 50);
        return;
      }
      
      // 检查元素是否有有效尺寸
      const rect = element.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        resolve(true);
        return;
      }
      
      // 检查超时
      if (Date.now() - startTime > timeout) {
        console.warn('⚠️ 等待元素就绪超时');
        resolve(false);
        return;
      }
      
      setTimeout(checkReady, 50);
    };
    
    checkReady();
  });
};

/**
 * 获取元素的计算样式尺寸
 */
export const getElementComputedSize = (element: HTMLElement) => {
  const computed = window.getComputedStyle(element);
  return {
    width: parseInt(computed.width, 10) || 0,
    height: parseInt(computed.height, 10) || 0,
    paddingLeft: parseInt(computed.paddingLeft, 10) || 0,
    paddingRight: parseInt(computed.paddingRight, 10) || 0,
    paddingTop: parseInt(computed.paddingTop, 10) || 0,
    paddingBottom: parseInt(computed.paddingBottom, 10) || 0,
    borderLeft: parseInt(computed.borderLeftWidth, 10) || 0,
    borderRight: parseInt(computed.borderRightWidth, 10) || 0,
    borderTop: parseInt(computed.borderTopWidth, 10) || 0,
    borderBottom: parseInt(computed.borderBottomWidth, 10) || 0
  };
};