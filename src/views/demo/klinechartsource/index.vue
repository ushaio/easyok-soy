<template>
  <div class="p-4">
    <n-card title="KLineChart 源码版本测试">
      <template #header-extra>
        <n-space>
          <n-button @click="initChart" :loading="loading" type="primary">
            初始化图表
          </n-button>
          <n-button @click="loadData" :disabled="!chartInstance" type="default">
            加载数据
          </n-button>
          <n-button @click="debugChart" :disabled="!chartInstance" type="warning">
            调试信息
          </n-button>
        </n-space>
      </template>

      <!-- 图表和控制面板 -->
      <div class="chart-layout">
        <!-- 图表容器 -->
        <div id="k-line-chart-container" class="chart-container"></div>
        
        <!-- 右侧控制面板 -->
        <div class="control-panel">
          <n-card title="图表控制" size="small">
            <!-- 自动更新数据 -->
            <div class="control-section">
              <h4>数据更新</h4>
              <n-space vertical size="small">
                <n-switch v-model:value="autoUpdate" @update:value="toggleAutoUpdate">
                  <template #checked>自动更新开启</template>
                  <template #unchecked>自动更新关闭</template>
                </n-switch>
                <n-input-number
                  v-model:value="updateInterval"
                  :min="1000"
                  :max="10000"
                  :step="1000"
                  size="small"
                  placeholder="更新间隔(ms)"
                />
                <n-button @click="manualUpdate" size="small" type="primary">
                  手动更新
                </n-button>
              </n-space>
            </div>

            <!-- 图表类型切换 -->
            <div class="control-section">
              <h4>图表类型</h4>
              <n-radio-group v-model:value="chartType" @update:value="changeChartType">
                <n-space direction="vertical">
                  <n-radio value="candle">蜡烛图</n-radio>
                  <n-radio value="area">面积图</n-radio>
                  <n-radio value="line">线形图</n-radio>
                  <n-radio value="ohlc">OHLC图</n-radio>
                </n-space>
              </n-radio-group>
            </div>

            <!-- 时间周期切换 -->
            <div class="control-section">
              <h4>时间周期</h4>
              <n-select
                v-model:value="selectedPeriod"
                @update:value="changePeriod"
                size="small"
                :options="periodOptions"
              />
            </div>

            <!-- 样式设置 -->
            <div class="control-section">
              <h4>样式设置</h4>
              <n-space vertical size="small">
                <n-switch v-model:value="showGrid" @update:value="toggleGrid">
                  <template #checked>显示网格</template>
                  <template #unchecked>隐藏网格</template>
                </n-switch>
                <n-switch v-model:value="showCrosshair" @update:value="toggleCrosshair">
                  <template #checked>显示十字线</template>
                  <template #unchecked>隐藏十字线</template>
                </n-switch>
                <n-switch v-model:value="showVolume" @update:value="toggleVolume">
                  <template #checked>显示成交量</template>
                  <template #unchecked>隐藏成交量</template>
                </n-switch>
              </n-space>
            </div>

            <!-- 操作按钮 -->
            <div class="control-section">
              <h4>操作</h4>
              <n-space vertical size="small">
                <n-button @click="resetZoom" size="small" type="info">
                  重置缩放
                </n-button>
                <n-button @click="scrollToLatest" size="small" type="success">
                  滚动到最新
                </n-button>
                <n-button @click="exportChart" size="small" type="warning">
                  导出图片
                </n-button>
              </n-space>
            </div>
          </n-card>
        </div>
      </div>

      <!-- 状态信息 -->
      <div class="mt-4">
        <n-space vertical>
          <n-alert v-if="error" type="error" :title="error" />
          <n-alert v-if="success" type="success" :title="success" />
          <div class="text-sm text-gray-500">
            图表状态: {{ chartInstance ? '已初始化' : '未初始化' }} |
            版本: {{ version }}
          </div>
          <!-- 数据加载状态信息 -->
          <div v-if="dataLoadingInfo.totalData > 0" class="text-sm text-blue-600 bg-blue-50 p-3 rounded">
            <div><strong>📊 数据加载状态:</strong></div>
            <div>总数据量: {{ dataLoadingInfo.totalData }} 条</div>
            <div>当前已加载: {{ dataLoadingInfo.currentlyLoaded }} 条</div>
            <div>是否还有历史数据: {{ dataLoadingInfo.hasMoreHistorical ? '✅ 是' : '❌ 否' }}</div>
            <div>最后加载类型: {{ dataLoadingInfo.lastLoadType }}</div>
            <div>最后加载时间: {{ dataLoadingInfo.lastLoadTime }}</div>
            <div class="mt-1 text-xs text-gray-600">
              💡 提示：向左拖动图表边缘可加载更多历史数据
            </div>
          </div>
        </n-space>
      </div>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { NCard, NButton, NSpace, NAlert, NSwitch, NRadioGroup, NRadio, NSelect, NInputNumber } from 'naive-ui';
