<template>
    <div class="kline-chart-wrapper">
        <!-- 周期切换器 - 使用Naive UI -->
        <div ref="periodSelectorRef" class="period-selector">
            <div class="period-header">
                <span class="period-label">周期</span>
                <div class="period-actions">
                    <n-button-group size="small" class="period-button-group">
                        <n-button v-for="period in visiblePeriods" :key="period.value"
                            :type="currentPeriod === period.value ? 'primary' : 'default'"
                            :ghost="currentPeriod !== period.value" size="small" @click="changePeriod(period.value)">
                            {{ period.label }}
                        </n-button>
                    </n-button-group>

                    <!-- 更多周期选项的下拉菜单 -->
                    <n-dropdown v-if="hiddenPeriods.length > 0" :options="dropdownOptions" @select="changePeriod"
                        trigger="click">
                        <n-button size="small" quaternary>
                            <template #icon>
                                <n-icon>
                                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                        <path fill="currentColor"
                                            d="M12 16a2 2 0 0 1-2-2a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2m0-6a2 2 0 0 1-2-2a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2m0-6a2 2 0 0 1-2-2a2 2 0 0 1 2-2a2 2 0 0 1 2 2a2 2 0 0 1-2 2Z" />
                                    </svg>
                                </n-icon>
                            </template>
                        </n-button>
                    </n-dropdown>

                    <!-- 重新同步按钮 -->
                    <n-button size="small" secondary type="warning" @click="handleResyncData" :loading="resyncLoading"
                        title="删除当前周期数据并重新同步">
                        <template #icon>
                            <n-icon>
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
                                    <path fill="currentColor"
                                        d="M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6c0 1.01-.25 1.97-.7 2.8l1.46 1.46C19.54 15.03 20 13.57 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6c0-1.01.25-1.97.7-2.8L5.24 7.74C4.46 8.97 4 10.43 4 12c0 4.42 3.58 8 8 8v3l4-4l-4-4v3z" />
                                </svg>
                            </n-icon>
                        </template>
                    </n-button>

                    <!-- 实时连接状态指示器 -->
                    <div v-if="props.enableRealtime" class="realtime-status" :title="wsConnected ? '实时连接已连接' : (wsError || '实时连接未连接')">
                        <div class="status-indicator" :class="{ 'connected': wsConnected, 'error': wsError }"></div>
                        <span class="status-text">{{ wsConnected ? '实时' : '离线' }}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- K线图表容器 -->
        <div :id="chartContainerId" class="kline-chart-container" :style="{ height: height, width: '100%' }">
            <!-- 加载状态 -->
            <div v-if="loading" class="loading-overlay">
                <n-spin size="large">
                    <template #description>
                        正在获取K线数据...
                    </template>
                </n-spin>
            </div>

            <!-- 加载更多数据状态 -->
            <div v-if="isLoadingMore" class="loading-more-indicator">
                <n-spin size="small">
                    <template #description>
                        加载历史数据...
                    </template>
                </n-spin>
            </div>

            <!-- 错误状态 -->
            <div v-else-if="error" class="error-overlay">
                <div class="error-content">
                    <p class="error-message">{{ error }}</p>
                    <n-button size="small" @click="updateChart">重试</n-button>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, ref, watch, computed, nextTick } from 'vue';
import { NButton, NButtonGroup, NDropdown, NIcon, NSpin } from 'naive-ui';
import { init, dispose } from 'klinecharts';
import { useKLineStore } from '@/store/modules/kline';
import {
    getKlineData,
    getHistoryKlineData,
    convertKlineDataToChartFormat,
    getTimeframeInterval,
    type KlineData
} from '@/api/kline';
import { 
  okxWebSocketManager, 
  subscribeOkxChannel, 
  unsubscribeOkxChannel, 
  connectOkxWebSocket,
  type SubscriptionCallback 
} from '@/utils/okxWebSocketManager';
import { createDataLoaderCallback, type DataLoaderOptions } from './utils/dataLoader';
// 使用全局WebSocket管理器，避免重复连接

interface Props {
    instrumentId?: string;
    instrumentType?: string;
    exchangeCode?: string;
    height?: string;
    theme?: 'light' | 'dark';
    autoRefresh?: boolean;
    refreshInterval?: number;
    defaultPeriod?: string;
    enableRealtime?: boolean; // 是否启用实时更新
    realtimeDataType?: 'index' | 'mark-price'; // 实时数据类型：指数K线或标记价格K线
}

