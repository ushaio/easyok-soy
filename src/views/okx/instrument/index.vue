<script setup lang="ts">
import { defineAsyncComponent, h, onActivated, onMounted, onUnmounted, ref, watch } from 'vue';
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router';
import { NButton, NCard, NInput, NTag } from 'naive-ui';
import {
  fetchCollectExchangeInstrument,
  fetchGetCollectStatus,
  fetchGetExchangeInstrumentCollectList,
  fetchGetExchangeInstrumentList
} from '@/service/api/exchange/instrument';
import { useAppStore } from '@/store/modules/app';
import { useTabStore } from '@/store/modules/tab';
import { useDownload } from '@/hooks/business/download';
import { useTable } from '@/hooks/common/table';
import { useRouterPush } from '@/hooks/common/router';
import { createOkxWebSocket as createOkxWebSocketInstance } from '@/utils/okxWebSocket';
// 快捷交易抽屉组件
const OkxQuickTradeDrawer = defineAsyncComponent(() => import('./modules/okx-quick-trade-drawer.vue'));
// 暂时注释掉未使用的组件
// import OkxInstrumentSearch from './modules/okx-instrument-search.vue';
// WebsocketDebugPanel, TableHeaderOperation 等组件已全局注册，无需导入

defineOptions({
  name: 'OkxInstrumentList'
});

const appStore = useAppStore();
const tabStore = useTabStore();
const { download } = useDownload();
// 使用okxWebSocket实例
const okxWs = ref<any>(null);
// 使用Map存储行情数据，键为交易对ID
const marketData = ref<Map<string, any>>(new Map());
// 使用Map存储上次价格，用于计算价格变化趋势（上涨或下跌）
const lastPrices = ref<Map<string, string>>(new Map());
// 记录当前页面是否可见
const isPageVisible = ref(true);
// 记录当前已订阅的交易对
const subscribedInstruments = ref<Set<string>>(new Set());
// 调试日志显示
const debugLog = ref<string[]>([]);
// WebSocket健康检查定时器
let wsHealthCheckTimer: number | null = null;
// 标记组件是否已被销毁或正在销毁
const isComponentDestroyed = ref(false);
// 标记页面是否已经离开过（用于检测重新进入）
const hasLeftPage = ref(false);
// 收藏状态管理
const collectedInstruments = ref<Set<string>>(new Set());

// 获取路由实例
const { routerPushByKey } = useRouterPush();

// 全局组件已注册，无需创建别名

// 添加调试日志
function addDebugLog(message: string) {
  const timestamp = new Date().toLocaleTimeString();
  debugLog.value.push(`${timestamp}: ${message}`);
  // 最多保留最近的20条日志
  if (debugLog.value.length > 20) {
    debugLog.value.shift();
  }
  console.log(`[OKX DEBUG] ${message}`);
}

// 市场类型切换
const marketType = ref<'all' | 'collect' | 'spot' | 'futures' | 'option' | 'usdt' | 'btc'>('all');

// 搜索交易货币
const searchCurrency = ref('');

// 市场分类选项
const marketCategories = [
  { key: 'all', label: '全部', description: '所有交易对' },
  { key: 'collect', label: '自选', description: '收藏的交易对' },
  { key: 'spot', label: '现货', description: '现货交易对' },
  { key: 'futures', label: '期货', description: '期货合约' },
  { key: 'option', label: '期权', description: '期权合约' },
  { key: 'usdt', label: 'USDT', description: 'USDT计价' },
  { key: 'btc', label: 'BTC', description: 'BTC计价' }
];

// 获取当前API函数和参数
function getCurrentApiConfig() {
  const baseParams = {
    pageNum: 1,
    pageSize: 13,
    exchangeCode: null,
    instrumentType: null,
    instrumentId: null,
    underlying: null,
    instrumentFamily: null,
    baseCurrency: searchCurrency.value || null,
    quoteCurrency: null,
    searchValue: null,
    params: {}
  };

  switch (marketType.value) {
    case 'collect':
      return {
        apiFn: fetchGetExchangeInstrumentCollectList,
        params: baseParams
      };
    case 'spot':
      return {
        apiFn: fetchGetExchangeInstrumentList,
        params: { ...baseParams, instrumentType: 'SPOT' }
      };
    case 'futures':
      return {
        apiFn: fetchGetExchangeInstrumentList,
        params: { ...baseParams, instrumentType: 'FUTURES' }
      };
    case 'option':
      return {
        apiFn: fetchGetExchangeInstrumentList,
        params: { ...baseParams, instrumentType: 'OPTION' }
      };
    case 'usdt':
      return {
        apiFn: fetchGetExchangeInstrumentList,
        params: { ...baseParams, quoteCurrency: 'USDT' }
      };
    case 'btc':
      return {
        apiFn: fetchGetExchangeInstrumentList,
        params: { ...baseParams, quoteCurrency: 'BTC' }
      };
    default:
      return {
        apiFn: fetchGetExchangeInstrumentList,
        params: baseParams
      };
  }
}

// 获取当前API函数（保持兼容性）
function getCurrentApiFn() {
  return getCurrentApiConfig().apiFn;
}