import { init, dispose, version, getSupportedIndicators } from '@/components/klinechart-source';

// 页面标题
defineOptions({
  name: 'KLineChartSourceDemo'
});

// 响应式数据
const chartInstance = ref<any>(null);
const loading = ref(false);
const error = ref('');
const success = ref('');

// 控制面板数据
const autoUpdate = ref(false);
const updateInterval = ref(3000);
const chartType = ref('candle');
const selectedPeriod = ref('1d');
const showGrid = ref(true);
const showCrosshair = ref(true);
const showVolume = ref(true);

// 数据加载状态
const dataLoadingInfo = ref({
  totalData: 0,
  currentlyLoaded: 0,
  hasMoreHistorical: false,
  lastLoadType: '',
  lastLoadTime: ''
});

// 自动更新定时器
let updateTimer: NodeJS.Timeout | null = null;

// 时间周期选项
const periodOptions = [
  { label: '1分钟', value: '1m', type: 'minute', span: 1 },
  { label: '5分钟', value: '5m', type: 'minute', span: 5 },
  { label: '15分钟', value: '15m', type: 'minute', span: 15 },
  { label: '30分钟', value: '30m', type: 'minute', span: 30 },
  { label: '1小时', value: '1h', type: 'hour', span: 1 },
  { label: '4小时', value: '4h', type: 'hour', span: 4 },
  { label: '1天', value: '1d', type: 'day', span: 1 },
  { label: '1周', value: '1w', type: 'week', span: 1 },
  { label: '1月', value: '1M', type: 'month', span: 1 }
];

// 初始化图表
const initChart = async () => {
  loading.value = true;
  error.value = '';
  success.value = '';

  try {
    const container = document.getElementById('k-line-chart-container');
    if (!container) {
      throw new Error('找不到图表容器');
    }

    // 设置容器尺寸
    container.style.width = '100%';
    container.style.height = '600px';

    // 清理旧图表
    if (chartInstance.value) {
      dispose(container);
    }

    // 初始化新图表
    const chart = init(container, {
      locale: 'zh-CN',
      timezone: 'Asia/Shanghai',
      styles: {
        grid: {
          show: true,
          horizontal: {
            show: true,
            size: 1,
            color: '#e5e5e5',
            style: 'dashed'
          },
          vertical: {
            show: true,
            size: 1,
            color: '#e5e5e5',
            style: 'dashed'
          }
        }
      }
    });

    if (!chart) {
      throw new Error('图表初始化失败');
    }

    // 设置Symbol信息（必需）
    chart.setSymbol({
      ticker: 'BTC-USDT',
      pricePrecision: 2,
      volumePrecision: 0
    });

    // 设置Period信息（必需）
    chart.setPeriod({
      type: 'day',
      span: 1
    });

    chartInstance.value = chart;
    success.value = '图表初始化成功！';

    // 自动加载测试数据
    setTimeout(() => loadData(), 100);

  } catch (err) {
    error.value = `初始化失败: ${err}`;
    console.error('图表初始化失败:', err);
  } finally {
    loading.value = false;
  }
};