const props = withDefaults(defineProps<Props>(), {
    instrumentId: '',
    instrumentType: 'SPOT',
    exchangeCode: 'OKX',
    height: '500px',
    theme: 'light',
    autoRefresh: false,
    refreshInterval: 5000,
    defaultPeriod: '',
    enableRealtime: false,
    realtimeDataType: 'index'
});

// 使用pinia store
const klineStore = useKLineStore();

// 加载状态
const loading = ref(false);
const error = ref<string>('');
const resyncLoading = ref(false); // 重新同步加载状态

// 定义所有周期选项（更多选项）
const allPeriodOptions = [
    { label: '1秒', value: '1s', interval: 1 * 1000 },
    { label: '1分', value: '1m', interval: 60 * 1000 },
    { label: '3分', value: '3m', interval: 3 * 60 * 1000 },
    { label: '5分', value: '5m', interval: 5 * 60 * 1000 },
    { label: '15分', value: '15m', interval: 15 * 60 * 1000 },
    { label: '30分', value: '30m', interval: 30 * 60 * 1000 },
    { label: '1时', value: '1h', interval: 60 * 60 * 1000 },
    { label: '2时', value: '2h', interval: 2 * 60 * 60 * 1000 },
    { label: '4时', value: '4h', interval: 4 * 60 * 60 * 1000 },
    { label: '6时', value: '6h', interval: 6 * 60 * 60 * 1000 },
    { label: '8时', value: '8h', interval: 8 * 60 * 60 * 1000 },
    { label: '12时', value: '12h', interval: 12 * 60 * 60 * 1000 },
    { label: '1天', value: '1d', interval: 24 * 60 * 60 * 1000 },
    { label: '3天', value: '3d', interval: 3 * 24 * 60 * 60 * 1000 },
    { label: '1周', value: '1w', interval: 7 * 24 * 60 * 60 * 1000 },
    { label: '1月', value: '1M', interval: 30 * 24 * 60 * 60 * 1000 },
];

// 容器和图表相关
const chartContainerId = ref(`kline-chart-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`);
const periodSelectorRef = ref<HTMLElement>();
const maxVisibleButtons = ref(8); // 默认最多显示8个按钮

// 当前选中的周期
const currentPeriod = computed({
    get: () => klineStore.selectedPeriod,
    set: (value) => klineStore.setSelectedPeriod(value)
});

// 根据容器宽度计算可见的周期按钮
const visiblePeriods = computed(() => {
    // 定义固定的优先显示顺序
    const fixedOrder = ['1m', '3m', '5m', '15m', '30m', '1h', '4h', '1d'];

    // 确保当前选中的周期在可见列表中
    const periodsToShow = [...fixedOrder];
    if (!periodsToShow.includes(currentPeriod.value)) {
        // 如果当前周期不在固定列表中，添加到开头
        periodsToShow.unshift(currentPeriod.value);
    }

    // 获取对应的周期选项，保持固定顺序
    const periods = periodsToShow
        .map(value => allPeriodOptions.find(option => option.value === value))
        .filter(Boolean)
        .slice(0, maxVisibleButtons.value);

    return periods as typeof allPeriodOptions;
});

// 隐藏的周期选项
const hiddenPeriods = computed(() => {
    const visibleValues = visiblePeriods.value.map(p => p.value);
    return allPeriodOptions.filter(period => !visibleValues.includes(period.value));
});

// 下拉菜单选项
const dropdownOptions = computed(() => {
    return hiddenPeriods.value.map(period => ({
        label: period.label,
        key: period.value
    }));
});

// K线图表实例
let klineChart: any = null;
let isLoadingMore = ref(false); // 是否正在加载更多数据
let hasMoreData = ref(true); // 是否还有更多数据
let oldestTimestamp = ref<number>(0); // 最旧的数据时间戳

// WebSocket相关 - 使用全局管理器
let klineSubscriptionIds: string[] = []; // 存储订阅ID
const wsConnected = ref(false);
const wsError = ref<string>('');
const lastUpdateTime = ref<number>(0);

// 时间周期映射 - 将我们的格式转换为OKX API格式
const periodMapping: Record<string, string> = {
    '1s': '1m', // 1秒暂时映射到1分钟（OKX不支持1秒）
    '1m': '1m',
    '3m': '3m', 
    '5m': '5m',
    '15m': '15m',
    '30m': '30m',
    '1h': '1H',
    '2h': '2H',
    '4h': '4H',
    '6h': '6H',
    '8h': '8H', // 8小时暂时映射到6小时
    '12h': '12H',
    '1d': '1D',
    '3d': '3D',
    '1w': '1W',
    '1M': '1M'
};

