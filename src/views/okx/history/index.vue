<script setup lang="ts">
import { computed, h, ref, watch, onMounted, onUnmounted } from 'vue';
import {
    NButton,
    NCard,
    NDataTable,
    NDatePicker,
    NIcon,
    NInput,
    NSelect,
    NSpace,
    NTag,
    NTooltip,
    NSpin,
    NEmpty,
    NStatistic,
    NGrid,
    NGridItem,
    NSwitch,
    NPopover,
    useMessage
} from 'naive-ui';
import {
    SearchOutlined,
    ReloadOutlined,
    DownloadOutlined,
    FilterOutlined,
    RiseOutlined,
    FallOutlined,
    InfoCircleOutlined,
    CalendarOutlined
} from '@vicons/antd';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useDownload } from '@/hooks/business/download';
import { useDict } from '@/hooks/business/dict';
import { useTable } from '@/hooks/common/table';
import {
    formatNumber,
    formatPercent,
    getPnlColor,
    INST_TYPE_MAP,
    POSITION_SIDE_MAP
} from '@/utils/exchangeUtils';
import type { Api } from '@/typings/api';
import TableHeaderOperation from '@/components/advanced/table-header-operation.vue';

defineOptions({
    name: 'OkxTradeHistory'
});

// 基础服务
const appStore = useAppStore();
const message = useMessage();
const { download } = useDownload();
const { hasAuth } = useAuth();

// 字典数据
const { options: smExchangeCodeOptions } = useDict('sm_exchange_code');

// 页面状态
const loading = ref(false);
const exportLoading = ref(false);
const quickFilter = ref('');
const exchangeFilter = ref('okx');
const instTypeFilter = ref('all');
const sideFilter = ref('all');
const dateRange = ref<[number, number] | null>(null);
const showAdvancedFilter = ref(false);

// 高级筛选
const advancedFilters = ref({
    minAmount: null as number | null,
    maxAmount: null as number | null,
    minPnl: null as number | null,
    maxPnl: null as number | null,
    onlyProfit: false,
    onlyLoss: false
});

// 模拟交易历史数据类型
interface TradeHistoryRecord {
    rowId: string;
    exchangeCode: string;
    instId: string;
    instType: string;
    side: 'buy' | 'sell';
    positionSide: 'long' | 'short' | 'net';
    size: number;
    price: number;
    amount: number;
    fee: number;
    pnl: number;
    pnlRate: number;
    leverage: number;
    marginMode: 'cross' | 'isolated';
    orderId: string;
    tradeId: string;
    timestamp: string;
    status: 'filled' | 'partial' | 'cancelled';
}

// 模拟数据生成函数ss
function generateMockData(): TradeHistoryRecord[] {
    const instruments = ['BTC-USDT-SWAP', 'ETH-USDT-SWAP', 'SOL-USDT-SWAP', 'DOGE-USDT-SWAP'];
    const sides: ('buy' | 'sell')[] = ['buy', 'sell'];
    const positionSides: ('long' | 'short')[] = ['long', 'short'];
    const instTypes = ['SWAP', 'FUTURES', 'SPOT'];
    const marginModes: ('cross' | 'isolated')[] = ['cross', 'isolated'];
    const statuses: ('filled' | 'partial' | 'cancelled')[] = ['filled', 'partial', 'cancelled'];

    const data: TradeHistoryRecord[] = [];

    for (let i = 0; i < 50; i++) {
        const instId = instruments[Math.floor(Math.random() * instruments.length)];
        const side = sides[Math.floor(Math.random() * sides.length)];
        const positionSide = positionSides[Math.floor(Math.random() * positionSides.length)];
        const size = Math.random() * 10 + 0.1;
        const price = Math.random() * 50000 + 20000;
        const amount = size * price;
        const fee = amount * 0.0005; // 0.05% 手续费
        const pnl = (Math.random() - 0.5) * amount * 0.1; // -5% 到 +5% 的盈亏
        const pnlRate = pnl / amount;

        data.push({
            rowId: `trade_${i + 1}`,
            exchangeCode: 'okx',
            instId,
            instType: instTypes[Math.floor(Math.random() * instTypes.length)],
            side,
            positionSide,
            size,
            price,
            amount,
            fee,
            pnl,
            pnlRate,
            leverage: Math.floor(Math.random() * 20) + 1,
            marginMode: marginModes[Math.floor(Math.random() * marginModes.length)],
            orderId: `order_${Date.now()}_${i}`,
            tradeId: `trade_${Date.now()}_${i}`,
            timestamp: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString(),
            status: statuses[Math.floor(Math.random() * statuses.length)]
        });
    }

    return data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}