// 生成测试数据
const generateTestData = () => {
  const data = [];
  const startTime = Date.now() - 100 * 24 * 60 * 60 * 1000; // 100天前开始，生成到现在
  let price = 50000;

  for (let i = 0; i < 100; i++) {
    const timestamp = startTime + i * 24 * 60 * 60 * 1000;

    const change = (Math.random() - 0.5) * 2000;
    price += change;

    const open = price;
    const variation = Math.random() * 1000;
    const high = open + variation;
    const low = open - variation;
    const close = low + Math.random() * (high - low);
    const volume = Math.random() * 10000000;

    data.push({
      timestamp: Math.floor(timestamp), // 确保是整数时间戳
      open: Number(open.toFixed(2)),
      high: Number(Math.max(high, open, close).toFixed(2)), // 确保high是最高值
      low: Number(Math.min(low, open, close).toFixed(2)),   // 确保low是最低值
      close: Number(close.toFixed(2)),
      volume: Math.floor(volume) // 确保volume是整数
    });

    price = close;
  }

  // 按时间戳排序，确保数据顺序正确
  data.sort((a, b) => a.timestamp - b.timestamp);

  return data;
};

// 全局数据存储
let allHistoricalData = [];
let currentDataRange = { start: 0, end: 0 };
const INITIAL_LOAD_SIZE = 50; // 初始加载条数
const LOAD_MORE_SIZE = 30;    // 每次加载更多的条数

// 生成更多历史数据
const generateMoreHistoricalData = (baseData, additionalCount = 200) => {
  const moreData = [];
  // 从baseData第一条数据往前推算历史数据
  const baseStartTime = baseData[0].timestamp;
  let price = baseData[0].open * 0.9; // 历史价格稍微低一些，模拟价格上涨趋势

  for (let i = additionalCount; i > 0; i--) { // 倒序生成，确保时间顺序
    const timestamp = baseStartTime - i * 24 * 60 * 60 * 1000; // 每条数据间隔1天

    const change = (Math.random() - 0.5) * 1800; // 历史波动稍小
    price += change;
    if (price <= 0) price = 1000; // 确保价格为正数

    const open = price;
    const variation = Math.random() * 900;
    const high = open + variation;
    const low = open - variation;
    const close = low + Math.random() * (high - low);
    const volume = Math.random() * 8000000; // 历史成交量稍小

    moreData.push({
      timestamp: Math.floor(timestamp),
      open: Number(open.toFixed(2)),
      high: Number(Math.max(high, open, close).toFixed(2)),
      low: Number(Math.min(low, open, close).toFixed(2)),
      close: Number(close.toFixed(2)),
      volume: Number(volume.toFixed(0))
    });

    price = close;
  }

  // 确保按时间排序
  return moreData.sort((a, b) => a.timestamp - b.timestamp);
};