// 将我们的交易对格式转换为OKX格式
function formatInstrumentIdForOKX(instrumentId: string, dataType: 'index' | 'mark-price'): string {
    if (!instrumentId) return 'BTC-USDT';
    
    // 如果是指数K线，需要转换为指数格式（如 BTC-USD）
    if (dataType === 'index') {
        // 将 BTC-USDT 转换为 BTC-USD （指数通常以USD为基准）
        return instrumentId.replace('-USDT', '-USD').replace('-BUSD', '-USD');
    }
    
    // 如果是标记价格K线，需要根据合约类型格式化
    if (dataType === 'mark-price') {
        // 检查是否已经是合约格式
        if (instrumentId.includes('-SWAP') || instrumentId.includes('-FUTURES')) {
            return instrumentId;
        }
        // 默认添加永续合约后缀
        return `${instrumentId}-SWAP`;
    }
    
    return instrumentId;
}

// 获取WebSocket频道名称
function getWebSocketChannelName(period: string, dataType: 'index' | 'mark-price'): string {
    const okxPeriod = periodMapping[period] || '1m';
    const baseChannel = dataType === 'index' ? 'index-candle' : 'mark-price-candle';
    // 正确的格式应该是 index-candle1m 或 mark-price-candle1m
    return `${baseChannel}${okxPeriod}`;
}

// K线WebSocket连接状态回调
const onKlineWebSocketConnected = () => {
    console.log('K线WebSocket连接成功');
    wsConnected.value = true;
    wsError.value = '';
    // 连接成功后延迟一点再订阅，确保连接稳定
    setTimeout(() => {
        subscribeKlineData();
    }, 100);
};

const onKlineWebSocketDisconnected = () => {
    console.log('K线WebSocket连接断开');
    wsConnected.value = false;
};

const onKlineWebSocketError = (error: any) => {
    console.error('K线WebSocket错误:', error);
    wsConnected.value = false;
    wsError.value = '连接错误';
};

// 订阅K线数据
function subscribeKlineData() {
    if (!okxWebSocketManager.isConnected('business') || !props.instrumentId) {
        console.log('Business WebSocket未连接或缺少交易对信息，跳过订阅');
        return;
    }

    try {
        const dataType = props.realtimeDataType || 'index';
        const formattedInstrumentId = formatInstrumentIdForOKX(props.instrumentId, dataType);
        const channelName = getWebSocketChannelName(currentPeriod.value, dataType);

        console.log(`准备订阅K线数据:`);
        console.log(`- 频道名称: ${channelName}`);
        console.log(`- 交易对: ${formattedInstrumentId}`);
        console.log(`- 数据类型: ${dataType}`);
        console.log(`- 周期: ${currentPeriod.value}`);

        // 使用全局WebSocket管理器订阅
        const subscriptionId = subscribeOkxChannel(
            {
                channel: channelName,
                instId: formattedInstrumentId
            },
            handleRealtimeKlineData,
            'KLineChart'
        );
        
        klineSubscriptionIds.push(subscriptionId);

    } catch (error) {
        console.error('订阅K线数据失败:', error);
        wsError.value = '订阅失败';
    }
}

// 取消订阅K线数据
function unsubscribeKlineData() {
    if (klineSubscriptionIds.length === 0) {
        return;
    }

    try {
        console.log(`取消订阅K线数据，订阅数量: ${klineSubscriptionIds.length}`);

        // 取消所有订阅
        klineSubscriptionIds.forEach(subscriptionId => {
            unsubscribeOkxChannel(subscriptionId);
        });
        
        // 清空订阅ID列表
        klineSubscriptionIds = [];

    } catch (error) {
        console.error('取消订阅K线数据失败:', error);
    }
}

