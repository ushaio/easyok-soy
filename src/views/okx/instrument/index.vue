<template>
  <div class="h-full market-page">
    <div class="market-container">
      <div class="market-header">
        <div class="w-full">
          <div class="flex justify-between items-center mb-3">
            <div class="text-lg font-bold">现货行情</div>
            <n-space>
              <n-input
                v-model:value="searchValue"
                placeholder="搜索交易对"
                clearable
                @keyup.enter="handleSearch"
              >
                <template #prefix>
                  <n-icon :component="SearchOutlined" />
                </template>
              </n-input>
              <n-button @click="handleRefresh" secondary circle>
                <template #icon>
                  <n-icon :component="ReloadOutlined" />
                </template>
              </n-button>
            </n-space>
          </div>

          <!-- 交易对类型选项卡 -->
          <div class="market-tabs">
            <n-tabs
              v-model:value="activeTabValue"
              type="line"
              size="medium"
              justify-content="start"
              @update:value="handleTabChange"
            >
              <n-tab-pane name="favorites" tab="自选"></n-tab-pane>
              <n-tab-pane name="USDT" tab="USDT"></n-tab-pane>
              <n-tab-pane name="USDC" tab="USDC"></n-tab-pane>
              <n-tab-pane name="BTC" tab="BTC"></n-tab-pane>
              <n-tab-pane name="ETH" tab="ETH"></n-tab-pane>
            </n-tabs>
          </div>
        </div>
      </div>
      <!-- 主体内容 -->
      <n-card class="market-body card-wrapper" size="small">
        <!-- 列表区域 -->
        <div class="market-list-wrapper">
          <!-- 列表内容 -->
          <n-data-table
            v-model:checked-row-keys="checkedRowKeys"
            :columns="columns"
            :data="sortedTableData"
            size="small"
            :single-line="true"
            :row-class-name="getRowClassName"
            :row-key="(row) => getInstrumentIdAsString(row.instrumentId)"
            :loading="loading"
            :flex-height="!appStore.isMobile"
            :scroll-x="962"
            remote
            :pagination="mobilePagination"
            :row-props="rowProps"
            class="sm:h-full market-table"
          />

          <!-- 自选为空时显示 -->
          <n-empty
            v-if="activeTabValue === 'favorites' && !hasFavorites && !loading"
            description="暂无自选交易对"
          />
        </div>
      </n-card>

      <!-- WebSocket状态指示器 -->
      <div
        class="ws-status"
        :class="{
          'ws-connected': wsConnected,
          'ws-disconnected': !wsConnected,
        }"
      >
        <n-tooltip trigger="hover" placement="top">
          <template #trigger>
            <div class="status-dot"></div>
          </template>
          {{ wsConnected ? "行情数据已连接" : "行情数据已断开" }}
        </n-tooltip>
      </div>
    </div>
  </div>
</template>

<script setup lang="tsx">
import { ref, h, computed, onMounted, onUnmounted, watch, nextTick } from "vue";
import { useMessage } from "naive-ui";
import {
  SearchOutlined,
  ReloadOutlined,
  StarOutlined,
  StarFilled,
} from "@vicons/antd";
import { NIcon, NButton, NTag } from "naive-ui";
import { useRoute, useRouter } from "vue-router";
import { createOkxWebSocket, getOkxWebSocket } from "@/utils/okxWebSocket";
import { fetchGetExchangeInstrumentList } from "@/service/api/exchanges/instrument";
import { useTable, useTableOperate } from '@/hooks/common/table';
import { useAppStore } from '@/store/modules/app';

const message = useMessage();
const route = useRoute();
const router = useRouter();
const appStore = useAppStore();

// 数据相关
const searchValue = ref("");
const activeTabValue = ref("USDT");
const favorites = ref<string[]>([]);
const hasFavorites = computed(() => favorites.value.length > 0);
const flashingRows = ref<Record<string, boolean>>({});

// 辅助函数：将 IdType 转为字符串
function getInstrumentIdAsString(id: CommonType.IdType): string {
  return String(id);
}

// 检查是否收藏
function isFavorite(id: CommonType.IdType): boolean {
  return favorites.value.includes(getInstrumentIdAsString(id));
}

