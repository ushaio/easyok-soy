<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { NCard, NGrid, NGridItem, NStatistic, NSpace, NTag, NSkeleton } from 'naive-ui';
import { IconTrendingUp, IconTrendingDown, IconActivity, IconCoins } from '@tabler/icons-vue';

defineOptions({
  name: 'MarketOverview'
});

interface HotCoin {
  symbol: string;
  name: string;
  price: number;
  change: number;
  volume: number;
  icon: string;
}

// 模拟数据
const hotCoins = ref<HotCoin[]>([
  {
    symbol: 'BTC',
    name: 'Bitcoin',
    price: 43256.78,
    change: 2.34,
    volume: 28.5,
    icon: 'btc'
  },
  {
    symbol: 'ETH',
    name: 'Ethereum',
    price: 2234.56,
    change: -1.23,
    volume: 15.2,
    icon: 'eth'
  },
  {
    symbol: 'BNB',
    name: 'Binance Coin',
    price: 312.45,
    change: 5.67,
    volume: 8.3,
    icon: 'bnb'
  },
  {
    symbol: 'SOL',
    name: 'Solana',
    price: 98.76,
    change: 8.90,
    volume: 6.7,
    icon: 'sol'
  },
  {
    symbol: 'XRP',
    name: 'Ripple',
    price: 0.6234,
    change: -2.45,
    volume: 4.2,
    icon: 'xrp'
  },
  {
    symbol: 'ADA',
    name: 'Cardano',
    price: 0.5678,
    change: 3.21,
    volume: 3.8,
    icon: 'ada'
  }
]);

const topGainers = ref<any[]>([
  { symbol: 'PEPE', change: 45.23, price: 0.00000234 },
  { symbol: 'SHIB', change: 32.15, price: 0.00001234 },
  { symbol: 'FLOKI', change: 28.90, price: 0.00003456 }
]);

const topLosers = ref<any[]>([
  { symbol: 'LUNA', change: -23.45, price: 0.000123 },
  { symbol: 'FTT', change: -18.90, price: 1.234 },
  { symbol: 'USTC', change: -15.67, price: 0.0234 }
]);

const isLoading = ref(false);
const updateTimer = ref<any>(null);

// 格式化数字
function formatNumber(num: number): string {
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
  return num.toFixed(2);
}

// 格式化价格
function formatPrice(price: number): string {
  if (price >= 1000) return `$${price.toFixed(0)}`;
  if (price >= 1) return `$${price.toFixed(2)}`;
  if (price >= 0.01) return `$${price.toFixed(4)}`;
  return `$${price.toFixed(8)}`;
}

// 模拟数据更新
function updateData() {
  // 更新热门币种价格
  hotCoins.value.forEach(coin => {
    const changePercent = (Math.random() - 0.5) * 0.1;
    coin.price = coin.price * (1 + changePercent / 100);
    coin.change = coin.change + (Math.random() - 0.5) * 0.5;
    coin.volume = coin.volume * (1 + (Math.random() - 0.5) * 0.05);
  });

  // 更新涨跌榜
  topGainers.value.forEach(item => {
    item.change = item.change + (Math.random() - 0.3) * 2;
    item.price = item.price * (1 + (Math.random() - 0.5) * 0.02);
  });

  topLosers.value.forEach(item => {
    item.change = item.change - (Math.random() - 0.3) * 2;
    item.price = item.price * (1 - (Math.random() - 0.5) * 0.02);
  });
}

onMounted(() => {
  // 每5秒更新一次数据
  updateTimer.value = setInterval(updateData, 5000);
});

onUnmounted(() => {
  if (updateTimer.value) {
    clearInterval(updateTimer.value);
  }
});
</script>

