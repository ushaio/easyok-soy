<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { NCard, NStatistic, NGrid, NGridItem, NSpace, NProgress, NSkeleton } from 'naive-ui';
import { IconArrowUp, IconArrowDown, IconUsers, IconCoin, IconChartLine, IconClock } from '@tabler/icons-vue';

defineOptions({
  name: 'MarketStats'
});

// 统计数据
const marketStats = ref({
  totalMarketCap: 1680234567890,
  marketCapChange: 2.34,
  totalVolume24h: 89234567890,
  volumeChange: -1.23,
  btcDominance: 52.3,
  ethDominance: 16.8,
  activeTraders: 1234567,
  totalTrades24h: 45678901,
  fearGreedIndex: 65,
  marketTrend: 'bullish' as 'bullish' | 'bearish' | 'neutral'
});

const isLoading = ref(false);
const updateTimer = ref<any>(null);

// 恐惧贪婪指数颜色
const fearGreedColor = computed(() => {
  const index = marketStats.value.fearGreedIndex;
  if (index < 25) return '#ef4444'; // 极度恐惧
  if (index < 45) return '#f97316'; // 恐惧
  if (index < 55) return '#eab308'; // 中性
  if (index < 75) return '#22c55e'; // 贪婪
  return '#10b981'; // 极度贪婪
});

// 恐惧贪婪指数文字
const fearGreedText = computed(() => {
  const index = marketStats.value.fearGreedIndex;
  if (index < 25) return '极度恐惧';
  if (index < 45) return '恐惧';
  if (index < 55) return '中性';
  if (index < 75) return '贪婪';
  return '极度贪婪';
});

// 格式化大数字
function formatLargeNumber(num: number): string {
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  if (num >= 1e3) return `${(num / 1e3).toFixed(2)}K`;
  return num.toFixed(2);
}

// 模拟数据更新
function updateStats() {
  // 更新市值
  marketStats.value.totalMarketCap *= 1 + (Math.random() - 0.5) * 0.002;
  marketStats.value.marketCapChange += (Math.random() - 0.5) * 0.5;
  
  // 更新成交量
  marketStats.value.totalVolume24h *= 1 + (Math.random() - 0.5) * 0.003;
  marketStats.value.volumeChange += (Math.random() - 0.5) * 0.3;
  
  // 更新活跃用户和交易数
  marketStats.value.activeTraders += Math.floor((Math.random() - 0.5) * 1000);
  marketStats.value.totalTrades24h += Math.floor((Math.random() - 0.5) * 10000);
  
  // 更新恐惧贪婪指数
  marketStats.value.fearGreedIndex = Math.max(0, Math.min(100, 
    marketStats.value.fearGreedIndex + (Math.random() - 0.5) * 5
  ));
  
  // 更新BTC和ETH占比
  const btcChange = (Math.random() - 0.5) * 0.2;
  marketStats.value.btcDominance = Math.max(45, Math.min(60, 
    marketStats.value.btcDominance + btcChange
  ));
  marketStats.value.ethDominance = Math.max(14, Math.min(20, 
    marketStats.value.ethDominance - btcChange * 0.3
  ));
}

// 获取当前时间
const currentTime = ref(new Date().toLocaleTimeString('zh-CN'));

function updateTime() {
  currentTime.value = new Date().toLocaleTimeString('zh-CN');
}

onMounted(() => {
  // 每3秒更新一次统计数据
  updateTimer.value = setInterval(() => {
    updateStats();
    updateTime();
  }, 3000);
});

onUnmounted(() => {
  if (updateTimer.value) {
    clearInterval(updateTimer.value);
  }
});
</script>