// 加载数据
const loadData = () => {
  if (!chartInstance.value) {
    error.value = '请先初始化图表';
    return;
  }

  try {
    const baseData = generateTestData();
    console.log('生成的基础数据示例:', baseData.slice(0, 3));

    // 生成更多历史数据
    const historicalData = generateMoreHistoricalData(baseData, 200);
    
    // 合并所有数据：历史数据 + 基础数据
    allHistoricalData = [...historicalData, ...baseData];
    
    console.log('📊 数据生成完成:');
    console.log('  基础数据量:', baseData.length);
    console.log('  历史数据量:', historicalData.length);
    console.log('  总数据量:', allHistoricalData.length);
    console.log('📅 完整时间范围:', {
      最早: new Date(allHistoricalData[0].timestamp).toLocaleString(),
      最晚: new Date(allHistoricalData[allHistoricalData.length - 1].timestamp).toLocaleString(),
      总天数: Math.ceil((allHistoricalData[allHistoricalData.length - 1].timestamp - allHistoricalData[0].timestamp) / (24 * 60 * 60 * 1000))
    });

    // 初始化数据范围（显示最新的数据）
    currentDataRange.end = allHistoricalData.length;
    currentDataRange.start = Math.max(0, allHistoricalData.length - INITIAL_LOAD_SIZE);

    console.log('📋 初始化数据范围:', {
      总数据量: allHistoricalData.length,
      初始start: currentDataRange.start,
      初始end: currentDataRange.end,
      初始加载量: currentDataRange.end - currentDataRange.start,
      是否有历史数据可加载: currentDataRange.start > 0,
      初始显示时间范围: {
        从: new Date(allHistoricalData[currentDataRange.start].timestamp).toLocaleString(),
        到: new Date(allHistoricalData[currentDataRange.end - 1].timestamp).toLocaleString()
      }
    });

    // 根据源码定义创建支持动态加载的DataLoader
    const dataLoader = {
      getBars: (params) => {
        console.log('🔄 ================== DataLoader.getBars 被调用 ==================');
        console.log('📍 请求参数详情:', {
          type: params.type,
          timestamp: params.timestamp,
          symbol: params.symbol,
          period: params.period,
          callback: typeof params.callback
        });
        
        if (params.timestamp) {
          console.log('🕐 请求时间戳:', new Date(params.timestamp).toLocaleString());
        }
        
        console.log('📊 当前数据范围:', {
          start: currentDataRange.start,
          end: currentDataRange.end,
          总数据量: allHistoricalData.length,
          已加载量: currentDataRange.end - currentDataRange.start
        });
        
        let responseData = [];
        let hasMore = false;
        
        switch (params.type) {
          case 'init':
            console.log('🎯 [INIT] 执行初始数据加载...');
            responseData = allHistoricalData.slice(currentDataRange.start, currentDataRange.end);
            hasMore = currentDataRange.start > 0;
            console.log('✅ [INIT] 初始加载完成:', {
              数据量: responseData.length,
              时间范围: responseData.length > 0 ? {
                从: new Date(responseData[0].timestamp).toLocaleString(),
                到: new Date(responseData[responseData.length - 1].timestamp).toLocaleString()
              } : '无数据',
              还有更多历史数据: hasMore
            });
            break;
            
          case 'forward':
            console.log('⏩ [FORWARD] 触发向前加载（加载更新数据）...');
            if (currentDataRange.end < allHistoricalData.length) {
              const oldEnd = currentDataRange.end;
              const newEnd = Math.min(allHistoricalData.length, currentDataRange.end + LOAD_MORE_SIZE);
              responseData = allHistoricalData.slice(currentDataRange.end, newEnd);
              currentDataRange.end = newEnd;
              hasMore = currentDataRange.end < allHistoricalData.length;
              console.log('✅ [FORWARD] 向前加载完成:', {
                数据量: responseData.length,
                范围更新: `${oldEnd} → ${newEnd}`,
                时间范围: responseData.length > 0 ? {
                  从: new Date(responseData[0].timestamp).toLocaleString(),
                  到: new Date(responseData[responseData.length - 1].timestamp).toLocaleString()
                } : '无数据',
                还有更多: hasMore
              });
            } else {
              console.log('⚠️ [FORWARD] 已到达最新数据，无需加载');
            }
            break;
            
          case 'backward':
            console.log('⏪ [BACKWARD] 触发向后加载（加载历史数据）!!! 🎉');
            console.log('🔍 [BACKWARD] 用户正在向左拖动图表，请求加载更多历史数据...');
            console.log('🔍 [BACKWARD] 当前范围检查:', {
              currentStart: currentDataRange.start,
              totalLength: allHistoricalData.length,
              canLoadMore: currentDataRange.start > 0
            });
            
            if (currentDataRange.start > 0) {
              const oldStart = currentDataRange.start;
              const newStart = Math.max(0, currentDataRange.start - LOAD_MORE_SIZE);
              responseData = allHistoricalData.slice(newStart, oldStart); // 修复：使用 oldStart 而不是 currentDataRange.start
              currentDataRange.start = newStart;
              hasMore = currentDataRange.start > 0;
              
              console.log('🎯 [BACKWARD] 历史数据加载完成!', {
                数据量: responseData.length,
                范围更新: `${oldStart} → ${newStart}`,
                切片范围: `slice(${newStart}, ${oldStart})`,
                时间范围: responseData.length > 0 ? {
                  从: new Date(responseData[0].timestamp).toLocaleString(),
                  到: new Date(responseData[responseData.length - 1].timestamp).toLocaleString()
                } : '无数据',
                还有更多历史数据: hasMore,
                总进度: `${currentDataRange.start}/${allHistoricalData.length} (${((1 - currentDataRange.start / allHistoricalData.length) * 100).toFixed(1)}%)`
              });
              
              if (responseData.length > 0) {
                console.log('📈 [BACKWARD] 新的可视数据范围:', {
                  总span: `${currentDataRange.start} → ${currentDataRange.end}`,
                  总数据量: currentDataRange.end - currentDataRange.start,
                  覆盖时间段: {
                    从: new Date(allHistoricalData[currentDataRange.start].timestamp).toLocaleString(),
                    到: new Date(allHistoricalData[currentDataRange.end - 1].timestamp).toLocaleString()
                  }
                });
              }
            } else {
              console.log('🏁 [BACKWARD] 已到达最早的历史数据，无法继续向前加载');
            }
            break;
            
          case 'update':
            console.log('🔄 [UPDATE] 触发数据更新...');
            responseData = allHistoricalData.slice(-1);
            console.log('✅ [UPDATE] 数据更新完成:', {
              数据量: responseData.length,
              最新数据: responseData.length > 0 ? {
                时间: new Date(responseData[0].timestamp).toLocaleString(),
                收盘价: responseData[0].close
              } : '无数据'
            });
            break;
            
          default:
            console.log('❓ [DEFAULT] 使用默认加载逻辑...');
            responseData = allHistoricalData.slice(currentDataRange.start, currentDataRange.end);
            hasMore = currentDataRange.start > 0;
        }
        
        const loadDelay = Math.random() * 300 + 100;
        console.log('⏳ 模拟网络延迟:', `${loadDelay.toFixed(0)}ms`);
        
        // 异步调用回调函数（模拟真实数据加载延迟）
        setTimeout(() => {
          params.callback(responseData, hasMore);
          console.log('🎊 数据回调完成!', {
            返回数据量: responseData.length,
            是否还有更多: hasMore,
            回调时间: new Date().toLocaleTimeString()
          });
          
          // 更新数据加载状态信息
          dataLoadingInfo.value = {
            totalData: allHistoricalData.length,
            currentlyLoaded: currentDataRange.end - currentDataRange.start,
            hasMoreHistorical: hasMore,
            lastLoadType: params.type,
            lastLoadTime: new Date().toLocaleTimeString()
          };
          
          console.log('📊 状态更新完成:', dataLoadingInfo.value);
          console.log('🔚 ================== DataLoader 处理结束 ==================\n');
        }, loadDelay);
      }
    };

    // 设置数据加载器
    chartInstance.value.setDataLoader(dataLoader);

    success.value = `成功设置动态数据加载器，总数据点: ${allHistoricalData.length} 个，初始显示: ${INITIAL_LOAD_SIZE} 个`;
    console.log('数据加载器设置成功，总数据点:', allHistoricalData.length, '初始显示:', INITIAL_LOAD_SIZE);
    
    // 初始化完成后，根据开关状态自动创建成交量指标
    setTimeout(() => {
      if (showVolume.value) {
        console.log('检测到成交量开关默认开启，自动创建成交量指标');
        toggleVolume(true);
      }
    }, 500); // 给数据加载一些时间
    
  } catch (err) {
    error.value = `数据加载失败: ${err}`;
    console.error('数据加载失败:', err);
  }
};