const {
  columns,
  columnChecks,
  data,
  getData: _getData,
  getDataByPage: _getDataByPage,
  loading,
  mobilePagination,
  searchParams,
  resetSearchParams: _resetSearchParams,
  pagination
} = useTable({
  apiFn: getCurrentApiFn(),
  apiParams: {
    pageNum: 1,
    pageSize: 14,
    exchangeCode: null,
    instrumentType: null,
    instrumentId: null,
    underlying: null,
    instrumentFamily: null,
    baseCurrency: null,
    quoteCurrency: null,
    searchValue: null,
    params: {}
  },
  columns: (): any[] => [
    {
      key: 'collect',
      title: '',
      align: 'center',
      width: 50,
      render: (row: any) => {
        // 优先使用后端返回的收藏状态，如果没有则使用本地状态
        let isCollected = false;
        if (marketType.value === 'collect') {
          // 自选tab下所有显示的都是已收藏的
          isCollected = true;
        } else {
          // 其他tab下使用后端返回的收藏状态，如果没有则使用本地状态
          isCollected =
            row.isCollected === true || row.isCollected === 1 || collectedInstruments.value.has(row.instrumentId);
        }

        return h('div', { class: 'collect-container' }, [
          h(
            'button',
            {
              class: `collect-btn ${isCollected ? 'collected' : 'uncollected'}`,
              title: isCollected ? '取消收藏' : '收藏',
              onClick: (e: Event) => {
                e.stopPropagation();
                handleCollect(row.instrumentId, row.exchangeCode || 'OKX');
              }
            },
            [
              h(
                'div',
                {
                  class: `collect-icon ${isCollected ? 'collected' : 'uncollected'}`
                },
                [
                  h('i', {
                    class: isCollected ? 'icon-material-symbols:star' : 'icon-material-symbols:star-outline'
                  })
                ]
              )
            ]
          )
        ]);
      }
    },
    {
      key: 'logo',
      title: '',
      align: 'center',
      width: 60,
      render: (row: any) => {
        const baseCurrency = row.baseCurrency || '';
        if (!baseCurrency) return null;

        const logoUrl = `https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/128/color/${baseCurrency.toLowerCase()}.png`;

        return h('div', { class: 'coin-logo-container' }, [
          h('img', {
            style: 'width: 28px; height: 28px',
            src: logoUrl,
            alt: baseCurrency,
            class: 'coin-logo',
            onError: (e: any) => {
              e.target.src = 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/128/color/generic.png';
            }
          })
        ]);
      }
    },
    {
      key: 'instrumentId',
      title: '交易对',
      align: 'center',
      minWidth: 140,
      render: (row: any) => {
        return h('div', { class: 'instrument-cell' }, [h('span', { class: 'instrument-id' }, row.instrumentId)]);
      }
    },
    {
      key: 'baseCurrency',
      title: '交易货币',
      align: 'center',
      minWidth: 90
    },
    {
      key: 'currentPrice',
      title: '当前价格',
      align: 'center',
      minWidth: 130,
      render: (row: any) => {
        const instrumentId = row.instrumentId;
        const marketInfo = marketData.value.get(instrumentId);
        if (!marketInfo) return h('span', '-');

        const price = marketInfo.last;
        const lastPrice = lastPrices.value.get(instrumentId);

        let trendClass = '';
        if (lastPrice) {
          if (Number.parseFloat(price) > Number.parseFloat(lastPrice)) {
            trendClass = 'text-success animate-flash';
          } else if (Number.parseFloat(price) < Number.parseFloat(lastPrice)) {
            trendClass = 'text-error animate-flash';
          }
        }

        return h('span', { class: `price-value ${trendClass}` }, price);
      }
    },
    {
      key: 'sodUtc8',
      title: '今日开盘',
      align: 'center',
      minWidth: 100,
      render: (row: any) => {
        const marketInfo = marketData.value.get(row.instrumentId);
        if (!marketInfo) return h('span', '-');

        return h('span', { class: 'text-gray-600' }, marketInfo.sodUtc8 || '-');
      }
    },
    {
      key: 'changePercent',
      title: '24h涨跌幅',
      align: 'center',
      minWidth: 100,
      render: (row: any) => {
        const marketInfo = marketData.value.get(row.instrumentId);
        if (!marketInfo) return h('span', '-');

        const changePercent = marketInfo.changePercent;
        if (!changePercent) return h('span', '-');

        const isPositive = Number.parseFloat(changePercent) >= 0;
        return h(
          'span',
          { class: isPositive ? 'text-success' : 'text-error' },
          `${isPositive ? '+' : ''}${changePercent}%`
        );
      }
    },
    {
      key: 'highPrice',
      title: '24h最高价',
      align: 'center',
      minWidth: 100,
      render: (row: any) => {
        const marketInfo = marketData.value.get(row.instrumentId);
        if (!marketInfo) return h('span', '-');

        return h('span', { class: 'text-gray-600' }, marketInfo.high24h || '-');
      }
    },
    {
      key: 'lowPrice',
      title: '24h最低价',
      align: 'center',
      minWidth: 100,
      render: (row: any) => {
        const marketInfo = marketData.value.get(row.instrumentId);
        if (!marketInfo) return h('span', '-');

        return h('span', { class: 'text-gray-600' }, marketInfo.low24h || '-');
      }
    },
    {
      key: 'updateTime',
      title: '更新时间',
      align: 'center',
      minWidth: 140,
      render: (row: any) => {
        const marketInfo = marketData.value.get(row.instrumentId);
        if (!marketInfo || !marketInfo.serverTs) return h('span', '-');

        try {
          const date = new Date(Number.parseInt(marketInfo.serverTs, 10));
          const formattedTime = `${date.toLocaleTimeString()}`;
          return h('span', { class: 'text-xs text-gray-500' }, formattedTime);
        } catch {
          return h('span', '-');
        }
      }
    },
    {
      key: 'operate',
      title: '操作',
      align: 'center',
      width: 120,
      render: (row: any) => {
        return h('div', { class: 'flex-center gap-8px' }, [
          h(
            NButton,
            {
              size: 'small',
              type: 'primary',
              quaternary: true,
              onClick: () => handleViewKline(row.instrumentId)
            },
            { default: () => 'K线' }
          ),
          h(
            NButton,
            {
              size: 'small',
              type: 'success',
              quaternary: true,
              onClick: () => handleTrade(row.instrumentId, row.exchangeCode || 'OKX', row.instrumentType || 'SPOT')
            },
            { default: () => '交易' }
          )
        ]);
      }
    }
  ]
});

// 快捷交易抽屉状态
const quickTradeVisible = ref(false);
const selectedInstrument = ref<string>('');

// 移除了删除相关函数，因为不再需要删除功能

function handleExport() {
  download('/system/exchangeInstrument/export', searchParams, `交易品种信息_${new Date().getTime()}.xlsx`);
}

// K线
function handleViewKline(instrumentId: string) {
  addDebugLog(`查看K线图: ${instrumentId}`);
  // 可以跳转到K线图页面或者打开新窗口
  window.open(`https://www.okx.com/trade-spot/${instrumentId.toLowerCase()}`, '_blank');
}

// 交易
function handleTrade(instrumentId: string, exchangeCode: string = 'OKX', instrumentType: string = 'SPOT') {
  addDebugLog(`跳转到交易页面: ${instrumentId}, 交易所: ${exchangeCode}, 类型: ${instrumentType}`);

  // 先跳转到交易页面
  routerPushByKey('okx_trade', {
    query: {
      instrumentId,
      exchangeCode,
      instrumentType
    }
  }).then(() => {
    // 跳转完成后立即设置tab标题
    setTimeout(() => {
      const typeMap: Record<string, string> = {
        SPOT: '现货',
        FUTURES: '期货',
        OPTION: '期权'
      };
      const typeLabel = typeMap[instrumentType] || instrumentType;
      const title = `${instrumentId} ${typeLabel}`;
      tabStore.setTabLabel(title);
    }, 100); // 稍微延迟确保tab已创建
  });
}

// 创建OKX WebSocket连接
function createOkxWebSocket() {
  try {
    // 如果组件已被销毁，不创建新连接
    if (isComponentDestroyed.value) {
      addDebugLog('组件已销毁，跳过WebSocket创建');
      return null;
    }

    // 检查是否已有有效连接
    if (okxWs.value && okxWs.value.isConnected()) {
      addDebugLog('WebSocket已连接，跳过重复创建');
      return okxWs.value;
    }

    // 清理现有连接
    if (okxWs.value) {
      addDebugLog('清理现有WebSocket连接');
      okxWs.value.disconnect();
      okxWs.value = null;
    }

    addDebugLog('创建OKX WebSocket连接');

    // 创建okxWebSocket实例
    okxWs.value = createOkxWebSocketInstance({
      onConnected: () => {
        addDebugLog('OKX WebSocket连接成功');
        // 订阅当前页面交易对
        if (isPageVisible.value && !isComponentDestroyed.value) {
          addDebugLog('连接成功后立即强制订阅当前页面交易对');
          // 稍微延迟一下确保连接完全建立
          setTimeout(() => {
            forceResubscribeCurrentPage();
          }, 100);
        }
      },
      onDisconnected: () => {
        addDebugLog('OKX WebSocket连接断开');
        // 清空订阅状态
        subscribedInstruments.value.clear();
      },
      onError: (error: any) => {
        addDebugLog(`OKX WebSocket连接错误: ${error}`);
      },
      onMessage: (wsData: any) => {
        // 处理消息
        handleWebSocketMessage(wsData);
      }
    });

    // 连接WebSocket
    okxWs.value.connect();

    return okxWs.value;
  } catch (error) {
    addDebugLog(`创建OKX WebSocket失败: ${error}`);
    return null;
  }
}

