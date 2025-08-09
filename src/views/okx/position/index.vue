<script setup lang="ts">
import { computed, h, ref, watch } from 'vue';
import {
  NBadge,
  NButton,
  NCard,
  NDataTable,
  NDivider,
  NGrid,
  NGridItem,
  NIcon,
  NInput,
  NPopconfirm,
  NProgress,
  NSelect,
  NSpace,
  NStatistic,
  NSwitch,
  NTag,
  NTooltip,
  useMessage
} from 'naive-ui';
import {
  FallOutlined,
  ReloadOutlined,
  RiseOutlined,
  SearchOutlined,
  SyncOutlined,
  WarningOutlined
} from '@vicons/antd';
import {
  fetchBatchDeleteExchangePosition,
  fetchGetExchangePositionList,
  fetchSyncExchangePosition
} from '@/service/api/exchange/position';
import { useAppStore } from '@/store/modules/app';
import { useAuth } from '@/hooks/business/auth';
import { useDownload } from '@/hooks/business/download';
import { useDict } from '@/hooks/business/dict';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { useRouterPush } from '@/hooks/common/router';
import { $t } from '@/locales';
import {
  formatNumber,
  formatPercent,
  formatLeverage,
  getPnlColor,
  getRiskInfo,
  INST_TYPE_MAP,
  MARGIN_MODE_MAP,
  POSITION_SIDE_MAP
} from '@/utils/exchangeUtils';
import TableHeaderOperation from '@/components/advanced/table-header-operation.vue';
import ButtonIcon from '@/components/custom/button-icon.vue';
import ExchangePositionOperateDrawer from './modules/okx-position-operate-drawer.vue';

defineOptions({
  name: 'ExchangePositionList'
});

const appStore = useAppStore();
const { routerPushByKey } = useRouterPush();
const { download } = useDownload();
const { hasAuth } = useAuth();
const message = useMessage();

// 字典数据
const { options: smExchangeCodeOptions } = useDict('sm_exchange_code');

// 视图模式 - 默认显示卡片样式
const viewMode = ref<'card' | 'table'>('card');
const showOnlyProfit = ref(false);
const quickFilter = ref('');
const exchangeFilter = ref('okx');
const sortBy = ref<'pnl' | 'amount' | 'time'>('pnl');
const sortOrder = ref<'asc' | 'desc'>('desc');

// 同步相关状态
const syncLoading = ref(false);
const selectedSyncExchange = ref('okx');

