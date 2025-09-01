<template>
  <!-- 时间周期tab切换和图表操作按钮 -->
  <div class="period-tabs">
    <div class="period-tabs-container">
      <div
        v-for="period in periodOptions"
        :key="period.value"
        class="period-tab"
        :class="{ 'period-tab--active': selectedPeriod === period.value }"
        @click="handlePeriodChange(period.value)"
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
import { onMounted } from 'vue';
import { NDropdown } from 'naive-ui';
import { saveToStorage, loadFromStorage } from '@/utils/myKLineChartsUtil';

// 持久化存储键
const STORAGE_KEY = 'kline_selectedPeriod';

// 定义类型
interface PeriodOption {
  label: string;
  value: string;
  type: string;
  span: number;
}

interface ChartActionOption {
  label?: string | (() => any);
  key: string;
  icon?: () => any;
  children?: ChartActionOption[];
  type?: string;
}

// 定义 props
interface Props {
  selectedPeriod: string;
  periodOptions: PeriodOption[];
  chartActionOptions: ChartActionOption[];
  enablePersistence?: boolean; // 是否启用持久化
}

const props = withDefaults(defineProps<Props>(), {
  selectedPeriod: '1d',
  periodOptions: () => [],
  chartActionOptions: () => [],
  enablePersistence: true
});

// 定义 emits
const emit = defineEmits<{
  'period-change': [period: string];
  'chart-action': [action: string];
  'period-loaded': [period: string]; // 从存储中加载时间周期时触发
}>();

// 处理周期变化
const handlePeriodChange = (periodValue: string) => {
  // 保存到本地存储（如果启用了持久化）
  if (props.enablePersistence) {
    saveToStorage(STORAGE_KEY, periodValue);
  }
  
  emit('period-change', periodValue);
};

// 处理图表操作
const handleChartAction = (key: string) => {
  emit('chart-action', key);
};

// 从本地存储加载时间周期
const loadPersistedPeriod = () => {
  if (!props.enablePersistence) return;
  
  const savedPeriod = loadFromStorage(STORAGE_KEY, '1d');
  if (savedPeriod && savedPeriod !== props.selectedPeriod) {
    // 发出加载事件，让父组件处理
    emit('period-loaded', savedPeriod);
  }
};

// 获取当前保存的时间周期
const getSavedPeriod = () => {
  return props.enablePersistence ? loadFromStorage(STORAGE_KEY, '1d') : '1d';
};

// 清除持久化数据
const clearPersistence = () => {
  if (props.enablePersistence) {
    localStorage.removeItem(STORAGE_KEY);
  }
};

// 暴露方法
defineExpose({
  getSavedPeriod,
  clearPersistence,
  loadPersistedPeriod
});

// 组件初始化时加载持久化数据
onMounted(() => {
  loadPersistedPeriod();
});
</script>

<style scoped>
/* 时间周期tab样式 - 交易所风格 + 夜间模式适配 */
.period-tabs {
  background: var(--dark-bg-1, linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%));
  border-bottom: 1px solid var(--border-color-2, #3a3a3a);
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

:global(.dark) .period-tabs {
  background: linear-gradient(90deg, #1a1a1a 0%, #2d2d2d 100%);
  border-bottom: 1px solid #3a3a3a;
}

:global(.light) .period-tabs {
  background: linear-gradient(90deg, #f8f9fa 0%, #e9ecef 100%);
  border-bottom: 1px solid #dee2e6;
}

.period-tabs-container {
  display: flex;
  align-items: center;
  height: 40px;
  padding: 0 12px;
  overflow-x: auto;
  scrollbar-width: none;
  /* Firefox */
  -ms-overflow-style: none;
  /* IE/Edge */
  flex: 1;
  /* 让周期选择容器占据剩余空间 */
}

/* 周期操作按钮区域 */
.period-actions {
  display: flex;
  align-items: center;
  padding: 0 12px;
  flex-shrink: 0;
  /* 不允许收缩 */
}

.period-tabs-container::-webkit-scrollbar {
  display: none;
  /* Chrome/Safari */
}

.period-tab {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 48px;
  height: 28px;
  margin: 0 2px;
  padding: 0 12px;
  background: transparent;
  border: none;
  /* 移除边框，避免白色边框问题 */
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
  user-select: none;
  white-space: nowrap;
}

.period-tab:hover {
  background: rgba(255, 255, 255, 0.1);
  /* 移除hover时的边框 */
}

.period-tab--active {
  background: linear-gradient(135deg, #1890ff 0%, #40a9ff 100%);
  color: #ffffff;
  box-shadow: 0 2px 4px rgba(24, 144, 255, 0.3);
  /* 移除激活状态的边框 */
}

.period-tab--active:hover {
  background: linear-gradient(135deg, #40a9ff 0%, #1890ff 100%);
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(24, 144, 255, 0.4);
}

.period-tab-text {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-color-3, #d9d9d9);
  letter-spacing: 0.5px;
}

:global(.dark) .period-tab-text {
  color: #d9d9d9;
}

:global(.light) .period-tab-text {
  color: #6c757d;
}

.period-tab--active .period-tab-text {
  color: var(--text-color-1, #ffffff);
  font-weight: 600;
}

:global(.dark) .period-tab--active .period-tab-text {
  color: #ffffff;
}

:global(.light) .period-tab--active .period-tab-text {
  color: #495057;
}

/* 下拉菜单触发器 - 位于周期切换右侧 */
.chart-menu-trigger {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 28px;
  height: 28px;
  background: rgba(255, 255, 255, 0.15);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.chart-menu-trigger:hover {
  background: rgba(255, 255, 255, 0.25);
  border-color: rgba(255, 255, 255, 0.4);
  transform: translateY(-1px);
}

/* 三角形箭头样式 */
.chart-menu-arrow {
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
  transition: all 0.2s ease;
}

.chart-menu-trigger:hover .chart-menu-arrow {
  color: rgba(255, 255, 255, 1);
  transform: scale(1.1);
}

/* 暗色主题适配 */
:global(.dark) .chart-menu-trigger {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.15);
}

:global(.dark) .chart-menu-trigger:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.3);
}

:global(.dark) .chart-menu-arrow {
  color: rgba(255, 255, 255, 0.7);
}

:global(.dark) .chart-menu-trigger:hover .chart-menu-arrow {
  color: rgba(255, 255, 255, 1);
}

/* 亮色主题适配 */
:global(.light) .chart-menu-trigger {
  background: rgba(0, 0, 0, 0.1);
  border-color: rgba(0, 0, 0, 0.15);
}

:global(.light) .chart-menu-trigger:hover {
  background: rgba(0, 0, 0, 0.15);
  border-color: rgba(0, 0, 0, 0.25);
}

:global(.light) .chart-menu-arrow {
  color: rgba(0, 0, 0, 0.6);
}

:global(.light) .chart-menu-trigger:hover .chart-menu-arrow {
  color: rgba(0, 0, 0, 0.8);
}

/* 响应式设计 */
@media (max-width: 768px) {
  /* 移动端图表操作按钮优化 */
  .period-actions {
    padding: 0 8px;
  }

  .chart-menu-trigger {
    width: 24px;
    height: 24px;
  }

  .chart-menu-arrow {
    font-size: 10px;
  }

  /* 移动端tab样式优化 */
  .period-tabs-container {
    padding: 0 8px;
  }

  .period-tab {
    min-width: 40px;
    padding: 0 8px;
    margin: 0 1px;
  }

  .period-tab-text {
    font-size: 11px;
  }
}
</style>