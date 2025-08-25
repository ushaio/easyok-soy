<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import emperorsData from '@/assets/data/emperors.json';
import HorizontalTimeline from '@/components/custom/HorizontalTimeline.vue';

interface TimelineItem {
  id: string;
  name: string;
  dynasty: string;
  reign: string;
  years: string;
  description: string;
  achievements: string[];
  image: string;
  period: string;
  color: string;
}

const timelineData = ref<TimelineItem[]>([]);

onMounted(() => {
  timelineData.value = emperorsData.emperors;
});
</script>

<template>
  <div class="timeline-page">
    <!-- 页面标题 -->
    <div class="mb-8 text-center">
      <h1 class="mb-2 text-3xl text-gray-800 font-bold">中国古代皇帝时间线</h1>
      <p class="text-gray-600">点击时间节点查看皇帝详细信息</p>
    </div>

    <!-- S形时间线组件 -->
    <HorizontalTimeline :data="timelineData" height="300px" min-width="1200px" />
  </div>
</template>

<style scoped>
.timeline-page {
  padding: 2rem;
  background-color: #f9fafb;
  min-height: 100vh;
  max-width: 100vw;
  overflow-x: hidden;
}

@media (max-width: 768px) {
  .timeline-page {
    padding: 1rem;
  }
}
</style>