// 交易所选项 - 使用字典数据
const exchangeOptions = computed(() => [
  { label: '全部交易所', value: 'all' },
  ...smExchangeCodeOptions.value
]);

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
  apiFn: fetchGetExchangePositionList,
  apiParams: {
    pageNum: 1,
    pageSize: 20,
    exchangeCode: '',
    userId: '',
    instType: '',
    marginMode: '',
    positionId: '',
    positionSide: '',
    instId: '',
    positionCurrency: '',
    positionCreateTime: '',
    positionUpdateTime: ''
  },
  columns: () => [
    {
      type: 'selection',
      align: 'center',
      width: 48,
      fixed: 'left'
    },
    {
      key: 'instId',
      title: '交易对',
      align: 'left',
      width: 180,
      fixed: 'left',
      render: (row: any) => {
        const config = INST_TYPE_MAP[row.instType];
        return h('div', { class: 'trading-pair-cell' }, [
          h('div', { class: 'pair-main' }, [
            h('span', {
              class: 'pair-symbol clickable',
              onClick: () => handleGoToTrade(row.instId, row.exchangeCode)
            }, row.instId || '--'),
            config
              ? h('span', { class: 'pair-type', style: { color: config.color, backgroundColor: config.bgColor } }, [
                h('span', { class: 'type-icon' }, config.icon),
                h('span', {}, config.label)
              ])
              : null
          ])
        ]);
      }
    },
    {
      key: 'positionInfo',
      title: '持仓信息',
      align: 'left',
      width: 200,
      render: (row: any) => {
        const sideConfig = POSITION_SIDE_MAP[row.positionSide];
        const marginConfig = MARGIN_MODE_MAP[row.marginMode];

        return h('div', { class: 'position-info-cell' }, [
          h('div', { class: 'position-side', style: { backgroundColor: sideConfig?.bgColor } }, [
            h('span', { class: 'side-icon' }, sideConfig?.icon),
            h(
              'span',
              { class: 'side-label', style: { color: sideConfig?.color } },
              sideConfig?.label || row.positionSide
            ),
            h('span', { class: 'leverage-badge' }, formatLeverage(row.leverage))
          ]),
          h('div', { class: 'margin-mode' }, [
            h('span', { class: 'mode-icon' }, marginConfig?.icon),
            h(
              'span',
              { class: 'mode-label', style: { color: marginConfig?.color } },
              marginConfig?.label || row.marginMode
            )
          ])
        ]);
      }
    },
    {
      key: 'positionAmount',
      title: '持仓数量',
      align: 'right',
      width: 160,
      render: (row: any) => {
        const amount = Number(row.positionAmount || 0);
        return h('div', { class: 'amount-cell' }, [
          h('span', { class: 'amount-value', style: { color: getPnlColor(amount) } }, formatNumber(amount, 6)),
          h('span', { class: 'amount-currency' }, row.positionCurrency || '--')
        ]);
      }
    },
    {
      key: 'priceInfo',
      title: '价格信息',
      align: 'right',
      width: 180,
      render: (row: any) => {
        return h('div', { class: 'price-info-cell' }, [
          h('div', { class: 'price-row' }, [
            h('span', { class: 'price-label' }, '标记'),
            h('span', { class: 'price-value mark-price' }, formatNumber(row.markPrice, 2))
          ]),
          h('div', { class: 'price-row' }, [
            h('span', { class: 'price-label' }, '开仓'),
            h('span', { class: 'price-value avg-price' }, formatNumber(row.averagePrice, 2))
          ]),
          row.liquidationPrice
            ? h('div', { class: 'price-row liquidation' }, [
              h(
                NTooltip,
                {},
                {
                  trigger: () => h('span', { class: 'price-label warning' }, '⚠ 强平'),
                  default: () => '强制平仓价格'
                }
              ),
              h('span', { class: 'price-value liq-price' }, formatNumber(row.liquidationPrice, 2))
            ])
            : null
        ]);
      }
    },
    {
      key: 'pnlInfo',
      title: '盈亏信息',
      align: 'right',
      width: 180,
      render: (row: any) => {
        const pnl = Number(row.unrealizedProfitLoss || 0);
        const pnlRate = Number(row.unrealizedProfitLossRate || 0);

        return h('div', { class: 'pnl-cell' }, [
          h('div', { class: 'pnl-amount' }, [
            h(
              'span',
              { class: 'pnl-value', style: { color: getPnlColor(pnl) } },
              `${pnl >= 0 ? '+' : ''}${formatNumber(pnl, 2)}`
            ),
            pnl !== 0
              ? h(
                NIcon,
                {
                  size: 16,
                  color: getPnlColor(pnl),
                  class: 'pnl-trend-icon'
                },
                {
                  default: () => (pnl > 0 ? h(RiseOutlined) : h(FallOutlined))
                }
              )
              : null
          ]),
          h('span', { class: 'pnl-rate', style: { color: getPnlColor(pnlRate) } }, formatPercent(pnlRate))
        ]);
      }
    },
    {
      key: 'marginInfo',
      title: '保证金信息',
      align: 'right',
      width: 200,
      render: (row: any) => {
        const ratio = Number(row.marginRatio || 0);
        const balance = Number(row.marginBalance || 0);
        const riskInfo = getRiskInfo(ratio, row.liquidationPrice, row.markPrice);

        return h('div', { class: 'margin-info-cell' }, [
          h('div', { class: 'margin-balance' }, [
            h('span', { class: 'balance-label' }, '余额'),
            h('span', { class: 'balance-value' }, formatNumber(balance, 2))
          ]),
          h('div', { class: 'margin-ratio' }, [
            h('span', { class: 'ratio-label' }, '保证金率'),
            h('div', { class: 'ratio-info' }, [
              h(NProgress, {
                type: 'line',
                percentage: riskInfo.percentage,
                color: riskInfo.color,
                railColor: '#f0f0f0',
                height: 6,
                showIndicator: false,
                style: { width: '60px', marginRight: '8px' }
              }),
              h('span', { class: 'ratio-value', style: { color: riskInfo.color } }, formatPercent(ratio)),
              ratio >= 0.8 ? h(NIcon, { size: 14, color: '#fa8c16' }, { default: () => h(WarningOutlined) }) : null
            ])
          ])
        ]);
      }
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 140,
      fixed: 'right',
      render: (row: any) => {
        const showEdit = hasAuth('position:exchangePosition:edit');
        const showDelete = hasAuth('position:exchangePosition:remove');

        if (!showEdit && !showDelete) return null;

        const buttons: any[] = [];

        if (showEdit) {
          buttons.push(
            h(
              NButton,
              {
                size: 'small',
                type: 'primary',
                ghost: true,
                onClick: () => edit(row.rowId)
              },
              { default: () => '编辑' }
            )
          );
        }

        if (showDelete) {
          buttons.push(
            h(
              NPopconfirm,
              {
                onPositiveClick: () => handleDelete(row.rowId)
              },
              {
                trigger: () =>
                  h(
                    NButton,
                    {
                      size: 'small',
                      type: 'error',
                      ghost: true
                    },
                    { default: () => '删除' }
                  ),
                default: () => '确认删除此持仓？'
              }
            )
          );
        }

        return h(NSpace, { size: 8 }, { default: () => buttons });
      }
    }
  ]
});

