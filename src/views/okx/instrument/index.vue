<template>
  <n-card title="加密货币行情" class="market-card">
    <template #header-extra>
      <n-space>
        <n-input v-model:value="searchKeyword" placeholder="搜索币种" clearable>
          <template #prefix>
            <n-icon><search-outlined /></n-icon>
          </template>
        </n-input>
        <n-select v-model:value="selectedMarket" :options="marketOptions" />
        <n-button @click="refreshData" :loading="loading">
          <template #icon>
            <n-icon><reload-outlined /></n-icon>
          </template>
          刷新
        </n-button>
      </n-space>
    </template>

    <n-data-table
      :columns="columns"
      :data="filteredData"
      :loading="loading"
      :pagination="pagination"
      :row-props="rowProps"
      @update:sorter="handleSorterChange"
    />

    <template #action>
      <n-space justify="center">
        <n-button
          type="primary"
          @click="loadMore"
          :disabled="!hasMoreData || loading"
        >
          加载更多
        </n-button>
      </n-space>
    </template>
  </n-card>
</template>

<script setup lang="ts">
import { ref, h, computed, onMounted, onUnmounted, watch } from "vue";
import { useMessage } from "naive-ui";
import { SearchOutlined, ReloadOutlined } from "@vicons/antd";
import type { DataTableColumns, PaginationProps } from "naive-ui";
import { useRoute } from "vue-router";
// 暂时移除实际API调用
// import { getOkxTickers } from '@/service/api/exchanges/okxMarket';

interface CryptoData {
  instId: string; // 交易对名称，如 BTC-USDT
  symbol: string; // 简称，如 BTC
  last: string; // 最新价格
  open24h: string; // 24小时开盘价
  high24h: string; // 24小时最高价
  low24h: string; // 24小时最低价
  vol24h: string; // 24小时交易量
  priceChangePercent: number; // 价格变化百分比
  quoteVolume: string; // 交易量（计价货币）
}

// 状态管理
const message = useMessage();
const loading = ref(false);
const cryptoDataMap = ref(new Map<string, CryptoData>());
const cryptoData = computed(() => Array.from(cryptoDataMap.value.values()));
const searchKeyword = ref("");
const selectedMarket = ref("USDT");
const hasMoreData = ref(true);
const refreshTimer = ref<number | null>(null);

// 轮询状态与配置
const VISIBLE_POLLING_INTERVAL = 5000; // 5秒
const HIDDEN_POLLING_INTERVAL = 30000; // 30秒
const currentPollingInterval = ref(VISIBLE_POLLING_INTERVAL);
let pollingTimer = ref<number | null>(null);
const isPageActive = ref(true); // 页面是否激活（可见且为当前路由）

// 市场选项
const marketOptions = [
  { label: "USDT", value: "USDT" },
  { label: "BTC", value: "BTC" },
  { label: "ETH", value: "ETH" },
];

// 分页配置
const pagination = ref<PaginationProps>({
  page: 1,
  pageSize: 10,
  showSizePicker: true,
  pageSizes: [10, 20, 30, 50],
  onChange: (page) => {
    pagination.value.page = page;
  },
  onUpdatePageSize: (pageSize) => {
    pagination.value.pageSize = pageSize;
    pagination.value.page = 1;
  },
});

