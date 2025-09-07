<script setup lang="tsx">
import { computed, h, onMounted, onUnmounted, ref } from 'vue';
import {
  NBadge,
  NButton,
  NCard,
  NDataTable,
  NInput,
  NModal,
  NSelect,
  NSpace,
  NSpin,
  NTabPane,
  NTabs,
  NTag
} from 'naive-ui';
import {
  fetchCollectExchangeInstrument,
  fetchGetExchangeInstrumentCollectList,
  fetchGetExchangeInstrumentList
} from '@/service/api/exchange/instrument';
import { useAppStore } from '@/store/modules/app';
import { useTabStore } from '@/store/modules/tab';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { useDownload } from '@/hooks/business/download';
import { useRouterPush } from '@/hooks/common/router';
import KlineModal from './modules/kline-modal.vue';

defineOptions({
  name: 'OkxInstrumentList'
});

const appStore = useAppStore();
const { download } = useDownload();
const { routerPushByKey } = useRouterPush();
const tabStore = useTabStore();

// 市场类型配置
const marketTypes = [
  { key: 'all', label: '全部', icon: '🌍', count: 0 },
  { key: 'favorites', label: '自选', icon: '⭐', count: 0 }
];

// 计价货币配置
const quoteCurrencyTypes = [
  { key: 'all-quote', label: '全部', icon: '💱', count: 0 },
  { key: 'usdt', label: 'USDT', icon: '💵', count: 0 },
  { key: 'btc', label: 'BTC', icon: '₿', count: 0 },
  { key: 'eth', label: 'ETH', icon: 'Ξ', count: 0 }
];

// 交易类型配置
const instTypes = [
  { key: 'all-inst', label: '全部', icon: '📋', count: 0 },
  { key: 'spot', label: '现货', icon: '💰', count: 0 },
  { key: 'futures', label: '合约', icon: '📊', count: 0 },
  { key: 'swap', label: '永续', icon: '🔄', count: 0 },
  { key: 'options', label: '期权', icon: '📈', count: 0 }
];

// 交易所配置
const exchangeOptions = [
  { label: 'OKX', value: 'okx' },
  { label: 'Binance', value: 'binance' },
  { label: 'Huobi', value: 'huobi' }
];

const selectedExchange = ref('okx');

const activeMarket = ref('all');
const activeQuoteCurrency = ref('usdt'); // 默认USDT
const activeInstType = ref('all-inst');
const searchValue = ref('');
const sortField = ref('volume');
const sortOrder = ref<'asc' | 'desc'>('desc');
const favoritesList = ref<Set<string>>(new Set());
const isRealTimeUpdate = ref(true);
const priceAnimations = ref<Record<string, 'up' | 'down' | null>>({});

// K线弹窗状态
const showKlineModal = ref(false);
const currentInstrument = ref<string>('');

// 搜索过滤
const filteredSearchParams = computed(() => {
  const params: any = {
    pageNum: 1,
    pageSize: 100,
    instType: null,
    quoteCurrency: null,
    searchValue: searchValue.value || null
  };

  // 处理特殊市场类型（自选）
  if (activeMarket.value === 'favorites') {
    // 处理自选逻辑 - 这里应该只显示收藏的交易对
    // 但仍然可以结合计价货币和交易类型进行进一步过滤
  }

  // 处理计价货币过滤（第一个筛选条件）
  if (activeQuoteCurrency.value !== 'all-quote') {
    switch (activeQuoteCurrency.value) {
      case 'usdt':
        params.quoteCurrency = 'USDT';
        break;
      case 'btc':
        params.quoteCurrency = 'BTC';
        break;
      case 'eth':
        params.quoteCurrency = 'ETH';
        break;
    }
  }

  // 处理交易类型过滤（第二个筛选条件）
  if (activeInstType.value !== 'all-inst') {
    switch (activeInstType.value) {
      case 'spot':
        params.instType = 'SPOT';
        break;
      case 'futures':
        params.instType = 'FUTURES';
        break;
      case 'swap':
        params.instType = 'SWAP';
        break;
      case 'options':
        params.instType = 'OPTION';
        break;
    }
  }

  return params;
});