// 实时价格数据
const priceData = ref<{
  [key: string]: {
    lastPrice: string;
    priceChangePercent: string;
    priceDirection: "up" | "down" | "unchanged";
    highPrice: string;
    lowPrice: string;
    volume24h: string;
    volValue: string;
    openPrice: string;
  };
}>({});

// 使用useTable钩子实现表格功能
const {
  columns,
  columnChecks,
  data,
  getData,
  getDataByPage,
  loading,
  pagination,
  mobilePagination,
  searchParams,
  updateSearchParams,
  resetSearchParams
} = useTable({
  apiFn: fetchGetExchangeInstrumentList,
  apiParams: {
    pageNum: 1,
    pageSize: 20,
    searchValue: null,
    exchangeCode: "okx", 
    instrumentType: "SPOT",
    quoteCurrency: "USDT"
  },
  columns: () => [
    {
      title: "名称",
      key: "baseCurrency",
      align: "left",
      width: 260,
      sorter: true,
      render(row: Api.Exchange.Instrument) {
        return h("div", { class: "flex items-center" }, [
          h(
            "div",
            {
              class: "favorite-btn",
              onClick: (e: Event) => {
                e.stopPropagation();
                toggleFavorite(row);
              },
            },
            [
              h(NIcon, {
                component: isFavorite(row.instrumentId)
                  ? StarFilled
                  : StarOutlined,
                class: "text-yellow-400",
              }),
            ]
          ),
          h(
            "div",
            { class: "crypto-icon mr-3" },
            row.baseCurrency.substring(0, 1)
          ),
          h("div", { class: "crypto-name" }, [
            h("div", { class: "flex items-center" }, [
              h("span", { class: "symbol" }, row.baseCurrency),
              h("span", { class: "ml-2 badge" }, row.quoteCurrency),
            ]),
            h("span", { class: "fullname" }, getFullInstrumentName(row)),
          ]),
        ]);
      },
    },
    {
      title: "价格",
      key: "state",
      align: "right",
      width: 160,
      sorter: true,
      render(row: Api.Exchange.Instrument) {
        const instrumentId = getInstrumentIdAsString(row.instrumentId);
        return h(
          "div",
          { class: "text-right price-value font-medium" },
          getPriceFormatted(instrumentId)
        );
      },
    },
    {
      title: "24h涨跌",
      key: "quoteCurrency",
      align: "right",
      width: 120,
      sorter: true,
      render(row: Api.Exchange.Instrument) {
        const instrumentId = getInstrumentIdAsString(row.instrumentId);
        return h(
          "div",
          {
            class: ["text-right percent-badge", getPercentClass(instrumentId)],
          },
          getPercentFormatted(instrumentId)
        );
      },
    },
    {
      title: "24h成交量",
      key: "instrumentType",
      align: "right",
      width: 140,
      sorter: true,
      render(row: Api.Exchange.Instrument) {
        const instrumentId = getInstrumentIdAsString(row.instrumentId);
        return h(
          "div",
          { class: "text-right volume-value" },
          getVolumeFormatted(instrumentId)
        );
      },
    },
    {
      title: "市值",
      key: "exchangeCode",
      align: "right",
      width: 140,
      render(row: Api.Exchange.Instrument) {
        return h(
          "div",
          { class: "text-right market-cap-value" },
          getMarketCapFormatted(row)
        );
      },
    },
    {
      title: "操作",
      key: "operate",
      align: "center",
      fixed: "right",
      width: 100,
      render(row: Api.Exchange.Instrument) {
        return h(
          NButton,
          {
            size: "small",
            type: "primary",
            class: "trade-btn",
            onClick: (e: Event) => {
              e.stopPropagation();
              handleTradeClick(row);
            },
          },
          "交易"
        );
      },
    },
  ]
});

// 使用useTableOperate处理表格操作
const { checkedRowKeys } = useTableOperate(data, getData);

// 当前已订阅的交易对集合
const currentSubscribedInstruments = ref<Set<string>>(new Set());

// 排序后的数据
const sortedTableData = computed(() => {
  // 如果是自选标签，只显示收藏的交易对
  if (activeTabValue.value === "favorites") {
    return data.value.filter((item) => isFavorite(item.instrumentId));
  }

  return data.value;
});

// 计算实际展示的数据总量（用于分页）
const actualTotalCount = computed(() => {
  if (activeTabValue.value === "favorites") {
    return sortedTableData.value.length;
  }
  return pagination.itemCount || 0;
});