// 处理实时K线数据
function handleRealtimeKlineData(data: any) {
    try {
        console.log('收到实时K线数据:', data);

        // 处理订阅确认消息
        if (data.event === 'subscribe') {
            console.log('K线频道订阅成功:', data);
            return;
        }

        // 处理订阅错误消息
        if (data.event === 'error') {
            console.error('K线频道订阅失败:', data);
            wsError.value = `订阅失败: ${data.msg || '未知错误'}`;
            return;
        }

        // 检查数据格式
        if (!data.arg || !data.data || !Array.isArray(data.data) || data.data.length === 0) {
            console.log('无效的K线数据格式:', data);
            return;
        }

        const channelInfo = data.arg;
        const klineArray = data.data[0]; // OKX返回的是数组格式 [ts, o, h, l, c, confirm]
        
        if (!Array.isArray(klineArray) || klineArray.length < 6) {
            console.log('无效的K线数组格式:', klineArray);
            return;
        }

        // 解析K线数据
        const [timestamp, open, high, low, close, confirm] = klineArray;
        const klineData = {
            timestamp: parseInt(timestamp),
            open: parseFloat(open),
            high: parseFloat(high),
            low: parseFloat(low),
            close: parseFloat(close),
            volume: 0, // WebSocket K线数据中没有成交量
            turnover: 0,
            confirm: parseInt(confirm) === 1 // 1表示K线已完结
        };

        console.log('解析的K线数据:', klineData);

        // 更新图表
        if (klineChart && klineData.timestamp) {
            updateKlineChart(klineData);
            lastUpdateTime.value = Date.now();
        }

    } catch (error) {
        console.error('处理实时K线数据失败:', error);
    }
}

// 更新K线图表
function updateKlineChart(klineData: any) {
    try {
        if (!klineChart) {
            console.log('图表实例不存在，跳过更新');
            return;
        }

        // 使用klinecharts的updateData方法更新数据
        // 该方法会自动判断是更新最后一条数据还是添加新数据
        klineChart.updateData(klineData);
        
        console.log('K线图表数据已更新:', klineData.timestamp, klineData.close);

    } catch (error) {
        console.error('更新K线图表失败:', error);
    }
}

// 初始化实时连接
async function initRealtimeConnection() {
    if (!props.enableRealtime || !props.instrumentId) {
        console.log('实时更新未启用或交易对为空，跳过WebSocket连接');
        return;
    }

    try {
        console.log('初始化实时K线连接...');
        
        // 断开现有连接
        disconnectRealtime();
        
        // 添加连接状态回调（K线需要business WebSocket）
        okxWebSocketManager.addConnectionCallback('business', 'connected', onKlineWebSocketConnected);
        okxWebSocketManager.addConnectionCallback('business', 'disconnected', onKlineWebSocketDisconnected);
        okxWebSocketManager.addConnectionCallback('business', 'error', onKlineWebSocketError);
        
        // 连接business WebSocket（K线数据需要business连接）
        const connected = await connectOkxWebSocket('business');
        if (connected) {
            wsConnected.value = true;
            console.log('K线实时连接初始化成功');
            
            // 如果business连接已经存在，直接订阅K线数据
            if (okxWebSocketManager.isConnected('business')) {
                console.log('Business WebSocket已连接，直接开始订阅K线数据');
                setTimeout(() => {
                    subscribeKlineData();
                }, 100);
            }
        } else {
            wsError.value = '连接失败';
        }

    } catch (error) {
        console.error('初始化实时连接失败:', error);
        wsError.value = '初始化失败';
    }
}

// 断开实时连接
function disconnectRealtime() {
    console.log('断开实时K线连接');
    
    // 取消所有K线相关订阅
    unsubscribeKlineData();
    
    // 移除连接状态回调
    okxWebSocketManager.removeConnectionCallback('business', 'connected', onKlineWebSocketConnected);
    okxWebSocketManager.removeConnectionCallback('business', 'disconnected', onKlineWebSocketDisconnected);
    okxWebSocketManager.removeConnectionCallback('business', 'error', onKlineWebSocketError);
    
    wsConnected.value = false;
    wsError.value = '';
}