// 发送订阅消息
function subscribeInstruments(instruments: (string | number)[]) {
  if (!okxWs.value || !okxWs.value.isConnected()) {
    addDebugLog('无法订阅: OKX WebSocket未连接');
    return;
  }

  if (instruments.length === 0) return;

  try {
    // 过滤掉已经订阅的交易对，避免重复订阅
    const newInstruments = instruments.filter(instId => !subscribedInstruments.value.has(String(instId)));

    if (newInstruments.length === 0) {
      addDebugLog('所有交易对都已订阅，跳过重复订阅');
      return;
    }

    // 使用okxWebSocket的订阅方法
    const subscribeArgs = newInstruments.map(instId => ({
      channel: 'index-tickers',
      instId: String(instId)
    }));

    addDebugLog(`订阅新交易对: ${newInstruments.join(', ')}`);
    okxWs.value.subscribe(subscribeArgs);

    // 更新已订阅集合
    newInstruments.forEach(instId => {
      subscribedInstruments.value.add(String(instId));
    });
  } catch (error) {
    addDebugLog(`订阅失败: ${error}`);
  }
}

// 发送取消订阅消息
function unsubscribeInstruments(instruments: (string | number)[]) {
  if (!okxWs.value || !okxWs.value.isConnected()) {
    addDebugLog('无法取消订阅: OKX WebSocket未连接');
    return;
  }

  if (instruments.length === 0) return;

  try {
    // 使用okxWebSocket的取消订阅方法
    const unsubscribeArgs = instruments.map(instId => ({
      channel: 'index-tickers',
      instId: String(instId)
    }));

    addDebugLog(`取消订阅交易对: ${instruments.join(', ')}`);
    okxWs.value.unsubscribe(unsubscribeArgs);

    // 从已订阅集合中移除
    instruments.forEach(instId => {
      subscribedInstruments.value.delete(String(instId));
    });
  } catch (error) {
    addDebugLog(`取消订阅失败: ${error}`);
  }
}

// 改进订阅当前页面显示的交易对
function subscribeCurrentPageInstruments() {
  addDebugLog('开始订阅当前页面交易对');

  // 检查组件状态
  if (isComponentDestroyed.value) {
    addDebugLog('无法订阅: 组件已销毁');
    return;
  }

  if (!isPageVisible.value) {
    addDebugLog('无法订阅: 页面不可见');
    return;
  }

  // 检查数据状态
  if (!data.value || data.value.length === 0) {
    addDebugLog('无法订阅: 没有表格数据');
    return;
  }

  // 检查WebSocket状态
  if (!okxWs.value) {
    addDebugLog('无法订阅: OKX WebSocket实例不存在，尝试创建');
    createOkxWebSocket();
    return;
  }

  if (!okxWs.value.isConnected()) {
    addDebugLog('无法订阅: OKX WebSocket未连接，等待连接建立');
    return;
  }

  // 获取当前页面的交易对
  const currentInstruments = data.value
    .map(item => {
      // 检查每个instrumentId是否有效
      if (!item.instrumentId) {
        addDebugLog(`警告: 发现无效的交易对ID: ${JSON.stringify(item)}`);
        return null;
      }
      return item.instrumentId;
    })
    .filter(Boolean) as string[];

  if (currentInstruments.length === 0) {
    addDebugLog('当前页面没有有效的交易对数据');
    return;
  }

  addDebugLog(`当前页面有 ${currentInstruments.length} 个交易对: ${currentInstruments.join(', ')}`);
  addDebugLog(
    `当前已订阅 ${subscribedInstruments.value.size} 个交易对: ${Array.from(subscribedInstruments.value).join(', ')}`
  );

  // 找出需要新订阅的交易对（当前页面有但未订阅的）
  const newInstruments = currentInstruments.filter(instId => !subscribedInstruments.value.has(String(instId)));

  // 找出需要取消订阅的交易对（已订阅但当前页面没有的）
  const removeInstruments = Array.from(subscribedInstruments.value).filter(
    instId => !currentInstruments.includes(instId)
  );

  // 取消不再需要的订阅
  if (removeInstruments.length > 0) {
    addDebugLog(`取消订阅不需要的交易对: ${removeInstruments.join(', ')}`);
    unsubscribeInstruments(removeInstruments);
  }

  // 订阅当前页面的交易对
  if (newInstruments.length > 0) {
    addDebugLog(`准备订阅新交易对: ${newInstruments.join(', ')}`);
    subscribeInstruments(newInstruments);
  } else {
    addDebugLog('所有当前页面交易对都已订阅');
  }
}

// 检查WebSocket连接状态
function checkWebSocketHealth() {
  // 如果组件已被销毁，停止健康检查
  if (isComponentDestroyed.value) {
    addDebugLog('WebSocket健康检查: 组件已销毁，停止检查');
    stopWebSocketHealthCheck();
    return;
  }

  // 如果页面不可见，跳过健康检查
  if (!isPageVisible.value) {
    addDebugLog('WebSocket健康检查: 页面不可见，跳过检查');
    return;
  }

  if (!okxWs.value) {
    addDebugLog('WebSocket健康检查: 实例不存在，尝试重新初始化');
    createOkxWebSocket();
    return;
  }

  if (!okxWs.value.isConnected()) {
    addDebugLog('WebSocket健康检查: 连接状态异常，尝试重新连接');
    try {
      okxWs.value.connect();
    } catch (error) {
      addDebugLog(`重新连接失败: ${error}`);
      createOkxWebSocket();
    }
    return;
  }

  addDebugLog('WebSocket健康检查: 连接正常');

  // 确保已订阅当前页面的交易对
  if (isPageVisible.value && data.value.length > 0) {
    // 检查数据活跃度
    const now = Date.now();
    const staleInstruments: string[] = [];

    // 检查已订阅的交易对的数据是否过期
    for (const instId of subscribedInstruments.value) {
      const marketInfo = marketData.value.get(instId);
      // 数据超过30秒未更新视为过期
      if (!marketInfo || now - (marketInfo.timestamp || 0) > 30000) {
        staleInstruments.push(instId);
      }
    }

    // 如果有过期数据，重新订阅
    if (staleInstruments.length > 0) {
      addDebugLog(
        `WebSocket健康检查: 发现${staleInstruments.length}个交易对数据过期，重新订阅: ${staleInstruments.join(', ')}`
      );

      // 先取消订阅再重新订阅
      if (okxWs.value.isConnected()) {
        try {
          // 取消订阅
          unsubscribeInstruments(staleInstruments);
          // 等待短暂时间后重新订阅
          setTimeout(() => {
            subscribeInstruments(staleInstruments);
          }, 500);
        } catch (error) {
          addDebugLog(`重新订阅过期数据时出错: ${error}`);
        }
      }
    }

    // 检查当前页面是否有未订阅的交易对
    const currentInstruments = data.value.map(item => item.instrumentId).filter(Boolean) as string[];

    if (currentInstruments.length > 0) {
      // 直接调用订阅函数，内部会自动过滤已订阅的交易对
      subscribeInstruments(currentInstruments);
    }
  }
}