// 表格列配置
const columns = ref<DataTableColumns<CryptoData>>([
  {
    title: "币种",
    key: "instId",
    sorter: "default",
    render(row) {
      const parts = row.instId.split("-");
      return h("div", { class: "crypto-name" }, [
        h("span", { class: "symbol" }, parts[0]),
        h("span", { class: "pair" }, `/${parts[1]}`),
      ]);
    },
  },
  {
    title: "最新价",
    key: "last",
    sorter: (a, b) => Number(a.last) - Number(b.last),
    render(row) {
      const priceClass =
        row.priceChangePercent >= 0 ? "price-up" : "price-down";
      return h("span", { class: priceClass }, formatPrice(row.last));
    },
  },
  {
    title: "24h涨跌",
    key: "priceChangePercent",
    sorter: (a, b) => a.priceChangePercent - b.priceChangePercent,
    render(row) {
      const percent = row.priceChangePercent;
      const priceClass = percent >= 0 ? "price-up" : "price-down";
      const text = `${percent >= 0 ? "+" : ""}${percent.toFixed(2)}%`;
      return h("span", { class: priceClass }, text);
    },
  },
  {
    title: "24h最高",
    key: "high24h",
    sorter: (a, b) => Number(a.high24h) - Number(b.high24h),
    render(row) {
      return formatPrice(row.high24h);
    },
  },
  {
    title: "24h最低",
    key: "low24h",
    sorter: (a, b) => Number(a.low24h) - Number(b.low24h),
    render(row) {
      return formatPrice(row.low24h);
    },
  },
  {
    title: "24h成交量",
    key: "vol24h",
    sorter: (a, b) => Number(a.vol24h) - Number(b.vol24h),
    render(row) {
      return formatVolume(row.vol24h);
    },
  },
  {
    title: "操作",
    key: "actions",
    render(row) {
      return h("div", { class: "action-buttons" }, [
        h(
          "n-button",
          {
            size: "small",
            type: "primary",
            class: "trade-btn",
            onClick: () => handleTrade(row),
          },
          { default: () => "交易" }
        ),
        h(
          "n-button",
          {
            size: "small",
            ghost: true,
            type: "info",
            class: "chart-btn",
            onClick: () => handleViewChart(row),
          },
          { default: () => "K线" }
        ),
      ]);
    },
  },
]);

// 排序处理
const handleSorterChange = (sorter: any) => {
  console.log("Sorting changed:", sorter);
};

// 行属性设置
const rowProps = (row: CryptoData) => {
  return {
    style: "cursor: pointer",
    onClick: () => {
      handleRowClick(row);
    },
  };
};

// 处理行点击
const handleRowClick = (row: CryptoData) => {
  console.log("Row clicked:", row);
};

// 处理交易按钮点击
const handleTrade = (row: CryptoData) => {
  message.info(`准备交易 ${row.instId}`);
};

// 处理查看K线图
const handleViewChart = (row: CryptoData) => {
  message.info(`查看 ${row.instId} 的K线图`);
  // 这里可以实现跳转到K线图页面或者弹出K线图模态框
};

// 获取筛选后的数据
const filteredData = computed(() => {
  const data = Array.from(cryptoDataMap.value.values());
  if (!searchKeyword.value) {
    return data.filter((item) =>
      item.instId.endsWith(`-${selectedMarket.value}`)
    );
  }

  const keyword = searchKeyword.value.toLowerCase();
  return data.filter(
    (item) =>
      (item.instId.toLowerCase().includes(keyword) ||
        item.symbol.toLowerCase().includes(keyword)) &&
      item.instId.endsWith(`-${selectedMarket.value}`)
  );
});

// 格式化价格
const formatPrice = (price: string) => {
  const num = parseFloat(price);
  if (num < 0.01) return num.toFixed(6);
  if (num < 1) return num.toFixed(4);
  if (num < 10) return num.toFixed(3);
  if (num < 1000) return num.toFixed(2);
  return num.toLocaleString("en-US", { maximumFractionDigits: 2 });
};

// 格式化交易量
const formatVolume = (volume: string) => {
  const num = parseFloat(volume);
  if (num >= 1000000) return `${(num / 1000000).toFixed(2)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(2)}K`;
  return num.toFixed(2);
};

// 加载更多数据
const loadMore = () => {
  fetchData(true);
};

// WebSocket 相关配置
const WS_URL = 'wss://ws.okx.com:8443/ws/v5/public';
let ws: WebSocket | null = null;
const isWsConnected = ref(false);
const wsReconnectAttempts = ref(0);
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_INTERVAL = 3000;

// WebSocket 连接管理
const connectWebSocket = () => {
  if (ws) {
    ws.close();
  }

  ws = new WebSocket(WS_URL);
  
  ws.onopen = () => {
    console.log('WebSocket connected');
    isWsConnected.value = true;
    wsReconnectAttempts.value = 0;
    subscribeTickers();
  };

  ws.onclose = () => {
    console.log('WebSocket disconnected');
    isWsConnected.value = false;
    handleReconnect();
  };

  ws.onerror = (error) => {
    console.error('WebSocket error:', error);
    isWsConnected.value = false;
  };

  ws.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    } catch (error) {
      console.error('Error parsing WebSocket message:', error);
    }
  };
};

