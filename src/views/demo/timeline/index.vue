<script lang="ts" setup>
import { ref, onMounted } from 'vue';
import HorizontalTimeline from '@/components/custom/HorizontalTimeline.vue';
import emperorsData from '@/assets/data/emperors.json';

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
    <div class="text-center mb-8">
      <h1 class="text-3xl font-bold text-gray-800 mb-2">中国古代皇帝时间线</h1>
      <p class="text-gray-600">点击时间节点查看皇帝详细信息</p>
    </div>

    <!-- S形时间线组件 -->
    <HorizontalTimeline 
      :data="timelineData" 
      height="300px" 
      min-width="1200px"
    />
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
