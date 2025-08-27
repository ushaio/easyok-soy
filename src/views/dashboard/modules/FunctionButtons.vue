<script setup lang="ts">
import { defineEmits, defineProps } from 'vue';
import { CiOutlined, FileTextOutlined, RetweetOutlined, SwapOutlined } from '@vicons/antd';
defineOptions({
  name: 'FunctionButtons'
});

// 定义组件属性
const props = defineProps({
  // 可以根据需要添加属性
});

// 定义事件
const emit = defineEmits(['navigate']);

// 处理导航事件
const handleNavigate = (path: string) => {
  emit('navigate', path);
};
</script>

<template>
  <NGrid :x-gap="12" :y-gap="12" :cols="4" responsive="screen">
    <NGi>
      <NCard class="function-card" hoverable @click="handleNavigate('/okx/position')">
        <div class="function-content">
          <NIcon class="function-icon">
            <CiOutlined />
          </NIcon>
          <span class="function-text">持仓</span>
        </div>
      </NCard>
    </NGi>
    <NGi>
      <NCard class="function-card" hoverable @click="handleNavigate('/okx/orders')">
        <div class="function-content">
          <NIcon class="function-icon">
            <FileTextOutlined />
          </NIcon>
          <span class="function-text">挂单</span>
        </div>
      </NCard>
    </NGi>
    <NGi>
      <NCard class="function-card" hoverable @click="handleNavigate('/okx/transfer')">
        <div class="function-content">
          <NIcon class="function-icon">
            <SwapOutlined />
          </NIcon>
          <span class="function-text">划转</span>
        </div>
      </NCard>
    </NGi>
    <NGi>
      <NCard class="function-card" hoverable @click="handleNavigate('/okx/trade')">
        <div class="function-content">
          <NIcon class="function-icon">
            <RetweetOutlined />
          </NIcon>
          <span class="function-text">交易</span>
        </div>
      </NCard>
    </NGi>
  </NGrid>
</template>

<style scoped>
/* 功能卡片样式 - 兼容夜间模式 */
.function-card {
  cursor: pointer;
  transition: all 0.3s ease;
  border-radius: 8px;
  min-height: 80px;
}

.function-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.function-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 8px;
  height: 100%;
}

.function-icon {
  font-size: 24px;
  color: var(--primary-color);
  margin-bottom: 8px;
}

.function-text {
  font-size: 14px;
  font-weight: 500;
  color: var(--text-color);
  white-space: nowrap;
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
  .function-icon {
    font-size: 20px;
    margin-bottom: 6px;
  }

  .function-text {
    font-size: 12px;
  }
  
  .function-card {
    min-height: 70px;
  }
}
</style>