const {
  columns,
  columnChecks,
  data,
  getData,
  getDataByPage,
  loading,
  mobilePagination,
  searchParams,
  resetSearchParams
} = useTable({
  apiFn: async (params: any) => {
    console.log('🌐 API调用开始:', {
      exchange: selectedExchange.value,
      params
    });
    
    try {
      const result = await fetchGetExchangeInstrumentList(selectedExchange.value, params);
      console.log('✅ API调用成功:', {
        success: !!result.data,
        dataLength: result.data?.length || 0,
        error: result.error,
        result
      });
      
      if (result.error) {
        console.error('❌ API返回错误:', result.error);
        return { data: [], error: result.error };
      }
      
      return result;
    } catch (error) {
      console.error('❌ API调用异常:', error);
      throw error;
    }
  },
  apiParams: {
    pageNum: 1,
    pageSize: 20,
    instType: null,
    quoteCurrency: 'USDT', // 默认USDT，与activeQuoteCurrency保持一致
    searchValue: null
  },
  immediate: false, // 先设置为false，让我们在onMounted中手动调用
  columns: () => [
    {
      key: 'favorite',
      title: '',
      width: 40,
      align: 'center',
      render: (row: any) => {
        const isFavorite = favoritesList.value.has(row.instId);
        return h(
          NButton,
          {
            text: true,
            type: isFavorite ? 'warning' : 'default',
            onClick: (e: Event) => {
              e.stopPropagation();
              handleToggleFavorite(row.instId);
            }
          },
          {
            default: () =>
              h(
                'span',
                {
                  class: isFavorite ? 'text-yellow-500' : 'text-gray-400'
                },
                isFavorite ? '★' : '☆'
              )
          }
        );
      }
    },
    {
      key: 'instId',
      title: '交易对',
      minWidth: 160,
      fixed: 'left',
      render: (row: any) => {
        return h(
          'div',
          {
            class: 'flex items-center gap-2 cursor-pointer hover:text-primary transition-colors',
            onClick: () => handleViewDetails(row)
          },
          [
            h('img', {
              style: 'width: 20px; height: 20px',
              src: `https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/128/color/${(row.baseCurrency || '').toLowerCase()}.png`,
              alt: row.baseCurrency,
              onError: (e: any) => {
                e.target.src =
                  'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/128/color/generic.png';
              }
            }),
            h('span', { class: 'font-semibold' }, row.instId)
          ]
        );
      }
    },
    {
      key: 'lastPrice',
      title: '最新价',
      align: 'right',
      minWidth: 120,
      sortable: true,
      render: (row: any) => {
        const animClass = priceAnimations.value[row.instId];
        return h(
          'div',
          {
            class: [
              'font-mono font-semibold text-base transition-all duration-300',
              animClass === 'up' ? 'text-green-500' : '',
              animClass === 'down' ? 'text-red-500' : ''
            ]
          },
          row.lastPrice || '--'
        );
      }
    },
    {
      key: 'priceChange24h',
      title: '24h涨跌',
      align: 'right',
      minWidth: 100,
      sortable: true,
      render: (row: any) => {
        const change = row.priceChange24h || 0;
        const changePercent = row.priceChangePercent24h || 0;
        const isPositive = change >= 0;

        return h(
          'span',
          {
            class: ['font-semibold', isPositive ? 'text-green-500' : 'text-red-500']
          },
          `${isPositive ? '+' : ''}${changePercent.toFixed(2)}%`
        );
      }
    },
    {
      key: 'high24h',
      title: '24h最高',
      align: 'right',
      minWidth: 100,
      render: (row: any) => h('span', { class: 'font-mono' }, row.high24h || '--')
    },
    {
      key: 'low24h',
      title: '24h最低',
      align: 'right',
      minWidth: 100,
      render: (row: any) => h('span', { class: 'font-mono' }, row.low24h || '--')
    },
    {
      key: 'volume24h',
      title: '24h成交量',
      align: 'right',
      minWidth: 120,
      sortable: true,
      render: (row: any) => {
        const volume = row.volume24h || 0;
        return h('span', { class: 'font-semibold' }, formatVolume(volume));
      }
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 150,
      fixed: 'right',
      render: (row: any) => {
        return h('div', { class: 'flex-center gap-1' }, [
          h(
            NButton,
            {
              size: 'small',
              type: 'primary',
              onClick: (e: Event) => {
                e.stopPropagation();
                handleTrade(row.instId, row.instType || 'SPOT');
              }
            },
            { default: () => '交易' }
          ),
          h(
            NButton,
            {
              size: 'small',
              onClick: (e: Event) => {
                e.stopPropagation();
                handleViewKline(row.instId);
              }
            },
            { default: () => 'K线' }
          )
        ]);
      }
    }
  ]
});

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, checkedRowKeys, onBatchDeleted, onDeleted } =
  useTableOperate(data, getData);