// 获取K线数据
async function fetchKlineData(instrumentId: string, period: string, loadMore = false): Promise<any[]> {
    try {
        if (loadMore) {
            isLoadingMore.value = true;
        } else {
            loading.value = true;
        }
        error.value = '';

        let klineData: any[] = [];

        if (loadMore && oldestTimestamp.value > 0) {
            // 加载更多历史数据
            console.log(`开始加载历史数据: beforeTimestamp=${oldestTimestamp.value}`);
            const historyResult = await getHistoryKlineData({
                exchange: props.exchangeCode,
                symbol: instrumentId || 'BTC-USDT',
                timeframe: period,
                beforeTimestamp: oldestTimestamp.value,
                limit: 300 // 支持超过100条数据，后端会自动分批获取
            });

            // 确保数据是数组格式并添加调试信息
            console.log('历史数据API响应:', historyResult);
            // 从API响应中提取实际的数据数组
            const historyData = Array.isArray(historyResult?.data) ? historyResult.data : (Array.isArray(historyResult) ? historyResult : []);
            console.log('提取的历史数据数组:', historyData);
            klineData = historyData.length > 0 ? convertKlineDataToChartFormat(historyData) : [];
        } else {
            // 首次加载或刷新数据
            console.log(`开始首次加载数据: ${instrumentId}, ${period}`);
            const result = await getKlineData({
                exchange: props.exchangeCode,
                symbol: instrumentId || 'BTC-USDT',
                timeframe: period,
                limit: 300,
                forceRefresh: false
            });

            // 确保数据是数组格式并添加调试信息
            console.log('首次加载API响应:', result);
            // 从API响应中提取实际的数据数组
            const resultData = Array.isArray(result?.data) ? result.data : (Array.isArray(result) ? result : []);
            console.log('提取的数据数组:', resultData);
            console.log('数据数组第一项结构:', resultData[0]);
            klineData = resultData.length > 0 ? convertKlineDataToChartFormat(resultData) : [];
            console.log('转换后的klineData:', klineData);
        }

        console.log(`获取K线数据: ${klineData.length} 条, 加载更多: ${loadMore}`);

        if (klineData.length === 0) {
            if (loadMore) {
                hasMoreData.value = false;
                console.log('没有更多历史数据，设置 hasMoreData = false');
            }
            return [];
        }

        // 按时间戳排序，确保数据顺序正确（最旧到最新）
        klineData.sort((a: any, b: any) => a.timestamp - b.timestamp);

        // 更新最旧的时间戳
        if (klineData.length > 0) {
            const newOldestTimestamp = klineData[0].timestamp;
            if (!loadMore) {
                oldestTimestamp.value = newOldestTimestamp;
            } else {
                oldestTimestamp.value = Math.min(oldestTimestamp.value, newOldestTimestamp);
            }
            console.log(`更新最旧时间戳: ${oldestTimestamp.value}, 数据时间范围: ${klineData[0].timestamp} - ${klineData[klineData.length - 1].timestamp}`);
        }

        // 检查是否还有更多数据
        const expectedLimit = 300; // 统一使用300作为预期限制
        if (klineData.length < expectedLimit) {
            hasMoreData.value = false;
            console.log(`数据量${klineData.length}小于预期${expectedLimit}，设置 hasMoreData = false`);
        }

        return klineData;

    } catch (err: any) {
        console.error('获取K线数据失败:', err);
        error.value = err.message || '获取K线数据失败';

        if (loadMore) {
            hasMoreData.value = false;
        }

        return [];
    } finally {
        if (loadMore) {
            isLoadingMore.value = false;
        } else {
            loading.value = false;
        }
    }
}

// 根据周期获取时间间隔
function getPeriodInterval(period: string): number {
    return getTimeframeInterval(period);
}

// 获取图表样式配置
function getChartStyles() {
    const baseStyles: any = {
        candle: {
            bar: {
                upColor: '#26a69a', // 涨的颜色（绿色）
                upBorderColor: '#26a69a',
                upWickColor: '#26a69a',
                downColor: '#ef5350', // 跌的颜色（红色）
                downBorderColor: '#ef5350',
                downWickColor: '#ef5350',
            }
        },
        grid: {
            horizontal: {
                color: props.theme === 'dark' ? '#2a2a2a' : '#f0f0f0'
            },
            vertical: {
                color: props.theme === 'dark' ? '#2a2a2a' : '#f0f0f0'
            }
        }
    };

    return baseStyles;
}


