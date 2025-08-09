<script setup lang="ts">
import { ref } from 'vue';
import { useTabStore } from '@/store/modules/tab';
import { useRouterPush } from '@/hooks/common/router';

const tabStore = useTabStore();
const { routerPushByKey } = useRouterPush();

const tabLabel = ref('');

function changeTabLabel() {
  tabStore.setTabLabel(tabLabel.value);
}

function resetTabLabel() {
  tabStore.resetTabLabel();
}
</script>

<template>
  <NSpace vertical :size="16">
    <NCard title="标签页操作" :bordered="false" size="small" segmented class="card-wrapper">
      <NDivider title-placement="left">添加标签页</NDivider>
      <NButton @click="routerPushByKey('about')">点击添加关于页面标签页</NButton>
      <NDivider title-placement="left">关闭标签页</NDivider>
      <NSpace>
        <NButton @click="tabStore.removeActiveTab">
          关闭当前标签页
        </NButton>
        <NButton @click="tabStore.removeTabByRouteName('about')">
          关闭关于页面标签页
        </NButton>
      </NSpace>
      <NDivider title-placement="left">添加多标签页</NDivider>
      <NSpace>
        <NButton @click="routerPushByKey('function_multi-tab')">
          添加多标签页（无参数）
        </NButton>
        <NButton @click="routerPushByKey('function_multi-tab', { query: { a: '1' } })">
          添加多标签页（带参数）
        </NButton>
      </NSpace>
    </NCard>
    <NCard title="标签页标题" :bordered="false" size="small" segmented class="card-wrapper">
      <NDivider title-placement="left">修改标题</NDivider>
      <NInputGroup class="max-w-240px">
        <NInput v-model:value="tabLabel" placeholder="请输入新标题" />
        <NButton type="primary" @click="changeTabLabel">修改</NButton>
      </NInputGroup>
      <NDivider title-placement="left">重置标题</NDivider>
      <NButton type="error" ghost class="w-80px" @click="resetTabLabel">
        重置
      </NButton>
    </NCard>
  </NSpace>
</template>

<style scoped></style>