// 格式化成交量
function formatVolume(num: number): string {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
  return num.toFixed(2);
}

// 切换收藏
async function handleToggleFavorite(instId: string) {
  try {
    if (favoritesList.value.has(instId)) {
      favoritesList.value.delete(instId);
      window.$message?.info('已取消收藏');
    } else {
      favoritesList.value.add(instId);
      const { error } = await fetchCollectExchangeInstrument('okx', instId);
      if (!error) {
        window.$message?.success('收藏成功');
      }
    }
  } catch (error) {
    console.error('收藏操作失败:', error);
  }
}

// 查看详情
function handleViewDetails(row: any) {
  handleTrade(row.instId, row.instType || 'SPOT');
}

// 查看K线
function handleViewKline(instId: string) {
  currentInstrument.value = instId;
  showKlineModal.value = true;
}

// 跳转交易页面
function handleTrade(instId: string, instType: string = 'SPOT') {
  routerPushByKey('okx_trade', {
    query: {
      instId,
      exchangeCode: 'okx',
      instType
    }
  }).then(() => {
    setTimeout(() => {
      const typeMap: Record<string, string> = {
        SPOT: '现货',
        FUTURES: '期货',
        OPTION: '期权'
      };
      const typeLabel = typeMap[instType] || instType;
      const title = `${instId} ${typeLabel}`;
      tabStore.setTabLabel(title);
    }, 100);
  });
}

// 处理市场切换
function handleMarketChange(key: string) {
  activeMarket.value = key;
  Object.assign(searchParams, filteredSearchParams.value);
  getData();
}

// 处理计价货币切换
function handleQuoteCurrencyChange(key: string) {
  activeQuoteCurrency.value = key;
  Object.assign(searchParams, filteredSearchParams.value);
  getData();
}

// 处理交易类型切换
function handleInstTypeChange(key: string) {
  activeInstType.value = key;
  Object.assign(searchParams, filteredSearchParams.value);
  getData();
}

// 处理交易所切换
function handleExchangeChange(value: string) {
  selectedExchange.value = value;
  Object.assign(searchParams, filteredSearchParams.value);
  getData();
}

// 处理搜索
function handleSearch() {
  Object.assign(searchParams, filteredSearchParams.value);
  getData();
}

// 排序处理
function handleSort(field: string) {
  if (sortField.value === field) {
    sortOrder.value = sortOrder.value === 'asc' ? 'desc' : 'asc';
  } else {
    sortField.value = field;
    sortOrder.value = 'desc';
  }
}

// 模拟实时价格更新
let priceUpdateTimer: any = null;

function startPriceUpdate() {
  if (!isRealTimeUpdate.value) return;

  priceUpdateTimer = setInterval(() => {
    data.value.slice(0, 5).forEach(item => {
      const random = Math.random();
      if (random > 0.7) {
        const changeType = random > 0.85 ? 'up' : 'down';
        priceAnimations.value[item.instId] = changeType;

        setTimeout(() => {
          priceAnimations.value[item.instId] = null;
        }, 500);
      }
    });
  }, 3000);
}

function stopPriceUpdate() {
  if (priceUpdateTimer) {
    clearInterval(priceUpdateTimer);
    priceUpdateTimer = null;
  }
}

// 加载收藏列表
async function loadFavorites() {
  try {
    const { data: favList } = await fetchGetExchangeInstrumentCollectList('okx');
    if (favList) {
      favoritesList.value = new Set(favList.map((item: any) => item.instId));
    }
  } catch (error) {
    console.error('加载收藏列表失败:', error);
  }
}

// 导出数据
function handleExport() {
  download('/okx/instrument/export', searchParams, `交易品种信息_${new Date().getTime()}.xlsx`);
}

