<template>
  <!-- 交易对信息头部 -->
  <div class="trading-info-header">
    <!-- 交易对和基础信息 -->
    <div class="symbol-info">
      <div class="symbol-name">{{ tradingPairInfo.symbol }}</div>
      <div class="symbol-tag">永续</div>
    </div>

    <!-- 价格信息 -->
    <div class="price-info">
      <div class="current-price">
        <span class="price-value">{{ formatPrice(tradingPairInfo.currentPrice) }}</span>
        <span class="price-currency">USDT</span>
      </div>
      <div class="price-change" :class="priceChangeClass">
        <span class="change-percent">{{ formatPercent(tradingPairInfo.priceChangePercent) }}</span>
        <span class="change-value">{{ formatPriceChange(tradingPairInfo.priceChange) }}</span>
      </div>
    </div>

    <!-- 24h统计信息 -->
    <div class="stats-info">
      <div class="stat-item">
        <span class="stat-label">24h最高</span>
        <span class="stat-value">{{ formatPrice(tradingPairInfo.high24h) }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">24h最低</span>
        <span class="stat-value">{{ formatPrice(tradingPairInfo.low24h) }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">24h成交量</span>
        <span class="stat-value">{{ formatVolume(tradingPairInfo.volume24h) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  formatPrice,
  formatPercent,
  formatPriceChange,
  formatVolume
} from '@/utils/myKLineChartsUtil';

// 交易对信息接口
interface TradingPairInfo {
  symbol: string;
  currentPrice: number;
  priceChange: number;
  priceChangePercent: number;
  high24h: number;
  low24h: number;
  volume24h: number;
}

// 定义 props
interface Props {
  tradingPairInfo: TradingPairInfo;
}

const props = withDefaults(defineProps<Props>(), {
  tradingPairInfo: () => ({
    symbol: 'BTC-USDT',
    currentPrice: 43250.50,
    priceChange: 1325.40,
    priceChangePercent: 3.17,
    high24h: 44180.00,
    low24h: 41900.25,
    volume24h: 125480000
  })
});

// 价格变化样式计算
const priceChangeClass = computed(() => {
  return props.tradingPairInfo.priceChange >= 0 ? 'price-up' : 'price-down';
});
</script>

<style scoped>
/* 交易信息头部样式 */
.trading-info-header {
  display: flex;
  align-items: center;
  gap: 32px;
  padding: 16px 20px 12px 20px;
  /* 移除border-bottom，实现与时间周期组件的无缝连接 */
}

/* 交易对信息 */
.symbol-info {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 120px;
}

.symbol-name {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-color-1, #1f2937);
  line-height: 1.2;
  padding-right: 36px; /* 为右上角tag预留空间 */
}

.symbol-tag {
  position: absolute;
  top: 0;
  right: 0;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  color: white;
  font-size: 10px;
  font-weight: 600;
  padding: 2px 6px;
  border-radius: 4px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  box-shadow: 0 1px 3px rgba(59, 130, 246, 0.3);
  z-index: 1;
}

/* 价格信息 */
.price-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 160px;
}

.current-price {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.price-value {
  font-size: 28px;
  font-weight: 600;
  color: var(--text-color-1, #1f2937);
  font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
}

.price-currency {
  font-size: 16px;
  color: var(--text-color-2, #4b5563);
  font-weight: 500;
}

.price-change {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
  font-weight: 600;
}

.price-change.price-up {
  color: #059669;
}

.price-change.price-down {
  color: #dc2626;
}

.change-percent {
  font-size: 16px;
}

.change-value {
  font-size: 14px;
  opacity: 0.8;
}

/* 统计信息 */
.stats-info {
  display: flex;
  gap: 24px;
  flex: 1;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 80px;
}

.stat-label {
  font-size: 12px;
  color: var(--text-color-3, #6b7280);
  font-weight: 500;
}

.stat-value {
  font-size: 14px;
  color: var(--text-color-1, #1f2937);
  font-weight: 600;
  font-family: 'SF Mono', Monaco, 'Cascadia Code', 'Roboto Mono', Consolas, 'Courier New', monospace;
}

/* 响应式布局 */
@media (max-width: 1024px) {
  .trading-info-header {
    gap: 20px;
    padding: 12px 16px 8px 16px;
  }

  .symbol-name {
    font-size: 20px;
  }

  .price-value {
    font-size: 24px;
  }

  .stats-info {
    gap: 16px;
  }
}

@media (max-width: 768px) {
  .trading-info-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
    padding: 12px 12px 8px 12px;
  }

  .symbol-name {
    font-size: 20px;
    padding-right: 32px;
  }

  .symbol-tag {
    font-size: 9px;
    padding: 2px 5px;
    top: -2px;
    right: -4px;
  }

  .price-info,
  .stats-info {
    width: 100%;
  }

  .stats-info {
    justify-content: space-between;
  }
}

/* 暗色主题适配 */
:global(.dark) .trading-info-header {
  border-bottom-color: #3a3a3a;
  background: #2d2d2d;
}

:global(.dark) .symbol-name {
  color: #ffffff;
}

:global(.dark) .price-value {
  color: #ffffff;
}

:global(.dark) .price-currency {
  color: #cccccc;
}

:global(.dark) .stat-label {
  color: #999999;
}

:global(.dark) .stat-value {
  color: #ffffff;
}

/* 亮色主题确保默认值 */
:global(.light) .trading-info-header {
  border-bottom-color: #e5e7eb;
  background: #ffffff;
}

:global(.light) .symbol-name {
  color: #1f2937;
}

:global(.light) .price-value {
  color: #1f2937;
}

:global(.light) .price-currency {
  color: #4b5563;
}

:global(.light) .stat-label {
  color: #6b7280;
}

:global(.light) .stat-value {
  color: #1f2937;
}
</style>