// 获取行样式
function getRowClassName(row: Api.Exchange.Instrument, index: number): string {
  const instrumentId = getInstrumentIdAsString(row.instrumentId);
  const classNames = [];
  if (flashingRows.value[instrumentId]) classNames.push("flash-highlight");
  if (index % 2 === 0) classNames.push("odd-row");
  classNames.push("market-list-item");
  return classNames.join(" ");
}

// 行属性
const rowProps = (row: Api.Exchange.Instrument) => {
  return {
    style: "cursor: pointer",
    onClick: () => handleRowClick(row),
  };
};

// 处理价格变化闪烁效果
function flashPrice(instrumentId: string) {
  flashingRows.value[instrumentId] = true;

  // 800ms 后移除闪烁效果
  setTimeout(() => {
    flashingRows.value[instrumentId] = false;
  }, 800);
}

// WebSocket状态
const wsConnected = ref(false);
const wsError = ref("");
const wsReconnectCount = ref(0);
const MAX_RECONNECT_ATTEMPTS = 5;

// 组件状态
const isComponentActive = ref(true);

// 获取列表数据
async function fetchInstrumentList() {
  if (!isComponentActive.value) return;
  
  try {
    // 根据当前标签页确定请求参数
    let quoteCurrency = activeTabValue.value;
    if (quoteCurrency === "favorites") {
      quoteCurrency = "";
    }

    // 更新搜索参数
    updateSearchParams({
      pageNum: pagination.page,
      pageSize: pagination.pageSize,
      searchValue: searchValue.value || undefined,
      exchangeCode: "okx",
      instrumentType: "SPOT",
      quoteCurrency: quoteCurrency || undefined,
    });

    // 使用 getData 方法获取数据
    await getData();

    // 获取到数据后立即订阅WebSocket
    nextTick(() => {
      if (isComponentActive.value) {
        subscribeInstruments();
      }
    });
  } catch (error: any) {
    message.error(`获取列表失败: ${error.message || "未知错误"}`);
  }
}

// 处理搜索
function handleSearch() {
  updateSearchParams({
    pageNum: 1,
    searchValue: searchValue.value
  });
  
  // 搜索时清空当前订阅
  clearAllSubscriptions();
  getData().then(() => {
    // 获取新数据后重新订阅
    nextTick(() => {
      subscribeInstruments();
    });
  });
}

// 处理刷新
function handleRefresh() {
  // 刷新时清空当前订阅
  clearAllSubscriptions();
  getData().then(() => {
    // 获取新数据后重新订阅WebSocket
    nextTick(() => {
      subscribeInstruments();
    });
  });
  message.success("数据已刷新");
}

// 处理标签页切换
function handleTabChange(tabName: string) {
  activeTabValue.value = tabName;

  // 切换标签页时，清空当前订阅
  clearAllSubscriptions();

  // 更新搜索参数
  let quoteCurrency = tabName;
  if (quoteCurrency === "favorites") {
    quoteCurrency = "";
  }

  updateSearchParams({
    pageNum: 1,
    quoteCurrency: quoteCurrency || undefined
  });

  if (tabName === "favorites") {
    // 如果切换到自选标签，获取所有数据后本地筛选
    fetchAllInstruments();
  } else {
    // 正常请求数据
    getData().then(() => {
      nextTick(() => {
        subscribeInstruments();
      });
    });
  }
}

// 获取所有交易对数据（用于自选标签）
async function fetchAllInstruments() {
  updateSearchParams({
    pageNum: 1,
    // pageSize: 1000, // 使用较大的pageSize以获取所有数据
    exchangeCode: "okx",
    instrumentType: "SPOT",
    quoteCurrency: ""
  });

  await getData();
  
  // 自选模式下，分页将在本地处理
  console.log(
    `获取到${data.value.length}条数据，自选筛选后剩余${sortedTableData.value.length}条`
  );
  
  nextTick(() => {
    subscribeInstruments();
  });
}