// 重置搜索
function handleResetSearch() {
  resetSearchParams();
}

onMounted(async () => {
  console.log('🔧 页面挂载开始');
  console.log('📊 当前筛选状态:', {
    selectedExchange: selectedExchange.value,
    activeMarket: activeMarket.value,
    activeQuoteCurrency: activeQuoteCurrency.value,
    activeInstType: activeInstType.value
  });
  
  // 确保初始筛选参数与默认值一致
  const finalParams = filteredSearchParams.value;
  console.log('🔄 计算后的筛选参数:', finalParams);
  
  Object.assign(searchParams, finalParams);
  console.log('✅ 最终searchParams:', JSON.parse(JSON.stringify(searchParams)));
  
  try {
    // 重新获取数据
    await getData();
    console.log('📈 数据获取完成，数据量:', data.value.length);
    console.log('📋 实际数据内容:', data.value.slice(0, 2)); // 显示前两条数据
  } catch (error) {
    console.error('❌ getData调用失败:', error);
  }
  
  loadFavorites();
  startPriceUpdate();
});

onUnmounted(() => {
  stopPriceUpdate();
});
</script>

<template>
  <div class="instrument-page h-full flex flex-col overflow-hidden">
    <!-- 主体内容区 -->
    <NCard :bordered="false" size="small" class="flex-1 flex flex-col overflow-hidden">
      <!-- 顶部操作栏 - 固定高度 -->
      <div class="market-header">
        <div class="header-left">
          <!-- 交易所选择 -->
          <div class="filter-section">
            <span class="filter-label">交易所</span>
            <NSelect
              v-model:value="selectedExchange"
              :options="exchangeOptions"
              size="small"
              style="width: 100px"
              @update:value="handleExchangeChange"
            />
          </div>

          <!-- 市场类型 -->
          <div class="filter-section">
            <span class="filter-label">市场</span>
            <NTabs
              v-model:value="activeMarket"
              type="segment"
              size="small"
              @update:value="handleMarketChange"
            >
              <NTabPane v-for="market in marketTypes" :key="market.key" :name="market.key">
                <template #tab>
                  <span class="tab-label">
                    <span>{{ market.icon }}</span>
                    <span>{{ market.label }}</span>
                  </span>
                </template>
              </NTabPane>
            </NTabs>
          </div>

          <!-- 计价货币 -->
          <div class="filter-section">
            <span class="filter-label">计价货币</span>
            <NTabs
              v-model:value="activeQuoteCurrency"
              type="segment"
              size="small"
              @update:value="handleQuoteCurrencyChange"
            >
              <NTabPane v-for="quote in quoteCurrencyTypes" :key="quote.key" :name="quote.key">
                <template #tab>
                  <span class="tab-label">
                    <span>{{ quote.icon }}</span>
                    <span>{{ quote.label }}</span>
                  </span>
                </template>
              </NTabPane>
            </NTabs>
          </div>

          <!-- 交易类型 -->
          <div class="filter-section">
            <span class="filter-label">类型</span>
            <NTabs 
              v-model:value="activeInstType" 
              type="segment" 
              size="small" 
              @update:value="handleInstTypeChange"
            >
              <NTabPane v-for="inst in instTypes" :key="inst.key" :name="inst.key">
                <template #tab>
                  <span class="tab-label">
                    <span>{{ inst.icon }}</span>
                    <span>{{ inst.label }}</span>
                  </span>
                </template>
              </NTabPane>
            </NTabs>
          </div>
        </div>

        <!-- 右侧操作区 -->
        <div class="market-controls">
          <NSpace align="center" size="small">
            <NInput
              v-model:value="searchValue"
              placeholder="搜索交易对"
              size="small"
              clearable
              style="width: 200px"
              @update:value="handleSearch"
            >
              <template #prefix>
                <icon-ic-round-search />
              </template>
            </NInput>

            <NButton
              size="small"
              :type="isRealTimeUpdate ? 'primary' : 'default'"
              @click="isRealTimeUpdate = !isRealTimeUpdate"
            >
              <template #icon>
                <icon-ic-round-refresh :class="{ 'animate-spin': isRealTimeUpdate }" />
              </template>
              {{ isRealTimeUpdate ? '实时' : '暂停' }}
            </NButton>
          </NSpace>
        </div>
      </div>

      <!-- 数据表格区域 - 自适应剩余高度 -->
      <div class="table-container flex-1 overflow-hidden">
        <NDataTable
          :columns="columns"
          :data="data"
          size="small"
          :scroll-x="1200"
          :loading="loading"
          remote
          :row-key="row => row.instId"
          :pagination="mobilePagination"
          :row-class-name="() => 'market-row'"
          class="modern-table"
          :max-height="'calc(100vh - 200px)'"
        />
      </div>
    </NCard>

    <!-- K线弹窗组件 -->
    <KlineModal 
      v-model:show="showKlineModal" 
      :inst-id="currentInstrument" 
      :exchange-code="selectedExchange" 
    />
  </div>
