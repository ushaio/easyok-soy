<template>
  <div class="trading-info-header">
    <!-- 交易对和基础信息 -->
    <div class="symbol-info">
      <div class="symbol-name">{{ currentSymbol }}</div>
      <div class="symbol-tag">永续</div>
    </div>

    <!-- 价格信息 -->
    <div class="price-info">
      <div class="current-price">
        <span class="price-value">{{ formatPrice(currentPrice) }}</span>
        <span class="price-currency">USDT</span>
      </div>
      <div class="price-change" :class="priceChangeClass">
        <span class="change-percent">{{ formatPercent(priceChangePercent) }}</span>
        <span class="change-value">{{ formatPriceChange(priceChange) }}</span>
      </div>
    </div>

    <!-- 24h统计信息 -->
    <div class="stats-info">
      <div class="stat-item">
        <span class="stat-label">24h最高</span>
        <span class="stat-value">{{ formatPrice(high24h) }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">24h最低</span>
        <span class="stat-value">{{ formatPrice(low24h) }}</span>
      </div>
      <div class="stat-item">
        <span class="stat-label">24h成交量</span>
        <span class="stat-value">{{ formatVolume(volume24h) }}</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  currentSymbol: string
  currentPrice: number
  priceChangePercent: number
  priceChange: number
  high24h: number
  low24h: number
  volume24h: number
}

const props = defineProps<Props>()

// 计算价格变化的样式类
const priceChangeClass = computed(() => {
  const percent = props.priceChangePercent || 0
  return percent >= 0 ? 'price-up' : 'price-down'
})

// 格式化价格
function formatPrice(price: number): string {
  if (!price) return '--'
  return price.toFixed(2)
}

// 格式化百分比
function formatPercent(percent: number): string {
  if (percent == null) return '--'
  const sign = percent >= 0 ? '+' : ''
  return `${sign}${percent.toFixed(2)}%`
}

// 格式化价格变化
function formatPriceChange(change: number): string {
  if (change == null) return '--'
  const sign = change >= 0 ? '+' : ''
  return `${sign}${change.toFixed(2)}`
}

// 格式化成交量
function formatVolume(volume: number): string {
  if (!volume) return '--'
  if (volume >= 1000000000) {
    return `${(volume / 1000000000).toFixed(2)}B`
  }
  if (volume >= 1000000) {
    return `${(volume / 1000000).toFixed(2)}M`
  }
  if (volume >= 1000) {
    return `${(volume / 1000).toFixed(2)}K`
  }
  return volume.toFixed(2)
}
</script>

<style scoped>
.trading-info-header {
  display: flex;
  align-items: center;
  gap: 24px;
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.symbol-info {
  display: flex;
  align-items: center;
  gap: 8px;
}

.symbol-name {
  font-size: 18px;
  font-weight: 600;
  color: #333;
}

.symbol-tag {
  background: #f5f5f5;
  color: #666;
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.price-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.current-price {
  display: flex;
  align-items: baseline;
  gap: 4px;
}

.price-value {
  font-size: 24px;
  font-weight: 600;
  color: #333;
}

.price-currency {
  font-size: 14px;
  color: #666;
}

.price-change {
  display: flex;
  gap: 8px;
  font-size: 14px;
}

.price-change.price-up {
  color: #52c41a;
}

.price-change.price-down {
  color: #ff4d4f;
}

.stats-info {
  display: flex;
  gap: 24px;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: #999;
}

.stat-value {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}
</style>