// 处理收藏和取消收藏
function toggleFavorite(item: Api.Exchange.Instrument) {
  const instrumentIdStr = getInstrumentIdAsString(item.instrumentId);
  const index = favorites.value.indexOf(instrumentIdStr);
  if (index === -1) {
    favorites.value.push(instrumentIdStr);
    message.success(`已添加 ${instrumentIdStr} 到自选`);
  } else {
    favorites.value.splice(index, 1);
    message.success(`已从自选移除 ${instrumentIdStr}`);
  }

  // 保存到本地存储
  localStorage.setItem("okx-favorites", JSON.stringify(favorites.value));

  // 如果在自选标签页移除了自选，需要重新获取数据
  if (activeTabValue.value === "favorites" && index !== -1) {
    nextTick(() => {
      getData();
    });
  }
}

// 处理行点击
function handleRowClick(item: Api.Exchange.Instrument) {
  // 跳转到详情页或图表页
  handleChartClick(item);
}

// 处理交易按钮点击
function handleTradeClick(item: Api.Exchange.Instrument) {
  // 跳转到交易页面
  router.push({
    path: "/okx/trade",
    query: { instrumentId: getInstrumentIdAsString(item.instrumentId) },
  });
}

// 处理图表按钮点击
function handleChartClick(item: Api.Exchange.Instrument) {
  // 跳转到图表页面
  router.push({
    path: "/okx/chart",
    query: { instrumentId: getInstrumentIdAsString(item.instrumentId) },
  });
}

// 从本地存储加载自选列表
function loadFavorites() {
  const storedFavorites = localStorage.getItem("okx-favorites");
  if (storedFavorites) {
    try {
      favorites.value = JSON.parse(storedFavorites);
    } catch (e) {
      favorites.value = [];
    }
  }
}

// 格式化价格显示
function getPriceFormatted(instrumentId: string): string {
  const price = priceData.value[instrumentId]?.lastPrice;
  if (!price) return "—";

  // 根据价格大小决定小数位数
  const numValue = parseFloat(price);
  if (numValue >= 1000) {
    return numValue.toFixed(2);
  } else if (numValue >= 100) {
    return numValue.toFixed(2);
  } else if (numValue >= 10) {
    return numValue.toFixed(3);
  } else if (numValue >= 1) {
    return numValue.toFixed(4);
  } else if (numValue >= 0.1) {
    return numValue.toFixed(5);
  } else if (numValue >= 0.01) {
    return numValue.toFixed(6);
  } else {
    return numValue.toFixed(8);
  }
}

// 获取价格CSS类
function getPriceClass(instrumentId: string): string {
  const direction = priceData.value[instrumentId]?.priceDirection;
  if (!direction) return "";

  return direction === "up"
    ? "price-up"
    : direction === "down"
    ? "price-down"
    : "";
}

// 格式化百分比显示
function getPercentFormatted(instrumentId: string): string {
  const percentValue = calculatePriceChangePercent(instrumentId);
  if (percentValue === null) return "—";

  const isPositive = percentValue >= 0;
  return `${isPositive ? "+" : ""}${percentValue.toFixed(2)}%`;
}

// 计算涨跌幅百分比
function calculatePriceChangePercent(instrumentId: string): number | null {
  const data = priceData.value[instrumentId];
  if (!data || !data.lastPrice || !data.openPrice) return null;

  const lastPrice = parseFloat(data.lastPrice);
  const openPrice = parseFloat(data.openPrice);

  if (openPrice === 0) return null;

  return ((lastPrice - openPrice) / openPrice) * 100;
}

// 获取百分比CSS类
function getPercentClass(instrumentId: string): string {
  const percentValue = calculatePriceChangePercent(instrumentId);
  if (percentValue === null) return "";

  return percentValue >= 0 ? "price-up" : "price-down";
}

// 格式化交易量显示
function getVolumeFormatted(instrumentId: string): string {
  const volume = priceData.value[instrumentId]?.volume24h;
  if (!volume) return "—";

  const value = parseFloat(volume);

  // 格式化成易读形式 (K, M, B)
  if (value >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(2)}B`;
  } else if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(2)}M`;
  } else if (value >= 1_000) {
    return `${(value / 1_000).toFixed(2)}K`;
  } else {
    return value.toFixed(2);
  }
}

