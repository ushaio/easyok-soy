<script setup lang="ts">
import { computed, ref } from 'vue';
import { $t } from '@/locales';

defineOptions({
  name: 'ProjectNews'
});

// 当前激活的标签页
const activeTab = ref<'system' | 'exchange'>('system');

interface NewsItem {
  id: number;
  content: string;
  time: string;
  type: 'system' | 'exchange';
  priority?: 'high' | 'medium' | 'low';
}

// 所有公告数据
const allNewses: NewsItem[] = [
  // 系统公告
  { 
    id: 1, 
    content: '系统维护通知：将于今晚22:00-24:00进行系统升级', 
    time: '2024-08-27 15:30:00', 
    type: 'system',
    priority: 'high'
  },
  { 
    id: 2, 
    content: '安全提醒：请妥善保管账户信息，启用两步验证', 
    time: '2024-08-26 11:30:20', 
    type: 'system',
    priority: 'medium'
  },
  { 
    id: 3, 
    content: '新版本发布：v2.1.0 增加了深色模式支持', 
    time: '2024-08-25 09:15:30', 
    type: 'system',
    priority: 'medium'
  },
  { 
    id: 4, 
    content: '服务器优化完成，访问速度提升30%', 
    time: '2024-08-24 14:20:15', 
    type: 'system',
    priority: 'low'
  },
  
  // 交易所公告
  { 
    id: 5, 
    content: '新增BTC/USDT永续合约交易，支持1-100倍杠杆', 
    time: '2024-08-27 14:20:15', 
    type: 'exchange',
    priority: 'high'
  },
  { 
    id: 6, 
    content: '资产预警功能上线，支持价格、持仓比例等多种预警类型', 
    time: '2024-08-26 09:45:30', 
    type: 'exchange',
    priority: 'high'
  },
  { 
    id: 7, 
    content: '交易手续费优惠活动：VIP用户享受0.02%超低费率', 
    time: '2024-08-25 16:15:45', 
    type: 'exchange',
    priority: 'medium'
  },
  { 
    id: 8, 
    content: 'OKX API 连接优化，延迟降低至50ms以内', 
    time: '2024-08-24 10:30:20', 
    type: 'exchange',
    priority: 'medium'
  },
  { 
    id: 9, 
    content: '新增SOL/USDT、DOGE/USDT 现货交易对', 
    time: '2024-08-23 13:25:10', 
    type: 'exchange',
    priority: 'low'
  }
];

// 根据当前激活的标签页筛选公告
const newses = computed<NewsItem[]>(() => {
  return allNewses
    .filter(news => news.type === activeTab.value)
    .sort((a, b) => {
      // 按优先级排序：high > medium > low
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      const aPriority = priorityOrder[a.priority || 'low'];
      const bPriority = priorityOrder[b.priority || 'low'];
      if (aPriority !== bPriority) {
        return bPriority - aPriority;
      }
      // 优先级相同时按时间排序
      return new Date(b.time).getTime() - new Date(a.time).getTime();
    })
    .slice(0, 4);
});

// 根据公告类型获取图标
const getNoticeIcon = computed(() => {
  return activeTab.value === 'system' 
    ? 'ic:outline-settings' 
    : 'ic:outline-currency-exchange';
});

// 根据优先级获取样式类
function getPriorityClass(priority: string = 'low'): string {
  const classMap = {
    high: 'priority-high',
    medium: 'priority-medium',
    low: 'priority-low'
  };
  return classMap[priority as keyof typeof classMap] || 'priority-low';
}

// 格式化时间显示
function formatTime(timeStr: string): string {
  const date = new Date(timeStr);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const hours = Math.floor(diff / (1000 * 60 * 60));
  
  if (hours < 1) {
    const minutes = Math.floor(diff / (1000 * 60));
    return minutes < 1 ? '刚刚' : `${minutes}分钟前`;
  } else if (hours < 24) {
    return `${hours}小时前`;
  } else {
    const days = Math.floor(hours / 24);
    return days === 1 ? '昨天' : `${days}天前`;
  }
}
</script>