// 初始化图表
async function initChart() {
    try {
        // 确保容器已经存在
        const container = document.getElementById(chartContainerId.value);
        if (!container) {
            console.error('K线图表容器不存在');
            return;
        }

        // 销毁现有图表实例
        if (klineChart) {
            dispose(chartContainerId.value);
            klineChart = null;
        }

        // 重置状态
        hasMoreData.value = true;
        oldestTimestamp.value = 0;

        // 初始化K线图表
        klineChart = init(chartContainerId.value, {
            styles: getChartStyles(),
            locale: 'zh-CN', // 中文语言
        });

        // 使用自定义数据加载器 - Promise-based API
        const dataLoader: DataLoaderOptions = {
            loadMore: async (type, data) => {
                console.log('数据加载器触发:', type, hasMoreData.value, isLoadingMore.value);
                
                if (type === 'backward' && hasMoreData.value) {
                    console.log('开始加载更多历史数据');
                    
                    const moreData = await fetchKlineData(props.instrumentId, currentPeriod.value, true);
                    console.log('获取到历史数据:', moreData.length);
                    
                    if (moreData && moreData.length > 0) {
                        console.log(`成功加载 ${moreData.length} 条历史数据, hasMoreData: ${hasMoreData.value}`);
                        return {
                            data: moreData,
                            hasMore: hasMoreData.value
                        };
                    } else {
                        // 没有更多数据
                        hasMoreData.value = false;
                        console.log('没有更多历史数据');
                        return {
                            data: [],
                            hasMore: false
                        };
                    }
                }
                
                return { data: [], hasMore: false };
            }
        };

        // 设置加载更多数据回调 - 使用封装的Promise-based API
        klineChart.setLoadMoreDataCallback(
            createDataLoaderCallback(dataLoader, (loading) => {
                isLoadingMore.value = loading;
            })
        );

        // 获取真实K线数据
        const klineData = await fetchKlineData(props.instrumentId, currentPeriod.value);
        
        // 应用数据，设置 backward 为 true 表示可以向后加载更多数据
        klineChart.applyNewData(klineData, { backward: hasMoreData.value });

        console.log(`K线图表初始化成功: ${props.instrumentId}, 周期: ${currentPeriod.value}, 数据量: ${klineData.length}, hasMoreData: ${hasMoreData.value}`);

        // 如果启用了实时更新，初始化WebSocket连接
        if (props.enableRealtime) {
            // 延迟一点启动实时连接，确保图表完全初始化
            setTimeout(() => {
                initRealtimeConnection();
            }, 1000);
        }

    } catch (error) {
        console.error('K线图表初始化失败:', error);
    }
}

// 更新图表数据
async function updateChart() {
    if (!klineChart) return;

    try {
        // 重置状态，允许加载更多数据
        hasMoreData.value = true;
        oldestTimestamp.value = 0;

        const klineData = await fetchKlineData(props.instrumentId, currentPeriod.value);

        // 应用新数据，设置 backward 为 true 表示可以向后加载更多数据
        klineChart.applyNewData(klineData, { backward: hasMoreData.value });

        console.log(`图表数据更新完成，数据量: ${klineData.length}, hasMoreData: ${hasMoreData.value}`);
    } catch (error) {
        console.error('更新图表数据失败:', error);
    }
}

// 切换周期
async function changePeriod(period: string) {
    if (currentPeriod.value === period) return;

    // 如果启用了实时更新，先取消当前订阅
    if (props.enableRealtime && wsConnected.value) {
        unsubscribeKlineData();
    }

    // 重置加载状态
    hasMoreData.value = true;
    oldestTimestamp.value = 0;

    currentPeriod.value = period;
    
    await updateChart();
    
    // 如果启用了实时更新，重新订阅新周期的数据
    if (props.enableRealtime && wsConnected.value) {
        // 稍等一下再重新订阅，确保图表数据已更新
        setTimeout(() => {
            subscribeKlineData();
        }, 500);
    }
    
    console.log(`周期切换为: ${period}`);
}

// 手动刷新数据
async function refreshData() {
    if (!props.instrumentId) return;

    try {
        loading.value = true;
        console.log('手动刷新数据...');

        // 重新加载图表
        updateChart();
    } catch (err: any) {
        console.error('刷新数据失败:', err);
        error.value = '刷新数据失败';
    } finally {
        loading.value = false;
    }
}

// 重新同步数据（删除并重新获取）
async function handleResyncData() {
    if (!props.instrumentId) {
        window.$message?.warning('请先选择交易对');
        return;
    }

    // 确认操作
    const confirmed = await new Promise<boolean>((resolve) => {
        window.$dialog?.warning({
            title: '确认操作',
            content: `确定要重新加载 ${props.instrumentId} ${currentPeriod.value} 周期的K线数据吗？`,
            positiveText: '确定',
            negativeText: '取消',
            onPositiveClick: () => resolve(true),
            onNegativeClick: () => resolve(false),
            onClose: () => resolve(false)
        });
    });

    if (!confirmed) return;

    try {
        resyncLoading.value = true;
        console.log('开始重新加载数据...');

        // 重置图表状态
        hasMoreData.value = true;
        oldestTimestamp.value = 0;

        // 重新初始化图表
        setTimeout(() => {
            initChart();
        }, 500);

        window.$message?.success('数据重新加载完成');

    } catch (err: any) {
        console.error('重新加载数据失败:', err);
        const errorMsg = err.message || '重新加载数据失败';
        window.$message?.error(errorMsg);
    } finally {
        resyncLoading.value = false;
    }
}