// 初始化WebSocket
function initWebSocket() {
  try {
    console.log("开始初始化WebSocket");
    // 创建WebSocket实例或获取已存在的实例
    const ws = createOkxWebSocket({
      onMessage: handleWsMessage,
      onConnected: () => {
        wsConnected.value = true;
        wsError.value = "";
        wsReconnectCount.value = 0;
        console.log("WebSocket已连接，准备订阅数据");
        // 连接成功立即订阅
        nextTick(() => {
          subscribeInstruments();
        });
      },
      onDisconnected: () => {
        wsConnected.value = false;
        console.log("WebSocket已断开");
      },
      onError: (error) => {
        wsError.value = typeof error === "string" ? error : "连接错误";
        wsConnected.value = false;
        console.error("WebSocket错误:", error);
        handleReconnect();
      },
    });

    // 如果WebSocket未连接，则连接
    if (!ws.isConnected()) {
      console.log("尝试连接WebSocket");
      ws.connect();
    } else {
      wsConnected.value = true;
      console.log("WebSocket已连接，准备订阅数据");
      // 已连接则立即订阅
      nextTick(() => {
        subscribeInstruments();
      });
    }
  } catch (error: any) {
    console.error("初始化WebSocket失败:", error);
    wsError.value = error.message || "初始化WebSocket失败";
    handleReconnect();
  }
}

// 处理重连
function handleReconnect() {
  if (wsReconnectCount.value >= MAX_RECONNECT_ATTEMPTS) {
    message.error("行情连接失败，请刷新页面重试");
    return;
  }

  wsReconnectCount.value++;
  const delay = Math.min(1000 * Math.pow(2, wsReconnectCount.value - 1), 10000);

  setTimeout(() => {
    initWebSocket();
  }, delay);
}