// 监听页面可见性变化
function handleVisibilityChange() {
  // 如果组件已被销毁，不处理可见性变化
  if (isComponentDestroyed.value) {
    addDebugLog('组件已销毁，忽略页面可见性变化');
    return;
  }

  if (document.hidden) {
    // 页面不可见时取消所有订阅，减少资源消耗
    isPageVisible.value = false;
    addDebugLog('页面不可见，暂停订阅');

    // 取消所有订阅但保持WebSocket连接
    if (subscribedInstruments.value.size > 0) {
      const allSubscribed = Array.from(subscribedInstruments.value);
      addDebugLog(`暂停订阅 ${allSubscribed.length} 个交易对`);
      unsubscribeInstruments(allSubscribed);
    }
  } else {
    // 页面可见时恢复订阅
    isPageVisible.value = true;
    addDebugLog('页面重新可见，检查并恢复行情订阅');

    // 检查WebSocket连接状态
    if (!okxWs.value || !okxWs.value.isConnected()) {
      addDebugLog('WebSocket连接丢失，重新初始化');
      // 重新初始化整个WebSocket连接
      initializeWebSocket();
    } else {
      addDebugLog('WebSocket连接正常，恢复行情订阅');
      // 检查是否有数据
      if (data.value && data.value.length > 0) {
        // 强制重新订阅当前页面的交易对
        forceResubscribeCurrentPage();
      } else {
        addDebugLog('没有数据，重新获取数据');
        refreshData().then(() => {
          forceResubscribeCurrentPage();
        });
      }
    }
  }
}

// 启动WebSocket健康检查
function startWebSocketHealthCheck() {
  // 清除现有定时器
  stopWebSocketHealthCheck();

  // 每15秒检查一次WebSocket连接状态
  wsHealthCheckTimer = window.setInterval(checkWebSocketHealth, 15000);
  addDebugLog('已启动WebSocket健康检查');
}

// 停止WebSocket健康检查
function stopWebSocketHealthCheck() {
  if (wsHealthCheckTimer) {
    window.clearInterval(wsHealthCheckTimer);
    wsHealthCheckTimer = null;
    addDebugLog('已停止WebSocket健康检查');
  }
}

// 清理WebSocket连接的函数
function cleanupWebSocket(permanent = false) {
  addDebugLog(`清理WebSocket连接 (permanent: ${permanent})`);

  // 只有在永久清理时才标记组件销毁
  if (permanent) {
    isComponentDestroyed.value = true;
  }

  // 取消所有订阅 - 必须在断开连接之前完成
  if (subscribedInstruments.value.size > 0 && okxWs.value && okxWs.value.isConnected()) {
    try {
      const allSubscribed = Array.from(subscribedInstruments.value);
      addDebugLog(`准备取消订阅 ${allSubscribed.length} 个交易对: ${allSubscribed.join(', ')}`);

      // 直接发送取消订阅消息，不依赖unsubscribeInstruments函数
      const unsubscribeArgs = allSubscribed.map(instId => ({
        channel: 'index-tickers',
        instId: String(instId)
      }));

      okxWs.value.unsubscribe(unsubscribeArgs);
      addDebugLog('已发送取消订阅消息');

      // 等待一小段时间确保消息发送完成
      setTimeout(() => {
        // 断开WebSocket连接
        if (okxWs.value) {
          try {
            okxWs.value.disconnect();
            addDebugLog('WebSocket连接已断开');
          } catch (error) {
            console.error('关闭WebSocket出错:', error);
          }
          okxWs.value = null;
        }
      }, 100);
    } catch (error) {
      console.error('取消订阅出错:', error);
      // 即使取消订阅失败，也要断开连接
      if (okxWs.value) {
        try {
          okxWs.value.disconnect();
        } catch (disconnectError) {
          console.error('关闭WebSocket出错:', disconnectError);
        }
        okxWs.value = null;
      }
    }
  } else if (okxWs.value) {
    // 如果没有订阅或连接已断开，直接断开连接
    try {
      okxWs.value.disconnect();
      addDebugLog('WebSocket连接已断开');
    } catch (error) {
      console.error('关闭WebSocket出错:', error);
    }
    okxWs.value = null;
  }

  // 停止WebSocket健康检查
  stopWebSocketHealthCheck();

  // 清空数据
  marketData.value.clear();
  lastPrices.value.clear();
  subscribedInstruments.value.clear();
}

// 路由守卫：页面离开前只取消订阅，保持WebSocket连接
onBeforeRouteLeave(() => {
  addDebugLog('页面即将离开，取消行情订阅但保持WebSocket连接');

  // 设置离开标志
  hasLeftPage.value = true;

  // 只取消订阅，不断开WebSocket连接
  if (subscribedInstruments.value.size > 0 && okxWs.value && okxWs.value.isConnected()) {
    const allSubscribed = Array.from(subscribedInstruments.value);
    addDebugLog(`取消订阅 ${allSubscribed.length} 个交易对: ${allSubscribed.join(', ')}`);
    unsubscribeInstruments(allSubscribed);
  }

  // 停止健康检查
  stopWebSocketHealthCheck();

  // 取消事件监听
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  window.removeEventListener('focus', handleWindowFocus);
  window.removeEventListener('blur', handleWindowBlur);

  // 清空本地数据但不标记组件为销毁
  marketData.value.clear();
  lastPrices.value.clear();

  return true;
});

// 路由更新守卫：当重新进入页面时恢复订阅
onBeforeRouteUpdate((to, from, next) => {
  addDebugLog(`路由更新: ${String(from.name)} -> ${String(to.name)}`);

  // 如果是进入行情页面，恢复订阅
  if (to.name === 'okx_instrument') {
    addDebugLog('重新进入行情页面，准备恢复订阅');

    // 延迟执行以确保组件完全激活
    setTimeout(() => {
      // 重新初始化页面状态
      isComponentDestroyed.value = false;
      isPageVisible.value = true;

      // 重新获取数据并订阅
      refreshData()
        .then(() => {
          addDebugLog('数据重新加载完成，开始恢复行情订阅');

          // 检查WebSocket连接状态
          if (!okxWs.value || !okxWs.value.isConnected()) {
            addDebugLog('WebSocket连接丢失，重新创建连接');
            initializeWebSocket();
          } else {
            addDebugLog('WebSocket连接正常，直接恢复订阅');
            restorePageSubscription();
          }
        })
        .catch(error => {
          addDebugLog(`重新加载数据失败: ${error}`);
        });
    }, 200); // 增加延迟确保页面完全加载
  }

  next();
});