// 计算统计数据
const statistics = computed(() => {
  const positions = data.value || [];

  // 确保数字类型转换正确
  const totalPnl = positions.reduce((sum, pos) => {
    const pnl = Number(pos.unrealizedProfitLoss) || 0;
    return sum + pnl;
  }, 0);

  const totalValue = positions.reduce((sum, pos) => {
    const value = Number(pos.positionNotionalUsd) || 0;
    return sum + value;
  }, 0);

  const longCount = positions.filter(pos => pos.positionSide === 'long').length;
  const shortCount = positions.filter(pos => pos.positionSide === 'short').length;
  const profitCount = positions.filter(pos => {
    const pnl = Number(pos.unrealizedProfitLoss) || 0;
    return pnl > 0;
  }).length;
  const highRiskCount = positions.filter(pos => {
    const ratio = Number(pos.marginRatio) || 0;
    return ratio >= 0.8;
  }).length;

  return {
    totalPnl,
    totalValue,
    totalPositions: positions.length,
    longCount,
    shortCount,
    profitCount,
    lossCount: positions.length - profitCount,
    highRiskCount
  };
});

// 过滤后的数据
const filteredData = computed(() => {
  let filtered = data.value || [];

  // 交易所筛选
  if (exchangeFilter.value !== 'all') {
    filtered = filtered.filter(pos => pos.exchangeCode?.toLowerCase() === exchangeFilter.value);
  }

  if (showOnlyProfit.value) {
    filtered = filtered.filter(pos => (pos.unrealizedProfitLoss || 0) > 0);
  }

  if (quickFilter.value) {
    const filter = quickFilter.value.toLowerCase();
    filtered = filtered.filter(
      pos => pos.instId?.toLowerCase().includes(filter) || pos.positionCurrency?.toLowerCase().includes(filter)
    );
  }

  // 排序
  filtered.sort((a, b) => {
    let aVal;
    let bVal;
    switch (sortBy.value) {
      case 'pnl':
        aVal = a.unrealizedProfitLoss || 0;
        bVal = b.unrealizedProfitLoss || 0;
        break;
      case 'amount':
        aVal = Math.abs(a.positionAmount || 0);
        bVal = Math.abs(b.positionAmount || 0);
        break;
      case 'time':
        aVal = new Date(a.positionUpdateTime || 0).getTime();
        bVal = new Date(b.positionUpdateTime || 0).getTime();
        break;
      default:
        return 0;
    }
    return sortOrder.value === 'desc' ? bVal - aVal : aVal - bVal;
  });

  return filtered;
});

const { drawerVisible, operateType, editingData, handleAdd, handleEdit, checkedRowKeys, onBatchDeleted, onDeleted } =
  useTableOperate(data, getData);

async function handleBatchDelete() {
  const { error } = await fetchBatchDeleteExchangePosition(checkedRowKeys.value);
  if (error) return;
  onBatchDeleted();
}

async function handleDelete(rowId: string | number) {
  const { error } = await fetchBatchDeleteExchangePosition([rowId]);
  if (error) return;
  onDeleted();
}

function edit(rowId: string | number) {
  handleEdit('rowId', rowId);
}

function handleExport() {
  download('/position/exchangePosition/export', searchParams, `持仓数据_${new Date().getTime()}.xlsx`);
}

function handleRefresh() {
  getData();
}

// 同步持仓数据
async function handleSync() {
  // 检查上方交易所筛选器是否选择了具体交易所
  if (exchangeFilter.value === 'all') {
    message.warning('请先在上方筛选器中选择具体的交易所');
    return;
  }

  syncLoading.value = true;
  try {
    const { error } = await fetchSyncExchangePosition(exchangeFilter.value);
    if (!error) {
      message.success('同步成功');
      getDataByPage();
    }
  } catch (err) {
    message.error('同步失败，请重试');
  } finally {
    syncLoading.value = false;
  }
}

