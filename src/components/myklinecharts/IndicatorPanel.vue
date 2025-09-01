<template>
  <!-- 指标开关tab -->
  <div class="indicator-tabs">
    <!-- 分页切换 -->
    <div class="tab-switcher">
      <div
        class="tab-switch-item"
        :class="{ 'tab-switch-item--active': currentTab === 'main' }"
        @click="handleTabSwitch('main')"
      >
        主图指标
      </div>
      <div
        class="tab-switch-item"
        :class="{ 'tab-switch-item--active': currentTab === 'sub' }"
        @click="handleTabSwitch('sub')"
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
          @click="handleIndicatorToggle(indicatorName, !indicators[indicatorName])"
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
          @click="handleIndicatorToggle(indicatorName, !indicators[indicatorName])"
        >
          <span class="indicator-tab-text">{{ indicatorName }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { getIndicatorChineseName } from '@/utils/myKLineChartsUtil';

// 定义类型
type TabType = 'main' | 'sub';

interface IndicatorMap {
  [key: string]: boolean;
}

// 定义 props
interface Props {
  currentTab: TabType;
  indicators: IndicatorMap;
  mainChartIndicators: string[];
  subChartIndicators: string[];
}

const props = withDefaults(defineProps<Props>(), {
  currentTab: 'main',
  indicators: () => ({}),
  mainChartIndicators: () => [],
  subChartIndicators: () => []
});

// 定义 emits
const emit = defineEmits<{
  'tab-switch': [tab: TabType];
  'indicator-toggle': [indicatorName: string, enabled: boolean];
}>();

// 处理标签页切换
const handleTabSwitch = (tab: TabType) => {
  emit('tab-switch', tab);
};

// 处理指标切换
const handleIndicatorToggle = (indicatorName: string, enabled: boolean) => {
  emit('indicator-toggle', indicatorName, enabled);
};
</script>

<style scoped>
/* 指标开关tab样式 - 类似时间周期tab + 夜间模式适配 */
.indicator-tabs {
  background: var(--dark-bg-1, linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%));
  border-top: 1px solid var(--border-color-2, #3a3a3a);
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
}

:global(.dark) .indicator-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
  border-top: 1px solid #3a3a3a;
}

:global(.light) .indicator-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
  border-top: 1px solid #dee2e6;
}

/* 分页切换器样式 */
.tab-switcher {
  display: flex;
  align-items: center;
  height: 32px;
  padding: 0 12px;
  border-bottom: 1px solid var(--border-color-2, #3a3a3a);
  background: rgba(0, 0, 0, 0.03);
}

:global(.dark) .tab-switcher {
  border-bottom: 1px solid #3a3a3a;
  background: rgba(0, 0, 0, 0.1);
}

:global(.light) .tab-switcher {
  border-bottom: 1px solid #dee2e6;
  background: rgba(0, 0, 0, 0.02);
}

.tab-switch-item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 22px;
  padding: 0 12px;
  margin: 0 2px;
  background: transparent;
  border: 1px solid transparent;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  font-size: 11px;
  font-weight: 500;
  color: var(--text-color-3, #999);
  letter-spacing: 0.3px;
}

:global(.dark) .tab-switch-item {
  color: #999;
}

:global(.light) .tab-switch-item {
  color: #6c757d;
}

.tab-switch-item:hover {
  background: rgba(33, 150, 243, 0.1);
  border-color: rgba(33, 150, 243, 0.2);
  color: var(--text-color-2, #ddd);
}

:global(.dark) .tab-switch-item:hover {
  color: #ddd;
}

:global(.light) .tab-switch-item:hover {
  color: #495057;
}

.tab-switch-item--active {
  background: rgba(33, 150, 243, 0.15);
  border-color: rgba(33, 150, 243, 0.3);
  color: var(--text-color-1, #fff);
  font-weight: 600;
}

:global(.dark) .tab-switch-item--active {
  color: #ffffff;
}

:global(.light) .tab-switch-item--active {
  color: #1976d2;
}

.indicator-tabs-container {
  display: flex;
  align-items: flex-start;
  /* 修改为顶部对齐，适应多行 */
  min-height: 36px;
  /* 最小高度 */
  max-height: 72px;
  /* 最大高度，支持2行显示 */
  padding: 6px 12px;
  /* 调整padding */
  overflow-x: auto;
  overflow-y: hidden;
  /* 隐藏垂直滚动条 */
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.indicator-tabs-container::-webkit-scrollbar {
  display: none;
}

.indicator-group {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-wrap: wrap;
  /* 允许换行 */
  justify-content: flex-start;
  /* 左对齐 */
}

.indicator-separator {
  margin: 0 8px;
  color: var(--text-color-3, #666);
  font-size: 14px;
  font-weight: 300;
}

:global(.dark) .indicator-separator {
  color: #666;
}

:global(.light) .indicator-separator {
  color: #adb5bd;
}

.indicator-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 40px;
  height: 24px;
  margin: 0 1px;
  padding: 0 8px;
  background: transparent;
  border: none;
  border-radius: 3px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  position: relative;
  /* 为tooltip定位做准备 */
}

.indicator-tab:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-1px);
  /* 轻微上移效果 */
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  /* 添加阴影效果 */
}

.indicator-tab--active {
  background: rgba(33, 150, 243, 0.15);
  box-shadow: 0 0 0 1px rgba(33, 150, 243, 0.3);
}

.indicator-tab--active:hover {
  background: rgba(33, 150, 243, 0.2);
}

.indicator-tab-text {
  font-size: 11px;
  font-weight: 500;
  color: var(--text-color-3, #999);
  letter-spacing: 0.3px;
  transition: color 0.2s ease;
}

:global(.dark) .indicator-tab-text {
  color: #999;
}

:global(.light) .indicator-tab-text {
  color: #6c757d;
}

.indicator-tab--active .indicator-tab-text {
  color: var(--text-color-1, #ffffff);
  font-weight: 600;
}

:global(.dark) .indicator-tab--active .indicator-tab-text {
  color: #ffffff;
}

:global(.light) .indicator-tab--active .indicator-tab-text {
  color: #495057;
}

/* 响应式设计 */
@media (max-width: 768px) {
  /* 移动端指标tab样式优化 */
  .tab-switcher {
    padding: 0 8px;
    height: 28px;
  }

  .tab-switch-item {
    height: 18px;
    padding: 0 8px;
    font-size: 10px;
  }

  .indicator-tabs-container {
    padding: 0 8px;
    height: 32px;
  }

  .indicator-tab {
    min-width: 32px;
    padding: 0 6px;
    height: 20px;
  }

  .indicator-tab-text {
    font-size: 10px;
  }
}
</style>