// 重连处理
const handleReconnect = () => {
  if (wsReconnectAttempts.value < MAX_RECONNECT_ATTEMPTS) {
    wsReconnectAttempts.value++;
    setTimeout(() => {
      console.log(`Attempting to reconnect (${wsReconnectAttempts.value}/${MAX_RECONNECT_ATTEMPTS})`);
      connectWebSocket();
    }, RECONNECT_INTERVAL);
  } else {
    message.error('WebSocket连接失败，请刷新页面重试');
  }
};

// 订阅行情
const subscribeTickers = () => {
  if (!ws || !isWsConnected.value) return;

  const channels = ['tickers'];
  const args = channels.map(channel => ({
    channel,
    instType: 'SPOT'
  }));

  const subscribeMsg = {
    op: 'subscribe',
    args
  };

  ws.send(JSON.stringify(subscribeMsg));
};

// 处理WebSocket消息
const handleWebSocketMessage = (data: any) => {
  if (data.event === 'subscribe') {
    console.log('Successfully subscribed:', data);
    return;
  }

  if (data.data) {
    data.data.forEach((ticker: any) => {
      const instId = ticker.instId;
      const existingItem = cryptoDataMap.value.get(instId);
      
      if (existingItem) {
        // 更新价格相关数据
        cryptoDataMap.value.set(instId, {
          ...existingItem,
          last: ticker.last,
          open24h: ticker.open24h,
          high24h: ticker.high24h,
          low24h: ticker.low24h,
          vol24h: ticker.vol24h,
          priceChangePercent: parseFloat(ticker.priceChangePercent),
          quoteVolume: ticker.volCcy24h
        });
      }
    });
  }
};

// 组件生命周期
onMounted(() => {
  // 添加页面可见性监听
  document.addEventListener("visibilitychange", handleVisibilityChange);

  // 连接WebSocket
  connectWebSocket();

  // 获取初始数据
  fetchData(false, true);
});

onUnmounted(() => {
  // 移除页面可见性监听
  document.removeEventListener("visibilitychange", handleVisibilityChange);

  // 关闭WebSocket连接
  if (ws) {
    ws.close();
    ws = null;
  }
});

// 页面可见性变化处理
const handleVisibilityChange = () => {
  if (document.hidden) {
    // 页面不可见时
    isPageActive.value = false;
    // 关闭WebSocket连接
    if (ws) {
      ws.close();
      ws = null;
    }
  } else {
    // 页面可见时
    isPageActive.value = true;
    // 重新连接WebSocket
    connectWebSocket();
  }
};

// 刷新数据
const refreshData = () => {
  // 重新连接WebSocket
  connectWebSocket();
  // 获取初始数据
  fetchData(false, true);
};

// 更新单个数据项
const updateCryptoItem = (newItem: CryptoData) => {
  const existingItem = cryptoDataMap.value.get(newItem.instId);
  if (existingItem) {
    // 只更新价格相关的字段，保持其他字段不变
    cryptoDataMap.value.set(newItem.instId, {
      ...existingItem,
      last: newItem.last,
      open24h: newItem.open24h,
      high24h: newItem.high24h,
      low24h: newItem.low24h,
      vol24h: newItem.vol24h,
      priceChangePercent: newItem.priceChangePercent,
      quoteVolume: newItem.quoteVolume
    });
  } else {
    // 如果是新数据，则添加到 Map 中
    cryptoDataMap.value.set(newItem.instId, newItem);
  }
};