// 表格配置
const {
    columns,
    data,
    getData,
    loading: tableLoading,
    mobilePagination,
    searchParams,
    resetSearchParams
} = useTable({
    apiFn: async () => {
        // 模拟API调用
        await new Promise(resolve => setTimeout(resolve, 1000));
        const mockData = generateMockData();
        // 应用筛选条件后的数据
        const filtered = filteredData.value;
        const total = filtered.length;
        return {
            data: {
                records: filtered,
                total: total,
                size: 20,
                current: 1,
                pages: total > 0 ? Math.ceil(total / 20) : 0
            }
        };
    },
    apiParams: {
        pageNum: 1,
        pageSize: 20
    },
    columns: () => [
        {
            key: 'timestamp',
            title: '交易时间',
            align: 'left',
            width: 160,
            fixed: 'left',
            render: (row: TradeHistoryRecord) => {
                const date = new Date(row.timestamp);
                return h('div', { class: 'timestamp-cell' }, [
                    h('div', { class: 'date-part' }, date.toLocaleDateString()),
                    h('div', { class: 'time-part' }, date.toLocaleTimeString())
                ]);
            }
        },
        {
            key: 'instId',
            title: '交易对',
            align: 'left',
            width: 180,
            render: (row: TradeHistoryRecord) => {
                const config = INST_TYPE_MAP[row.instType];
                return h('div', { class: 'trading-pair-cell' }, [
                    h('div', { class: 'pair-main' }, [
                        h('span', { class: 'pair-symbol' }, row.instId),
                        config ? h('span', {
                            class: 'pair-type',
                            style: { color: config.color, backgroundColor: config.bgColor }
                        }, [
                            h('span', { class: 'type-icon' }, config.icon),
                            h('span', {}, config.label)
                        ]) : null
                    ])
                ]);
            }
        },
        {
            key: 'side',
            title: '交易方向',
            align: 'center',
            width: 120,
            render: (row: TradeHistoryRecord) => {
                const sideConfig = POSITION_SIDE_MAP[row.positionSide];
                const isBuy = row.side === 'buy';
                return h('div', { class: 'side-cell' }, [
                    h(NTag, {
                        type: isBuy ? 'success' : 'error',
                        size: 'small'
                    }, {
                        default: () => isBuy ? '买入' : '卖出'
                    }),
                    h('div', { class: 'position-side', style: { color: sideConfig?.color } }, [
                        h('span', { class: 'side-icon' }, sideConfig?.icon),
                        h('span', {}, sideConfig?.label || row.positionSide)
                    ])
                ]);
            }
        },
        {
            key: 'price',
            title: '成交价格',
            align: 'right',
            width: 140,
            render: (row: TradeHistoryRecord) => {
                return h('div', { class: 'price-cell' }, [
                    h('span', { class: 'price-value' }, formatNumber(row.price, 4)),
                    h('span', { class: 'price-currency' }, 'USDT')
                ]);
            }
        },
        {
            key: 'size',
            title: '成交数量',
            align: 'right',
            width: 140,
            render: (row: TradeHistoryRecord) => {
                return h('div', { class: 'size-cell' }, [
                    h('span', { class: 'size-value' }, formatNumber(row.size, 6)),
                    h('span', { class: 'size-currency' }, row.instId.split('-')[0])
                ]);
            }
        },
        {
            key: 'amount',
            title: '成交金额',
            align: 'right',
            width: 140,
            render: (row: TradeHistoryRecord) => {
                return h('div', { class: 'amount-cell' }, [
                    h('span', { class: 'amount-value' }, formatNumber(row.amount, 2)),
                    h('span', { class: 'amount-currency' }, 'USDT')
                ]);
            }
        },
        {
            key: 'fee',
            title: '手续费',
            align: 'right',
            width: 120,
            render: (row: TradeHistoryRecord) => {
                return h('div', { class: 'fee-cell' }, [
                    h('span', { class: 'fee-value' }, formatNumber(row.fee, 4)),
                    h('span', { class: 'fee-currency' }, 'USDT')
                ]);
            }
        },
        {
            key: 'pnl',
            title: '盈亏',
            align: 'right',
            width: 140,
            render: (row: TradeHistoryRecord) => {
                return h('div', { class: 'pnl-cell' }, [
                    h('div', { class: 'pnl-amount' }, [
                        h('span', {
                            class: 'pnl-value',
                            style: { color: getPnlColor(row.pnl) }
                        }, `${row.pnl >= 0 ? '+' : ''}${formatNumber(row.pnl, 2)}`),
                        row.pnl !== 0 ? h(NIcon, {
                            size: 14,
                            color: getPnlColor(row.pnl),
                            class: 'pnl-trend-icon'
                        }, {
                            default: () => row.pnl > 0 ? h(RiseOutlined) : h(FallOutlined)
                        }) : null
                    ]),
                    h('span', {
                        class: 'pnl-rate',
                        style: { color: getPnlColor(row.pnlRate) }
                    }, formatPercent(row.pnlRate))
                ]);
            }
        },
        {
            key: 'leverage',
            title: '杠杆',
            align: 'center',
            width: 80,
            render: (row: TradeHistoryRecord) => {
                return h('span', { class: 'leverage-badge' }, `${row.leverage}x`);
            }
        },
        {
            key: 'status',
            title: '状态',
            align: 'center',
            width: 100,
            render: (row: TradeHistoryRecord) => {
                const statusMap = {
                    filled: { label: '已成交', type: 'success' as const },
                    partial: { label: '部分成交', type: 'warning' as const },
                    cancelled: { label: '已取消', type: 'error' as const }
                };
                const status = statusMap[row.status];
                return h(NTag, {
                    type: status.type,
                    size: 'small'
                }, {
                    default: () => status.label
                });
            }
        },
        {
            key: 'operate',
            title: '操作',
            align: 'center',
            width: 100,
            fixed: 'right',
            render: (row: TradeHistoryRecord) => {
                return h(NSpace, { size: 8 }, {
                    default: () => [
                        h(NTooltip, {}, {
                            trigger: () => h(NButton, {
                                size: 'small',
                                type: 'primary',
                                ghost: true,
                                onClick: () => handleViewDetail(row)
                            }, {
                                default: () => '详情'
                            }),
                            default: () => '查看交易详情'
                        })
                    ]
                });
            }
        }
    ]
});