<template>
  <div class="project-news">
    <!-- 标签页切换 -->
    <NTabs v-model:value="activeTab" type="line" size="small" class="news-tabs">
      <NTabPane name="system" tab="系统公告">
        <NList size="small">
          <NListItem v-for="item in newses" :key="item.id" class="news-item" :class="getPriorityClass(item.priority)">
            <template #prefix>
              <div class="news-icon" :class="getPriorityClass(item.priority)">
                <SvgIcon :icon="getNoticeIcon" class="text-16px" />
              </div>
            </template>
            <div class="news-content">
              <div class="news-header">
                <div class="news-text">{{ item.content }}</div>
                <div v-if="item.priority === 'high'" class="priority-badge">重要</div>
              </div>
              <div class="news-time">{{ formatTime(item.time) }}</div>
            </div>
          </NListItem>
        </NList>
      </NTabPane>
      <NTabPane name="exchange" tab="交易所公告">
        <NList size="small">
          <NListItem v-for="item in newses" :key="item.id" class="news-item" :class="getPriorityClass(item.priority)">
            <template #prefix>
              <div class="news-icon" :class="getPriorityClass(item.priority)">
                <SvgIcon :icon="getNoticeIcon" class="text-16px" />
              </div>
            </template>
            <div class="news-content">
              <div class="news-header">
                <div class="news-text">{{ item.content }}</div>
                <div v-if="item.priority === 'high'" class="priority-badge">重要</div>
              </div>
              <div class="news-time">{{ formatTime(item.time) }}</div>
            </div>
          </NListItem>
        </NList>
      </NTabPane>
    </NTabs>
  </div>
</template>

<style scoped>
.project-news {
  min-height: 260px;
}

.news-tabs {
  margin-top: -12px;
}

.news-item {
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
  transition: all 0.2s ease;
}

.news-item:last-child {
  border-bottom: none;
}

.news-item:hover {
  background-color: var(--hover-color);
  border-radius: 6px;
  padding: 12px 8px;
  margin: 0 -8px;
}

.news-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 12px;
  flex-shrink: 0;
  transition: all 0.2s ease;
}

/* 系统公告图标样式 */
.news-icon:not(.priority-high):not(.priority-medium):not(.priority-low) {
  background-color: var(--primary-color-suppl);
  color: var(--primary-color);
}

/* 优先级样式 */
.news-icon.priority-high {
  background-color: rgba(255, 77, 79, 0.15);
  color: #ff4d4f;
}

.news-icon.priority-medium {
  background-color: rgba(250, 173, 20, 0.15);
  color: #faad14;
}

.news-icon.priority-low {
  background-color: rgba(82, 196, 26, 0.15);
  color: #52c41a;
}

.news-content {
  flex: 1;
  min-width: 0;
}

.news-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 4px;
  gap: 8px;
}

.news-text {
  font-size: 14px;
  line-height: 1.5;
  color: var(--text-color);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
  flex: 1;
}

.priority-badge {
  font-size: 10px;
  padding: 2px 6px;
  background-color: #ff4d4f;
  color: white;
  border-radius: 10px;
  white-space: nowrap;
  flex-shrink: 0;
  font-weight: 500;
}

.news-time {
  font-size: 12px;
  color: var(--text-color-3);
}

/* 高优先级公告的特殊样式 */
.news-item.priority-high {
  border-left: 3px solid #ff4d4f;
  padding-left: 12px;
  margin-left: -8px;
  background-color: rgba(255, 77, 79, 0.02);
}

.news-item.priority-high .news-text {
  font-weight: 500;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .news-text {
    font-size: 13px;
    -webkit-line-clamp: 1;
  }
  
  .news-icon {
    width: 28px;
    height: 28px;
  }
  
  .priority-badge {
    font-size: 9px;
    padding: 1px 4px;
  }
}
</style>
