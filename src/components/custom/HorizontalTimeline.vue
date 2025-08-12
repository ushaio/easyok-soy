<script lang="ts" setup>
import { ref, computed } from 'vue';
import { NCard, NImage, NText, NTag, NSpace, NButton, NIcon, NModal } from 'naive-ui';
import { CrownOutlined, CalendarOutlined, InfoCircleOutlined } from '@vicons/antd';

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

interface Props {
  data: TimelineItem[];
  height?: string;
  minWidth?: string;
}

const props = withDefaults(defineProps<Props>(), {
  height: '300px',
  minWidth: '800px'
});

const selectedItem = ref<TimelineItem | null>(null);
const showModal = ref(false);

function showDetail(item: TimelineItem) {
  selectedItem.value = item;
  showModal.value = true;
}

function closeDetail() {
  showModal.value = false;
  selectedItem.value = null;
}

const containerStyle = computed(() => ({
  height: props.height,
  minWidth: props.minWidth
}));
</script>

<template>
  <div class="horizontal-timeline-wrapper">
    <div class="bg-white rounded-lg shadow-sm p-6 overflow-x-auto">
      <div class="horizontal-timeline" :style="containerStyle">
        <!-- 时间线容器 -->
        <div class="timeline-container">
          <!-- 时间线主轴 -->
          <div class="timeline-line"></div>
          
            <!-- S形时间节点 -->
            <div 
              v-for="(item, index) in data" 
              :key="item.id"
              class="timeline-item-s"
              :class="{ 'timeline-item-top': index % 2 === 0, 'timeline-item-bottom': index % 2 === 1 }"
              :style="{ left: `${(index * 20)}%` }"
            >
              <!-- 时间标签（根据S形位置调整） -->
              <div 
                class="timeline-label"
                :class="index % 2 === 0 ? 'timeline-label-top' : 'timeline-label-bottom'"
              >
                <div class="text-xs text-gray-600 mb-1">{{ item.period }}</div>
                <div class="text-sm font-medium text-gray-800">{{ item.dynasty }}</div>
                <div class="text-xs text-gray-500">{{ item.name.substring(0, 4) }}</div>
              </div>
              
              <!-- 时间节点圆点 -->
              <div 
                class="timeline-dot"
                :style="{ backgroundColor: item.color }"
                @click="showDetail(item)"
              >
                <NIcon size="20" color="white">
                  <CrownOutlined />
                </NIcon>
              </div>
              
              <!-- S形连接线 -->
              <svg 
                v-if="index < data.length - 1"
                class="timeline-s-path"
                :class="{ 'path-down': index % 2 === 0, 'path-up': index % 2 === 1 }"
                width="200"
                height="120"
                viewBox="0 0 200 120"
              >
                <path 
                  v-if="index % 2 === 0"
                  :d="`M 25 25 Q 100 25 100 60 Q 100 95 175 95`"
                  :stroke="item.color"
                  stroke-width="2"
                  stroke-dasharray="5,5"
                  fill="none"
                  opacity="0.6"
                />
                <path 
                  v-else
                  :d="`M 25 95 Q 100 95 100 60 Q 100 25 175 25`"
                  :stroke="item.color"
                  stroke-width="2"
                  stroke-dasharray="5,5"
                  fill="none"
                  opacity="0.6"
                />
              </svg>
            </div>
        </div>
      </div>
    </div>

    <!-- 详情弹窗 -->
    <NModal
      v-model:show="showModal"
      preset="card"
      :title="selectedItem?.name || ''"
      class="w-full max-w-2xl"
      :mask-closable="true"
      :closable="true"
      :auto-focus="false"
    >
      <template #header-extra>
        <NTag v-if="selectedItem" :color="{ color: selectedItem.color, textColor: 'white' }">
          {{ selectedItem.dynasty }}
        </NTag>
      </template>

      <div v-if="selectedItem" class="space-y-6">
        <!-- 基本信息和图片 -->
        <div class="grid md:grid-cols-2 gap-6">
          <div>
            <NImage
              :src="selectedItem.image"
              :alt="selectedItem.name"
              width="100%"
              height="200"
              object-fit="cover"
              class="rounded-lg"
              fallback-src="https://via.placeholder.com/400x200?text=历史人物"
            />
          </div>

          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <NIcon size="16" :color="selectedItem.color">
                <CalendarOutlined />
              </NIcon>
              <span class="text-sm text-gray-600">时间：</span>
              <span class="text-sm">{{ selectedItem.period }}</span>
            </div>
            
            <div class="flex items-center gap-2">
              <span class="text-sm text-gray-600">在位：</span>
              <span class="text-sm">{{ selectedItem.years }}</span>
            </div>
            
            <div class="flex items-center gap-2">
              <span class="text-sm text-gray-600">生卒：</span>
              <span class="text-sm">{{ selectedItem.reign }}</span>
            </div>
          </div>
        </div>

        <!-- 详细介绍 -->
        <div>
          <h3 class="text-lg font-semibold mb-3 text-gray-800">详细介绍</h3>
          <p class="text-gray-700 leading-relaxed">{{ selectedItem.description }}</p>
        </div>

        <!-- 主要成就 -->
        <div>
          <h3 class="text-lg font-semibold mb-3 text-gray-800">主要成就</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-2">
            <NTag
              v-for="achievement in selectedItem.achievements"
              :key="achievement"
              :color="{ color: selectedItem.color, textColor: 'white' }"
              class="justify-center"
            >
              {{ achievement }}
            </NTag>
          </div>
        </div>
      </div>
    </NModal>
  </div>
