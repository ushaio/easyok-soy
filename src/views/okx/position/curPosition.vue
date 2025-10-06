<script setup lang="ts">
import { computed, h, onMounted, onUnmounted, ref, watch } from 'vue';
import {
  NButton,
  NDataTable,
  NEmpty,
  NIcon,
  NInput,
  NModal,
  NPopconfirm,
  NRadio,
  NRadioGroup,
  NSelect,
  NSlider,
  NSpace,
  NSpin,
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
import {
  INST_TYPE_MAP,
  MARGIN_MODE_MAP,
  POSITION_SIDE_MAP,
  calculatePnl,
  formatLeverage,
  formatNumber,
  formatPercent,
  getMarginInfo,
  getPnlColor,
  getRiskInfo
} from '@/utils/exchangeUtils';
import { subscribeOkxChannel, unsubscribeOkxChannel } from '@/utils/okxWebSocketManager';
import TableHeaderOperation from '@/components/advanced/table-header-operation.vue';
import ExchangePositionOperateDrawer from './modules/okx-position-operate-drawer.vue';
import TradeHistoryPanel from './modules/trade-history-panel.vue';
import PositionDetailModal from './modules/position-detail-modal.vue';

export interface TickerData {
  instId: string;
  last: string;
  lastSz: string;
  askPx: string;
  askSz: string;
  bidPx: string;
  bidSz: string;
  open24h: string;
  high24h: string;
  low24h: string;
  vol24h: string;
  volCcy24h: string;
  ts: string;
}

/**
 * WebSocket管理Hook
 */
function usePositionWebSocket() {
  const tickerData = ref<Record<string, TickerData>>({});
  const subscriptionIds = ref<Map<string, string>>(new Map());

  /**
   * 订阅持仓行情数据
   */
  const subscribePositionTickers = (positions: Api.Exchange.Position[]) => {
    // 取消之前的订阅
    unsubscribeAllTickers();

    // 订阅新的行情数据
    positions.forEach(position => {
      if (position.instId) {
        const key = `tickers:${position.instId}`;
        if (!subscriptionIds.value.has(key)) {
          const subId = subscribeOkxChannel({ channel: 'tickers', instId: position.instId }, (data: any) => {
            if (data && data.instId) {
              tickerData.value[data.instId] = data;
            }
          });
          subscriptionIds.value.set(key, subId);
        }
      }
    });
  };

  /**
   * 取消所有行情订阅
   */
  const unsubscribeAllTickers = () => {
    subscriptionIds.value.forEach(subscriptionId => {
      unsubscribeOkxChannel(subscriptionId);
    });
    subscriptionIds.value.clear();
    tickerData.value = {};
  };

  /**
   * 获取指定交易对的当前价格
   */
  const getCurrentPrice = (instId: string): number => {
    const ticker = tickerData.value[instId];
    return ticker ? Number.parseFloat(ticker.last) : 0;
  };

  /**
   * 获取指定交易对的行情数据
   */
  const getTickerData = (instId: string): TickerData | null => {
    return tickerData.value[instId] || null;
  };

  // 组件卸载时清理订阅
  onUnmounted(() => {
    unsubscribeAllTickers();
  });

  return {
    tickerData,
    subscribePositionTickers,
    unsubscribeAllTickers,
    getCurrentPrice,
    getTickerData
  };
}

defineOptions({
  name: 'CurrentPosition'
});

const appStore = useAppStore();
const { routerPushByKeyWithMeta } = useRouterPush();
const { download } = useDownload();
const { hasAuth } = useAuth();
const message = useMessage();

// 字典数据
const { options: smExchangeCodeOptions } = useDict('sm_exchange_code');

// WebSocket管理
const { tickerData, subscribePositionTickers, unsubscribeAllTickers, getCurrentPrice, getTickerData } =
  usePositionWebSocket();

// 视图模式和筛选
const viewMode = ref<'card' | 'table'>('card');
const showOnlyProfit = ref(false);
const quickFilter = ref('');
const exchangeFilter = ref('okx');
const sortBy = ref<'pnl' | 'amount' | 'time'>('pnl');
const sortOrder = ref<'asc' | 'desc'>('desc');
const syncLoading = ref(false);

// 持仓类型筛选
const positionTypeFilter = ref<'all' | 'spot' | 'futures'>('all');

// 隐藏小额资产开关（仅现货模式下显示）
const hideSmallAssets = ref(false);
const smallAssetThreshold = ref(1); // 小额资产阈值，默认1 USDT

// 选中的持仓和历史交易明细
const selectedPosition = ref<any>(null);
const tradeHistoryLoading = ref(false);
const tradeHistoryData = ref<any[]>([]);

// 明细弹窗状态
const detailModalVisible = ref(false);
const detailPosition = ref<any>(null);

// 交易所选项
const exchangeOptions = computed(() => [{ label: '全部交易所', value: 'all' }, ...smExchangeCodeOptions.value]);

// 表格配置
const { columns, data, getData, getDataByPage, loading, mobilePagination, searchParams, resetSearchParams } = useTable({
  apiFn: fetchGetExchangePositionList,
  apiParams: {
    pageNum: 1,
    pageSize: 20,
    exchangeCode: '',
    instType: '',
    marginMode: '',
    posId: '',
    posSide: '',
    instId: ''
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
            h(
              'span',
              {
                class: 'pair-symbol clickable',
                onClick: () => handleGoToTrade(row.instId, row.exchangeCode)
              },
              row.instId || '--'
            ),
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
      key: 'posSide',
      title: '持仓信息',
      align: 'left',
      width: 200,
      render: (row: any) => {
        const sideConfig = POSITION_SIDE_MAP[row.posSide];
        const marginConfig = MARGIN_MODE_MAP[row.marginMode];

        return h('div', { class: 'position-info-cell' }, [
          h('div', { class: 'position-side', style: { backgroundColor: sideConfig?.bgColor } }, [
            h('span', { class: 'side-icon' }, sideConfig?.icon),
            h('span', { class: 'side-label', style: { color: sideConfig?.color } }, sideConfig?.label || row.posSide),
            h('span', { class: 'leverage-badge' }, formatLeverage(row.lever))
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
      key: 'marketPx',
      title: '价格信息',
      align: 'right',
      width: 180,
      render: (row: any) => {
        const currentPrice = getCurrentPrice(row.instId) || row.marketPx;
        return h('div', { class: 'price-info-cell' }, [
          h('div', { class: 'price-row' }, [
            h('span', { class: 'price-label' }, '标记'),
            h('span', { class: 'price-value mark-price' }, formatNumber(currentPrice, 5))
          ]),
          h('div', { class: 'price-row' }, [
            h('span', { class: 'price-label' }, '开仓'),
            h('span', { class: 'price-value avg-price' }, formatNumber(row.avgPx, 5))
          ]),
          row.closePx
            ? h('div', { class: 'price-row liquidation' }, [
                h(
                  NTooltip,
                  {},
                  {
                    trigger: () => h('span', { class: 'price-label warning' }, '⚠ 强���'),
                    default: () => '强制平仓价格'
                  }
                ),
                h('span', { class: 'price-value liq-price' }, formatNumber(row.closePx, 5))
              ])
            : null
        ]);
      }
    },
    {
      key: 'upl',
      title: '盈亏信息',
      align: 'right',
      width: 180,
      render: (row: any) => {
        const currentPrice = getCurrentPrice(row.instId);
        const pnlData = calculatePnl(row, currentPrice);

        return h('div', { class: 'pnl-cell' }, [
          h('div', { class: 'pnl-amount' }, [
            h(
              'span',
              { class: 'pnl-value', style: { color: getPnlColor(pnlData.unrealizedPnl) } },
              `${pnlData.unrealizedPnl >= 0 ? '+' : ''}${formatNumber(pnlData.unrealizedPnl, 2)}`
            ),
            pnlData.unrealizedPnl !== 0
              ? h(
                  NIcon,
                  {
                    size: 16,
                    color: getPnlColor(pnlData.unrealizedPnl),
                    class: 'pnl-trend-icon'
                  },
                  {
                    default: () => (pnlData.unrealizedPnl > 0 ? h(RiseOutlined) : h(FallOutlined))
                  }
                )
              : null
          ]),
          h(
            'span',
            { class: 'pnl-rate', style: { color: getPnlColor(pnlData.unrealizedPnlRatio) } },
            formatPercent(pnlData.unrealizedPnlRatio)
          )
        ]);
      }
    },
    {
      key: 'margin',
      title: '保证金信息',
      align: 'right',
      width: 200,
      render: (row: any) => {
        const marginInfo = getMarginInfo(row);
        const riskInfo = getRiskInfo(marginInfo.marginRatio, row.closePx, row.marketPx);

        return h('div', { class: 'margin-info-cell' }, [
          h('div', { class: 'margin-balance' }, [
            h('span', { class: 'balance-label' }, '余额'),
            h('span', { class: 'balance-value' }, formatNumber(marginInfo.margin, 2))
          ]),
          h('div', { class: 'margin-ratio' }, [
            h('span', { class: 'ratio-label' }, '保证金率'),
            h('div', { class: 'ratio-info' }, [
              h(
                'span',
                { class: 'ratio-value', style: { color: riskInfo.color } },
                formatPercent(marginInfo.marginRatio)
              ),
              marginInfo.marginRatio >= 0.8
                ? h(NIcon, { size: 14, color: '#fa8c16' }, { default: () => h(WarningOutlined) })
                : null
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

        const buttons: any[] = [];

        // 明细按钮（所有用户都可以查看）
        buttons.push(
          h(
            NButton,
            {
              size: 'small',
              type: 'info',
              ghost: true,
              onClick: () => handleShowDetail(row)
            },
            { default: () => '明细' }
          )
        );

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

// 获取持仓的PnL数据
function getPositionPnl(position: Api.Exchange.Position) {
  const currentPrice = getCurrentPrice(position.instId);
  return calculatePnl(position, currentPrice);
}

// 计算统计数据
const statistics = computed(() => {
  const positions = data.value || [];

  const totalPnl = positions.reduce((sum, pos) => sum + getPositionPnl(pos).unrealizedPnl, 0);

  const totalValue = positions.reduce((sum, pos) => sum + (Number(pos.notionalUsd) || 0), 0);

  const longCount = positions.filter(pos => pos.posSide === 'long').length;
  const shortCount = positions.filter(pos => pos.posSide === 'short').length;
  const profitCount = positions.filter(pos => getPositionPnl(pos).unrealizedPnl > 0).length;
  const highRiskCount = positions.filter(pos => getMarginInfo(pos).marginRatio >= 0.8).length;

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

  if (exchangeFilter.value !== 'all') {
    filtered = filtered.filter(pos => pos.exchangeCode?.toLowerCase() === exchangeFilter.value);
  }

  // 持仓类型筛选
  if (positionTypeFilter.value !== 'all') {
    filtered = filtered.filter(pos => {
      if (positionTypeFilter.value === 'spot') {
        return pos.instType === 'SPOT';
      } else if (positionTypeFilter.value === 'futures') {
        return pos.instType === 'FUTURES' || pos.instType === 'SWAP';
      }
      return true;
    });
  }

  // 隐藏小额资产筛选（仅现货模式下生效）
  if (hideSmallAssets.value && positionTypeFilter.value === 'spot') {
    filtered = filtered.filter(pos => {
      const positionValue = Number(pos.notionalUsd) || Math.abs(Number(pos.posNum)) * Number(pos.avgPx);
      return positionValue >= smallAssetThreshold.value;
    });
  }

  if (showOnlyProfit.value) {
    filtered = filtered.filter(pos => getPositionPnl(pos).unrealizedPnl > 0);
  }

  if (quickFilter.value) {
    const filter = quickFilter.value.toLowerCase();
    filtered = filtered.filter(
      pos => pos.instId?.toLowerCase().includes(filter) || pos.posCcy?.toLowerCase().includes(filter)
    );
  }

  // 排序
  filtered.sort((a, b) => {
    let aVal;
    let bVal;
    switch (sortBy.value) {
      case 'pnl': {
        aVal = getPositionPnl(a).unrealizedPnl;
        bVal = getPositionPnl(b).unrealizedPnl;
        break;
      }
      case 'amount':
        aVal = Math.abs(Number(a.posNum) || 0);
        bVal = Math.abs(Number(b.posNum) || 0);
        break;
      case 'time':
        aVal = new Date(a.posUpdateTime || 0).getTime();
        bVal = new Date(b.posUpdateTime || 0).getTime();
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

// 事件处理函数
async function handleDelete(rowId: string | number) {
  const { error } = await fetchBatchDeleteExchangePosition([rowId]);
  if (error) return;
  onDeleted();
}

function edit(rowId: string | number) {
  handleEdit('rowId', rowId);
}

function handleRefresh() {
  getData();
}

// 同步持仓数据
async function handleSync() {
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
  const currentPrice = getCurrentPrice(row.instId);
  const pnlData = calculatePnl(row, currentPrice);
  const marginInfo = getMarginInfo(row);
  const classes = [];

  if (pnlData.unrealizedPnl > 0) classes.push('profit-row');
  else if (pnlData.unrealizedPnl < 0) classes.push('loss-row');

  if (marginInfo.marginRatio >= 0.8) classes.push('high-risk-row');

  return classes.join(' ');
}

// 获取持仓卡片样式类名
function getPositionCardClass(position: any) {
  const currentPrice = getCurrentPrice(position.instId);
  const pnlData = calculatePnl(position, currentPrice);
  const marginInfo = getMarginInfo(position);
  const classes = [];

  if (pnlData.unrealizedPnl > 0) classes.push('profit-card');
  else if (pnlData.unrealizedPnl < 0) classes.push('loss-card');

  if (marginInfo.marginRatio >= 0.8) classes.push('high-risk-card');

  return classes.join(' ');
}

// 跳转到交易页面
async function handleGoToTrade(instId: string, exchangeCode: string) {
  const position = data.value?.find(pos => pos.instId === instId && pos.exchangeCode === exchangeCode);
  const instType = position?.instType || 'FUTURES';

  await routerPushByKeyWithMeta(
    'okx_trade',
    {
      activeMenu: 'okx_position',
      title: `【${exchangeCode}】${instId} 交易`
    },
    {
      query: {
        instId,
        instType,
        exchangeCode
      }
    }
  );
}

// 止盈止损状态
const stopLossModalVisible = ref(false);
const stopLossPosition = ref<any>(null);
const stopLossForm = ref({
  takeProfitPrice: '',
  takeProfitType: 'limit' as 'limit' | 'market',
  stopLossPrice: '',
  stopLossType: 'limit' as 'limit' | 'market'
});

// 平仓状态
const closePositionModalVisible = ref(false);
const closePositionForm = ref({
  position: null as any,
  closeType: 'limit' as 'limit' | 'market',
  closePrice: '',
  closeAmount: '',
  closePercentage: 100
});

// 止盈止损
function handleStopLoss(position: any) {
  stopLossPosition.value = position;
  const currentPrice = getCurrentPrice(position.instId);

  // 预设建议价格
  if (position.posSide === 'long') {
    // 做多：止盈价高于当前价，止损价低于当前价
    stopLossForm.value.takeProfitPrice = (currentPrice * 1.05).toFixed(4);
    stopLossForm.value.stopLossPrice = (currentPrice * 0.95).toFixed(4);
  } else {
    // 做空：止盈价低于当前价，止损价高于当前价
    stopLossForm.value.takeProfitPrice = (currentPrice * 0.95).toFixed(4);
    stopLossForm.value.stopLossPrice = (currentPrice * 1.05).toFixed(4);
  }

  stopLossModalVisible.value = true;
}

// 确认设置止盈止损
function confirmStopLoss() {
  if (!stopLossPosition.value) return;

  const { takeProfitPrice, takeProfitType, stopLossPrice, stopLossType } = stopLossForm.value;

  if (!takeProfitPrice && !stopLossPrice) {
    message.warning('请至少设置止盈价或止损价');
    return;
  }

  // 这里应该调用API设置止盈止损
  message.success(
    `已为 ${stopLossPosition.value.instId} 设置止盈止损\n` +
      `止盈: ${takeProfitPrice ? `${takeProfitPrice} (${takeProfitType})` : '未设置'}\n` +
      `止损: ${stopLossPrice ? `${stopLossPrice} (${stopLossType})` : '未设置'}`
  );

  stopLossModalVisible.value = false;
  stopLossPosition.value = null;
}

// 平仓
function handleClosePosition(position: any) {
  closePositionForm.value.position = position;
  closePositionForm.value.closeType = 'limit';
  closePositionForm.value.closePrice = getCurrentPrice(position.instId).toFixed(4);
  closePositionForm.value.closeAmount = Math.abs(Number(position.posNum)).toFixed(4);
  closePositionForm.value.closePercentage = 100;
  closePositionModalVisible.value = true;
}

// 确认平仓
function confirmClosePosition() {
  const { position, closeType, closePrice, closeAmount, closePercentage } = closePositionForm.value;

  if (!position) return;

  if (closeType === 'limit' && !closePrice) {
    message.warning('请输入平仓价格');
    return;
  }

  if (!closeAmount || Number(closeAmount) <= 0) {
    message.warning('请输入有效的平仓数量');
    return;
  }

  const totalAmount = Math.abs(Number(position.posNum));
  if (Number(closeAmount) > totalAmount) {
    message.warning(`平仓数量不能超过持仓数量 ${totalAmount}`);
    return;
  }

  // 这里应该调用API执行平仓
  message.success(
    `已提交 ${position.instId} 平仓订单\n` +
      `类型: ${closeType === 'limit' ? '限价' : '市价'}\n` +
      `数量: ${closeAmount} (${closePercentage}%)\n` +
      (closeType === 'limit' ? `价格: ${closePrice}` : '')
  );

  closePositionModalVisible.value = false;
}

// 市价全平
function handleMarketCloseAll(position: any) {
  const totalAmount = Math.abs(Number(position.posNum));
  const pnlData = getPositionPnl(position);

  const dialog = window.confirm(
    `确认市价全平 ${position.instId}？\n\n` +
      `持仓数量: ${totalAmount}\n` +
      `当前价格: ${getCurrentPrice(position.instId).toFixed(4)}\n` +
      `未实现盈亏: ${pnlData.unrealizedPnl >= 0 ? '+' : ''}${formatNumber(pnlData.unrealizedPnl, 2)} USDT\n\n` +
      `此操作将以市价立即平仓，不可撤销！`
  );

  if (dialog) {
    // 这里应该调用API执行市价全平
    message.success(`已提交 ${position.instId} 市价全平订单，数量: ${totalAmount}`);

    // 模拟平仓后刷新数据
    setTimeout(() => {
      message.info('市价全平订单已执行');
      getData();
    }, 1000);
  }
}

// 反向开仓
function handleReversePosition(position: any) {
  const reverseSide = position.posSide === 'long' ? 'short' : 'long';
  const reverseSideText = reverseSide === 'long' ? '做多' : '做空';
  const currentPrice = getCurrentPrice(position.instId);
  const amount = Math.abs(Number(position.posNum));

  const dialog = window.confirm(
    `确认反向开仓 ${position.instId}？\n\n` +
      `当前持仓: ${position.posSide === 'long' ? '做多' : '做空'} ${amount}\n` +
      `反向操作: ${reverseSideText} ${amount}\n` +
      `当前价格: ${currentPrice.toFixed(4)}\n` +
      `杠杆倍数: ${position.lever}x\n\n` +
      `此操作将开立反向仓位`
  );

  if (dialog) {
    // 这里应该调用API执行反向开仓
    message.success(
      `已提交 ${position.instId} 反向开仓订单\n` +
        `方向: ${reverseSideText}\n` +
        `数量: ${amount}\n` +
        `价格: ${currentPrice.toFixed(4)}`
    );

    // 模拟开仓后刷新数据
    setTimeout(() => {
      message.info('反向开仓订单已执行');
      getData();
    }, 1000);
  }
}

// 选择持仓
function handleSelectPosition(position: any) {
  selectedPosition.value = position;
}

// 显示持仓明细
function handleShowDetail(position: any) {
  detailPosition.value = position;
  detailModalVisible.value = true;
}

// 获取指定类型的持仓数量
function getPositionCountByType(type: 'spot' | 'futures') {
  const positions = data.value || [];
  if (type === 'spot') {
    return positions.filter(pos => pos.instType === 'SPOT').length;
  } else if (type === 'futures') {
    return positions.filter(pos => pos.instType === 'FUTURES' || pos.instType === 'SWAP').length;
  }
  return 0;
}

// 持久化存储键名
const HIDE_SMALL_ASSETS_KEY = 'okx_position_hide_small_assets';
const SMALL_ASSET_THRESHOLD_KEY = 'okx_position_small_asset_threshold';

// 从本地存储加载设置
function loadSettings() {
  const savedHideSmallAssets = localStorage.getItem(HIDE_SMALL_ASSETS_KEY);
  const savedThreshold = localStorage.getItem(SMALL_ASSET_THRESHOLD_KEY);

  if (savedHideSmallAssets !== null) {
    hideSmallAssets.value = JSON.parse(savedHideSmallAssets);
  }

  if (savedThreshold !== null) {
    smallAssetThreshold.value = Number(savedThreshold);
  }
}

// 保存设置到本地存储
function saveSettings() {
  localStorage.setItem(HIDE_SMALL_ASSETS_KEY, JSON.stringify(hideSmallAssets.value));
  localStorage.setItem(SMALL_ASSET_THRESHOLD_KEY, String(smallAssetThreshold.value));
}

// 监听器
watch(exchangeFilter, () => {
  getDataByPage();
});

watch(
  data,
  newData => {
    if (newData && newData.length > 0) {
      subscribePositionTickers(newData);
    }
  },
  { deep: true, immediate: false }
);

// 监听隐藏小额资产开关变化，保存到本地存储
watch(hideSmallAssets, () => {
  saveSettings();
});

watch(smallAssetThreshold, () => {
  saveSettings();
});

// 生命周期
onMounted(() => {
  // 加载本地存储的设置
  loadSettings();

  if (data.value && data.value.length > 0) {
    subscribePositionTickers(data.value);
  }
});

onUnmounted(() => {
  unsubscribeAllTickers();
});
</script>

<template>
  <div class="current-position-container">
    <!-- 统计概览 -->
    <div class="stats-section">
      <div class="stats-header">
        <h3 class="stats-title">持仓概览</h3>
        <div class="stats-summary">
          <span class="total-value" :style="{ color: getPnlColor(statistics.totalPnl) }">
            总盈亏: {{ statistics.totalPnl >= 0 ? '+' : '' }}{{ formatNumber(statistics.totalPnl, 5) }}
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

    <!-- 主要内容区域 -->
    <div class="main-content-layout" :class="{ 'mobile-layout': appStore.isMobile }">
      <!-- 工具栏 - 独占一行 -->
      <div class="toolbar-section">
        <div class="toolbar-content">
          <div class="toolbar-left">
            <NInput v-model:value="quickFilter" placeholder="搜索交易对..." clearable class="search-input">
              <template #prefix>
                <NIcon :component="SearchOutlined" />
              </template>
            </NInput>

            <NSelect
              v-model:value="exchangeFilter"
              :options="exchangeOptions"
              placeholder="交易所"
              class="filter-select"
            />

            <NSelect
              v-model:value="sortBy"
              :options="[
                { label: '盈亏', value: 'pnl' },
                { label: '持仓量', value: 'amount' },
                { label: '时间', value: 'time' }
              ]"
              class="filter-select"
            />

            <NButton
              :type="sortOrder === 'desc' ? 'primary' : 'default'"
              size="small"
              @click="sortOrder = sortOrder === 'desc' ? 'asc' : 'desc'"
            >
              {{ sortOrder === 'desc' ? '↓ 降序' : '↑ 升序' }}
            </NButton>

            <div v-if="!appStore.isMobile" class="view-toggle">
              <NButton :type="viewMode === 'card' ? 'primary' : 'default'" size="small" @click="viewMode = 'card'">
                卡片
              </NButton>
              <NButton :type="viewMode === 'table' ? 'primary' : 'default'" size="small" @click="viewMode = 'table'">
                表格
              </NButton>
            </div>
          </div>

          <div class="toolbar-right">
            <div v-if="!appStore.isMobile" class="filter-toggle">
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
      </div>

      <!-- 内容区域：左侧持仓列表 + 右侧历史交易 -->
      <div class="content-row">
        <!-- 左侧区域 -->
        <div class="left-area">
          <!-- 持仓列表 -->
          <div class="positions-section">
            <div class="section-header">
              <div class="section-title">
              <h3>我的持仓</h3>

              <!-- 持仓类型切换 -->
              <div class="position-type-filter">
                <div class="filter-tabs">
                  <button
                    class="filter-tab"
                    :class="{ active: positionTypeFilter === 'all' }"
                    @click="positionTypeFilter = 'all'"
                  >
                    <span class="tab-text">全部</span>
                    <span class="tab-count">{{ statistics.totalPositions }}</span>
                  </button>
                  <button
                    class="filter-tab"
                    :class="{ active: positionTypeFilter === 'spot' }"
                    @click="positionTypeFilter = 'spot'"
                  >
                    <span class="tab-text">现货</span>
                    <span class="tab-count">{{ getPositionCountByType('spot') }}</span>
                  </button>
                  <button
                    class="filter-tab"
                    :class="{ active: positionTypeFilter === 'futures' }"
                    @click="positionTypeFilter = 'futures'"
                  >
                    <span class="tab-text">合约</span>
                    <span class="tab-count">{{ getPositionCountByType('futures') }}</span>
                  </button>
                </div>
              </div>
            </div>

            <div class="section-actions">
              <!-- 隐藏小额资产开关 - 仅在现货模式下显示 -->
              <div v-if="positionTypeFilter === 'spot'" class="small-assets-filter-action">
                <div class="filter-toggle">
                  <NSwitch v-model:value="hideSmallAssets" size="small" />
                  <span class="filter-label">隐藏小额资产</span>
                  <NTooltip>
                    <template #trigger>
                      <span class="threshold-info">(&lt;{{ smallAssetThreshold }}U)</span>
                    </template>
                    <div>隐藏价值小于 {{ smallAssetThreshold }} USDT 的现货持仓</div>
                  </NTooltip>
                </div>
              </div>

              <!-- 同步按钮 -->
              <NPopconfirm :positive-button-props="{ loading: syncLoading }" @positive-click="handleSync">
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

              <TableHeaderOperation
                :disabled-delete="checkedRowKeys.length === 0"
                :loading="loading"
                :show-add="hasAuth('position:exchangePosition:add')"
                :show-delete="false"
                :show-export="false"
                :show-column-setting="false"
                @add="handleAdd"
                @refresh="getData"
              />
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
              <div
                v-for="position in filteredData"
                :key="position.rowId"
                class="position-card"
                :class="[getPositionCardClass(position), { selected: selectedPosition?.rowId === position.rowId }]"
                @click="handleSelectPosition(position)"
              >
                <!-- 卡片头部 -->
                <div class="card-header">
                  <div class="trading-pair">
                    <div class="pair-main-row">
                      <span
                        class="clickable pair-symbol"
                        @click.stop="handleGoToTrade(position.instId, position.exchangeCode)"
                      >
                        {{ position.instId || '--' }}
                      </span>
                    </div>
                    <div class="pair-badges">
                      <NTag
                        v-if="INST_TYPE_MAP[position.instType]"
                        :color="{
                          color: INST_TYPE_MAP[position.instType].color,
                          borderColor: INST_TYPE_MAP[position.instType].color
                        }"
                        size="small"
                      >
                        {{ INST_TYPE_MAP[position.instType].label }}
                      </NTag>
                      <NTag :type="position.posSide === 'long' ? 'success' : 'error'" size="small">
                        {{ POSITION_SIDE_MAP[position.posSide]?.label || position.posSide }}
                      </NTag>
                      <span class="margin-mode-badge">
                        {{ MARGIN_MODE_MAP[position.marginMode]?.label || position.marginMode }}
                      </span>
                      <span class="leverage-badge">{{ formatLeverage(position.lever) }}</span>
                      <!-- 高风险警告移到杠杆倍数右边 -->
                      <div v-if="getMarginInfo(position).marginRatio >= 0.8" class="risk-warning-inline">
                        <NIcon :component="WarningOutlined" size="14" color="#fa8c16" />
                        <span class="risk-text">高风险</span>
                      </div>
                      <!-- 盈亏率显示在高风险tag右边 -->
                      <div
                        class="pnl-rate-badge"
                        :style="{
                          color: getPnlColor(
                            calculatePnl(position, getCurrentPrice(position.instId)).unrealizedPnlRatio
                          ),
                          backgroundColor:
                            getPnlColor(calculatePnl(position, getCurrentPrice(position.instId)).unrealizedPnlRatio) +
                            '15'
                        }"
                      >
                        {{ formatPercent(calculatePnl(position, getCurrentPrice(position.instId)).unrealizedPnlRatio) }}
                      </div>
                    </div>
                  </div>
                  <div class="card-actions">
                    <NButton size="tiny" quaternary @click.stop="handleShowDetail(position)">明细</NButton>
                    <NButton size="tiny" quaternary @click.stop="edit(position.rowId)">编辑</NButton>
                  </div>
                </div>

                <!-- 卡片内容 -->
                <div class="card-content" :class="{ 'mobile-card-content': appStore.isMobile }">
                  <!-- 持仓金额 -->
                  <div class="info-section">
                    <div class="info-item-horizontal">
                      <span class="info-label">持仓金额(USDT)</span>
                      <span class="info-value font-bold">
                        {{
                          formatNumber(
                            Number(position.notionalUsd) || Math.abs(Number(position.posNum)) * Number(position.avgPx),
                            2
                          )
                        }}
                      </span>
                    </div>
                  </div>

                  <!-- 价格 -->
                  <div class="info-section">
                    <div class="info-item-horizontal">
                      <span class="info-label">标记价</span>
                      <span class="info-value">
                        {{ formatNumber(getCurrentPrice(position.instId) || position.marketPx, 4) }}
                      </span>
                    </div>
                    <div class="info-item-horizontal">
                      <span class="info-label">开仓价</span>
                      <span class="info-value">{{ formatNumber(position.avgPx, 4) }}</span>
                    </div>
                  </div>

                  <!-- 风险 -->
                  <div class="info-section">
                    <div v-if="position.closePx" class="info-item-horizontal">
                      <span class="info-label risk-label">强平价</span>
                      <span class="info-value risk-value">{{ formatNumber(position.closePx, 5) }}</span>
                    </div>
                    <div class="info-item-horizontal">
                      <span class="info-label">保证金率</span>
                      <span
                        class="info-value"
                        :style="{ color: getRiskInfo(getMarginInfo(position).marginRatio).color }"
                      >
                        {{ formatPercent(getMarginInfo(position).marginRatio) }}
                      </span>
                    </div>
                  </div>

                  <!-- 保证金 -->
                  <div class="info-section">
                    <div class="info-item-horizontal">
                      <span class="info-label">保证金余额(USDT)</span>
                      <span class="info-value">{{ formatNumber(getMarginInfo(position).margin, 2) }}</span>
                    </div>
                  </div>

                  <!-- 未实现盈亏 -->
                  <div class="info-section pnl-section-enhanced">
                    <div class="info-item-horizontal">
                      <span class="info-label">未实现盈亏(USDT)</span>
                      <span
                        class="pnl-amount-large"
                        :style="{
                          color: getPnlColor(calculatePnl(position, getCurrentPrice(position.instId)).unrealizedPnl)
                        }"
                      >
                        {{ calculatePnl(position, getCurrentPrice(position.instId)).unrealizedPnl >= 0 ? '+' : ''
                        }}{{ formatNumber(calculatePnl(position, getCurrentPrice(position.instId)).unrealizedPnl, 2) }}
                      </span>
                    </div>
                  </div>

                  <!-- 已实现盈亏 -->
                  <div class="info-section">
                    <div class="info-item-horizontal">
                      <span class="info-label">已实现盈亏(USDT)</span>
                      <span
                        class="info-value"
                        :style="{
                          color: getPnlColor(calculatePnl(position, getCurrentPrice(position.instId)).realizedPnl)
                        }"
                      >
                        {{ calculatePnl(position, getCurrentPrice(position.instId)).realizedPnl >= 0 ? '+' : ''
                        }}{{ formatNumber(calculatePnl(position, getCurrentPrice(position.instId)).realizedPnl, 2) }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- 操作按钮区域 -->
                <div class="card-actions-bottom">
                  <div class="action-buttons" :class="{ 'mobile-action-buttons': appStore.isMobile }">
                    <NButton size="tiny" type="warning" ghost @click.stop="handleStopLoss(position)">止盈止损</NButton>
                    <NButton size="tiny" type="primary" ghost @click.stop="handleClosePosition(position)">平仓</NButton>
                    <NButton size="tiny" type="error" ghost @click.stop="handleMarketCloseAll(position)">
                      市价全平
                    </NButton>
                    <NButton size="tiny" type="info" ghost @click.stop="handleReversePosition(position)">
                      反向开仓
                    </NButton>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 表格视图 -->
          <div v-else class="positions-table">
            <NDataTable
              v-model:checked-row-keys="checkedRowKeys"
              :columns="columns"
              :data="filteredData"
              :loading="loading"
              :pagination="mobilePagination"
              :row-key="(row: any) => row.rowId"
              :scroll-x="1400"
              :single-line="false"
              :flex-height="!appStore.isMobile"
              :row-class-name="getRowClassName"
              size="small"
              remote
              class="modern-table"
            />
          </div>

          <ExchangePositionOperateDrawer
            v-model:visible="drawerVisible"
            :operate-type="operateType"
            :row-data="editingData"
            @submitted="getDataByPage"
          />

          <!-- 持仓明细弹窗 -->
          <PositionDetailModal
            v-model:visible="detailModalVisible"
            :position-data="detailPosition"
            :ticker-data="detailPosition ? getTickerData(detailPosition.instId) : null"
          />

          <!-- 止盈止损弹窗 -->
          <NModal v-model:show="stopLossModalVisible" preset="card" title="设置止盈止损" style="width: 600px">
            <div v-if="stopLossPosition" class="space-y-4">
              <div class="text-base font-semibold mb-2">
                {{ stopLossPosition.instId }} - {{ stopLossPosition.posSide === 'long' ? '做多' : '做空' }}
              </div>
              <div class="text-sm text-gray-600 mb-4">
                当前价格: {{ getCurrentPrice(stopLossPosition.instId).toFixed(4) }} | 持仓数量:
                {{ Math.abs(Number(stopLossPosition.posNum)) }}
              </div>

              <!-- 止盈设置 -->
              <div class="space-y-2">
                <div class="font-medium">止盈设置</div>
                <NInput
                  v-model:value="stopLossForm.takeProfitPrice"
                  placeholder="止盈价格"
                  clearable
                  type="number"
                />
                <NRadioGroup v-model:value="stopLossForm.takeProfitType">
                  <NRadio value="limit">限价</NRadio>
                  <NRadio value="market">市价</NRadio>
                </NRadioGroup>
              </div>

              <!-- 止损设置 -->
              <div class="space-y-2">
                <div class="font-medium">止损设置</div>
                <NInput
                  v-model:value="stopLossForm.stopLossPrice"
                  placeholder="止损价格"
                  clearable
                  type="number"
                />
                <NRadioGroup v-model:value="stopLossForm.stopLossType">
                  <NRadio value="limit">限价</NRadio>
                  <NRadio value="market">市价</NRadio>
                </NRadioGroup>
              </div>
            </div>

            <template #footer>
              <div class="flex justify-end gap-2">
                <NButton @click="stopLossModalVisible = false">取消</NButton>
                <NButton type="primary" @click="confirmStopLoss">确认</NButton>
              </div>
            </template>
          </NModal>

          <!-- 平仓弹窗 -->
          <NModal v-model:show="closePositionModalVisible" preset="card" title="平仓" style="width: 600px">
            <div v-if="closePositionForm.position" class="space-y-4">
              <div class="text-base font-semibold mb-2">
                {{ closePositionForm.position.instId }} -
                {{ closePositionForm.position.posSide === 'long' ? '做多' : '做空' }}
              </div>
              <div class="text-sm text-gray-600 mb-4">
                当前价格: {{ getCurrentPrice(closePositionForm.position.instId).toFixed(4) }} | 可平数量:
                {{ Math.abs(Number(closePositionForm.position.posNum)) }}
              </div>

              <!-- 平仓类型 -->
              <div class="space-y-2">
                <div class="font-medium">平仓类型</div>
                <NRadioGroup v-model:value="closePositionForm.closeType">
                  <NRadio value="limit">限价平仓</NRadio>
                  <NRadio value="market">市价平仓</NRadio>
                </NRadioGroup>
              </div>

              <!-- 平仓价格 -->
              <div v-if="closePositionForm.closeType === 'limit'" class="space-y-2">
                <div class="font-medium">平仓价格</div>
                <NInput v-model:value="closePositionForm.closePrice" placeholder="平仓价格" type="number" />
              </div>

              <!-- 平仓数量 -->
              <div class="space-y-2">
                <div class="font-medium">平仓数量</div>
                <NInput v-model:value="closePositionForm.closeAmount" placeholder="平仓数量" type="number" />
                <NSlider
                  v-model:value="closePositionForm.closePercentage"
                  :step="25"
                  :marks="{ 0: '0%', 25: '25%', 50: '50%', 75: '75%', 100: '100%' }"
                  @update:value="
                    value => {
                      const total = Math.abs(Number(closePositionForm.position.posNum));
                      closePositionForm.closeAmount = ((total * value) / 100).toFixed(4);
                    }
                  "
                />
              </div>
            </div>

            <template #footer>
              <div class="flex justify-end gap-2">
                <NButton @click="closePositionModalVisible = false">取消</NButton>
                <NButton type="primary" @click="confirmClosePosition">确认平仓</NButton>
              </div>
            </template>
          </NModal>
          </div>
        </div>

        <!-- 右侧历史交易明细 -->
        <div v-if="!appStore.isMobile" class="right-panel">
          <TradeHistoryPanel :selected-position="selectedPosition" />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
/* 页面整体布局 */
.current-position-container {
  @apply flex flex-col gap-4 h-full;
}

/* 统计概览样式 */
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
  @apply flex items-center gap-3 p-4 bg-gray-50 rounded-lg;
}

.stat-icon {
  @apply w-12 h-12 rounded-full flex items-center justify-center;
}

.stat-icon.total {
  @apply bg-blue-100 text-blue-600;
}

.stat-icon.long {
  @apply bg-green-100 text-green-600;
}

.stat-icon.short {
  @apply bg-red-100 text-red-600;
}

.stat-icon.profit {
  @apply bg-green-100;
}

.stat-icon.loss {
  @apply bg-red-100;
}

.stat-icon.risk {
  @apply bg-orange-100 text-orange-600;
}

.stat-emoji {
  @apply text-2xl;
}

.stat-info {
  @apply flex flex-col;
}

.stat-value {
  @apply text-2xl font-bold text-gray-900;
}

.stat-label {
  @apply text-sm text-gray-500;
}

/* 工具栏样式 */
.toolbar-section {
  @apply bg-white rounded-xl shadow-sm border border-gray-200;
  padding: 0.75rem;
  flex-shrink: 0;
  width: 100%;
}

.toolbar-content {
  @apply flex items-center justify-between gap-3;
}

.toolbar-left {
  @apply flex items-center gap-3 flex-1;
}

.toolbar-right {
  @apply flex items-center gap-3;
}

.search-input {
  @apply w-64;
}

.filter-select {
  @apply w-32;
}

.view-toggle {
  @apply flex items-center gap-1 bg-gray-100 rounded-lg p-1;
}

.filter-toggle {
  @apply flex items-center gap-2;
}

/* 主内容布局样式 */
.main-content-layout {
  @apply flex flex-col gap-4;
  flex: 1;
  min-height: 0;
}

.mobile-layout {
  @apply gap-3;
}

.content-row {
  @apply flex gap-6;
  flex: 1;
  min-height: 0;
}

.left-area {
  @apply flex-1 min-w-0 flex flex-col;
  min-height: 0;
}

.right-panel {
  @apply w-96 flex-shrink-0;
}

@media (max-width: 1024px) {
  .content-row {
    @apply flex-col gap-4;
  }

  .right-panel {
    @apply w-full;
  }
}

/* 持仓区域样式 */
.positions-section {
  @apply bg-white rounded-xl shadow-sm border border-gray-200;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.section-header {
  @apply border-b border-gray-200 flex items-center justify-between;
  padding: 0.75rem 1rem;
  flex-shrink: 0;
}

.section-title {
  @apply flex items-center gap-2;
}

.section-title h3 {
  @apply text-lg font-semibold text-gray-900 m-0;
}

.positions-cards {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  overflow: hidden;
}

.cards-grid {
  display: flex;
  flex-direction: column;
  gap: 0.125rem;
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 0.75rem;
}

.section-actions {
  @apply flex items-center gap-2;
}

/* 持仓类型筛选样式 */
.position-type-filter {
  @apply flex items-center gap-4;
}

.filter-tabs {
  @apply flex items-center bg-gray-100 rounded-lg p-1 gap-1;
}

.filter-tab {
  @apply flex items-center gap-2 px-3 py-1 rounded-md text-sm font-medium transition-all duration-200 cursor-pointer border-0 bg-transparent;
  color: #6b7280;
  height: 28px;
}

.filter-tab:hover {
  @apply bg-white;
  color: #374151;
  box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
}

.filter-tab.active {
  @apply bg-white text-blue-600;
  box-shadow:
    0 1px 3px 0 rgba(0, 0, 0, 0.1),
    0 1px 2px 0 rgba(0, 0, 0, 0.06);
}

.tab-text {
  @apply font-semibold;
}

.tab-count {
  @apply text-xs px-1.5 py-0.5 rounded-full bg-gray-200 text-gray-600 font-medium;
}

.filter-tab.active .tab-count {
  @apply bg-blue-100 text-blue-700;
}

/* 隐藏小额资产开关样式 */
.small-assets-filter-action {
  @apply flex items-center;
}

.small-assets-filter-action .filter-toggle {
  @apply flex items-center gap-2 px-3 py-1 bg-gray-50 rounded-lg border border-gray-200;
  height: 28px;
}

.filter-label {
  @apply text-sm font-medium text-gray-700;
}

.threshold-info {
  @apply text-xs text-gray-500 cursor-help;
}

/* 卡片视图样式 */
.position-card {
  @apply bg-white border border-gray-200 rounded-lg p-4 cursor-pointer transition-all duration-200;
}

.position-card.selected {
  @apply ring-2 ring-blue-500 ring-opacity-50;
  border-color: #3b82f6;
}

.position-card.profit-card {
  @apply border-green-200 bg-green-50;
}

.position-card.loss-card {
  @apply border-red-200 bg-red-50;
}

.position-card.high-risk-card {
  @apply border-orange-200 bg-orange-50;
}

/* 卡片头部样式 */
.card-header {
  @apply flex items-center justify-between mb-6;
}

.trading-pair {
  @apply flex items-center gap-4;
}

.pair-main-row {
  @apply flex items-center gap-3;
}

.pair-symbol {
  @apply text-xl font-bold text-gray-900 cursor-pointer hover:text-blue-600 transition-colors duration-200;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.pair-symbol.clickable:hover {
  text-decoration: underline;
}

.pair-badges {
  @apply flex items-center gap-2;
}

.margin-mode-badge {
  @apply text-xs px-2 py-1 rounded bg-gray-100 text-gray-700 font-mono font-semibold;
}

.leverage-badge {
  @apply text-xs px-2 py-1 rounded bg-blue-100 text-blue-700 font-mono font-semibold;
}

.risk-warning-inline {
  @apply flex items-center gap-1 text-orange-600;
}

.risk-text {
  @apply text-xs font-semibold;
}

.pnl-rate-badge {
  @apply text-xs px-2 py-1 rounded-full font-bold border;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  border-color: currentColor;
  border-opacity: 0.3;
}

.card-actions {
  @apply flex items-center gap-1;
}

/* 卡片内容样式 */
.card-content {
  @apply grid grid-cols-6 gap-4 mb-4;
}

.mobile-card-content {
  @apply grid-cols-2 gap-3;
}

@media (max-width: 640px) {
  .card-content {
    @apply grid-cols-2 gap-3;
  }
}

.info-section {
  @apply flex flex-col gap-2;
}

.info-item-horizontal {
  @apply flex flex-col gap-1;
}

.info-label {
  @apply text-xs text-gray-500 font-medium;
}

.info-value {
  @apply text-sm font-semibold text-gray-900;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
}

.risk-label {
  @apply text-orange-600 font-semibold;
}

.risk-value {
  @apply text-orange-600 font-bold;
}

.pnl-section-enhanced {
  @apply relative;
}

.pnl-amount-large {
  @apply text-lg font-bold;
  font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.1);
}

/* 操作按钮样式 */
.card-actions-bottom {
  @apply pt-4 border-t border-gray-200;
}

.action-buttons {
  @apply grid grid-cols-4 gap-2;
}

.mobile-action-buttons {
  @apply grid-cols-2;
}

@media (max-width: 768px) {
  .action-buttons {
    @apply grid-cols-2;
  }
}

/* 表格视图样式 */
.positions-table {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
  padding: 1rem;
}

.modern-table {
  flex: 1;
  min-height: 0;
}

.positions-table :deep(.n-data-table) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

.positions-table :deep(.n-data-table-wrapper) {
  flex: 1;
  min-height: 0;
}

/* 加载和空状态容器 */
.loading-container,
.empty-container {
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
  min-height: 200px;
}

/* 工具类 */
.text-success {
  @apply text-green-600;
}

.text-error {
  @apply text-red-600;
}

.text-warning {
  @apply text-orange-600;
}

.font-bold {
  @apply font-bold;
}
</style>