// 清理
onUnmounted(() => {
  // 停止自动更新
  if (updateTimer) {
    clearInterval(updateTimer);
    updateTimer = null;
  }
  
  // 销毁图表
  if (chartInstance.value) {
    const container = document.getElementById('k-line-chart-container');
    if (container) {
      dispose(container);
    }
  }
});

// 调试图表状态
const debugChart = () => {
  if (!chartInstance.value) {
    error.value = '图表未初始化';
    return;
  }

  try {
    console.log('=== 图表调试信息 ===');
    
    // 获取数据列表
    const dataList = chartInstance.value.getDataList();
    console.log('图表数据列表长度:', dataList?.length || 0);
    console.log('前3个数据点:', dataList?.slice(0, 3));
    
    // 获取可视范围
    const visibleRange = chartInstance.value.getVisibleRange();
    console.log('可视范围:', visibleRange);
    
    // 获取样式
    const styles = chartInstance.value.getStyles();
    console.log('当前样式配置:', {
      candle: styles?.candle,
      grid: styles?.grid
    });
    
    // 获取Symbol和Period
    const symbol = chartInstance.value.getSymbol();
    const period = chartInstance.value.getPeriod();
    console.log('Symbol:', symbol);
    console.log('Period:', period);
    
    // 获取图表尺寸
    const size = chartInstance.value.getSize();
    console.log('图表尺寸:', size);
    
    success.value = '调试信息已输出到控制台，请查看F12开发者工具';
    
  } catch (err) {
    error.value = `调试失败: ${err}`;
    console.error('调试失败:', err);
  }
};

