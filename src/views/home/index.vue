<script setup lang="ts">
import { computed } from 'vue';
import { useAppStore } from '@/store/modules/app';
import HeaderBanner from './modules/header-banner.vue';
import CardData from './modules/card-data.vue';
import LineChart from './modules/line-chart.vue';
import PieChart from './modules/pie-chart.vue';
import ProjectNews from './modules/project-news.vue';
import FastNavigator from './modules/fast-navigator.vue';
import CreativityBanner from './modules/creativity-banner.vue';

const appStore = useAppStore();

const gap = computed(() => (appStore.isMobile ? 0 : 16));
</script>

<template>
  <NSpace vertical :size="16">
    <!-- 欢迎横幅（可选开启） -->
    <!-- <HeaderBanner /> -->
    
    <!-- 数据卡片（暂时隐藏） -->
    <!-- <CardData /> -->
    
    <!-- 主要内容区域 -->
    <NGrid :x-gap="gap" :y-gap="16" responsive="screen" item-responsive>
      <!-- 快捷访问区域 -->
      <NGi span="24 s:24 m:12">
        <NCard :bordered="false" class="card-wrapper" title="快捷访问">
          <template #header-extra>
            <NButton text type="primary" size="small">
              <template #icon>
                <SvgIcon icon="ic:outline-settings" />
              </template>
              管理
            </NButton>
          </template>
          <FastNavigator />
        </NCard>
      </NGi>
      
      <!-- 公告区域 -->
      <NGi span="24 s:24 m:12">
        <NCard :bordered="false" class="card-wrapper" title="公告中心">
          <template #header-extra>
            <NButton text type="primary" size="small">
              更多
            </NButton>
          </template>
          <ProjectNews />
        </NCard>
      </NGi>
    </NGrid>

    <!-- 以下模块暂时隐藏，但保留代码 -->
    <!-- 
    <NGrid :x-gap="gap" :y-gap="16" responsive="screen" item-responsive>
      <NGi span="24 s:24 m:14">
        <NCard :bordered="false" class="card-wrapper">
          <LineChart />
        </NCard>
      </NGi>
      <NGi span="24 s:24 m:10">
        <NCard :bordered="false" class="card-wrapper">
          <PieChart />
        </NCard>
      </NGi>
    </NGrid>
    -->
    
    <!-- 
    <NGrid :x-gap="gap" :y-gap="16" responsive="screen" item-responsive>
      <NGi span="24 s:24 m:10">
        <CreativityBanner />
      </NGi>
    </NGrid>
    -->
  </NSpace>
</template>

<style scoped></style>