</template>

<style scoped>
/* 水平时间线样式 */
.horizontal-timeline-wrapper {
  width: 100%;
}

.horizontal-timeline {
  width: 100%;
  padding: 60px 0;
  position: relative;
}

.timeline-container {
  position: relative;
  width: 100%;
  height: 200px;
  overflow: visible;
}

/* 时间线主轴 - 隐藏，因为S形不需要直线 */
.timeline-line {
  display: none;
}

/* S形时间节点 */
.timeline-item-s {
  position: absolute;
  display: flex;
  flex-direction: column;
  align-items: center;
  transform: translateX(-50%);
}

/* 上方节点 */
.timeline-item-top {
  top: 20px;
}

/* 下方节点 */
.timeline-item-bottom {
  top: 120px;
}

/* 时间节点圆点 */
.timeline-dot {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  border: 3px solid white;
  z-index: 10;
  position: relative;
}

.timeline-dot:hover {
  transform: scale(1.1);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

/* 时间标签 */
.timeline-label {
  text-align: center;
  white-space: nowrap;
  background: white;
  padding: 8px 12px;
  border-radius: 6px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #e5e7eb;
  position: absolute;
  min-width: 80px;
}

/* 上方标签 */
.timeline-label-top {
  bottom: 70px;
}

/* 下方标签 */
.timeline-label-bottom {
  top: 70px;
}

/* S形SVG路径 */
.timeline-s-path {
  position: absolute;
  left: 25px;
  z-index: 1;
  pointer-events: none;
}

.path-down {
  top: 0px;
}

.path-up {
  top: 0px;
}

/* 响应式设计 */
@media (max-width: 1024px) {
  .timeline-container {
    height: 180px;
  }
  
  .timeline-item-s {
    left: calc(var(--index) * 18%) !important;
  }
  
  .timeline-item-top {
    top: 15px;
  }
  
  .timeline-item-bottom {
    top: 105px;
  }
  
  .timeline-dot {
    width: 40px;
    height: 40px;
  }
  
  .timeline-label {
    font-size: 0.75rem;
    padding: 6px 8px;
    min-width: 70px;
  }
  
  .timeline-label-top {
    bottom: 55px;
  }
  
  .timeline-label-bottom {
    top: 55px;
  }
  
  .timeline-s-path {
    width: 180px;
    height: 100px;
  }
}

@media (max-width: 768px) {
  .timeline-container {
    height: 160px;
  }
  
  .timeline-item-s {
    left: calc(var(--index) * 16%) !important;
  }
  
  .timeline-item-top {
    top: 10px;
  }
  
  .timeline-item-bottom {
    top: 90px;
  }
  
  .timeline-dot {
    width: 35px;
    height: 35px;
  }
  
  .timeline-label {
    font-size: 0.7rem;
    padding: 5px 6px;
    min-width: 60px;
  }
  
  .timeline-label-top {
    bottom: 50px;
  }
  
  .timeline-label-bottom {
    top: 50px;
  }
  
  .timeline-s-path {
    width: 160px;
    height: 90px;
  }
}

/* 移动端优化 */
@media (max-width: 640px) {
  .horizontal-timeline {
    min-width: 800px;
  }
  
  .timeline-container {
    height: 140px;
  }
  
  .timeline-item-s {
    left: calc(var(--index) * 15%) !important;
  }
  
  .timeline-item-top {
    top: 5px;
  }
  
  .timeline-item-bottom {
    top: 75px;
  }
  
  .timeline-dot {
    width: 30px;
    height: 30px;
  }
  
  .timeline-label {
    font-size: 0.65rem;
    padding: 4px 5px;
    min-width: 50px;
  }
  
  .timeline-label-top {
    bottom: 40px;
  }
  
  .timeline-label-bottom {
    top: 40px;
  }
  
  .timeline-s-path {
    width: 140px;
    height: 80px;
  }
}
</style>