// 获取表格行样式类名
function getRowClassName(row: any) {
  const pnl = Number(row.unrealizedProfitLoss || 0);
  const risk = Number(row.marginRatio || 0);
  let classes = [];

  if (pnl > 0) classes.push('profit-row');
  else if (pnl < 0) classes.push('loss-row');

  if (risk >= 0.8) classes.push('high-risk-row');

  return classes.join(' ');
}

// 获取持仓卡片样式类名
function getPositionCardClass(position: any) {
  const pnl = Number(position.unrealizedProfitLoss || 0);
  const risk = Number(position.marginRatio || 0);
  let classes = [];

  if (pnl > 0) classes.push('profit-card');
  else if (pnl < 0) classes.push('loss-card');

  if (risk >= 0.8) classes.push('high-risk-card');

  return classes.join(' ');
}

// 跳转到交易页面 - 支持多标签页
async function handleGoToTrade(instId: string, exchangeCode: string) {
  try {
    // 从持仓数据中获取实际的交易类型
    const position = data.value?.find(pos => pos.instId === instId && pos.exchangeCode === exchangeCode);
    const instType = position?.instType || 'FUTURES';
    
    // 构建唯一的路由查询参数，确保每个交易对都能创建独立的标签页
    const tradeQuery = {
      instId,
      instType,
      exchangeCode,
      // 添加时间戳确保路由的唯一性，但只在首次打开时使用
      _t: Date.now().toString()
    };
    
    // 检查是否已经存在相同交易对的标签页
    const existingTabId = `okx_trade?instId=${instId}&instType=${instType}&exchangeCode=${exchangeCode}`;
    const existingTab = tabStore.tabs.find(tab => 
      tab.fullPath.includes(`instId=${instId}`) && 
      tab.fullPath.includes(`instType=${instType}`) && 
      tab.fullPath.includes(`exchangeCode=${exchangeCode}`)
    );
    
    if (existingTab) {
      // 如果标签页已存在，直接切换到该标签页
      await tabStore.switchRouteByTab(existingTab);
      console.log(`切换到已存在的交易标签页: ${instId} (${instType})`);
    } else {
      // 如果标签页不存在，创建新的标签页
      await routerPushByKey('okx_trade', {
        query: tradeQuery
      });
      console.log(`创建新的交易标签页: ${instId} (${instType})`, tradeQuery);
    }

    // 显示成功提示
    const exchangeName = exchangeCode.toUpperCase();
    const typeLabel = instType === 'SPOT' ? '现货' : '合约';
    message.success(`已打开 ${exchangeName} ${instId} ${typeLabel} 交易页面`);
    
  } catch (error) {
    console.error('跳转到交易页面失败:', error);
    message.error(`跳转到 ${instId} 交易页面失败，请重试`);
  }
}

// 监听交易所筛选器变化，立即触发查询
watch(exchangeFilter, () => {
  getDataByPage();
});
</script>