// 页面组件挂载
onMounted(() => {
  if (hasLeftPage.value) {
    addDebugLog('重新进入页面，恢复行情订阅');

    // 重置状态
    isComponentDestroyed.value = false;
    isPageVisible.value = true;
    hasLeftPage.value = false;

    // 检查是否需要重新获取数据
    if (!data.value || data.value.length === 0) {
      addDebugLog('没有数据，重新获取数据并订阅');
      refreshData()
        .then(() => {
          if (okxWs.value && okxWs.value.isConnected()) {
            addDebugLog('WebSocket连接正常，恢复订阅');
            restorePageSubscription();
          } else {
            addDebugLog('WebSocket连接丢失，重新初始化');
            initializeWebSocket();
          }
        })
        .catch(error => {
          addDebugLog(`重新获取数据失败: ${error}`);
        });
    } else {
      addDebugLog('已有数据，直接恢复订阅');
      if (okxWs.value && okxWs.value.isConnected()) {
        restorePageSubscription();
      } else {
        initializeWebSocket();
      }
    }
  } else {
    addDebugLog('首次进入页面，初始化WebSocket和行情订阅');

    // 重置状态
    isComponentDestroyed.value = false;
    isPageVisible.value = true;

    // 初始化WebSocket连接和订阅
    initializeWebSocket();
  }

  // 加载收藏状态 - 在数据加载完成后调用
  loadCollectionStatus();
});

// 页面激活时（从其他页面切换回来）
onActivated(() => {
  addDebugLog('页面激活，检查是否需要恢复行情订阅');

  // 重置状态
  isComponentDestroyed.value = false;
  isPageVisible.value = true;

  // 检查是否需要恢复订阅
  if (data.value && data.value.length > 0) {
    // 如果已有数据，直接恢复订阅
    if (okxWs.value && okxWs.value.isConnected()) {
      addDebugLog('WebSocket连接正常，直接恢复订阅');
      restorePageSubscription();
    } else {
      addDebugLog('WebSocket连接丢失，重新创建连接');
      initializeWebSocket();
    }
  } else {
    // 如果没有数据，重新获取数据并订阅
    addDebugLog('没有数据，重新获取数据并订阅');
    refreshData()
      .then(() => {
        if (okxWs.value && okxWs.value.isConnected()) {
          restorePageSubscription();
        } else {
          initializeWebSocket();
        }
      })
      .catch(error => {
        addDebugLog(`重新获取数据失败: ${error}`);
      });
  }
});

// 组件卸载时清理资源
onUnmounted(() => {
  addDebugLog('组件卸载，完全清理WebSocket资源');

  // 组件真正卸载时才完全清理
  cleanupWebSocket(true); // 永久清理

  // 取消所有事件监听
  document.removeEventListener('visibilitychange', handleVisibilityChange);
  window.removeEventListener('focus', handleWindowFocus);
  window.removeEventListener('blur', handleWindowBlur);
});

// 监听表格翻页和搜索条件变化，重新订阅数据
watch(
  [() => pagination.page, () => pagination.pageSize, () => loading.value],
  ([, , isLoading], [_prevPage, _prevPageSize]) => {
    // 只有在加载完成后才重新订阅
    if (!isLoading) {
      addDebugLog('表格数据或分页改变，重新订阅');
      // 延迟处理以确保DOM已更新
      setTimeout(() => {
        subscribeCurrentPageInstruments();
      }, 100);
    }
  }
);

// 监听市场类型变化，重新加载收藏状态
watch(
  () => marketType.value,
  () => {
    addDebugLog(`市场类型变化为: ${marketType.value}，重新加载收藏状态`);
    // 延迟加载收藏状态，确保数据已经更新
    setTimeout(() => {
      loadCollectionStatus();
    }, 200);
  }
);

// 移除了抽屉监听，因为不再需要编辑功能

// 处理WebSocket消息
function handleWebSocketMessage(wsData: any) {
  try {
    // 调试输出原始消息
    const dataString = JSON.stringify(wsData).substring(0, 150);
    addDebugLog(`处理消息: ${dataString}...`);

    // 如果是订阅成功的响应
    if (wsData.event === 'subscribe') {
      addDebugLog(`订阅成功: ${wsData.arg?.channel} - ${wsData.arg?.instId || ''}`);
      return;
    }

    // 如果是取消订阅成功的响应
    if (wsData.event === 'unsubscribe') {
      addDebugLog(`取消订阅成功: ${wsData.arg?.channel} - ${wsData.arg?.instId || ''}`);
      return;
    }

    // 处理index-tickers数据
    if (wsData.arg?.channel === 'index-tickers' && wsData.data && wsData.data.length > 0) {
      handleIndexTickerData(wsData.data[0]);
    }
  } catch (error) {
    addDebugLog(`处理WebSocket消息错误: ${error}`);
  }
}

// 修改处理index-ticker数据的函数，简化代码避免未使用变量
function handleIndexTickerData(ticker: any) {
  if (!ticker || !ticker.instId) {
    addDebugLog(`收到无效的index-ticker数据: ${JSON.stringify(ticker).substring(0, 100)}`);
    return;
  }

  const instId = ticker.instId;
  addDebugLog(`收到交易对 ${instId} 的指数行情数据`);

  // 保存上一次价格用于闪烁效果
  const currentMarketInfo = marketData.value.get(instId);
  if (currentMarketInfo && currentMarketInfo.last) {
    lastPrices.value.set(instId, currentMarketInfo.last);
  }

  try {
    // 直接调用更新函数
    updateMarketData(instId, ticker);
  } catch (error) {
    addDebugLog(`处理指数行情数据错误: ${error}`);
  }
}

// 新的更新市场数据函数，简化代码
function updateMarketData(instId: string, ticker: any) {
  if (!ticker.idxPx) {
    addDebugLog(`指数价格数据无效: instId=${instId}`);
    return;
  }

  // 计算涨跌幅
  let changePercent = '0.00';
  try {
    if (ticker.sodUtc8 && Number.parseFloat(ticker.sodUtc8) > 0) {
      const lastPrice = Number.parseFloat(ticker.idxPx);
      const openPrice = Number.parseFloat(ticker.sodUtc8);
      changePercent = ((lastPrice / openPrice - 1) * 100).toFixed(2);
    }
  } catch (e) {
    console.error('计算涨跌幅出错:', e);
  }

  // 更新行情数据
  const marketInfo = {
    last: ticker.idxPx, // 最新价格
    open24h: ticker.open24h || '-', // 24小时开盘价
    changePercent, // 涨跌百分比
    high24h: ticker.high24h || '-', // 24小时最高价
    low24h: ticker.low24h || '-', // 24小时最低价
    sodUtc0: ticker.sodUtc0 || '-', // UTC 0时开盘价
    sodUtc8: ticker.sodUtc8 || '-', // UTC+8时开盘价
    timestamp: Date.now(), // 本地时间戳
    serverTs: ticker.ts // 服务器时间戳
  };

  // 更新数据
  const newMap = new Map(marketData.value);
  newMap.set(instId, marketInfo);
  marketData.value = newMap;

  // 更新debug信息
  addDebugLog(`已更新交易对 ${instId} 的价格: ${ticker.idxPx}，涨跌幅: ${changePercent}%`);
}

// 强制重新订阅所有当前页面交易对（用于切换tab回来时）
function forceResubscribeCurrentPage() {
  addDebugLog('强制重新订阅当前页面交易对');

  // 清空已订阅状态，强制重新订阅
  subscribedInstruments.value.clear();

  // 获取当前页面的交易对
  const currentInstruments = data.value.map(item => item.instrumentId).filter(Boolean) as string[];

  if (currentInstruments.length > 0) {
    addDebugLog(`强制订阅 ${currentInstruments.length} 个交易对: ${currentInstruments.join(', ')}`);
    subscribeInstruments(currentInstruments);
  } else {
    addDebugLog('当前页面没有交易对数据，无法订阅');
  }
}

