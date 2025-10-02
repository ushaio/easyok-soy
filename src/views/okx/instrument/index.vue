<script setup lang="tsx">
import { computed, h, onMounted, onUnmounted, ref } from 'vue';
import { NButton, NCard, NDataTable, NInput, NSelect, NSpace, NTabPane, NTabs } from 'naive-ui';
import {
  fetchCollectExchangeInstrument,
  fetchGetExchangeInstrumentCollectList,
  fetchGetExchangeInstrumentList
} from '@/service/api/exchange/instrument';
import { useAppStore } from '@/store/modules/app';
import { useTabStore } from '@/store/modules/tab';
import { useRouterPush } from '@/hooks/common/router';
// import KlineModal from './modules/kline-modal.vue';

defineOptions({ name: 'OkxInstrumentList' });

const appStore = useAppStore();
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

// 基础状态
const selectedExchange = ref('okx');
const activeMarket = ref('all');
const activeQuoteCurrency = ref('usdt');
const activeInstType = ref('all-inst');
const searchValue = ref('');
const favoritesList = ref<Set<string>>(new Set());
const isRealTimeUpdate = ref(true);
const priceAnimations = ref<Record<string, 'up' | 'down' | null>>({});

// K线弹窗状态（已禁用）
// const showKlineModal = ref(false);
// const currentInstrument = ref<string>('');

// 表格状态
const loading = ref(false);
const tableData = ref<any[]>([]);
const pagination = ref({ page: 1, pageSize: 20, itemCount: 0 });

// 查询参数
const filteredSearchParams = computed(() => {
  const params: any = {
    pageNum: pagination.value.page,
    pageSize: pagination.value.pageSize,
    exchangeCode: selectedExchange.value,
    instType: null,
    quoteCurrency: null,
    searchValue: searchValue.value || null,
    params: {}
  };
  if (activeQuoteCurrency.value !== 'all-quote') {
    params.quoteCurrency = activeQuoteCurrency.value.toUpperCase();
  }
  if (activeInstType.value !== 'all-inst') {
    const map: Record<string, string> = { spot: 'SPOT', futures: 'FUTURES', swap: 'SWAP', options: 'OPTION' };
    params.instType = map[activeInstType.value];
  }
  return params;
});

// 列定义
const columns = computed(() => [
  {
    key: 'favorite',
    title: '',
    width: 40,
    align: 'center' as const,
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
          default: () => h('span', { class: isFavorite ? 'text-yellow-500' : 'text-gray-400' }, isFavorite ? '★' : '☆')
        }
      );
    }
  },
  {
    key: 'instId',
    title: '交易对',
    minWidth: 160,
    fixed: 'left' as const,
    render: (row: any) =>
      h(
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
              e.target.src = 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/128/color/generic.png';
            }
          }),
          h('span', { class: 'font-semibold' }, row.instId)
        ]
      )
  },
  {
    key: 'lastPrice',
    title: '最新价',
    align: 'right' as const,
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
    align: 'right' as const,
    minWidth: 100,
    sortable: true,
    render: (row: any) => {
      const change = row.priceChange24h || 0;
      const changePercent = row.priceChangePercent24h || 0;
      const isPositive = change >= 0;
      return h(
        'span',
        { class: ['font-semibold', isPositive ? 'text-green-500' : 'text-red-500'] },
        `${isPositive ? '+' : ''}${changePercent.toFixed(2)}%`
      );
    }
  },
  {
    key: 'high24h',
    title: '24h最高',
    align: 'right' as const,
    minWidth: 100,
    render: (row: any) => h('span', { class: 'font-mono' }, row.high24h || '--')
  },
  {
    key: 'low24h',
    title: '24h最低',
    align: 'right' as const,
    minWidth: 100,
    render: (row: any) => h('span', { class: 'font-mono' }, row.low24h || '--')
  },
  {
    key: 'volume24h',
    title: '24h成交量',
    align: 'right' as const,
    minWidth: 120,
    sortable: true,
    render: (row: any) => h('span', { class: 'font-semibold' }, formatVolume(row.volume24h || 0))
  },
  {
    key: 'operate',
    title: '操作',
    align: 'center' as const,
    width: 150,
    fixed: 'right' as const,
    render: (row: any) =>
      h('div', { class: 'flex-center gap-1' }, [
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
        )
        // K线按钮已禁用
        // h(
        //   NButton,
        //   {
        //     size: 'small',
        //     onClick: (e: Event) => {
        //       e.stopPropagation();
        //       handleViewKline(row.instId);
        //     }
        //   },
        //   { default: () => 'K线' }
        // )
      ])
  }
]);

// 工具
function formatVolume(num: number): string {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
  return num.toFixed(2);
}

// 收藏
async function handleToggleFavorite(instId: string) {
  try {
    if (favoritesList.value.has(instId)) {
      favoritesList.value.delete(instId);
      window.$message?.info('已取消收藏');
    } else {
      favoritesList.value.add(instId);
      const { error } = await fetchCollectExchangeInstrument('okx', instId);
      if (!error) window.$message?.success('收藏成功');
    }
  } catch (error) {
    console.error('收藏操作失败:', error);
  }
}

function handleViewDetails(row: any) {
  handleTrade(row.instId, row.instType || 'SPOT');
}
// K线功能已禁用
// function handleViewKline(instId: string) {
//   currentInstrument.value = instId;
//   showKlineModal.value = true;
// }
function handleTrade(instId: string, instType: string = 'SPOT') {
  routerPushByKey('okx_trade', { query: { instId, exchangeCode: 'okx', instType } }).then(() => {
    setTimeout(() => {
      const typeMap: Record<string, string> = { SPOT: '现货', FUTURES: '期货', OPTION: '期权' };
      tabStore.setTabLabel(`${instId} ${typeMap[instType] || instType}`);
    }, 100);
  });
}