</template>

<style scoped>
/* 页面整体布局 */
.instrument-page {
  background: var(--n-body-color);
  padding: 12px;
}

/* 顶部操作栏样式 */
.market-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--n-border-color);
  background: var(--n-card-color);
  flex-shrink: 0;
  min-height: 80px;
  gap: 16px;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 24px;
  flex: 1;
}

.filter-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.filter-label {
  font-size: 12px;
  color: var(--n-text-color-depth-3);
  font-weight: 500;
  white-space: nowrap;
}

.tab-label {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  padding: 2px 8px;
  font-weight: 500;
}

.market-controls {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12px;
}

/* 表格容器 */
.table-container {
  position: relative;
  background: var(--n-card-color);
}

/* 表格样式优化 */
:deep(.modern-table) {
  height: 100%;
  
  .n-data-table-wrapper {
    height: 100%;
    display: flex;
    flex-direction: column;
    max-height: calc(100vh - 200px);
  }
  
  .n-data-table-base-table-header {
    flex-shrink: 0;
    background: var(--n-color);
    border-bottom: 2px solid var(--n-border-color);
  }
  
  .n-data-table-base-table-body {
    flex: 1;
    overflow-y: auto; /* 只允许垂直滚动 */
    min-height: 300px; /* 确保表格主体有足够高度 */
  }
  
  /* 当没有数据时的占位空间 */
  .n-data-table-empty {
    min-height: 300px !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
  }
  
  /* 确保分页器固定在底部 */
  .n-data-table__pagination {
    flex-shrink: 0 !important;
    padding: 12px 16px !important;
    border-top: 1px solid var(--n-border-color) !important;
    background: var(--n-card-color) !important;
    display: flex !important;
    justify-content: center !important;
    align-items: center !important;
    height: 60px !important; /* 固定高度 */
  }

  /* 行样式 */
  .market-row {
    transition: all 0.2s ease;
    cursor: pointer;
    border-bottom: 1px solid var(--n-border-color);

    &:hover {
      background: var(--n-color-hover) !important;
      transform: translateZ(0);
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
    }
  }

  /* 表头样式 */
  .n-data-table-th {
    background: var(--n-color) !important;
    font-weight: 600;
    font-size: 13px;
    color: var(--n-text-color-depth-2) !important;
    border-bottom: 2px solid var(--n-border-color) !important;
  }

  /* 单元格样式 */
  .n-data-table-td {
    padding: 12px 16px !important;
    font-size: 13px;
    border-bottom: 1px solid var(--n-border-color-shallow) !important;
  }
}

/* 动画效果 */
.animate-spin {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .header-left {
    gap: 16px;
  }
  
  .filter-section {
    gap: 4px;
  }
  
  .tab-label {
    font-size: 12px;
    padding: 2px 6px;
  }
}

@media (max-width: 768px) {
  .instrument-page {
    padding: 8px;
  }
  
  .market-header {
    flex-direction: column;
    align-items: stretch;
    padding: 12px 16px;
    gap: 12px;
    min-height: auto;
  }

  .header-left {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }
  
  .filter-section {
    gap: 6px;
  }

  .market-controls {
    width: 100%;
    justify-content: space-between;
  }
  
  :deep(.modern-table) {
    .n-data-table-td {
      padding: 8px 12px !important;
      font-size: 12px;
    }
  }
}

@media (max-width: 480px) {
  .market-controls {
    flex-direction: column;
    gap: 8px;
  }
  
  .market-controls :deep(.n-input) {
    width: 100% !important;
  }
}
</style>