// 恢复页面订阅的专用函数
function restorePageSubscription() {
  addDebugLog('恢复页面行情订阅');

  // 检查组件状态
  if (isComponentDestroyed.value) {
    addDebugLog('组件已销毁，无法恢复订阅');
    return;
  }

  // 检查WebSocket连接
  if (!okxWs.value || !okxWs.value.isConnected()) {
    addDebugLog('WebSocket未连接，无法恢复订阅');
    return;
  }

  // 检查数据状态
  if (!data.value || data.value.length === 0) {
    addDebugLog('没有数据，无法恢复订阅');
    return;
  }

  // 重新添加事件监听
  document.addEventListener('visibilitychange', handleVisibilityChange);
  window.addEventListener('focus', handleWindowFocus);
  window.addEventListener('blur', handleWindowBlur);

  // 启动健康检查
  startWebSocketHealthCheck();

  // 强制重新订阅
  forceResubscribeCurrentPage();
}

// 清空WebSocket调试日志
function clearWebsocketLogs() {
  debugLog.value = [];
  addDebugLog('日志已清空');
}

// 初始化WebSocket连接的统一函数
function initializeWebSocket() {
  addDebugLog('开始初始化WebSocket连接');

  // 重置组件销毁标志，允许重新创建连接
  isComponentDestroyed.value = false;
  isPageVisible.value = true;

  // 强制清理任何现有连接，确保重新开始
  if (okxWs.value) {
    addDebugLog('检测到已存在WebSocket连接，强制清理');
    try {
      okxWs.value.disconnect();
    } catch (error) {
      console.error('清理现有连接出错:', error);
    }
    okxWs.value = null;
  }

  // 清空所有状态
  marketData.value.clear();
  lastPrices.value.clear();
  subscribedInstruments.value.clear();

  // 首先获取数据，确保表格有内容
  refreshData()
    .then(() => {
      addDebugLog('数据加载完成，开始创建WebSocket连接');

      // 数据加载完成后初始化WebSocket
      const ws = createOkxWebSocket();

      if (ws) {
        // 多次尝试订阅，确保连接建立后能成功订阅
        let retryCount = 0;
        const maxRetries = 10;

        const trySubscribe = () => {
          retryCount += 1;

          if (okxWs.value && okxWs.value.isConnected()) {
            addDebugLog(`WebSocket连接就绪（第${retryCount}次检查），开始强制订阅`);
            forceResubscribeCurrentPage();
          } else if (retryCount < maxRetries) {
            addDebugLog(`WebSocket连接尚未就绪（第${retryCount}次检查），500ms后重试`);
            setTimeout(trySubscribe, 500);
          } else {
            addDebugLog('WebSocket连接超时，停止重试');
          }
        };

        // 立即尝试一次，然后开始重试机制
        setTimeout(trySubscribe, 100);
      }
    })
    .catch(error => {
      addDebugLog(`数据加载失败: ${error}`);
    });

  // 监听页面可见性变化
  document.addEventListener('visibilitychange', handleVisibilityChange);

  // 监听窗口焦点事件，作为页面可见性的补充
  window.addEventListener('focus', handleWindowFocus);
  window.addEventListener('blur', handleWindowBlur);

  // 启动WebSocket健康检查
  startWebSocketHealthCheck();
}

// 处理窗口获得焦点
function handleWindowFocus() {
  if (isComponentDestroyed.value) {
    return;
  }

  addDebugLog('窗口获得焦点，检查行情订阅状态');
  isPageVisible.value = true;

  // 检查是否有已订阅的交易对
  const hasSubscriptions = subscribedInstruments.value.size > 0;
  addDebugLog(`当前已订阅交易对数量: ${subscribedInstruments.value.size}`);

  // 检查WebSocket连接状态
  if (!okxWs.value || !okxWs.value.isConnected()) {
    addDebugLog('窗口焦点检测到WebSocket连接丢失，重新初始化');
    initializeWebSocket();
  } else if (!hasSubscriptions && data.value && data.value.length > 0) {
    addDebugLog('WebSocket连接正常但没有订阅，恢复订阅');
    // 强制重新订阅当前页面的交易对
    forceResubscribeCurrentPage();
  } else {
    addDebugLog('WebSocket连接和订阅状态正常');
  }
}

// 处理窗口失去焦点
function handleWindowBlur() {
  if (isComponentDestroyed.value) {
    return;
  }

  addDebugLog('窗口失去焦点');
  // 不立即设置为不可见，因为用户可能只是切换到其他窗口
}

// 切换市场类型
async function handleMarketTypeChange(type: string) {
  const validType = type as 'all' | 'collect' | 'spot' | 'futures' | 'option' | 'usdt' | 'btc';
  marketType.value = validType;
  const typeInfo = marketCategories.find(cat => cat.key === type);
  addDebugLog(`切换市场类型: ${type} (${typeInfo?.description || ''})`);

  // 根据类型获取不同的数据
  await refreshData();
}

// 统一的数据刷新方法
async function refreshData() {
  try {
    loading.value = true;
    const { apiFn, params } = getCurrentApiConfig();
    const { data: result } = await apiFn(params);

    if (result) {
      // 添加index到每个item中
      const itemsWithIndex = (result.rows || []).map((item, index) => ({
        ...item,
        index: index + 1
      }));

      data.value = itemsWithIndex;
      pagination.page = result.pageNum || 1;
      pagination.pageSize = result.pageSize || 13;
      pagination.pageCount = Math.ceil((result.total || 0) / (pagination.pageSize || 12));
      pagination.itemCount = result.total || 0;

      // 如果是自选tab，不需要重新加载收藏状态，因为查询结果就是收藏的
      // 其他tab下，从返回的数据中提取收藏状态
      if (marketType.value !== 'collect') {
        updateCollectionStatusFromData(itemsWithIndex);
      }
    }
  } catch (error) {
    const typeInfo = marketCategories.find(cat => cat.key === marketType.value);
    addDebugLog(`获取${typeInfo?.description || marketType.value}数据失败: ${error}`);
    window.$message?.error('获取数据失败');
  } finally {
    loading.value = false;
  }
}

// 搜索防抖计时器
let searchTimer: number | null = null;

// 搜索交易货币
function handleCurrencySearch() {
  // 清除之前的计时器
  if (searchTimer) {
    clearTimeout(searchTimer);
  }

  // 设置新的计时器，500ms 后执行搜索
  searchTimer = window.setTimeout(() => {
    addDebugLog(`搜索交易货币: ${searchCurrency.value}`);
    refreshData();
  }, 500);
}

// 收藏/取消收藏
async function handleCollect(instrumentId: string, exchangeCode: string = 'OKX') {
  try {
    const isCurrentlyCollected = collectedInstruments.value.has(instrumentId);
    addDebugLog(`${isCurrentlyCollected ? '取消收藏' : '收藏'}操作: ${instrumentId}`);

    const result = await fetchCollectExchangeInstrument(exchangeCode, instrumentId);
    if (result && result.data) {
      // 根据后端返回的状态更新本地收藏状态
      if (result.data.data === 'collected') {
        collectedInstruments.value.add(instrumentId);
      } else if (result.data.data === 'uncollected') {
        collectedInstruments.value.delete(instrumentId);
      }

      // 如果当前在"自选"标签页，需要刷新数据 - 使用 refreshData 而不是 getData
      if (marketType.value === 'collect') {
        refreshData();
      }

      window.$message?.success(result.data.message || '操作成功');
    } else {
      window.$message?.error('操作失败');
    }
  } catch (error) {
    addDebugLog(`收藏操作失败: ${error}`);
    window.$message?.error('操作失败');
  }
}