// ===== 控制面板功能函数 =====

// 切换自动更新
const toggleAutoUpdate = (value: boolean) => {
  if (value) {
    startAutoUpdate();
  } else {
    stopAutoUpdate();
  }
};

// 开始自动更新
const startAutoUpdate = () => {
  if (updateTimer) {
    clearInterval(updateTimer);
  }
  
  updateTimer = setInterval(() => {
    if (chartInstance.value) {
      manualUpdate();
    }
  }, updateInterval.value);
  
  success.value = `自动更新已开启，间隔: ${updateInterval.value}ms`;
};

// 停止自动更新
const stopAutoUpdate = () => {
  if (updateTimer) {
    clearInterval(updateTimer);
    updateTimer = null;
  }
  success.value = '自动更新已关闭';
};

// 手动更新数据
const manualUpdate = () => {
  if (!chartInstance.value) return;
  
  try {
    const existingData = chartInstance.value.getDataList();
    if (existingData && existingData.length > 0) {
      const lastData = existingData[existingData.length - 1];
      
      // 获取当前时间周期设置
      const currentPeriod = chartInstance.value.getPeriod();
      
      // 根据周期计算时间间隔（毫秒）
      let timeSpan = 24 * 60 * 60 * 1000; // 默认1天
      switch (currentPeriod?.type) {
        case 'minute':
          timeSpan = (currentPeriod.span || 1) * 60 * 1000;
          break;
        case 'hour':
          timeSpan = (currentPeriod.span || 1) * 60 * 60 * 1000;
          break;
        case 'day':
          timeSpan = (currentPeriod.span || 1) * 24 * 60 * 60 * 1000;
          break;
        case 'week':
          timeSpan = (currentPeriod.span || 1) * 7 * 24 * 60 * 60 * 1000;
          break;
        case 'month':
          timeSpan = (currentPeriod.span || 1) * 30 * 24 * 60 * 60 * 1000;
          break;
      }

      // 检查是否需要更新现有K线还是创建新K线
      const currentTime = Date.now();
      const lastDataTime = lastData.timestamp;
      const shouldCreateNew = (currentTime - lastDataTime) >= timeSpan;
      
      let updatedData = [...existingData];
      
      if (shouldCreateNew) {
        // 创建新的K线数据
        const newTimestamp = lastDataTime + timeSpan;
        let price = lastData.close;
        const change = (Math.random() - 0.5) * 1000;
        price += change;
        
        const open = price;
        const variation = Math.random() * 500;
        const high = open + variation;
        const low = open - variation;  
        const close = low + Math.random() * (high - low);
        const volume = Math.random() * 5000000;

        const newData = {
          timestamp: Math.floor(newTimestamp),
          open: Number(open.toFixed(2)),
          high: Number(Math.max(high, open, close).toFixed(2)),
          low: Number(Math.min(low, open, close).toFixed(2)),
          close: Number(close.toFixed(2)),
          volume: Math.floor(volume)
        };

        updatedData.push(newData);
        success.value = `新增K线数据，总计${updatedData.length}个`;
      } else {
        // 更新当前K线的价格（模拟实时价格变动）
        const currentCandle = { ...lastData };
        const priceChange = (Math.random() - 0.5) * 200; // 较小的价格波动
        const newPrice = Math.max(0, currentCandle.close + priceChange);
        
        // 更新当前K线的high/low/close
        currentCandle.close = Number(newPrice.toFixed(2));
        currentCandle.high = Number(Math.max(currentCandle.high, newPrice).toFixed(2));
        currentCandle.low = Number(Math.min(currentCandle.low, newPrice).toFixed(2));
        currentCandle.volume += Math.floor(Math.random() * 100000); // 增加成交量

        updatedData[updatedData.length - 1] = currentCandle;
        success.value = `更新当前K线价格: ${newPrice.toFixed(2)}`;
      }
      
      // 重新设置数据加载器
      const dataLoader = {
        getBars: (params) => {
          params.callback(updatedData, false);
        }
      };
      
      chartInstance.value.setDataLoader(dataLoader);
    }
  } catch (err) {
    error.value = `更新数据失败: ${err}`;
  }
};

