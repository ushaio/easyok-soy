<template>
  <div class="indicator-tabs">
    <!-- 分页切换 -->
    <div class="tab-switcher">
      <div
        class="tab-switch-item"
        :class="{ 'tab-switch-item--active': currentTab === 'main' }"
        @click="switchTab('main')"
      >
        主图指标
      </div>
      <div
        class="tab-switch-item"
        :class="{ 'tab-switch-item--active': currentTab === 'sub' }"
        @click="switchTab('sub')"
      >
        副图指标
      </div>
    </div>

    <!-- 指标内容区 -->
    <div class="indicator-tabs-container">
      <!-- 主图指标 -->
      <div v-show="currentTab === 'main'" class="indicator-group">
        <div
          v-for="indicatorName in mainChartIndicators"
          :key="indicatorName"
          class="indicator-tab"
          :class="{ 'indicator-tab--active': indicators[indicatorName] }"
          :title="`${indicatorName} - ${getIndicatorChineseName(indicatorName)}`"
          @click="toggleIndicator(indicatorName, !indicators[indicatorName])"
        >
          <span class="indicator-tab-text">{{ indicatorName }}</span>
        </div>
      </div>
      
      <!-- 副图指标 -->
      <div v-show="currentTab === 'sub'" class="indicator-group">
        <div
          v-for="indicatorName in subChartIndicators"
          :key="indicatorName"
          class="indicator-tab"
          :class="{ 'indicator-tab--active': indicators[indicatorName] }"
          :title="`${indicatorName} - ${getIndicatorChineseName(indicatorName)}`"
          @click="toggleIndicator(indicatorName, !indicators[indicatorName])"
        >
          <span class="indicator-tab-text">{{ indicatorName }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface Props {
  currentTab: 'main' | 'sub'
  indicators: Record<string, boolean>
  mainChartIndicators: string[]
  subChartIndicators: string[]
}

interface Emits {
  (e: 'switchTab', tab: 'main' | 'sub'): void
  (e: 'toggleIndicator', name: string, active: boolean): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

function switchTab(tab: 'main' | 'sub') {
  emit('switchTab', tab)
}

function toggleIndicator(name: string, active: boolean) {
  emit('toggleIndicator', name, active)
}

// 获取指标中文名称
function getIndicatorChineseName(indicatorName: string): string {
  const nameMap: Record<string, string> = {
    'MA': '移动平均线',
    'EMA': '指数移动平均线',
    'BOLL': '布林带',
    'SAR': '抛物线转向',
    'BBI': '多空指标',
    'VOL': '成交量',
    'MACD': 'MACD',
    'KDJ': 'KDJ',
    'RSI': '相对强弱指标',
    'BIAS': '乖离率',
    'BRAR': 'BRAR',
    'CCI': '顺势指标',
    'DMI': '动向指标',
    'CR': 'CR指标',
    'PSY': '心理线',
    'DMA': '平均差',
    'TRIX': 'TRIX',
    'OBV': '成交量净额',
    'VR': '成交率',
    'WR': '威廉指标',
    'MTM': '动量指标',
    'EMV': '简易波动指标',
    'SMA': '简单移动平均'
  }
  return nameMap[indicatorName] || indicatorName
}
</script>

<style scoped>
.indicator-tabs {
  margin-top: 16px;
}

.tab-switcher {
  display: flex;
  background: #f5f5f5;
  border-radius: 6px;
  padding: 2px;
  margin-bottom: 12px;
  width: fit-content;
}

.tab-switch-item {
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  font-size: 12px;
  font-weight: 500;
  color: #666;
  user-select: none;
}

.tab-switch-item:hover {
  background: #e6f7ff;
  color: #1890ff;
}

.tab-switch-item--active {
  background: #1890ff;
  color: white;
}

.tab-switch-item--active:hover {
  background: #1890ff;
  color: white;
}

.indicator-tabs-container {
  min-height: 80px;
}

.indicator-group {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.indicator-tab {
  padding: 4px 8px;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: white;
  user-select: none;
  font-size: 11px;
  min-width: 40px;
  text-align: center;
}

.indicator-tab:hover {
  border-color: #1890ff;
  color: #1890ff;
}

.indicator-tab--active {
  background: #1890ff;
  border-color: #1890ff;
  color: white;
}

.indicator-tab--active:hover {
  background: #1890ff;
  border-color: #1890ff;
  color: white;
}

.indicator-tab-text {
  font-weight: 500;
}
</style>