// 模拟获取数据 (暂时移除API调用)
const fetchData = (append = false, isManualRefresh = false) => {
  // 如果页面不可见或不是当前路由，则跳过请求
  if (!isPageActive.value) {
    console.log("页面不可见或不是当前路由，跳过数据请求");
    return;
  }

  // 只在非手动刷新时显示loading状态
  if (!isManualRefresh) {
    loading.value = true;
  }

  // 模拟API请求延迟
  setTimeout(() => {
    // 使用模拟数据
    const newData = generateMockData();

    if (append) {
      // 追加模式：添加新数据
      newData.forEach(item => {
        if (!cryptoDataMap.value.has(item.instId)) {
          cryptoDataMap.value.set(item.instId, item);
        }
      });
      // 模拟达到数据末尾
      if (cryptoDataMap.value.size > 100) {
        hasMoreData.value = false;
      }
    } else {
      // 更新模式：增量更新现有数据
      newData.forEach(item => {
        updateCryptoItem(item);
      });
    }

    loading.value = false;
    if (isManualRefresh) {
      message.success("数据已更新");
    } else {
      message.success(append ? "已加载更多数据" : "数据已刷新");
    }
  }, 1000);
};

// 生成模拟数据
const generateMockData = (): CryptoData[] => {
  const markets = ["USDT", "BTC", "ETH"];
  const symbols = [
    "BTC",
    "ETH",
    "XRP",
    "SOL",
    "ADA",
    "DOT",
    "DOGE",
    "AVAX",
    "LINK",
    "MATIC",
  ];
  const result: CryptoData[] = [];

  // 为每个市场随机生成数据
  for (const market of markets) {
    for (const symbol of symbols) {
      if (symbol === market) continue; // 跳过同名的交易对

      const last = (
        Math.random() * (symbol === "BTC" ? 50000 : 1000) +
        (symbol === "BTC" ? 30000 : 10)
      ).toString();
      const changePercent = Math.random() * 20 - 10; // -10% to +10%
      const open24h = (parseFloat(last) / (1 + changePercent / 100)).toString();
      const high24h = (
        parseFloat(last) *
        (1 + Math.random() * 0.05)
      ).toString();
      const low24h = (parseFloat(last) * (1 - Math.random() * 0.05)).toString();
      const vol24h = (Math.random() * 100000000).toString();

      result.push({
        instId: `${symbol}-${market}`,
        symbol,
        last,
        open24h,
        high24h,
        low24h,
        vol24h,
        priceChangePercent: changePercent,
        quoteVolume: (parseFloat(vol24h) * parseFloat(last)).toString(),
      });
    }
  }

  return result;
};

// 获取路由对象
const route = useRoute();

// 监听路由变化，当切换到该页面时刷新数据
watch(
  () => route.path,
  (newPath) => {
    if (newPath.includes("/okx/instrument")) {
      console.log("切换到行情页面，刷新数据");
      // 如果页面可见，则刷新数据
      if (!document.hidden) {
        isPageActive.value = true;
        fetchData();
        // 重新启动轮询
        connectWebSocket();
      }
    } else {
      // 如果离开页面，停止轮询
      isPageActive.value = false;
      if (ws) {
        ws.close();
        ws = null;
      }
    }
  }
);
</script>

<style>
.market-card {
  height: 100%;
  border-radius: 8px;
}

.crypto-name {
  display: flex;
  flex-direction: column;
}

.crypto-name .symbol {
  font-weight: bold;
  font-size: 14px;
}

.crypto-name .pair {
  font-size: 12px;
  color: #999;
}

.n-data-table-tr:hover {
  background-color: rgba(0, 0, 0, 0.02);
}

/* 欧易风格颜色 */
.price-up {
  color: rgb(3, 166, 109) !important;
}

.price-down {
  color: rgb(207, 48, 74) !important;
}

.n-card-header {
  padding-bottom: 8px !important;
}

/* 操作按钮样式 */
.action-buttons {
  display: flex;
  gap: 8px;
}

.trade-btn {
  background-color: rgb(3, 166, 109);
  border-color: rgb(3, 166, 109);
}

.chart-btn {
  color: #2080f0;
  border-color: #2080f0;
}

/* 响应式布局调整 */
@media screen and (max-width: 768px) {
  .n-card-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .n-card-header .n-space {
    margin-top: 8px;
    width: 100%;
  }

  .n-card-header .n-space .n-input {
    width: 100%;
  }

  .action-buttons {
    flex-direction: column;
    gap: 4px;
  }
}
</style>