<template>
  <div class="market-stats">
    <NGrid :cols="24" :x-gap="16" :y-gap="16">
      <!-- 总市值 -->
      <NGridItem :span="6">
        <NCard :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-header">
              <IconCoin :size="20" class="stat-icon" />
              <span class="stat-label">总市值</span>
            </div>
            <div class="stat-value">
              ${{ formatLargeNumber(marketStats.totalMarketCap) }}
            </div>
            <div :class="['stat-change', marketStats.marketCapChange >= 0 ? 'positive' : 'negative']">
              <component 
                :is="marketStats.marketCapChange >= 0 ? IconArrowUp : IconArrowDown" 
                :size="14"
              />
              <span>{{ Math.abs(marketStats.marketCapChange).toFixed(2) }}%</span>
            </div>
          </div>
        </NCard>
      </NGridItem>

      <!-- 24h成交量 -->
      <NGridItem :span="6">
        <NCard :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-header">
              <IconChartLine :size="20" class="stat-icon" />
              <span class="stat-label">24h成交量</span>
            </div>
            <div class="stat-value">
              ${{ formatLargeNumber(marketStats.totalVolume24h) }}
            </div>
            <div :class="['stat-change', marketStats.volumeChange >= 0 ? 'positive' : 'negative']">
              <component 
                :is="marketStats.volumeChange >= 0 ? IconArrowUp : IconArrowDown" 
                :size="14"
              />
              <span>{{ Math.abs(marketStats.volumeChange).toFixed(2) }}%</span>
            </div>
          </div>
        </NCard>
      </NGridItem>

      <!-- 市场占比 -->
      <NGridItem :span="6">
        <NCard :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-header">
              <span class="stat-label">市场占比</span>
            </div>
            <div class="dominance-stats">
              <div class="dominance-item">
                <img 
                  src="https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/32/color/btc.png" 
                  alt="BTC"
                >
                <span class="dominance-value">{{ marketStats.btcDominance.toFixed(1) }}%</span>
              </div>
              <div class="dominance-item">
                <img 
                  src="https://cdn.jsdelivr.net/gh/atomiclabs/cryptocurrency-icons@master/32/color/eth.png" 
                  alt="ETH"
                >
                <span class="dominance-value">{{ marketStats.ethDominance.toFixed(1) }}%</span>
              </div>
            </div>
            <NProgress
              type="line"
              :percentage="marketStats.btcDominance"
              :show-indicator="false"
              :height="4"
              color="#f7931a"
              rail-color="#627eea"
            />
          </div>
        </NCard>
      </NGridItem>

      <!-- 恐惧贪婪指数 -->
      <NGridItem :span="6">
        <NCard :bordered="false" class="stat-card">
          <div class="stat-content">
            <div class="stat-header">
              <span class="stat-label">恐惧贪婪指数</span>
              <NTag :color="{ color: fearGreedColor + '20', textColor: fearGreedColor }" size="small">
                {{ fearGreedText }}
              </NTag>
            </div>
            <div class="fear-greed-index">
              <div class="index-value" :style="{ color: fearGreedColor }">
                {{ marketStats.fearGreedIndex }}
              </div>
              <div class="index-gauge">
                <NProgress
                  type="dashboard"
                  :percentage="marketStats.fearGreedIndex"
                  :stroke-width="8"
                  :color="fearGreedColor"
                  :show-indicator="false"
                />
              </div>
            </div>
            <div class="update-time">
              <IconClock :size="12" />
              <span>{{ currentTime }}</span>
            </div>
          </div>
        </NCard>
      </NGridItem>
    </NGrid>
  </div>
</template>

<style scoped>
.market-stats {
  width: 100%;
}

.stat-card {
  background: var(--n-color);
  border-radius: 12px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.3s ease;
  height: 100%;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
}

.stat-icon {
  color: var(--primary-color);
  opacity: 0.8;
}

.stat-label {
  font-size: 13px;
  color: var(--n-text-color-3);
  font-weight: 500;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  font-family: 'Roboto Mono', monospace;
  line-height: 1.2;
}

.stat-change {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 13px;
  font-weight: 600;
}

.stat-change.positive {
  color: #10b981;
}

.stat-change.negative {
  color: #ef4444;
}

.dominance-stats {
  display: flex;
  gap: 16px;
  margin: 8px 0;
}

.dominance-item {
  display: flex;
  align-items: center;
  gap: 6px;
}

.dominance-item img {
  width: 20px;
  height: 20px;
}

.dominance-value {
  font-size: 16px;
  font-weight: 600;
}

.fear-greed-index {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
}

.index-value {
  font-size: 32px;
  font-weight: 700;
  font-family: 'Roboto Mono', monospace;
}

.index-gauge {
  width: 60px;
  height: 60px;
}

.update-time {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  color: var(--n-text-color-3);
  margin-top: 4px;
}

/* 响应式设计 */
@media (max-width: 1200px) {
  .n-grid-item {
    grid-column: span 12 !important;
  }
}

@media (max-width: 768px) {
  .n-grid-item {
    grid-column: span 24 !important;
  }
  
  .stat-value {
    font-size: 20px;
  }
  
  .index-value {
    font-size: 28px;
  }
}
</style>