// 加载收藏状态
async function loadCollectionStatus() {
  try {
    addDebugLog('加载收藏状态');
    const { data: result } = await fetchGetCollectStatus('OKX');
    if (result && result.data) {
      const collectedSet = new Set(Array.from(result.data));
      collectedInstruments.value = collectedSet;
      addDebugLog(`已加载 ${collectedSet.size} 个收藏的交易对: ${Array.from(collectedSet).join(', ')}`);
    } else {
      addDebugLog('未获取到收藏状态数据');
      collectedInstruments.value = new Set();
    }
  } catch (error) {
    addDebugLog(`加载收藏状态失败: ${error}`);
    collectedInstruments.value = new Set();
  }
}

// 从数据中更新收藏状态
function updateCollectionStatusFromData(dataItems: any[]) {
  const newCollectedSet = new Set<string>();
  dataItems.forEach(item => {
    if (item.isCollected === true || item.isCollected === 1) {
      newCollectedSet.add(item.instrumentId);
    }
  });
  collectedInstruments.value = newCollectedSet;
  addDebugLog(`从数据中更新收藏状态，共 ${newCollectedSet.size} 个收藏项`);
}
</script>

<template>
  <div class="min-h-500px flex-col-stretch gap-16px overflow-hidden lt-sm:overflow-auto">
    <!-- 市场分类切换区域 -->
    <div class="market-category-section">
      <div class="market-type-selector">
        <div class="market-type-tabs">
          <div
            v-for="type in marketCategories"
            :key="type.key"
            class="market-tab"
            :class="{ active: marketType === type.key }"
            :title="type.description"
            @click="handleMarketTypeChange(type.key)"
          >
            {{ type.label }}
            <span v-if="marketType === type.key && pagination.itemCount" class="tab-count">
              ({{ pagination.itemCount }})
            </span>
          </div>
        </div>

        <!-- 搜索框 -->
        <div class="currency-search">
          <NInput
            v-model:value="searchCurrency"
            size="small"
            placeholder="搜索交易货币"
            clearable
            @input="handleCurrencySearch"
            @clear="handleCurrencySearch"
          >
            <template #prefix>
              <icon-material-symbols:search />
            </template>
          </NInput>
        </div>
      </div>
    </div>

    <!-- <OkxInstrumentSearch v-model:model="searchParams" @reset="resetSearchParams" @search="getDataByPage" /> -->
    <NCard title="交易所行情" :bordered="false" size="small" class="market-card-wrapper sm:flex-1-hidden">
      <template #header>
        <div class="flex items-center">
          <div class="text-lg font-semibold">交易所行情</div>
          <NTag class="ml-2" type="success" size="small" round>实时行情</NTag>
        </div>
      </template>
      <template #header-extra>
        <TableHeaderOperation
          v-model:columns="columnChecks"
          :loading="loading"
          :show-add="false"
          :show-delete="false"
          :show-export="true"
          @export="handleExport"
          @refresh="refreshData"
        >
          <template #after>
            <WebsocketDebugPanel :logs="debugLog" @clear-logs="clearWebsocketLogs" />
          </template>
        </TableHeaderOperation>
      </template>
      <NDataTable
        :columns="columns"
        :data="data"
        size="small"
        :flex-height="!appStore.isMobile"
        :scroll-x="1012"
        :loading="loading"
        remote
        :row-key="row => row.rowId"
        :pagination="mobilePagination"
        class="market-data-table sm:h-full"
        striped
      >
        <template #empty>
          <div class="flex-col-center py-10">
            <div class="mb-2 text-3xl text-gray-300">
              <icon-material-symbols:chart-data-rounded />
            </div>
            <p class="text-gray-400">暂无行情数据</p>
          </div>
        </template>
      </NDataTable>

      <!-- 自动刷新提示 -->
      <div class="realtime-indicator">
        <icon-material-symbols:update class="indicator-icon" />
        行情数据实时更新中
      </div>

      <!-- 快捷交易抽屉 -->
      <OkxQuickTradeDrawer
        v-model:visible="quickTradeVisible"
        :instrument-id="selectedInstrument"
        :market-data="marketData.get(selectedInstrument)"
      />
    </NCard>
  </div>
</template>

<style scoped>
.animate-flash {
  animation: price-flash 1s ease-out;
}

@keyframes price-flash {
  0% {
    opacity: 1;
  }

  50% {
    opacity: 0.5;
  }

  100% {
    opacity: 1;
  }
}

/* 币安风格颜色 - 涨跌颜色 */
.text-success {
  color: #02c076;
  /* 币安绿色 */
  font-weight: 500;
}

.text-error {
  color: #f6465d;
  /* 币安红色 */
  font-weight: 500;
}

/* 市场卡片样式 */
.market-card-wrapper {
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
  background-color: #ffffff;
  overflow: hidden;
}

/* 交易所行情表格样式 */
:deep(.n-data-table .n-data-table-td) {
  padding: 12px 8px;
  font-size: 13px;
  border-bottom: 1px solid #f0f2f5;
}

:deep(.n-data-table-thead .n-data-table-th) {
  background-color: #fafafa;
  font-size: 12px;
  font-weight: 500;
  padding: 12px 8px;
  color: #707a8a;
  border-top: 1px solid #f0f2f5;
  border-bottom: 1px solid #f0f2f5;
}

:deep(.n-data-table-tr:hover) {
  background-color: #f8fafd;
}

/* 价格列加粗显示 */
:deep(.n-data-table-td[data-col-key='currentPrice']) {
  font-weight: 600;
  font-size: 14px;
  font-family: 'Roboto Mono', monospace;
}

/* 涨跌幅列样式 */
:deep(.n-data-table-td[data-col-key='changePercent']) {
  font-weight: 600;
}

/* 交易对列样式 */
:deep(.n-data-table-td[data-col-key='instrumentId']) {
  font-weight: 500;
}

/* 市场分类区域样式 */
.market-category-section {
  background: #ffffff;
  border-radius: 8px;
  padding: 12px 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  border: 1px solid #f0f2f5;
}

/* 币安风格市场类型选择器 */
.market-type-selector {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}

.market-type-tabs {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
}

.market-tab {
  padding: 6px 12px;
  font-size: 12px;
  color: #707a8a;
  cursor: pointer;
  position: relative;
  font-weight: 500;
  border-radius: 4px;
  transition: all 0.2s ease;
  border: 1px solid transparent;
  white-space: nowrap;
  min-width: 48px;
  text-align: center;
}

.market-tab:hover {
  color: #181a20;
  background-color: #f5f5f5;
  border-color: #e8e8e8;
}

.market-tab.active {
  color: #fff;
  font-weight: 600;
  background-color: #f0b90b;
  border-color: #f0b90b;
  box-shadow: 0 2px 4px rgba(240, 185, 11, 0.3);
}

.market-tab.active:hover {
  background-color: #d9a441;
  border-color: #d9a441;
}