// 计算容器宽度以确定可显示的按钮数量
function calculateVisibleButtons() {
    nextTick(() => {
        if (periodSelectorRef.value) {
            const containerWidth = periodSelectorRef.value.offsetWidth;
            // 估算每个按钮的宽度（包含间距）约为60px
            const buttonWidth = 60;
            const availableWidth = containerWidth - 120; // 减去标签和更多按钮的宽度
            const maxButtons = Math.floor(availableWidth / buttonWidth);
            maxVisibleButtons.value = Math.max(4, Math.min(maxButtons, 12)); // 最少4个，最多12个
        }
    });
}

// 监听instrumentId变化，重新初始化图表
watch(() => props.instrumentId, async () => {
    if (props.instrumentId) {
        // 如果启用了实时更新，先断开现有连接
        if (props.enableRealtime) {
            disconnectRealtime();
        }
        
        setTimeout(() => {
            initChart();
        }, 100);
    }
});

// 监听实时更新配置变化
watch(() => props.enableRealtime, (newValue) => {
    if (newValue && props.instrumentId) {
        // 启用实时更新
        initRealtimeConnection();
    } else {
        // 禁用实时更新
        disconnectRealtime();
    }
});

// 监听数据类型变化
watch(() => props.realtimeDataType, () => {
    if (props.enableRealtime && wsConnected.value) {
        // 重新订阅数据
        unsubscribeKlineData();
        setTimeout(() => {
            subscribeKlineData();
        }, 500);
    }
});

// 监听主题变化，更新样式
watch(() => props.theme, () => {
    if (klineChart) {
        klineChart.setStyles(getChartStyles());
    }
});

// 监听周期变化
watch(currentPeriod, () => {
    updateChart();
});

// 组件挂载时初始化
onMounted(() => {
    // 从本地存储加载设置
    klineStore.loadFromLocalStorage();

    // 如果传入了默认周期且当前没有选中周期，则使用默认周期
    if (props.defaultPeriod && !currentPeriod.value) {
        currentPeriod.value = props.defaultPeriod;
    }

    // 延迟初始化K线图表，确保DOM已渲染
    setTimeout(() => {
        initChart();
        calculateVisibleButtons();
    }, 100);

    // 监听窗口大小变化
    window.addEventListener('resize', calculateVisibleButtons);
});

// 组件卸载时清理资源
onUnmounted(() => {
    // 断开实时连接
    disconnectRealtime();
    
    // 销毁K线图表实例
    if (klineChart) {
        dispose(chartContainerId.value);
        klineChart = null;
    }

    // 移除事件监听
    window.removeEventListener('resize', calculateVisibleButtons);
});

// 暴露组件方法
defineExpose({
    updateChart,
    changePeriod,
    refreshData, // 手动刷新数据
    handleResyncData, // 重新同步数据
    getCurrentPeriod: () => currentPeriod.value,
    getChartInstance: () => klineChart,
    getLoadingState: () => ({ 
        loading: loading.value, 
        isLoadingMore: isLoadingMore.value, 
        hasMoreData: hasMoreData.value, 
        resyncLoading: resyncLoading.value 
    }),
    // 实时连接相关方法
    initRealtimeConnection,
    disconnectRealtime,
    subscribeKlineData,
    unsubscribeKlineData,
    testWebSocketConnection, // 测试函数
    forceSubscribeKlineData, // 强制订阅函数
    getRealtimeState: () => ({
        wsConnected: wsConnected.value,
        wsError: wsError.value,
        lastUpdateTime: lastUpdateTime.value,
        enableRealtime: props.enableRealtime,
        realtimeDataType: props.realtimeDataType
    })
});

// 测试WebSocket连接和订阅
function testWebSocketConnection() {
    console.log('=== WebSocket连接测试 ===');
    console.log('连接状态:', wsConnected.value);
    console.log('错误信息:', wsError.value);
    console.log('实时更新启用:', props.enableRealtime);
    console.log('交易对:', props.instrumentId);
    console.log('数据类型:', props.realtimeDataType);
    console.log('当前周期:', currentPeriod.value);
    
    console.log('WebSocket管理器状态:', okxWebSocketManager.getState());
    console.log('已订阅频道:', okxWebSocketManager.getSubscribedChannels());
    console.log('订阅统计:', okxWebSocketManager.getSubscriptionStats());
    
    // 检查连接状态
    const managerConnected = okxWebSocketManager.isConnected('business');
    console.log('Business管理器连接状态:', managerConnected);
    
    // 手动尝试订阅
    if (managerConnected) {
        console.log('手动尝试订阅...');
        subscribeKlineData();
    } else {
        console.log('Business WebSocket未连接，尝试连接...');
        initRealtimeConnection();
    }
}