// 更改图表类型
const changeChartType = (type: string) => {
  if (!chartInstance.value) return;
  
  try {
    const styles = chartInstance.value.getStyles();
    const newStyles = { ...styles };
    
    // 根据源码中的CandleType定义设置正确的类型
    switch (type) {
      case 'candle':
        newStyles.candle = {
          ...newStyles.candle,
          type: 'candle_solid' // K线实心蜡烛图
        };
        break;
      case 'area':
        newStyles.candle = {
          ...newStyles.candle,
          type: 'area' // 面积图
        };
        break;
      case 'line':
        // 线形图在源码中没有单独的line类型，使用area但设置透明背景
        newStyles.candle = {
          ...newStyles.candle,
          type: 'area',
          area: {
            ...newStyles.candle?.area,
            backgroundColor: 'transparent' // 设置透明背景，只显示线条
          }
        };
        break;
      case 'ohlc':
        newStyles.candle = {
          ...newStyles.candle,
          type: 'ohlc' // OHLC柱状图
        };
        break;
    }
    
    chartInstance.value.setStyles(newStyles);
    success.value = `图表类型已切换为: ${type}`;
    
    // 强制刷新图表显示
    setTimeout(() => {
      if (chartInstance.value) {
        chartInstance.value.resize();
      }
    }, 100);
    
  } catch (err) {
    error.value = `切换图表类型失败: ${err}`;
    console.error('图表类型切换错误:', err);
  }
};

// 更改时间周期
const changePeriod = (periodValue: string) => {
  if (!chartInstance.value) return;
  
  try {
    const periodConfig = periodOptions.find(p => p.value === periodValue);
    if (periodConfig) {
      chartInstance.value.setPeriod({
        type: periodConfig.type,
        span: periodConfig.span
      });
      success.value = `时间周期已切换为: ${periodConfig.label}`;
    }
  } catch (err) {
    error.value = `切换时间周期失败: ${err}`;
  }
};

// 切换网格显示
const toggleGrid = (show: boolean) => {
  if (!chartInstance.value) return;
  
  try {
    const styles = chartInstance.value.getStyles();
    const newStyles = {
      ...styles,
      grid: {
        ...styles.grid,
        show,
        horizontal: { ...styles.grid.horizontal, show },
        vertical: { ...styles.grid.vertical, show }
      }
    };
    
    chartInstance.value.setStyles(newStyles);
    success.value = `网格已${show ? '显示' : '隐藏'}`;
  } catch (err) {
    error.value = `切换网格失败: ${err}`;
  }
};

// 切换十字线显示
const toggleCrosshair = (show: boolean) => {
  if (!chartInstance.value) return;
  
  try {
    const styles = chartInstance.value.getStyles();
    const newStyles = {
      ...styles,
      crosshair: {
        ...styles.crosshair,
        show
      }
    };
    
    chartInstance.value.setStyles(newStyles);
    success.value = `十字线已${show ? '显示' : '隐藏'}`;
  } catch (err) {
    error.value = `切换十字线失败: ${err}`;
  }
};