// 交易所选项
const exchangeOptions = computed(() => [
    { label: '全部交易所', value: 'all' },
    ...smExchangeCodeOptions.value
]);

// 产品类型选项
const instTypeOptions = [
    { label: '全部类型', value: 'all' },
    { label: '现货', value: 'SPOT' },
    { label: '永续合约', value: 'SWAP' },
    { label: '交割合约', value: 'FUTURES' },
    { label: '期权', value: 'OPTION' }
];

// 交易方向选项
const sideOptions = [
    { label: '全部方向', value: 'all' },
    { label: '买入', value: 'buy' },
    { label: '卖出', value: 'sell' }
];

// 过滤后的数据
const filteredData = computed(() => {
    let filtered = data.value || [];

    // 交易所筛选
    if (exchangeFilter.value !== 'all') {
        filtered = filtered.filter(item => item.exchangeCode === exchangeFilter.value);
    }

    // 产品类型筛选
    if (instTypeFilter.value !== 'all') {
        filtered = filtered.filter(item => item.instType === instTypeFilter.value);
    }

    // 交易方向筛选
    if (sideFilter.value !== 'all') {
        filtered = filtered.filter(item => item.side === sideFilter.value);
    }

    // 快速搜索
    if (quickFilter.value) {
        const filter = quickFilter.value.toLowerCase();
        filtered = filtered.filter(item =>
            item.instId?.toLowerCase().includes(filter) ||
            item.orderId?.toLowerCase().includes(filter) ||
            item.tradeId?.toLowerCase().includes(filter)
        );
    }

    // 日期范围筛选
    if (dateRange.value) {
        const [start, end] = dateRange.value;
        filtered = filtered.filter(item => {
            const timestamp = new Date(item.timestamp).getTime();
            return timestamp >= start && timestamp <= end;
        });
    }

    // 高级筛选
    if (advancedFilters.value.minAmount !== null) {
        filtered = filtered.filter(item => item.amount >= advancedFilters.value.minAmount!);
    }
    if (advancedFilters.value.maxAmount !== null) {
        filtered = filtered.filter(item => item.amount <= advancedFilters.value.maxAmount!);
    }
    if (advancedFilters.value.minPnl !== null) {
        filtered = filtered.filter(item => item.pnl >= advancedFilters.value.minPnl!);
    }
    if (advancedFilters.value.maxPnl !== null) {
        filtered = filtered.filter(item => item.pnl <= advancedFilters.value.maxPnl!);
    }
    if (advancedFilters.value.onlyProfit) {
        filtered = filtered.filter(item => item.pnl > 0);
    }
    if (advancedFilters.value.onlyLoss) {
        filtered = filtered.filter(item => item.pnl < 0);
    }

    return filtered;
});