<template>
  <div class="market-overview">
    <!-- 热门币种 -->
    <div class="hot-coins-section">
      <div class="section-header">
        <h3 class="section-title">
          <IconActivity :size="20" />
          <span>热门币种</span>
        </h3>
        <NTag type="info" size="small">实时</NTag>
      </div>
      
      <div class="hot-coins-grid">
        <div v-for="coin in hotCoins" :key="coin.symbol" class="coin-card">
          <div class="coin-header">
            <div class="coin-info">
              <img 
                :src="`https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/32/color/${coin.icon}.png`"
                :alt="coin.symbol"
                @error="(e: any) => e.target.src = 'https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/32/color/generic.png'"
              >
              <div>
                <div class="coin-symbol">{{ coin.symbol }}</div>
                <div class="coin-name">{{ coin.name }}</div>
              </div>
            </div>
            <div :class="['coin-change', coin.change >= 0 ? 'positive' : 'negative']">
              <component :is="coin.change >= 0 ? IconTrendingUp : IconTrendingDown" :size="16" />
              <span>{{ Math.abs(coin.change).toFixed(2) }}%</span>
            </div>
          </div>
          <div class="coin-price">{{ formatPrice(coin.price) }}</div>
          <div class="coin-volume">
            <span class="volume-label">24h量</span>
            <span class="volume-value">${{ formatNumber(coin.volume) }}B</span>
          </div>
        </div>
      </div>
    </div>

    <!-- 涨跌榜 -->
    <NGrid :cols="2" :x-gap="16" class="gainers-losers-section">
      <NGridItem>
        <NCard :bordered="false" size="small" class="rank-card">
          <template #header>
            <div class="rank-header">
              <IconTrendingUp class="text-green-500" :size="20" />
              <span>涨幅榜</span>
            </div>
          </template>
          
          <div class="rank-list">
            <div v-for="(item, index) in topGainers" :key="item.symbol" class="rank-item">
              <span class="rank-index">{{ index + 1 }}</span>
              <span class="rank-symbol">{{ item.symbol }}</span>
              <span class="rank-change positive">+{{ item.change.toFixed(2) }}%</span>
            </div>
          </div>
        </NCard>
      </NGridItem>
      
      <NGridItem>
        <NCard :bordered="false" size="small" class="rank-card">
          <template #header>
            <div class="rank-header">
              <IconTrendingDown class="text-red-500" :size="20" />
              <span>跌幅榜</span>
            </div>
          </template>
          
          <div class="rank-list">
            <div v-for="(item, index) in topLosers" :key="item.symbol" class="rank-item">
              <span class="rank-index">{{ index + 1 }}</span>
              <span class="rank-symbol">{{ item.symbol }}</span>
              <span class="rank-change negative">{{ item.change.toFixed(2) }}%</span>
            </div>
          </div>
        </NCard>
      </NGridItem>
    </NGrid>
  </div>
</template>

<style scoped>
.market-overview {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.hot-coins-section {
  background: var(--n-color);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.hot-coins-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}

.coin-card {
  background: var(--n-color-modal);
  border: 1px solid var(--n-border-color);
  border-radius: 8px;
  padding: 12px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.coin-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
  border-color: var(--primary-color);
}

.coin-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.coin-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.coin-info img {
  width: 32px;
  height: 32px;
}

.coin-symbol {
  font-weight: 600;
  font-size: 14px;
}

.coin-name {
  font-size: 11px;
  color: var(--n-text-color-3);
}

.coin-change {
  display: flex;
  align-items: center;
  gap: 2px;
  font-size: 12px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
}

.coin-change.positive {
  color: #10b981;
  background: rgba(16, 185, 129, 0.1);
}

.coin-change.negative {
  color: #ef4444;
  background: rgba(239, 68, 68, 0.1);
}

.coin-price {
  font-size: 18px;
  font-weight: 700;
  margin-bottom: 8px;
  font-family: 'Roboto Mono', monospace;
}

.coin-volume {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.volume-label {
  color: var(--n-text-color-3);
}

.volume-value {
  font-weight: 500;
}

.gainers-losers-section {
  margin-top: 0;
}

.rank-card {
  background: var(--n-color);
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
}

.rank-header {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.rank-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.rank-item {
  display: flex;
  align-items: center;
  padding: 8px;
  background: var(--n-color-modal);
  border-radius: 6px;
  transition: background 0.2s;
}

.rank-item:hover {
  background: var(--n-color-hover);
}

.rank-index {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--n-border-color);
  border-radius: 50%;
  font-size: 12px;
  font-weight: 600;
  margin-right: 12px;
}

.rank-symbol {
  flex: 1;
  font-weight: 600;
  font-size: 14px;
}

.rank-change {
  font-weight: 700;
  font-size: 14px;
}

.rank-change.positive {
  color: #10b981;
}

.rank-change.negative {
  color: #ef4444;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .hot-coins-grid {
    grid-template-columns: 1fr;
  }
  
  .gainers-losers-section {
    grid-template-columns: 1fr;
  }
}
</style>