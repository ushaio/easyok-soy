import { defineStore } from 'pinia';

export interface KLineState {
  selectedPeriod: string;
  chartTheme: 'light' | 'dark';
  chartHeight: string;
  autoRefresh: boolean;
  refreshInterval: number;
}

export const useKLineStore = defineStore('kline', {
  state: (): KLineState => ({
    selectedPeriod: '15m', // 默认15分钟
    chartTheme: 'light',
    chartHeight: '500px',
    autoRefresh: false,
    refreshInterval: 5000
  }),

  getters: {
    // 获取当前选中的周期
    getCurrentPeriod: (state) => state.selectedPeriod,

    // 获取图表配置
    getChartConfig: (state) => ({
      theme: state.chartTheme,
      height: state.chartHeight,
      autoRefresh: state.autoRefresh,
      refreshInterval: state.refreshInterval
    })
  },

  actions: {
    // 设置选中的周期
    setSelectedPeriod(period: string) {
      this.selectedPeriod = period;
      this.saveToLocalStorage();
    },

    // 设置图表主题
    setChartTheme(theme: 'light' | 'dark') {
      this.chartTheme = theme;
      this.saveToLocalStorage();
    },

    // 设置图表高度
    setChartHeight(height: string) {
      this.chartHeight = height;
      this.saveToLocalStorage();
    },

    // 设置自动刷新
    setAutoRefresh(autoRefresh: boolean) {
      this.autoRefresh = autoRefresh;
      this.saveToLocalStorage();
    },

    // 设置刷新间隔
    setRefreshInterval(interval: number) {
      this.refreshInterval = interval;
      this.saveToLocalStorage();
    },

    // 保存到本地存储
    saveToLocalStorage() {
      try {
        const data = {
          selectedPeriod: this.selectedPeriod,
          chartTheme: this.chartTheme,
          chartHeight: this.chartHeight,
          autoRefresh: this.autoRefresh,
          refreshInterval: this.refreshInterval
        };
        localStorage.setItem('kline-settings', JSON.stringify(data));
      } catch (error) {
        console.warn('保存K线图设置到本地存储失败:', error);
      }
    },

    // 从本地存储加载
    loadFromLocalStorage() {
      try {
        const data = localStorage.getItem('kline-settings');
        if (data) {
          const settings = JSON.parse(data);
          this.selectedPeriod = settings.selectedPeriod || '15m';
          this.chartTheme = settings.chartTheme || 'light';
          this.chartHeight = settings.chartHeight || '500px';
          this.autoRefresh = settings.autoRefresh || false;
          this.refreshInterval = settings.refreshInterval || 5000;
        }
      } catch (error) {
        console.warn('从本地存储加载K线图设置失败:', error);
      }
    },

    // 重置设置
    resetSettings() {
      this.selectedPeriod = '15m';
      this.chartTheme = 'light';
      this.chartHeight = '500px';
      this.autoRefresh = false;
      this.refreshInterval = 5000;
      this.saveToLocalStorage();
    }
  }
}); 