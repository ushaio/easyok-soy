/**
 * K线图智能分页加载器
 * 提取自 klinechartsource demo 页面
 */

/**
 * 智能分页加载器类（带预加载功能）
 */
export class SmartPaginationLoader {
  private allData: any[] = []            // 完整数据集
  private loadedData: any[] = []         // 已加载到图表的数据
  private currentStartIndex = 0          // 当前加载的起始索引
  private currentEndIndex = 0            // 当前加载的结束索引
  private loadingType: string | null = null  // 当前正在加载的类型
  private chartInstance: any = null      // 图表实例引用
  private lastRequestTime = 0            // 上次请求时间戳
  private pendingRequest: any = null     // 待处理的请求
  private preloadedForward: any[] = []   // 预加载的历史数据
  private preloadedBackward: any[] = []  // 预加载的最新数据

  // 分页参数配置
  private readonly INIT_LOAD_SIZE = 200       // 初始加载条数
  private readonly FORWARD_LOAD_SIZE = 100    // 向前加载条数（历史数据）
  private readonly BACKWARD_LOAD_SIZE = 50    // 向后加载条数（最新数据）
  private readonly PRELOAD_THRESHOLD = 20     // 预加载阈值
  private readonly REQUEST_DEBOUNCE = 100     // 请求防抖时间(ms)

  constructor(chartInstance: any) {
    this.chartInstance = chartInstance;
  }

  /**
   * 初始化数据源
   */
  async initialize(period: string = '1d'): Promise<boolean> {
    try {
      console.log(`📊 初始化智能分页加载器，周期: ${period}`);

      // 根据周期选择数据源
      this.allData = await this.loadDataByPeriod(period);
      
      if (!this.allData || this.allData.length === 0) {
        console.warn('⚠️ 数据源为空，使用测试数据');
        this.allData = this.generateTestData();
      }

      // 数据排序确保时间顺序
      this.allData.sort((a, b) => a.timestamp - b.timestamp);

      console.log(`✅ 数据源初始化成功，总数据量: ${this.allData.length}`);
      
      // 执行初始加载
      this.performInitialLoad();
      
      return true;
    } catch (error) {
      console.error('❌ 数据源初始化失败:', error);
      return false;
    }
  }

  /**
   * 根据周期加载对应数据
   */
  private async loadDataByPeriod(period: string): Promise<any[]> {
    let dataUrl = '/src/views/demo/klinechartsource/klinedata.json'; // 默认日线数据
    
    // 根据周期选择不同的数据文件
    switch (period) {
      case '1m':
        dataUrl = '/src/views/demo/klinechartsource/klinedata-1min.json';
        break;
      default:
        dataUrl = '/src/views/demo/klinechartsource/klinedata.json';
        break;
    }

    try {
      console.log(`📡 加载数据文件: ${dataUrl}`);
      const response = await fetch(dataUrl);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      const data = await response.json();
      console.log(`✅ 数据文件加载成功，数据量: ${data.length}`);
      return data;
    } catch (error) {
      console.warn(`⚠️ 加载数据文件失败: ${error}`);
      return [];
    }
  }

  /**
   * 生成测试数据（回退方案）
   */
  private generateTestData(): any[] {
    const data = [];
    const startTime = Date.now() - 100 * 24 * 60 * 60 * 1000; // 100天前开始
    let price = 50000;

    for (let i = 0; i < 100; i++) {
      const timestamp = startTime + i * 24 * 60 * 60 * 1000;

      const change = (Math.random() - 0.5) * 2000;
      price += change;

      const open = price;
      const high = open + Math.random() * 1000;
      const low = open - Math.random() * 1000;
      const close = low + Math.random() * (high - low);
      const volume = Math.floor(Math.random() * 10000000) + 1000000;

      data.push({
        timestamp,
        open: parseFloat(open.toFixed(2)),
        high: parseFloat(high.toFixed(2)),
        low: parseFloat(low.toFixed(2)),
        close: parseFloat(close.toFixed(2)),
        volume
      });

      price = close;
    }

    console.log('🔄 生成测试数据完成');
    return data;
  }