// 交互
function handleMarketChange() {
  pagination.value.page = 1;
  fetchList();
}
function handleQuoteCurrencyChange() {
  pagination.value.page = 1;
  fetchList();
}
function handleInstTypeChange() {
  pagination.value.page = 1;
  fetchList();
}
function handleExchangeChange() {
  pagination.value.page = 1;
  fetchList();
}
function handleSearch() {
  pagination.value.page = 1;
  fetchList();
}

// 实时更新控制
function toggleRealTimeUpdate() {
  isRealTimeUpdate.value = !isRealTimeUpdate.value;
  if (isRealTimeUpdate.value) {
    startPriceUpdate();
    window.$message?.success('已开启实时更新');
  } else {
    stopPriceUpdate();
    window.$message?.info('已暂停实时更新');
  }
}
let priceUpdateTimer: any = null;
function startPriceUpdate() {
  if (!isRealTimeUpdate.value) return;
  priceUpdateTimer = setInterval(() => {
    tableData.value.slice(0, 5).forEach(item => {
      const r = Math.random();
      if (r > 0.7) {
        priceAnimations.value[item.instId] = r > 0.85 ? 'up' : 'down';
        setTimeout(() => (priceAnimations.value[item.instId] = null), 500);
      }
    });
  }, 3000);
}
function stopPriceUpdate() {
  if (priceUpdateTimer) clearInterval(priceUpdateTimer);
  priceUpdateTimer = null;
}

async function loadFavorites() {
  try {
    const { data: favList } = await fetchGetExchangeInstrumentCollectList('okx');
    if (favList && Array.isArray(favList)) {
      favoritesList.value = new Set(favList.map((item: any) => item.instId));
    }
  } catch (error) {
    console.error('加载收藏列表失败:', error);
  }
}

async function fetchList() {
  loading.value = true;
  try {
    const { data: res } = await fetchGetExchangeInstrumentList(selectedExchange.value, filteredSearchParams.value);
    const rows = (res && (res as any).rows) || [];
    const total = (res && (res as any).total) || 0;
    tableData.value = Array.isArray(rows) ? rows : [];
    pagination.value.itemCount = Number(total) || 0;
  } finally {
    loading.value = false;
  }
}

onMounted(() => {
  loadFavorites();
  fetchList();
  startPriceUpdate();
});
onUnmounted(() => stopPriceUpdate());
</script>

<template>
  <div class="instrument-page h-full flex flex-col gap-3 overflow-hidden">
    <NCard :bordered="false" size="small" class="filter-card">
      <div class="market-header">
        <div class="header-left">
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
          <div class="filter-section">
            <span class="filter-label">市场</span>
            <NTabs v-model:value="activeMarket" type="segment" size="small" @update:value="handleMarketChange">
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
          <div class="filter-section">
            <span class="filter-label">类型</span>
            <NTabs v-model:value="activeInstType" type="segment" size="small" @update:value="handleInstTypeChange">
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
              <template #prefix>🔍</template>
            </NInput>
            <NButton size="small" :type="isRealTimeUpdate ? 'primary' : 'default'" @click="toggleRealTimeUpdate">
              <template #icon>🔄</template>
              {{ isRealTimeUpdate ? '实时' : '暂停' }}
            </NButton>
          </NSpace>
        </div>
      </div>
    </NCard>

    <NCard :bordered="false" size="small" class="table-card flex-1">
      <NDataTable
        :columns="columns"
        :data="tableData"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1200"
        :loading="loading"
        remote
        :row-key="row => row.instId"
        :pagination="{
          page: pagination.page,
          pageSize: pagination.pageSize,
          itemCount: pagination.itemCount,
          showSizePicker: true,
          pageSizes: [10, 20, 50, 100],
          onUpdatePage: (p:number)=>{ pagination.page = p; fetchList(); },
          onUpdatePageSize: (s:number)=>{ pagination.pageSize = s; pagination.page = 1; fetchList(); }
        }"
        :row-class-name="() => 'market-row'"
        class="modern-table"
      />
    </NCard>

    <!-- K线弹窗组件已禁用 -->
    <!-- <KlineModal v-model:show="showKlineModal" :inst-id="currentInstrument" :exchange-code="selectedExchange" /> -->
  </div>
</template>

<style scoped>
.instrument-page {
  background: var(--n-body-color);
  padding: 12px;
}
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
.filter-card {
  flex-shrink: 0;
}
.table-card {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

/* 确保NCard内容正确布局 */
:deep(.table-card .n-card__content) {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 0 !important;
}

/* 表格容器布局 */
:deep(.modern-table) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

:deep(.modern-table .n-data-table-wrapper) {
  flex: 1;
  min-height: 0;
}

/* 分页器样式 */
:deep(.modern-table .n-data-table__pagination) {
  flex-shrink: 0;
  padding: 12px 16px;
  border-top: 1px solid var(--n-border-color);
}

:deep(.modern-table .market-row) {
  transition: all 0.2s ease;
  cursor: pointer;
}

:deep(.modern-table .n-data-table-th) {
  font-weight: 600;
  font-size: 13px;
}

:deep(.modern-table .n-data-table-td) {
  font-size: 13px;
}
.animate-spin {
  animation: spin 1s linear infinite;
}
@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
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
