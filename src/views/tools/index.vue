<template>
  <div class="tools-container">
    <NCard title="交易工具集" :bordered="false" class="main-card">
      <template #header-extra>
        <NTag type="success">仅展示，暂未实现具体功能</NTag>
      </template>
      
      <NSpace vertical :size="16">
        <NAlert type="info">
          这些工具可帮助您进行加密货币交易相关的计算和分析，类似欧易等交易平台提供的功能。
        </NAlert>
        
        <NTabs type="line" animated>
          <NTabPane name="calculation" tab="计算工具">
            <NGrid
              :cols="3"
              :x-gap="16"
              :y-gap="16"
              responsive="screen"
              item-responsive
            >
              <NGi
                v-for="tool in calculationTools"
                :key="tool.id"
                span="24 s:24 m:12 l:8"
              >
                <NCard
                  :bordered="tool.status !== 'coming'"
                  :class="{ 'coming-soon-card': tool.status === 'coming' }"
                  class="tool-card"
                >
                  <div class="tool-content">
                    <NSpace align="center">
                      <NEl class="tool-icon-wrapper" :style="{ backgroundColor: tool.bgColor }">
                        <SvgIcon :icon="tool.icon" class="tool-icon" />
                      </NEl>
                      <NSpace vertical :size="8" class="tool-info">
                        <NSpace align="center" justify="space-between">
                          <NH3 class="tool-title">{{ tool.title }}</NH3>
                          <NTag
                            v-if="tool.status === 'coming'"
                            type="warning"
                            size="small"
                          >
                            即将推出
                          </NTag>
                        </NSpace>
                        <NText depth="3">{{ tool.description }}</NText>
                        <div class="action-area">
                          <NButton quaternary type="primary" size="small">
                            打开工具
                            <template #icon>
                              <SvgIcon icon="ic:outline-arrow-forward" />
                            </template>
                          </NButton>
                        </div>
                      </NSpace>
                    </NSpace>
                  </div>
                </NCard>
              </NGi>
            </NGrid>
          </NTabPane>
          
          <NTabPane name="analysis" tab="分析工具">
            <NGrid
              :cols="3"
              :x-gap="16"
              :y-gap="16"
              responsive="screen"
              item-responsive
            >
              <NGi
                v-for="tool in analysisTools"
                :key="tool.id"
                span="24 s:24 m:12 l:8"
              >
                <NCard
                  :bordered="tool.status !== 'coming'"
                  :class="{ 'coming-soon-card': tool.status === 'coming' }"
                  class="tool-card"
                >
                  <div class="tool-content">
                    <NSpace align="center">
                      <NEl class="tool-icon-wrapper" :style="{ backgroundColor: tool.bgColor }">
                        <SvgIcon :icon="tool.icon" class="tool-icon" />
                      </NEl>
                      <NSpace vertical :size="8" class="tool-info">
                        <NSpace align="center" justify="space-between">
                          <NH3 class="tool-title">{{ tool.title }}</NH3>
                          <NTag
                            v-if="tool.status === 'coming'"
                            type="warning"
                            size="small"
                          >
                            即将推出
                          </NTag>
                        </NSpace>
                        <NText depth="3">{{ tool.description }}</NText>
                        <div class="action-area">
                          <NButton quaternary type="primary" size="small">
                            打开工具
                            <template #icon>
                              <SvgIcon icon="ic:outline-arrow-forward" />
                            </template>
                          </NButton>
                        </div>
                      </NSpace>
                    </NSpace>
                  </div>
                </NCard>
              </NGi>
            </NGrid>
          </NTabPane>
        </NTabs>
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
    bgColor: "rgba(64, 158, 255, 0.15)",
    category: "calculation",
  },
  {
    id: 2,
    title: "盈亏计算器",
    icon: "ic:outline-trending-up",
    description: "计算您的交易盈亏和投资回报率",
    status: "ready",
    bgColor: "rgba(103, 194, 58, 0.15)",
    category: "calculation",
  },
  {
    id: 4,
    title: "杠杆计算器",
    icon: "ic:outline-account-balance",
    description: "计算不同杠杆率下的风险和收益",
    status: "ready",
    bgColor: "rgba(230, 162, 60, 0.15)",
    category: "calculation",
  },
  {
    id: 8,
    title: "套利计算器",
    icon: "ic:outline-compare-arrows",
    description: "计算跨交易所或跨市场的套利机会",
    status: "coming",
    bgColor: "rgba(144, 147, 153, 0.15)",
    category: "calculation",
  },
  {
    id: 3,
    title: "波动率分析",
    icon: "ic:outline-show-chart",
    description: "分析市场波动率，评估风险和机会",
    status: "ready",
    bgColor: "rgba(245, 108, 108, 0.15)",
    category: "analysis",
  },
  {
    id: 5,
    title: "持仓分析",
    icon: "ic:outline-pie-chart",
    description: "分析您的持仓分布和风险暴露",
    status: "ready",
    bgColor: "rgba(121, 187, 255, 0.15)",
    category: "analysis",
  },
  {
    id: 6,
    title: "价格提醒",
    icon: "ic:outline-notifications-active",
    description: "设置价格提醒，及时掌握市场动态",
    status: "coming",
    bgColor: "rgba(144, 147, 153, 0.15)",
    category: "analysis",
  },
  {
    id: 7,
    title: "交易日志",
    icon: "ic:outline-history",
    description: "记录和分析您的交易历史",
    status: "coming",
    bgColor: "rgba(144, 147, 153, 0.15)",
    category: "analysis",
  },
]);

const calculationTools = computed(() =>
  toolsList.value.filter((tool) => tool.category === "calculation")
);

const analysisTools = computed(() =>
  toolsList.value.filter((tool) => tool.category === "analysis")
);
</script>

<style scoped>
.tools-container {
  padding: 16px;
}

.main-card {
  min-height: 85vh;
}

.tool-card {
  transition: all 0.3s ease;
  height: 100%;
}

.tool-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 5px 15px rgba(0, 0, 0, 0.08);
}

.coming-soon-card {
  border-style: dashed !important;
  opacity: 0.75;
}

.tool-content {
  padding: 8px;
}

.tool-icon-wrapper {
  border-radius: 8px;
  width: 60px;
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.tool-icon {
  font-size: 30px;
  color: var(--primary-color);
}

.tool-info {
  flex: 1;
  min-width: 0;
}

.tool-title {
  font-size: 16px;
  font-weight: 600;
  margin: 0;
}

.action-area {
  margin-top: 8px;
}
</style>