<template>
  <div class="position-dashboard">
    <!-- 统计概览 -->
    <div class="stats-section">
      <div class="stats-header">
        <h3 class="stats-title">持仓概览</h3>
        <div class="stats-summary">
          <span class="total-value" :style="{ color: getPnlColor(statistics.totalPnl) }">
            总盈亏: {{ statistics.totalPnl >= 0 ? '+' : '' }}{{ formatNumber(statistics.totalPnl, 2) }} USDT
          </span>
        </div>
      </div>

      <div class="stats-grid">
        <div class="stat-item">
          <div class="stat-icon total">
            <NIcon size="24" :component="SearchOutlined" />
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ statistics.totalPositions }}</div>
            <div class="stat-label">总持仓</div>
          </div>
        </div>

        <div class="stat-item">
          <div class="stat-icon long">
            <NIcon size="24" :component="RiseOutlined" />
          </div>
          <div class="stat-info">
            <div class="stat-value text-success">{{ statistics.longCount }}</div>
            <div class="stat-label">做多</div>
          </div>
        </div>

        <div class="stat-item">
          <div class="stat-icon short">
            <NIcon size="24" :component="FallOutlined" />
          </div>
          <div class="stat-info">
            <div class="stat-value text-error">{{ statistics.shortCount }}</div>
            <div class="stat-label">做空</div>
          </div>
        </div>

        <div class="stat-item">
          <div class="stat-icon profit">
            <span class="stat-emoji">💰</span>
          </div>
          <div class="stat-info">
            <div class="stat-value text-success">{{ statistics.profitCount }}</div>
            <div class="stat-label">盈利</div>
          </div>
        </div>

        <div class="stat-item">
          <div class="stat-icon loss">
            <span class="stat-emoji">📉</span>
          </div>
          <div class="stat-info">
            <div class="stat-value text-error">{{ statistics.lossCount }}</div>
            <div class="stat-label">亏损</div>
          </div>
        </div>

        <div class="stat-item">
          <div class="stat-icon risk">
            <NIcon size="24" :component="WarningOutlined" />
          </div>
          <div class="stat-info">
            <div class="stat-value text-warning">{{ statistics.highRiskCount }}</div>
            <div class="stat-label">高风险</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 工具栏 -->
    <div class="toolbar-section">
      <div class="toolbar-left">
        <NInput v-model:value="quickFilter" placeholder="搜索交易对..." clearable class="search-input">
          <template #prefix>
            <NIcon :component="SearchOutlined" />
          </template>
        </NInput>

        <NSelect v-model:value="exchangeFilter" :options="exchangeOptions" placeholder="交易所" class="filter-select" />

        <NSelect v-model:value="sortBy" :options="[
          { label: '盈亏', value: 'pnl' },
          { label: '持仓量', value: 'amount' },
          { label: '时间', value: 'time' }
        ]" class="filter-select" />

        <NButton :type="sortOrder === 'desc' ? 'primary' : 'default'" size="small"
          @click="sortOrder = sortOrder === 'desc' ? 'asc' : 'desc'">
          {{ sortOrder === 'desc' ? '↓' : '↑' }} {{ sortOrder === 'desc' ? '降序' : '升序' }}
        </NButton>

        <div class="view-toggle">
          <NButton :type="viewMode === 'card' ? 'primary' : 'default'" size="small" @click="viewMode = 'card'">
            卡片
          </NButton>
          <NButton :type="viewMode === 'table' ? 'primary' : 'default'" size="small" @click="viewMode = 'table'">
            表格
          </NButton>
        </div>
      </div>

      <div class="toolbar-right">
        <div class="filter-toggle">
          <NSwitch v-model:value="showOnlyProfit" />
          <span>仅盈利</span>
        </div>

        <NButton size="small" :loading="loading" @click="handleRefresh">
          <template #icon>
            <NIcon :component="ReloadOutlined" />
          </template>
          刷新
        </NButton>
      </div>
    </div>

    <!-- 持仓展示区域 -->
    <div class="positions-section">
      <div class="section-header">
        <div class="section-title">
          <h3>我的持仓</h3>
          <NBadge :value="filteredData.length" :max="999" type="info" />
        </div>

        <div class="section-actions">
          <!-- 同步按钮 -->
          <NPopconfirm @positive-click="handleSync" :positive-button-props="{ loading: syncLoading }">
            <template #trigger>
              <NButton type="primary" size="small" :loading="syncLoading">
                <template #icon>
                  <NIcon :component="SyncOutlined" />
                </template>
                同步持仓
              </NButton>
            </template>
            这将覆盖当前数据，是否继续？
          </NPopconfirm>

          <TableHeaderOperation v-model:columns="columnChecks" :disabled-delete="checkedRowKeys.length === 0"
            :loading="loading" :show-add="hasAuth('position:exchangePosition:add')"
            :show-delete="hasAuth('position:exchangePosition:remove')"
            :show-export="hasAuth('position:exchangePosition:export')" @add="handleAdd" @delete="handleBatchDelete"
            @export="handleExport" @refresh="getData" />
        </div>
      </div>

      <!-- 卡片视图 -->
      <div v-if="viewMode === 'card'" class="positions-cards">
        <div v-if="loading" class="loading-container">
          <NSpin size="large" />
        </div>
        <div v-else-if="filteredData.length === 0" class="empty-container">
          <NEmpty description="暂无持仓数据" />
        </div>
        <div v-else class="cards-grid">
          <div v-for="position in filteredData" :key="position.rowId" class="position-card"
            :class="getPositionCardClass(position)">
            <!-- 卡片头部 -->
            <div class="card-header">
              <div class="trading-pair">
                <div class="pair-symbol clickable" @click="handleGoToTrade(position.instId, position.exchangeCode)">
                  {{ position.instId || '--' }}
                </div>
                <div class="pair-badges">
                  <NTag v-if="INST_TYPE_MAP[position.instType]"
                    :color="{ color: INST_TYPE_MAP[position.instType].color, borderColor: INST_TYPE_MAP[position.instType].color }"
                    size="small">
                    {{ INST_TYPE_MAP[position.instType].label }}
                  </NTag>
                  <NTag :type="position.positionSide === 'long' ? 'success' : 'error'" size="small">
                    {{ POSITION_SIDE_MAP[position.positionSide]?.label || position.positionSide }}
                  </NTag>
                </div>
              </div>
              <div class="card-actions">
                <NButton size="tiny" quaternary @click="edit(position.rowId)">
                  编辑
                </NButton>
              </div>
            </div>

            <!-- 卡片内容 -->
            <div class="card-content">
              <!-- 持仓信息 -->
              <div class="info-row">
                <div class="info-item">
                  <span class="info-label">持仓量</span>
                  <span class="info-value">
                    {{ formatNumber(position.positionAmount, 6) }} {{ position.positionCurrency }}
                  </span>
                </div>
                <div class="info-item">
                  <span class="info-label">杠杆</span>
                  <span class="info-value leverage">{{ formatLeverage(position.leverage) }}</span>
                </div>
              </div>

              <!-- 价格信息 -->
              <div class="info-row">
                <div class="info-item">
                  <span class="info-label">标记价</span>
                  <span class="info-value">{{ formatNumber(position.markPrice, 2) }}</span>
                </div>
                <div class="info-item">
                  <span class="info-label">开仓价</span>
                  <span class="info-value">{{ formatNumber(position.averagePrice, 2) }}</span>
                </div>
              </div>

              <!-- 盈亏信息 -->
              <div class="pnl-section">
                <div class="pnl-main">
                  <span class="pnl-label">未实现盈亏</span>
                  <div class="pnl-values">
                    <span class="pnl-amount" :style="{ color: getPnlColor(position.unrealizedProfitLoss) }">
                      {{ position.unrealizedProfitLoss >= 0 ? '+' : '' }}{{ formatNumber(position.unrealizedProfitLoss,
                        2)
                      }}
                    </span>
                    <span class="pnl-rate" :style="{ color: getPnlColor(position.unrealizedProfitLossRate) }">
                      {{ formatPercent(position.unrealizedProfitLossRate) }}
                    </span>
                  </div>
                </div>
              </div>

              <!-- 风险信息 -->
              <div v-if="position.marginRatio >= 0.6" class="risk-section">
                <div class="risk-indicator">
                  <NIcon :component="WarningOutlined" />
                  <span>保证金率: {{ formatPercent(position.marginRatio) }}</span>
                  <span class="risk-level" :style="{ color: getRiskInfo(position.marginRatio).color }">
                    {{ getRiskInfo(position.marginRatio).level }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 表格视图 -->
      <div v-else class="positions-table">
        <NDataTable v-model:checked-row-keys="checkedRowKeys" :columns="columns" :data="filteredData" :loading="loading"
          :pagination="mobilePagination" :row-key="(row: any) => row.rowId" :scroll-x="1400" :single-line="false"
          :flex-height="!appStore.isMobile" :row-class-name="getRowClassName" size="small" remote
          class="modern-table" />
      </div>

      <ExchangePositionOperateDrawer v-model:visible="drawerVisible" :operate-type="operateType" :row-data="editingData"
        @submitted="getDataByPage" />
    </div>
  </div>
</template>

<style scoped>
/* 主容器 */
.position-dashboard {
  @apply h-full flex flex-col gap-4 p-4 bg-gray-50 overflow-hidden;
}

/* 统计概览区域 */
.stats-section {
  @apply bg-white rounded-xl shadow-sm border border-gray-200 p-6;
}

.stats-header {
  @apply flex items-center justify-between mb-6;
}

.stats-title {
  @apply text-xl font-bold text-gray-900 m-0;
}

.stats-summary {
  @apply flex items-center gap-4;
}

.total-value {
  @apply text-lg font-bold;
}

.stats-grid {
  @apply grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4;
}

.stat-item {
  @apply bg-gradient-to-br from-gray-50 to-white rounded-lg p-4 border border-gray-100 hover:shadow-md transition-all duration-200 cursor-pointer;
}

.stat-item:hover {
  transform: translateY(-2px);
}

.stat-icon {
  @apply w-12 h-12 rounded-full flex items-center justify-center mb-3 mx-auto;
}

.stat-icon.total {
  @apply bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600;
}

.stat-icon.long {
  @apply bg-gradient-to-br from-green-100 to-green-200 text-green-600;
}

.stat-icon.short {
  @apply bg-gradient-to-br from-red-100 to-red-200 text-red-600;
}

.stat-icon.profit {
  @apply bg-gradient-to-br from-emerald-100 to-emerald-200 text-emerald-600;
}

.stat-icon.loss {
  @apply bg-gradient-to-br from-rose-100 to-rose-200 text-rose-600;
}

.stat-icon.risk {
  @apply bg-gradient-to-br from-orange-100 to-orange-200 text-orange-600;
}

.stat-emoji {
  @apply text-2xl;
}

.stat-info {
  @apply text-center;
}

.stat-value {
  @apply text-2xl font-bold text-gray-900 mb-1;
}

.stat-label {
  @apply text-sm text-gray-500 font-medium;
}

/* 工具栏区域 */
.toolbar-section {
  @apply bg-white rounded-xl shadow-sm border border-gray-200 p-4 flex items-center justify-between gap-4;
}

.toolbar-left {
  @apply flex items-center gap-3 flex-1;
}

.toolbar-right {
  @apply flex items-center gap-3;
}

.search-input {
  @apply w-64 max-w-xs;
}

.filter-select {
  @apply w-32;
}

.filter-toggle {
  @apply flex items-center gap-2;
}

.filter-toggle span {
  @apply text-sm text-gray-600 font-medium;
}

.view-toggle {
  @apply flex items-center gap-1 ml-4 p-1 bg-gray-100 rounded-lg;
}

/* 持仓列表区域 */
.positions-section {
  @apply bg-white rounded-xl shadow-sm border border-gray-200 flex-1 flex flex-col overflow-hidden;
}

.section-header {
  @apply flex items-center justify-between p-6 border-b border-gray-200;
}

.section-title {
  @apply flex items-center gap-3;
}

.section-title h3 {
  @apply text-lg font-bold text-gray-900 m-0;
}

.section-actions {
  @apply flex items-center gap-2;
}

.positions-table {
  @apply flex-1 overflow-hidden;
}

/* 卡片视图样式 */
.positions-cards {
  @apply flex-1 overflow-auto p-6;
}

.loading-container {
  @apply flex items-center justify-center h-64;
}

.empty-container {
  @apply flex items-center justify-center h-64;
}

.cards-grid {
  @apply grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6;
}

.position-card {
  @apply bg-white border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer;
  border-left: 4px solid #e5e7eb;
}

.position-card:hover {
  transform: translateY(-2px);
}

.position-card.profit-card {
  border-left-color: #10b981;
  background: linear-gradient(135deg, rgba(16, 185, 129, 0.02) 0%, rgba(255, 255, 255, 1) 100%);
}

.position-card.loss-card {
  border-left-color: #ef4444;
  background: linear-gradient(135deg, rgba(239, 68, 68, 0.02) 0%, rgba(255, 255, 255, 1) 100%);
}

.position-card.high-risk-card {
  border-left-color: #f59e0b;
  box-shadow: 0 0 0 1px rgba(245, 158, 11, 0.2);
}

.card-header {
  @apply flex items-start justify-between mb-4;
}

.trading-pair {
  @apply flex-1;
}

.pair-symbol {
  @apply text-lg font-bold text-gray-900 mb-2;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.pair-badges {
  @apply flex items-center gap-2;
}

.card-actions {
  @apply flex items-center gap-1;
}

.card-content {
  @apply space-y-4;
}

.info-row {
  @apply flex items-center justify-between;
}

.info-item {
  @apply flex flex-col;
}

.info-label {
  @apply text-xs text-gray-500 mb-1;
}

.info-value {
  @apply text-sm font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.info-value.leverage {
  @apply bg-gray-100 text-gray-700 px-2 py-1 rounded text-xs;
}

.pnl-section {
  @apply bg-gray-50 rounded-lg p-3;
}

.pnl-main {
  @apply flex items-center justify-between;
}

.pnl-label {
  @apply text-sm text-gray-600 font-medium;
}

.pnl-values {
  @apply flex flex-col items-end gap-1;
}

.pnl-amount {
  @apply text-lg font-bold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.pnl-rate {
  @apply text-sm font-medium;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.risk-section {
  @apply bg-orange-50 border border-orange-200 rounded-lg p-3;
}

.risk-indicator {
  @apply flex items-center gap-2 text-sm;
}

.risk-level {
  @apply font-semibold;
}

/* 现代化表格样式 */
.modern-table {
  @apply h-full;
}

/* 表格单元格样式 */
.trading-pair-cell {
  @apply space-y-1;
}

.pair-main {
  @apply flex flex-col gap-1;
}

.pair-symbol {
  @apply font-bold text-base text-gray-900 tracking-wide;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.pair-symbol.clickable {
  @apply cursor-pointer hover:text-blue-600 transition-colors duration-200;
}

.pair-symbol.clickable:hover {
  text-decoration: underline;
}

.pair-type {
  @apply text-xs px-2 py-1 rounded-full flex items-center gap-1 w-fit;
}

.type-icon {
  @apply text-xs;
}

.position-info-cell {
  @apply space-y-2;
}

.position-side {
  @apply flex items-center gap-2 px-3 py-1 rounded-lg;
}

.side-icon {
  @apply text-base;
}

.side-label {
  @apply font-semibold text-sm;
}

.leverage-badge {
  @apply text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 font-mono;
}

.margin-mode {
  @apply flex items-center gap-1 text-xs;
}

.mode-icon {
  @apply text-sm;
}

.amount-cell {
  @apply flex flex-col items-end gap-1;
}

.amount-value {
  @apply font-mono font-semibold text-base;
}

.amount-currency {
  @apply text-xs text-gray-500;
}

.price-info-cell {
  @apply space-y-1;
}

.price-row {
  @apply flex items-center justify-between gap-2;
}

.price-row.liquidation {
  @apply text-orange-600;
}

.price-label {
  @apply text-xs text-gray-500 min-w-8;
}

.price-label.warning {
  @apply text-orange-600 font-medium;
}

.price-value {
  @apply font-mono text-sm;
}

.mark-price {
  @apply text-gray-900 font-semibold;
}

.avg-price {
  @apply text-gray-700;
}

.liq-price {
  @apply text-orange-600 font-semibold;
}

.pnl-cell {
  @apply flex flex-col items-end gap-1;
}

.pnl-amount {
  @apply flex items-center gap-1;
}

.pnl-value {
  @apply font-mono font-bold text-base;
}

.pnl-trend-icon {
  @apply ml-1;
}

.pnl-rate {
  @apply font-mono text-sm;
}

.margin-info-cell {
  @apply space-y-2;
}

.margin-balance {
  @apply flex items-center justify-between gap-2;
}

.balance-label {
  @apply text-xs text-gray-500;
}

.balance-value {
  @apply font-mono text-sm;
}

.margin-ratio {
  @apply flex items-center justify-between gap-2;
}

.ratio-label {
  @apply text-xs text-gray-500;
}

.ratio-info {
  @apply flex items-center gap-1;
}

.ratio-value {
  @apply font-mono text-xs font-semibold;
}

/* 表格行样式 */
:deep(.profit-row) {
  background-color: rgba(82, 196, 26, 0.02);
  border-left: 3px solid #52c41a;
}

:deep(.loss-row) {
  background-color: rgba(255, 77, 79, 0.02);
  border-left: 3px solid #ff4d4f;
}

:deep(.high-risk-row) {
  background-color: rgba(255, 140, 0, 0.02);
  border-left: 3px solid #fa8c16;
}

:deep(.n-data-table-th) {
  @apply bg-gray-50 font-semibold text-gray-700;
  border-bottom: 2px solid #e5e7eb;
}

:deep(.n-data-table-td) {
  @apply border-b border-gray-100;
  padding: 12px 16px;
}

:deep(.n-data-table-tr:hover .n-data-table-td) {
  @apply bg-blue-50;
}

/* 统计卡片样式 */
:deep(.n-statistic .n-statistic-value) {
  @apply text-xl font-bold;
}

:deep(.n-statistic .n-statistic-label) {
  @apply text-sm text-gray-600 font-medium;
}

/* 颜色定义 */
.text-success {
  color: #52c41a;
}

.text-error {
  color: #ff4d4f;
}

.text-warning {
  color: #fa8c16;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .position-dashboard {
    @apply p-2 gap-2;
  }

  .toolbar-section {
    @apply flex-col items-stretch gap-3;
  }

  .toolbar-left {
    @apply flex-wrap;
  }

  .search-input {
    @apply w-full;
  }

  .filter-select {
    @apply w-full;
  }

  :deep(.n-grid) {
    grid-template-columns: repeat(2, 1fr) !important;
  }
}

@media (max-width: 480px) {
  .stats-grid {
    @apply grid-cols-1;
  }
}
</style>
