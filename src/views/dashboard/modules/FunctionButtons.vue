<script setup lang="ts">
import { defineProps, defineEmits } from 'vue';
import { 
  CiOutlined, 
  FileTextOutlined, 
  SwapOutlined, 
  RetweetOutlined 
} from "@vicons/antd";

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

<script lang="ts">
export default {
  name: 'FunctionButtons'
}
</script>

<template>
  <NCard class="function-buttons" :bordered="false">
    <div style="display: flex; width: 100%">
      <div class="function-button" @click="handleNavigate('/okx/position')">
        <NIcon>
          <CiOutlined />
        </NIcon>
        <span>持仓</span>
      </div>
      <div class="function-button" @click="handleNavigate('/okx/orders')">
        <NIcon>
          <FileTextOutlined />
        </NIcon>
        <span>挂单</span>
      </div>
      <div class="function-button" @click="handleNavigate('/okx/transfer')">
        <NIcon>
          <SwapOutlined />
        </NIcon>
        <span>划转</span>
      </div>
      <div class="function-button" @click="handleNavigate('/okx/trade')">
        <NIcon>
          <RetweetOutlined />
        </NIcon>
        <span>交易</span>
      </div>
    </div>
  </NCard>
</template>

<style scoped>
/* 功能按钮样式 - 完全重写为横向布局 */
.function-buttons {
  background-color: #fff;
  border-radius: 8px;
  overflow: hidden;
}

.function-buttons .n-card__content {
  padding: 0 !important;
  display: flex !important;
  flex-direction: row !important;
}

.function-button {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  flex: 1;
  padding: 16px;
  cursor: pointer;
  transition: all 0.3s;
  border-right: 1px solid var(--divider-color);
}

.function-button:last-child {
  border-right: none;
}

.function-button:hover {
  background-color: var(--card-color);
}

.function-button .n-icon {
  margin-right: 8px;
  font-size: 18px;
  color: var(--primary-color);
}

.function-button span {
  font-size: 14px;
  white-space: nowrap;
}

/* 响应式调整 */
@media screen and (max-width: 768px) {
  .function-button .n-icon {
    font-size: 20px;
  }

  .function-button span {
    font-size: 12px;
  }
}
</style> 