// 强制订阅K线数据（用于调试）
function forceSubscribeKlineData() {
    console.log('=== 强制订阅K线数据 ===');
    console.log('Props状态:');
    console.log('- enableRealtime:', props.enableRealtime);
    console.log('- instrumentId:', props.instrumentId);
    console.log('- realtimeDataType:', props.realtimeDataType);
    
    console.log('WebSocket状态:');
    console.log('- Business管理器连接状态:', okxWebSocketManager.isConnected('business'));
    console.log('- 组件连接状态:', wsConnected.value);
    
    if (!props.enableRealtime) {
        console.warn('实时更新未启用！');
        return;
    }
    
    if (!props.instrumentId) {
        console.warn('交易对ID为空！');
        return;
    }
    
    if (!okxWebSocketManager.isConnected('business')) {
        console.warn('Business WebSocket未连接，尝试连接...');
        connectOkxWebSocket('business').then(connected => {
            if (connected) {
                setTimeout(() => subscribeKlineData(), 200);
            }
        });
        return;
    }
    
    // 直接订阅
    subscribeKlineData();
}
</script>

<style scoped>
.kline-chart-wrapper {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    background-color: #fff;
    border-radius: 6px;
    overflow: hidden;
}

.period-selector {
    padding: 12px 16px;
    background-color: #fafafa;
    border-bottom: 1px solid #e0e0e0;
}

.period-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
}

.period-label {
    font-size: 14px;
    font-weight: 500;
    color: #333;
    white-space: nowrap;
    min-width: 32px;
}

.period-actions {
    display: flex;
    align-items: center;
    gap: 8px;
    flex: 1;
    min-width: 0;
}

.period-button-group {
    flex: 1;
    min-width: 0;
}

.period-button-group :deep(.n-button-group) {
    display: flex;
    flex-wrap: nowrap;
    gap: 4px;
}

.period-button-group :deep(.n-button) {
    min-width: 48px;
    height: 28px;
    padding: 0 8px;
    font-size: 12px;
    flex-shrink: 0;
}

.kline-chart-container {
    flex: 1;
    width: 100%;
    background-color: #fff;
    position: relative;
    min-height: 300px;
}

.loading-overlay,
.error-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: rgba(255, 255, 255, 0.9);
    z-index: 10;
}

.loading-more-indicator {
    position: absolute;
    top: 16px;
    left: 16px;
    padding: 8px 12px;
    background-color: rgba(255, 255, 255, 0.95);
    border-radius: 4px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    z-index: 15;
    font-size: 12px;
}

.error-content {
    text-align: center;
}

/* 深色模式适配 */
@media (prefers-color-scheme: dark) {
    .kline-chart-wrapper {
        background-color: #1a1a1a;
    }

    .period-selector {
        background-color: #2a2a2a;
        border-bottom-color: #3a3a3a;
    }

    .period-label {
        color: #ccc;
    }

    .kline-chart-container {
        background-color: #1a1a1a;
    }

    .loading-more-indicator {
        background-color: rgba(42, 42, 42, 0.95);
        color: #ccc;
    }
}

/* 响应式设计 */
@media (max-width: 768px) {
    .period-selector {
        padding: 8px 12px;
    }

    .period-header {
        gap: 8px;
    }

    .period-actions {
        gap: 4px;
    }

    .period-button-group :deep(.n-button) {
        min-width: 40px;
        height: 24px;
        padding: 0 6px;
        font-size: 11px;
    }
}

/* 实时连接状态指示器样式 */
.realtime-status {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 4px 8px;
    border-radius: 4px;
    background-color: rgba(255, 255, 255, 0.1);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.status-indicator {
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: #ccc;
    transition: background-color 0.3s ease;
}

.status-indicator.connected {
    background-color: #52c41a;
    box-shadow: 0 0 4px rgba(82, 196, 26, 0.6);
}

.status-indicator.error {
    background-color: #ff4d4f;
    box-shadow: 0 0 4px rgba(255, 77, 79, 0.6);
}

.status-text {
    font-size: 11px;
    color: #666;
    font-weight: 500;
}

/* 深色模式下的实时状态样式 */
@media (prefers-color-scheme: dark) {
    .realtime-status {
        background-color: rgba(42, 42, 42, 0.8);
        border-color: rgba(255, 255, 255, 0.1);
    }
    
    .status-text {
        color: #ccc;
    }
}
</style>