// 统计数据
const statistics = computed(() => {
    const trades = filteredData.value;

    const totalTrades = trades.length;
    const totalAmount = trades.reduce((sum: number, trade: TradeHistoryRecord) => sum + trade.amount, 0);
    const totalFee = trades.reduce((sum: number, trade: TradeHistoryRecord) => sum + trade.fee, 0);
    const totalPnl = trades.reduce((sum: number, trade: TradeHistoryRecord) => sum + trade.pnl, 0);

    const buyTrades = trades.filter(trade => trade.side === 'buy').length;
    const sellTrades = trades.filter(trade => trade.side === 'sell').length;
    const profitTrades = trades.filter(trade => trade.pnl > 0).length;
    const lossTrades = trades.filter(trade => trade.pnl < 0).length;

    const winRate = totalTrades > 0 ? (profitTrades / totalTrades) * 100 : 0;

    return {
        totalTrades,
        totalAmount,
        totalFee,
        totalPnl,
        buyTrades,
        sellTrades,
        profitTrades,
        lossTrades,
        winRate
    };
});

// 事件处理函数
function handleRefresh() {
    getData();
}

function handleViewDetail(row: TradeHistoryRecord) {
    message.info(`查看交易详情: ${row.tradeId}`);
    // TODO: 实现交易详情弹窗
}

async function handleExport() {
    exportLoading.value = true;
    try {
        // 模拟导出
        await new Promise(resolve => setTimeout(resolve, 2000));
        message.success('导出成功');
    } catch (error) {
        message.error('导出失败');
    } finally {
        exportLoading.value = false;
    }
}

function resetFilters() {
    quickFilter.value = '';
    exchangeFilter.value = 'okx';
    instTypeFilter.value = 'all';
    sideFilter.value = 'all';
    dateRange.value = null;
    advancedFilters.value = {
        minAmount: null,
        maxAmount: null,
        minPnl: null,
        maxPnl: null,
        onlyProfit: false,
        onlyLoss: false
    };
    getData();
}

// 生命周期
onMounted(() => {
    getData();
});
</script>