// 切换成交量显示
const toggleVolume = (show: boolean) => {
  if (!chartInstance.value) return;
  
  try {
    // 调试：检查可用的指标
    const supportedIndicators = getSupportedIndicators();
    console.log('支持的指标列表:', supportedIndicators);
    console.log('是否支持VOL指标:', supportedIndicators.includes('VOL'));
    
    if (show) {
      // 创建成交量指标面板 - 使用正确的指标名称 'VOL'
      const volumePaneId = chartInstance.value.createIndicator('VOL', false, {
        height: 120,
        minHeight: 50,
        dragEnabled: true
      });
      
      console.log('创建成交量指标返回的paneId:', volumePaneId);
      
      if (volumePaneId) {
        success.value = '成交量面板已显示';
      } else {
        error.value = '创建成交量面板失败 - 可能指标未正确注册';
      }
    } else {
      // 移除成交量指标 - 使用正确的指标名称 'VOL'
      const indicators = chartInstance.value.getIndicators();
      console.log('当前所有指标:', indicators);
      
      const volumeIndicators = indicators.filter(ind => ind.name === 'VOL');
      console.log('找到的成交量指标:', volumeIndicators);
      
      volumeIndicators.forEach(ind => {
        chartInstance.value.removeIndicator(ind.paneId, ind.name);
      });
      
      success.value = '成交量面板已隐藏';
    }
  } catch (err) {
    error.value = `切换成交量显示失败: ${err}`;
    console.error('成交量切换错误:', err);
  }
};

// 重置缩放
const resetZoom = () => {
  if (!chartInstance.value) return;
  
  try {
    chartInstance.value.zoomAtCoordinate(1.0);
    success.value = '缩放已重置';
  } catch (err) {
    error.value = `重置缩放失败: ${err}`;
  }
};

// 滚动到最新数据
const scrollToLatest = () => {
  if (!chartInstance.value) return;
  
  try {
    chartInstance.value.scrollToRealTime();
    success.value = '已滚动到最新数据';
  } catch (err) {
    error.value = `滚动失败: ${err}`;
  }
};

// 导出图表
const exportChart = () => {
  if (!chartInstance.value) return;
  
  try {
    const url = chartInstance.value.getConvertPictureUrl(true, 'png', '#ffffff');
    
    // 创建下载链接
    const link = document.createElement('a');
    link.download = `kline-chart-${Date.now()}.png`;
    link.href = url;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    success.value = '图表已导出为PNG格式';
  } catch (err) {
    error.value = `导出图表失败: ${err}`;
  }
};

// 页面加载时自动初始化
onMounted(() => {
  // 延时初始化，确保DOM已渲染
  setTimeout(initChart, 100);
});
</script>

<style scoped>
.chart-layout {
  display: flex;
  gap: 16px;
  align-items: flex-start;
}

.chart-container {
  flex: 1;
  height: 600px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background: #f9f9f9;
  min-width: 0; /* 允许flex收缩 */
}

.control-panel {
  width: 280px;
  flex-shrink: 0; /* 不允许收缩 */
}

.control-section {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.control-section:last-child {
  border-bottom: none;
}

.control-section h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
  color: #333;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .chart-layout {
    flex-direction: column;
  }
  
  .control-panel {
    width: 100%;
  }
  
  .chart-container {
    height: 500px;
  }
}

/* 控制面板内部组件样式调整 */
.control-panel :deep(.n-card-header) {
  padding: 12px 16px;
}

.control-panel :deep(.n-card__content) {
  padding: 16px;
}

.control-panel :deep(.n-radio-group) {
  width: 100%;
}

.control-panel :deep(.n-radio) {
  margin-bottom: 8px;
}

.control-panel :deep(.n-button) {
  width: 100%;
}

.control-panel :deep(.n-input-number) {
  width: 100%;
}

.control-panel :deep(.n-select) {
  width: 100%;
}
</style>