// 订阅交易对行情
async function subscribeInstruments() {
  if (!wsConnected.value) {
    console.log("WebSocket未连接，无法订阅");
    initWebSocket(); // 尝试重新连接
    return;
  }

  if (!isComponentActive.value) {
    console.log("组件已不活跃，取消订阅");
    return;
  }

  try {
    const ws = getOkxWebSocket();
    if (!ws) {
      console.error("获取WebSocket实例失败");
      return;
    }

    // 获取当前页面显示的交易对ID列表
    const currentPageInstruments = sortedTableData.value
      .map((item) => {
        // 确保构建正确的格式为"XXX-YYY"，例如"BTC-USDT"
        if (item.baseCurrency && item.quoteCurrency) {
          // 检查两部分都存在且都不为空才构建
          const baseCurrency = item.baseCurrency.trim();
          const quoteCurrency = item.quoteCurrency.trim();
          
          if (baseCurrency && quoteCurrency) {
            return `${baseCurrency}-${quoteCurrency}`;
          }
        }
        
        return "";
      })
      .filter((id) => id); // 过滤掉空字符串

    console.log("当前页面显示的交易对:", currentPageInstruments);

    // 找出需要新增订阅的交易对
    const instrumentsToSubscribe = currentPageInstruments.filter((instId) => {
      // 验证交易对格式
      const [base, quote] = instId.split('-');
      const isValidInstrument = base && quote && base.length > 0 && quote.length > 0;
      
      return isValidInstrument && !currentSubscribedInstruments.value.has(instId);
    });

    // 找出需要取消订阅的交易对
    const instrumentsToUnsubscribe = Array.from(
      currentSubscribedInstruments.value
    ).filter((instId) => {
      // 不在当前页面的交易对需要取消订阅
      return !currentPageInstruments.includes(instId);
    });

    console.log("需要新增订阅:", instrumentsToSubscribe);
    console.log("需要取消订阅:", instrumentsToUnsubscribe);

    // 取消不再需要的订阅
    if (instrumentsToUnsubscribe.length > 0) {
      for (const instId of instrumentsToUnsubscribe) {
        try {
          ws.unsubscribe([
            {
              channel: "tickers",
              instId,
            },
          ]);
          // 从已订阅集合中移除
          currentSubscribedInstruments.value.delete(instId);
          console.log(`取消订阅: ${instId}`);
        } catch (error) {
          console.error(`取消订阅${instId}失败:`, error);
        }
      }
    }

    // 新增需要的订阅，每次最多订阅20个
    if (instrumentsToSubscribe.length > 0) {
      // 将订阅分批处理，避免一次性订阅过多
      const batchSize = 20;
      for (let i = 0; i < instrumentsToSubscribe.length; i += batchSize) {
        const batch = instrumentsToSubscribe.slice(i, i + batchSize);
        
        for (const instId of batch) {
          try {
            // 打印每个订阅请求以便调试
            console.log(`准备订阅: ${instId}`);
            
            // 确保instId是正确的格式，必须是"XXX-YYY"格式
            if (!/^[A-Za-z0-9]+-[A-Za-z0-9]+$/.test(instId)) {
              console.warn(`跳过格式不正确的交易对: ${instId}`);
              continue;
            }
            
            // 订阅此交易对
            ws.subscribe([
              {
                channel: "tickers",
                instId,
              },
            ]);
            
            // 添加到已订阅集合
            currentSubscribedInstruments.value.add(instId);
            console.log(`成功订阅: ${instId}`);
          } catch (error) {
            console.error(`订阅${instId}失败:`, error);
          }
        }
        
        // 每批订阅之间暂停100ms，避免请求过快
        if (i + batchSize < instrumentsToSubscribe.length) {
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      }
    }

    console.log(
      "订阅更新完成，当前已订阅:",
      currentSubscribedInstruments.value.size,
      Array.from(currentSubscribedInstruments.value)
    );
  } catch (error: any) {
    console.error("订阅行情失败:", error);
  }
}

// 清空所有订阅
function clearAllSubscriptions() {
  if (!wsConnected.value) return;

  try {
    const ws = getOkxWebSocket();
    if (!ws) return;

    // 取消所有已订阅的交易对
    Array.from(currentSubscribedInstruments.value).forEach((instId) => {
      ws.unsubscribe([
        {
          channel: "tickers",
          instId,
        },
      ]);
    });

    // 清空已订阅集合
    currentSubscribedInstruments.value.clear();
    console.log("已清空所有订阅");
  } catch (error) {
    console.error("清空订阅失败:", error);
  }
}

// 处理WebSocket消息
function handleWsMessage(data: any) {
  // 记录错误消息
  if (data.event === "error") {
    console.error(`WebSocket错误:`, data);

    // 如果是交易对不存在的错误，从订阅列表中移除
    if (data.msg && typeof data.msg === "string" && data.msg.includes("doesn't exist")) {
      try {
        // 提取错误中的交易对ID
        const match = data.msg.match(/instId:([^\s,]+)/);
        if (match && match[1]) {
          const invalidInstId = match[1];
          console.warn(`移除无效的交易对订阅: ${invalidInstId}`);
          currentSubscribedInstruments.value.delete(invalidInstId);
        }
      } catch (e) {
        console.error("处理错误消息失败:", e);
      }
    }

    return;
  }

  // 记录订阅响应
  if (data.event === "subscribe") {
    console.log("订阅确认:", data);
    return;
  }

  // 处理tickers数据
  if (data.arg?.channel === "tickers" && data.data && Array.isArray(data.data)) {
    try {
      data.data.forEach((ticker: any) => {
        if (!ticker || !ticker.instId) return;
        
        const instrumentId = ticker.instId;

        // 保存旧的价格用于比较
        const oldPrice = priceData.value[instrumentId]?.lastPrice;
        const newPrice = ticker.last;

        if (!newPrice) return;

        // 计算价格变化方向
        let priceDirection: "up" | "down" | "unchanged" = "unchanged";
        if (oldPrice) {
          if (parseFloat(newPrice) > parseFloat(oldPrice)) {
            priceDirection = "up";
          } else if (parseFloat(newPrice) < parseFloat(oldPrice)) {
            priceDirection = "down";
          } else {
            priceDirection =
              priceData.value[instrumentId]?.priceDirection || "unchanged";
          }
        } else if (ticker.open24h) {
          priceDirection =
            parseFloat(newPrice) > parseFloat(ticker.open24h)
              ? "up"
              : parseFloat(newPrice) < parseFloat(ticker.open24h)
              ? "down"
              : "unchanged";
        }

        // 如果价格变化了，触发闪烁效果
        if (oldPrice && newPrice !== oldPrice) {
          flashPrice(instrumentId);
        }

        // 更新价格数据
        priceData.value[instrumentId] = {
          lastPrice: newPrice,
          priceChangePercent: ticker.change24hP || "0",
          priceDirection,
          highPrice: ticker.high24h || "0",
          lowPrice: ticker.low24h || "0",
          volume24h: ticker.vol24h || "0",
          volValue: ticker.volCcy24h || "0",
          openPrice: ticker.open24h || "0",
        };
      });
    } catch (error) {
      console.error("处理行情数据失败:", error);
    }
  }
}

// 30秒自动刷新一次数据，防止WebSocket断开后数据不更新
let refreshInterval: number | null = null;

// 获取完整的交易对名称
function getFullInstrumentName(item: Api.Exchange.Instrument): string {
  // 模拟获取完整名称，实际项目中可能需要从API获取或维护一个映射表
  const names: Record<string, string> = {
    BTC: "Bitcoin",
    ETH: "Ethereum",
    USDT: "TetherUS",
    XRP: "XRP",
    BNB: "BNB",
    SOL: "Solana",
    DOGE: "Dogecoin",
    ADA: "Cardano",
    USDC: "USDC",
    TRX: "TRON",
  };

  return (
    names[item.baseCurrency] || `${item.baseCurrency}/${item.quoteCurrency}`
  );
}

// 格式化市值（模拟数据）
function getMarketCapFormatted(item: Api.Exchange.Instrument): string {
  // 在实际项目中，这应该是从API获取的真实数据
  // 这里我们模拟一些合理的市值
  const priceStr =
    priceData.value[getInstrumentIdAsString(item.instrumentId)]?.lastPrice;
  if (!priceStr) return "—";

  const price = parseFloat(priceStr);
  const randomFactor = Math.floor(Math.random() * 1000) / 10; // 生成一个随机因子
  const marketCap = price * randomFactor * 1000000; // 模拟市值

  // 格式化成易读形式 (K, M, B)
  if (marketCap >= 1_000_000_000) {
    return `$${(marketCap / 1_000_000_000).toFixed(2)}B`;
  } else if (marketCap >= 1_000_000) {
    return `$${(marketCap / 1_000_000).toFixed(2)}M`;
  } else if (marketCap >= 1_000) {
    return `$${(marketCap / 1_000).toFixed(2)}K`;
  } else {
    return `$${marketCap.toFixed(2)}`;
  }
}

// 生命周期钩子
onMounted(() => {
  console.log("组件挂载");
  isComponentActive.value = true;
  
  // 加载收藏列表
  loadFavorites();

  // 初始化数据和WebSocket
  fetchInstrumentList().then(() => {
    if (isComponentActive.value) {
      initWebSocket();
    }
  });

  // 30秒自动刷新一次数据，防止WebSocket断开后数据不更新
  refreshInterval = window.setInterval(() => {
    if (!isComponentActive.value) {
      if (refreshInterval) {
        clearInterval(refreshInterval);
        refreshInterval = null;
      }
      return;
    }
    
    if (!wsConnected.value) {
      console.log("检测到WebSocket断开，尝试重连并刷新数据");
      initWebSocket();
      getData();
    }
  }, 30000);
});

// 组件卸载时清理
onUnmounted(() => {
  console.log("组件卸载");
  isComponentActive.value = false;
  
  // 取消订阅并断开WebSocket
  clearAllSubscriptions();

  // 清除定时器
  if (refreshInterval) {
    clearInterval(refreshInterval);
    refreshInterval = null;
  }
});

// 监听路由变化，离开页面时取消订阅
watch(
  () => route.path,
  (newPath, oldPath) => {
    if (oldPath && oldPath.startsWith("/okx/instrument") && !newPath.startsWith("/okx/instrument")) {
      console.log("离开行情页面，清理订阅");
      isComponentActive.value = false;
      clearAllSubscriptions();
    } else if (newPath.startsWith("/okx/instrument") && (!oldPath || !oldPath.startsWith("/okx/instrument"))) {
      console.log("进入行情页面，重新激活");
      isComponentActive.value = true;
      // 重新获取数据并订阅
      fetchInstrumentList().then(() => {
        initWebSocket();
      });
    }
  }
);

// 监听分页变化，确保在分页切换时更新行情订阅
watch(
  () => [pagination.page, pagination.pageSize],
  () => {
    if (!isComponentActive.value) return;
    
    // 清除当前订阅
    clearAllSubscriptions();
    // 获取新页面数据
    getData().then(() => {
      // 重新订阅当前页面的交易对
      nextTick(() => {
        if (isComponentActive.value) {
          subscribeInstruments();
        }
      });
    });
  }
);
</script>

<style scoped>
</style>