<template>
    <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
        <!-- 统计概览 -->
        <NCard class="stats-card" :bordered="false" size="small">
            <div class="stats-content">
                <!-- 主要统计 -->
                <div class="main-stat">
                    <div class="stat-value" :style="{ color: getPnlColor(statistics.totalPnl) }">
                        <NIcon :component="statistics.totalPnl >= 0 ? RiseOutlined : FallOutlined"
                            :color="getPnlColor(statistics.totalPnl)" />
                        {{ statistics.totalPnl >= 0 ? '+' : '' }}{{ formatNumber(statistics.totalPnl, 2) }} USDT
                    </div>
                    <div class="stat-label">总盈亏</div>
                </div>

                <!-- 次要统计 -->
                <div class="secondary-stats">
                    <div class="stat-item">
                        <span class="stat-number">{{ statistics.totalTrades }}</span>
                        <span class="stat-text">笔交易</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">{{ formatNumber(statistics.winRate, 1) }}%</span>
                        <span class="stat-text">胜率</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">{{ formatNumber(statistics.totalAmount, 0) }}</span>
                        <span class="stat-text">成交额(USDT)</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number">{{ formatNumber(statistics.totalFee, 2) }}</span>
                        <span class="stat-text">手续费(USDT)</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number text-success">{{ statistics.profitTrades }}</span>
                        <span class="stat-text">盈利</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-number text-error">{{ statistics.lossTrades }}</span>
                        <span class="stat-text">亏损</span>
                    </div>
                </div>
            </div>
        </NCard>

        <!-- 筛选搜索区域 -->
        <NCard class="search-card" :bordered="false" size="small">
            <div class="search-content">
                <!-- 基础筛选 -->
                <div class="basic-filters">
                    <NInput v-model:value="quickFilter" placeholder="搜索交易对/订单ID/交易ID..." clearable class="search-input">
                        <template #prefix>
                            <NIcon :component="SearchOutlined" />
                        </template>
                    </NInput>

                    <NSelect v-model:value="exchangeFilter" :options="exchangeOptions" placeholder="交易所"
                        class="filter-select" />

                    <NSelect v-model:value="instTypeFilter" :options="instTypeOptions" placeholder="产品类型"
                        class="filter-select" />

                    <NSelect v-model:value="sideFilter" :options="sideOptions" placeholder="交易方向"
                        class="filter-select" />

                    <NDatePicker v-model:value="dateRange" type="datetimerange" clearable placeholder="选择时间范围"
                        class="date-picker">
                        <template #date-icon>
                            <NIcon :component="CalendarOutlined" />
                        </template>
                    </NDatePicker>
                </div>

                <!-- 操作按钮 -->
                <div class="search-actions">
                    <NButton @click="showAdvancedFilter = !showAdvancedFilter" quaternary>
                        <template #icon>
                            <NIcon :component="FilterOutlined" />
                        </template>
                        高级筛选
                    </NButton>

                    <NButton @click="resetFilters" quaternary>
                        重置
                    </NButton>

                    <NButton @click="handleRefresh" :loading="tableLoading">
                        <template #icon>
                            <NIcon :component="ReloadOutlined" />
                        </template>
                        刷新
                    </NButton>

                    <NButton @click="handleExport" :loading="exportLoading" type="primary">
                        <template #icon>
                            <NIcon :component="DownloadOutlined" />
                        </template>
                        导出
                    </NButton>
                </div>
            </div>

            <!-- 高级筛选面板 -->
            <div v-if="showAdvancedFilter" class="advanced-filters">
                <div class="advanced-filter-content">
                    <div class="filter-group">
                        <label>成交金额范围 (USDT)</label>
                        <div class="range-inputs">
                            <NInput v-model:value="advancedFilters.minAmount" placeholder="最小金额" type="number"
                                size="small" />
                            <span class="range-separator">-</span>
                            <NInput v-model:value="advancedFilters.maxAmount" placeholder="最大金额" type="number"
                                size="small" />
                        </div>
                    </div>

                    <div class="filter-group">
                        <label>盈亏范围 (USDT)</label>
                        <div class="range-inputs">
                            <NInput v-model:value="advancedFilters.minPnl" placeholder="最小盈亏" type="number"
                                size="small" />
                            <span class="range-separator">-</span>
                            <NInput v-model:value="advancedFilters.maxPnl" placeholder="最大盈亏" type="number"
                                size="small" />
                        </div>
                    </div>

                    <div class="filter-group">
                        <div class="switch-filters">
                            <div class="switch-item">
                                <NSwitch v-model:value="advancedFilters.onlyProfit" size="small" />
                                <span>仅显示盈利</span>
                            </div>
                            <div class="switch-item">
                                <NSwitch v-model:value="advancedFilters.onlyLoss" size="small" />
                                <span>仅显示亏损</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </NCard>

        <!-- 交易历史表格 -->
        <NCard title="交易历史明细" :bordered="false" size="small" class="card-wrapper sm:flex-1-hidden">
            <template #header-extra>
                <TableHeaderOperation :loading="tableLoading" :show-add="false" :show-delete="false" :show-export="true"
                    @refresh="getData" @export="handleExport">
                    <template #prefix>
                        <div class="table-info">
                            共 {{ statistics.totalTrades }} 条记录
                        </div>
                    </template>
                </TableHeaderOperation>
            </template>

            <NDataTable :columns="columns" :data="filteredData" :loading="tableLoading" :pagination="mobilePagination"
                :scroll-x="1400" :single-line="false" :flex-height="!appStore.isMobile" size="small" remote
                class="sm:h-full" />
        </NCard>
    </div>
</template>

<style scoped lang="scss">
/* 统计概览样式 */
.stats-card {
    flex-shrink: 0;
}

.stats-content {
    @apply flex items-center gap-6;
}

.main-stat {
    @apply flex flex-col items-center gap-1 px-4 py-2 bg-gray-50 rounded-lg;
    min-width: 180px;
}

