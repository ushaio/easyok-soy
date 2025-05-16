<template>
  <div class="tools-container">
    <NCard title="交易工具集" :bordered="false" class="main-card">
      <template #header-extra>
        <NTag type="success">仅展示，暂未实现具体功能</NTag>
      </template>

      <NSpace vertical :size="20">
        <NAlert type="info">
          这些工具可帮助您进行加密货币交易相关的计算和分析，类似欧易等交易平台提供的功能。
        </NAlert>

        <div class="category-section">
          <div class="category-header">
            <h2 class="category-title">计算工具</h2>
            <div class="category-line"></div>
          </div>

          <div class="tools-layout">
            <NCard
              v-for="tool in calculationTools"
              :key="tool.id"
              :class="[
                'tool-block',
                { 'coming-soon-card': tool.status === 'coming' },
              ]"
              :bordered="tool.status !== 'coming'"
              hoverable
            >
              <div
                class="tool-block-header"
                :style="{ background: getGradient(tool.bgColor) }"
              >
                <SvgIcon :icon="tool.icon" class="tool-block-icon" />
              </div>
              <div class="tool-block-content">
                <div class="tool-block-title-row">
                  <span class="tool-block-title">{{ tool.title }}</span>
                  <NTag
                    v-if="tool.status === 'coming'"
                    type="warning"
                    size="small"
                  >
                    即将推出
                  </NTag>
                </div>
                <p class="tool-block-desc">{{ tool.description }}</p>
                <NButton quaternary type="primary" class="tool-block-button">
                  使用工具
                  <template #icon>
                    <SvgIcon icon="ic:outline-arrow-forward" />
                  </template>
                </NButton>
              </div>
            </NCard>
          </div>
        </div>

        <div class="category-section">
          <div class="category-header">
            <h2 class="category-title">分析工具</h2>
            <div class="category-line"></div>
          </div>

          <div class="tools-layout">
            <NCard
              v-for="tool in analysisTools"
              :key="tool.id"
              :class="[
                'tool-block',
                { 'coming-soon-card': tool.status === 'coming' },
              ]"
              :bordered="tool.status !== 'coming'"
              hoverable
            >
              <div
                class="tool-block-header"
                :style="{ background: getGradient(tool.bgColor) }"
              >
                <SvgIcon :icon="tool.icon" class="tool-block-icon" />
              </div>
              <div class="tool-block-content">
                <div class="tool-block-title-row">
                  <span class="tool-block-title">{{ tool.title }}</span>
                  <NTag
                    v-if="tool.status === 'coming'"
                    type="warning"
                    size="small"
                  >
                    即将推出
                  </NTag>
                </div>
                <p class="tool-block-desc">{{ tool.description }}</p>
                <NButton quaternary type="primary" class="tool-block-button">
                  使用工具
                  <template #icon>
                    <SvgIcon icon="ic:outline-arrow-forward" />
                  </template>
                </NButton>
              </div>
            </NCard>
          </div>
        </div>
      </NSpace>
    </NCard>
  </div>
</template>

<script setup lang="ts">
import { computed } from "vue";

defineOptions({
  name: "TradeTools",
});

interface ToolItem {
  id: number;
  title: string;
  icon: string;
  description: string;
  status: "ready" | "coming";
  bgColor: string;
  category: "calculation" | "analysis";
}

const toolsList = computed<ToolItem[]>(() => [
  {
    id: 1,
    title: "合约计算器",
    icon: "ic:outline-calculate",
    description: "计算期货、永续合约的收益、风险和仓位大小",
    status: "ready",
    bgColor: "rgba(64, 158, 255, 0.9)",
    category: "calculation",
  },
  {
    id: 2,
    title: "盈亏计算器",
    icon: "ic:outline-trending-up",
    description: "计算您的交易盈亏和投资回报率",
    status: "ready",
    bgColor: "rgba(103, 194, 58, 0.9)",
    category: "calculation",
  },
  {
    id: 4,
    title: "杠杆计算器",
    icon: "ic:outline-account-balance",
    description: "计算不同杠杆率下的风险和收益",
    status: "ready",
    bgColor: "rgba(230, 162, 60, 0.9)",
    category: "calculation",
  },
  {
    id: 8,
    title: "套利计算器",
    icon: "ic:outline-compare-arrows",
    description: "计算跨交易所或跨市场的套利机会",
    status: "coming",
    bgColor: "rgba(144, 147, 153, 0.9)",
    category: "calculation",
  },
  {
    id: 3,
    title: "波动率分析",
    icon: "ic:outline-show-chart",
    description: "分析市场波动率，评估风险和机会",
    status: "ready",
    bgColor: "rgba(245, 108, 108, 0.9)",
    category: "analysis",
  },
  {
    id: 5,
    title: "持仓分析",
    icon: "ic:outline-pie-chart",
    description: "分析您的持仓分布和风险暴露",
    status: "ready",
    bgColor: "rgba(121, 187, 255, 0.9)",
    category: "analysis",
  },
  {
    id: 6,
    title: "价格提醒",
    icon: "ic:outline-notifications-active",
    description: "设置价格提醒，及时掌握市场动态",
    status: "coming",
    bgColor: "rgba(144, 147, 153, 0.9)",
    category: "analysis",
  },
  {
    id: 7,
    title: "交易日志",
    icon: "ic:outline-history",
    description: "记录和分析您的交易历史",
    status: "coming",
    bgColor: "rgba(144, 147, 153, 0.9)",
    category: "analysis",
  },
]);

const calculationTools = computed(() =>
  toolsList.value.filter((tool) => tool.category === "calculation")
);

const analysisTools = computed(() =>
  toolsList.value.filter((tool) => tool.category === "analysis")
);

function getGradient(color: string) {
  return `linear-gradient(135deg, ${color}, ${color.replace("0.9", "0.7")})`;
}
</script>

<style scoped>
.tools-container {
  padding: 16px;
}

.main-card {
  min-height: 85vh;
}

.category-section {
  margin-bottom: 24px;
}

.category-header {
  margin-bottom: 16px;
  display: flex;
  align-items: center;
}

.category-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--text-color-primary);
  margin: 0;
  white-space: nowrap;
  margin-right: 16px;
}

.category-line {
  height: 1px;
  background-color: var(--divider-color);
  flex: 1;
}

.tools-layout {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 20px;
}

.tool-block {
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  height: 100%;
  display: flex;
  flex-direction: column;
}

.tool-block:hover {
  transform: translateY(-5px);
  box-shadow: 0 8px 20px rgba(0, 0, 0, 0.12);
}

.tool-block-header {
  height: 100px;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.tool-block-icon {
  font-size: 42px;
  color: white;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.2));
}

.tool-block-content {
  padding: 16px;
  display: flex;
  flex-direction: column;
  flex: 1;
}

.tool-block-title-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.tool-block-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-color-primary);
}

.tool-block-desc {
  margin: 0 0 auto;
  font-size: 14px;
  color: var(--text-color-secondary);
  line-height: 1.5;
}

.tool-block-button {
  margin-top: 16px;
  align-self: flex-end;
}

.coming-soon-card {
  opacity: 0.7;
}

.coming-soon-card .tool-block-header {
  filter: grayscale(0.5);
}

.coming-soon-card:not(:hover) {
  border-style: dashed;
}

@media (max-width: 768px) {
  .tools-layout {
    grid-template-columns: 1fr;
  }
}
</style>