  /**
   * 执行初始数据加载
   */
  private performInitialLoad(): void {
    const totalCount = this.allData.length;
    const loadSize = Math.min(this.INIT_LOAD_SIZE, totalCount);

    // 从最新数据开始加载
    this.currentStartIndex = Math.max(0, totalCount - loadSize);
    this.currentEndIndex = totalCount;

    this.loadedData = this.allData.slice(this.currentStartIndex, this.currentEndIndex);

    console.log(`✅ 初始加载完成: ${this.loadedData.length}条数据`);
  }

  /**
   * 向前加载更多数据（历史数据）
   */
  async loadForward(startIdx?: number, count?: number): Promise<{ data: any[]; hasMore: boolean }> {
    const currentTime = Date.now();
    
    // 防抖处理
    if (currentTime - this.lastRequestTime < this.REQUEST_DEBOUNCE) {
      if (this.pendingRequest) {
        return this.pendingRequest;
      }
    }
    
    this.lastRequestTime = currentTime;
    this.loadingType = 'forward';

    console.log('📈 开始向前加载历史数据...');

    let newStartIndex = this.currentStartIndex;
    let historyData: any[] = [];

    if (this.currentStartIndex > 0) {
      const loadSize = Math.min(this.FORWARD_LOAD_SIZE, this.currentStartIndex);
      newStartIndex = this.currentStartIndex - loadSize;
      historyData = this.allData.slice(newStartIndex, this.currentStartIndex);
      console.log(`📊 加载${historyData.length}条历史数据`);
    }

    // 更新索引
    this.currentStartIndex = newStartIndex;
    this.loadedData = [...historyData, ...this.loadedData];

    const hasMore = this.currentStartIndex > 0;
    
    console.log(`✅ 向前加载完成，还有更多数据: ${hasMore}`);
    
    this.loadingType = null;
    return { data: historyData, hasMore };
  }

  /**
   * 向后加载更多数据（最新数据）
   */
  async loadBackward(endIdx?: number, count?: number): Promise<{ data: any[]; hasMore: boolean }> {
    const currentTime = Date.now();
    
    // 防抖处理
    if (currentTime - this.lastRequestTime < this.REQUEST_DEBOUNCE) {
      if (this.pendingRequest) {
        return this.pendingRequest;
      }
    }
    
    this.lastRequestTime = currentTime;
    this.loadingType = 'backward';

    console.log('📉 开始向后加载最新数据...');

    let newEndIndex = this.currentEndIndex;
    let newData: any[] = [];

    const remainingCount = this.allData.length - this.currentEndIndex;
    if (remainingCount > 0) {
      const loadSize = Math.min(this.BACKWARD_LOAD_SIZE, remainingCount);
      newEndIndex = this.currentEndIndex + loadSize;
      newData = this.allData.slice(this.currentEndIndex, newEndIndex);
      console.log(`📊 加载${newData.length}条最新数据`);
    }

    // 更新索引
    this.currentEndIndex = newEndIndex;
    this.loadedData = [...this.loadedData, ...newData];

    const hasMore = this.currentEndIndex < this.allData.length;
    
    console.log(`✅ 向后加载完成，还有更多数据: ${hasMore}`);
    
    this.loadingType = null;
    return { data: newData, hasMore };
  }

  /**
   * 获取所有已加载的数据
   */
  getAllLoadedData(): any[] {
    return [...this.loadedData];
  }

  /**
   * 获取加载统计信息
   */
  getLoadingStats() {
    return {
      总数据量: this.allData.length,
      已加载数据量: this.loadedData.length,
      当前起始索引: this.currentStartIndex,
      当前结束索引: this.currentEndIndex,
      加载进度: `${Math.round((this.loadedData.length / this.allData.length) * 100)}%`,
      是否正在加载: this.loadingType !== null,
      加载类型: this.loadingType
    };
  }

  /**
   * 重置加载器状态
   */
  reset(): void {
    this.loadedData = [];
    this.currentStartIndex = 0;
    this.currentEndIndex = 0;
    this.loadingType = null;
    this.lastRequestTime = 0;
    this.pendingRequest = null;
    this.preloadedForward = [];
    this.preloadedBackward = [];
    console.log('🔄 智能分页加载器已重置');
  }
}