.stat-value {
    @apply text-xl font-bold flex items-center gap-2;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.stat-label {
    @apply text-sm text-gray-600 font-medium;
}

.secondary-stats {
    @apply flex items-center gap-6 flex-1;
}

.stat-item {
    @apply flex flex-col items-center gap-1;
    min-width: 80px;
}

.stat-number {
    @apply text-lg font-bold text-gray-900;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.stat-text {
    @apply text-xs text-gray-500 font-medium;
}

.text-success {
    @apply text-green-600;
}

.text-error {
    @apply text-red-600;
}

/* 搜索筛选样式 */
.search-card {
    flex-shrink: 0;
}

.search-content {
    @apply flex items-center justify-between gap-3;
}

.basic-filters {
    @apply flex items-center gap-2 flex-1;
}

.search-input {
    @apply w-48;
}

.filter-select {
    @apply w-28;
}

.date-picker {
    @apply w-64;
}

.search-actions {
    @apply flex items-center gap-1;
}

/* 高级筛选样式 */
.advanced-filters {
    @apply mt-4 pt-4 border-t border-gray-200;
}

.advanced-filter-content {
    @apply grid grid-cols-1 md:grid-cols-3 gap-4;
}

.filter-group {
    @apply flex flex-col gap-2;
}

.filter-group label {
    @apply text-sm font-medium text-gray-600;
}

.range-inputs {
    @apply flex items-center gap-2;
}

.range-separator {
    @apply text-gray-400 px-1;
}

.switch-filters {
    @apply flex flex-col gap-2;
}

.switch-item {
    @apply flex items-center gap-2;
}

.switch-item span {
    @apply text-sm text-gray-600;
}

/* 表格信息样式 */
.table-info {
    @apply text-sm text-gray-500 font-medium;
}

/* 卡片包装器样式 */
.card-wrapper {
    @apply flex flex-col;
}

/* 表格单元格样式 */
.timestamp-cell {
    @apply flex flex-col gap-1;
}

.date-part {
    @apply text-sm font-medium text-gray-900;
}

.time-part {
    @apply text-xs text-gray-500;
}

.trading-pair-cell {
    @apply flex flex-col gap-1;
}

.pair-main {
    @apply flex items-center gap-2;
}

.pair-symbol {
    @apply font-bold text-gray-900;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.pair-type {
    @apply text-xs px-2 py-1 rounded-full font-semibold flex items-center gap-1;
}

.type-icon {
    @apply text-xs;
}

.side-cell {
    @apply flex flex-col items-center gap-1;
}

.position-side {
    @apply flex items-center gap-1 text-xs;
}

.side-icon {
    @apply text-xs;
}

.price-cell,
.size-cell,
.amount-cell,
.fee-cell {
    @apply flex flex-col items-end gap-1;
}

.price-value,
.size-value,
.amount-value,
.fee-value {
    @apply font-semibold text-gray-900;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.price-currency,
.size-currency,
.amount-currency,
.fee-currency {
    @apply text-xs text-gray-500;
}

.pnl-cell {
    @apply flex flex-col items-end gap-1;
}

.pnl-amount {
    @apply flex items-center gap-1;
}

.pnl-value {
    @apply font-bold;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.pnl-rate {
    @apply text-xs font-semibold;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.pnl-trend-icon {
    @apply ml-1;
}

.leverage-badge {
    @apply text-xs px-2 py-1 rounded bg-blue-100 text-blue-700 font-mono font-semibold;
}

/* 统计组件样式 */
:deep(.n-statistic .n-statistic-value) {
    @apply font-bold;
    font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

:deep(.n-statistic .n-statistic-label) {
    @apply text-sm text-gray-600 font-medium;
}

/* 响应式设计 */
@media (max-width: 1024px) {
    .stats-content {
        @apply flex-wrap gap-3;
    }

    .secondary-stats {
        @apply flex-wrap gap-3;
    }

    .search-content {
        @apply flex-col items-stretch gap-2;
    }

    .basic-filters {
        @apply flex-wrap gap-2;
    }

    .search-input {
        @apply w-full;
    }

    .filter-select {
        @apply w-full;
    }

    .date-picker {
        @apply w-full;
    }

    .advanced-filter-content {
        @apply grid-cols-1;
    }
}

@media (max-width: 768px) {
    .stats-content {
        @apply flex-col gap-2;
    }

    .main-stat {
        @apply w-full py-2;
    }

    .secondary-stats {
        @apply grid grid-cols-3 gap-2 w-full;
    }

    .stat-item {
        @apply min-w-0;
    }

    .search-actions {
        @apply flex-wrap gap-1;
    }
}

@media (max-width: 480px) {
    .secondary-stats {
        @apply grid-cols-2 gap-1;
    }

    .basic-filters {
        @apply flex-col gap-1;
    }

    .search-actions {
        @apply w-full justify-center gap-1;
    }

    .range-inputs {
        @apply flex-col gap-1;
    }

    .range-separator {
        @apply hidden;
    }

    .stat-number {
        @apply text-sm;
    }

    .stat-value {
        @apply text-base;
    }

    .main-stat {
        @apply py-1;
    }
}
</style>