/* Tab计数样式 */
.tab-count {
  font-size: 10px;
  opacity: 0.8;
  margin-left: 4px;
}

/* 货币搜索框样式 */
.currency-search {
  min-width: 180px;
  max-width: 220px;
}

.currency-search :deep(.n-input) {
  border-radius: 6px;
}

.currency-search :deep(.n-input__prefix) {
  color: #707a8a;
}

/* 收藏按钮样式 */
.collect-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.collect-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  border-radius: 4px;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.collect-btn:hover {
  background-color: #f5f5f5;
}

.collect-icon {
  font-size: 16px;
  transition:
    color 0.2s ease,
    transform 0.2s ease;
  line-height: 1;
  user-select: none;
}

/* 未收藏状态 */
.collect-btn.uncollected .collect-icon {
  color: #bfbfbf;
}

.collect-btn.uncollected:hover .collect-icon {
  color: #f0b90b;
  transform: scale(1.1);
}

/* 已收藏状态 */
.collect-btn.collected .collect-icon {
  color: #f0b90b;
  text-shadow: 0 0 8px rgba(240, 185, 11, 0.3);
}

.collect-btn.collected:hover .collect-icon {
  color: #d9a441;
  transform: scale(1.1);
}

.market-search {
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 4px;
  padding: 0 8px;
  height: 32px;
  width: 200px;
}

.search-icon {
  color: #707a8a;
  font-size: 16px;
  margin-right: 8px;
}

.search-input {
  border: none;
  background: transparent;
  flex: 1;
  font-size: 12px;
  color: #1e2329;
  outline: none;
}

.search-input::placeholder {
  color: #707a8a;
}

/* 币安风格实时指示器 */
.realtime-indicator {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  margin-top: 8px;
  font-size: 12px;
  color: #707a8a;
  padding-right: 8px;
}

.indicator-icon {
  margin-right: 4px;
  color: #02c076;
  animation: spin 2s linear infinite;
  font-size: 14px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }

  100% {
    transform: rotate(360deg);
  }
}

/* 增强闪烁动画效果 */
.animate-flash.text-success {
  animation: price-flash-up 1.2s ease-out;
}

.animate-flash.text-error {
  animation: price-flash-down 1.2s ease-out;
}

@keyframes price-flash-up {
  0% {
    opacity: 1;
    background-color: rgba(2, 192, 118, 0.15);
  }

  50% {
    opacity: 0.8;
    background-color: rgba(2, 192, 118, 0.05);
  }

  100% {
    opacity: 1;
    background-color: transparent;
  }
}

@keyframes price-flash-down {
  0% {
    opacity: 1;
    background-color: rgba(246, 70, 93, 0.15);
  }

  50% {
    opacity: 0.8;
    background-color: rgba(246, 70, 93, 0.05);
  }

  100% {
    opacity: 1;
    background-color: transparent;
  }
}

/* 表格分隔行样式 */
:deep(.n-data-table-tr:nth-child(even):not(.n-data-table-tr--summary)) {
  background-color: #fafbfc;
}

/* 表格外观优化 */
.market-data-table {
  --n-merged-th-color: #fafafa;
  --n-merged-td-color: #ffffff;
  --n-merged-border-color: #f0f2f5;
  border-radius: 8px;
  overflow: hidden;
}

/* 价格样式 */
.price-value {
  font-family: 'Roboto Mono', monospace;
  font-weight: 600;
  font-size: 14px;
  letter-spacing: -0.2px;
}

/* 深色模式下的样式覆盖 */
@media (prefers-color-scheme: dark) {
  .market-category-section {
    background-color: #0b0e11;
    border-color: #2b3139;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  }

  .instrument-id {
    color: #eaecef;
  }

  .quote-currency {
    color: #848e9c;
  }

  .instrument-type-tag {
    color: #848e9c;
    background-color: #2b3139;
  }

  .market-card-wrapper {
    background-color: #0b0e11;
    box-shadow: 0 2px 12px rgba(0, 0, 0, 0.2);
  }

  :deep(.n-data-table .n-data-table-td) {
    border-bottom: 1px solid #2b3139;
  }

  :deep(.n-data-table-thead .n-data-table-th) {
    background-color: #161a1e;
    color: #848e9c;
    border-bottom: 1px solid #2b3139;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  }

  :deep(.n-data-table-tr:hover) {
    background-color: #14151a;
  }

  .market-type-selector {
    border-bottom: 1px solid #2b3139;
  }

  .market-tab {
    color: #848e9c;
  }

  .market-tab.active {
    color: #f0b90b;
  }

  .market-search {
    background-color: #181a20;
  }

  .search-input {
    color: #eaecef;
  }

  .search-input::placeholder {
    color: #848e9c;
  }

  .realtime-indicator {
    color: #848e9c;
  }

  .currency-search :deep(.n-input__prefix) {
    color: #848e9c;
  }

  .collect-btn:hover {
    background-color: #181a20;
  }

  /* 深色模式下未收藏状态 */
  .collect-btn.uncollected .collect-icon {
    color: #707a8a;
  }

  .collect-btn.uncollected:hover .collect-icon {
    color: #f0b90b;
  }

  /* 深色模式下已收藏状态 */
  .collect-btn.collected .collect-icon {
    color: #f0b90b;
    text-shadow: 0 0 12px rgba(240, 185, 11, 0.4);
  }

  .collect-btn.collected:hover .collect-icon {
    color: #ffd700;
  }

  :deep(.n-data-table-tr:nth-child(even):not(.n-data-table-tr--summary)) {
    background-color: #161a1e;
  }

  .market-data-table {
    --n-merged-th-color: #161a1e;
    --n-merged-td-color: #0b0e11;
    --n-merged-border-color: #2b3139;
  }
}

/* 交易对单元格样式 */
.instrument-cell {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
}

.instrument-id {
  font-weight: 600;
  font-size: 15px;
  color: #1e2329;
}

.instrument-pair {
  display: flex;
  align-items: center;
  gap: 4px;
}

.quote-currency {
  font-size: 12px;
  color: #707a8a;
}

.instrument-type-tag {
  font-size: 11px;
  color: #707a8a;
  background-color: #f5f5f5;
  padding: 1px 6px;
  border-radius: 4px;
}

/* 表头样式增强 */
:deep(.n-data-table-thead) {
  position: sticky;
  top: 0;
  z-index: 2;
}

:deep(.n-data-table-thead .n-data-table-th) {
  background-color: #fafafa;
  padding: 16px 8px;
  font-size: 12px;
  font-weight: 500;
  color: #707a8a;
  border-bottom: 1px solid #f0f2f5;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.02);
}

/* 深色模式 */
@media (prefers-color-scheme: dark) {
  .instrument-id {
    color: #eaecef;
  }

  .quote-currency {
    color: #848e9c;
  }

  .instrument-type-tag {
    color: #848e9c;
    background-color: #2b3139;
  }

  :deep(.n-data-table-thead .n-data-table-th) {
    background-color: #161a1e;
    color: #848e9c;
    border-bottom: 1px solid #2b3139;
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.15);
  }
}

/* 币种logo样式 */
.coin-logo-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.coin-logo {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  object-fit: contain;
}

/* 深色模式下的样式覆盖 */
@media (prefers-color-scheme: dark) {
  .coin-logo {
    background-color: #262930;
    padding: 2px;
  }
}
</style>
