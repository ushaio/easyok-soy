<template>
  <div class="period-tabs">
    <div class="period-tabs-container">
      <div
        v-for="period in periodOptions"
        :key="period.value"
        class="period-tab"
        :class="{ 'period-tab--active': selectedPeriod === period.value }"
        @click="changePeriod(period.value)"
      >
        <span class="period-tab-text">{{ period.label }}</span>
      </div>
    </div>

    <!-- 图表操作按钮 - 放置在周期切换右侧 -->
    <div class="period-actions">
      <n-dropdown
        :options="chartActionOptions"
        @select="handleChartAction"
        trigger="hover"
        placement="bottom-end"
      >
        <div class="chart-menu-trigger" @click.stop>
          <div class="icon-carbon-chevron-down chart-menu-arrow" style="font-size: 12px;"></div>
        </div>
      </n-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { DropdownOption } from 'naive-ui'

interface PeriodOption {
  value: string
  label: string
}

interface Props {
  selectedPeriod: string
  periodOptions: PeriodOption[]
  chartActionOptions: DropdownOption[]
}

interface Emits {
  (e: 'changePeriod', period: string): void
  (e: 'chartAction', action: string): void
}

defineProps<Props>()
const emit = defineEmits<Emits>()

function changePeriod(period: string) {
  emit('changePeriod', period)
}

function handleChartAction(key: string) {
  emit('chartAction', key)
}
</script>

<style scoped>
.period-tabs {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
  margin-bottom: 16px;
}

.period-tabs-container {
  display: flex;
  gap: 2px;
  background: #f5f5f5;
  border-radius: 6px;
  padding: 2px;
}

.period-tab {
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
}

.period-tab:hover {
  background: #e6f7ff;
}

.period-tab--active {
  background: #1890ff;
  color: white;
}

.period-tab--active:hover {
  background: #1890ff;
}

.period-tab-text {
  font-size: 12px;
  font-weight: 500;
}

.period-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.chart-menu-trigger {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.chart-menu-trigger:hover {
  background: #f5f5f5;
}

.chart-menu-arrow {
  color: #666;
  transition: transform 0.2s ease;
}

.chart-menu-trigger:hover .chart-menu-arrow {
  transform: rotate(180deg);
}
</style>