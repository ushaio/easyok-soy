<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import ButtonIcon from '@/components/custom/button-icon.vue';

defineOptions({
  name: 'FastNavigator'
});

interface NavItem {
  id: number;
  title: string;
  icon: string;
  path: string;
  description?: string;
}

const router = useRouter();

const navItems = computed<NavItem[]>(() => [
  {
    id: 1,
    title: '仪表盘',
    icon: 'ic:outline-dashboard',
    path: '/dashboard',
    description: '总资产概览'
  },
  {
    id: 2,
    title: '交易所',
    icon: 'ic:outline-currency-exchange',
    path: '/okx/position',
    description: '持仓与交易'
  },
  {
    id: 3,
    title: '资产预警',
    icon: 'ic:outline-notifications',
    path: '/notify/alert',
    description: '价格预警管理'
  },
  {
    id: 4,
    title: '系统管理',
    icon: 'ic:outline-admin-panel-settings',
    path: '/system/user',
    description: '用户权限配置'
  },
  {
    id: 5,
    title: '监控中心',
    icon: 'ic:outline-monitor',
    path: '/monitor/online',
    description: '系统监控'
  },
  {
    id: 6,
    title: '工具集',
    icon: 'ic:outline-build',
    path: '/tool/gen',
    description: '开发工具'
  }
]);

function navigateTo(path: string) {
  router.push(path);
}
</script>

<template>
  <div class="fast-navigator">
    <NGrid :cols="3" :x-gap="12" :y-gap="12" responsive="screen" item-responsive>
      <NGi v-for="item in navItems" :key="item.id">
        <div class="nav-grid-item" @click="navigateTo(item.path)">
          <div class="nav-icon">
            <SvgIcon :icon="item.icon" class="text-24px text-primary" />
          </div>
          <div class="nav-content">
            <div class="nav-title">{{ item.title }}</div>
            <div class="nav-desc">{{ item.description }}</div>
          </div>
        </div>
      </NGi>
    </NGrid>
  </div>
</template>

<style scoped>
.fast-navigator {
  min-height: 200px;
}

.nav-grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px 16px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  background-color: var(--card-color);
  border: 1px solid var(--border-color);
  text-align: center;
  height: 120px;
  position: relative;
  overflow: hidden;
}

.nav-grid-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 3px;
  background: linear-gradient(90deg, var(--primary-color), var(--primary-color-hover));
  opacity: 0;
  transition: opacity 0.2s ease;
}

.nav-grid-item:hover {
  background-color: var(--hover-color);
  border-color: var(--primary-color);
  transform: translateY(-4px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.nav-grid-item:hover::before {
  opacity: 1;
}

.nav-icon {
  margin-bottom: 8px;
  transition: transform 0.2s ease;
}

.nav-grid-item:hover .nav-icon {
  transform: scale(1.1);
}

.nav-content {
  width: 100%;
}

.nav-title {
  font-weight: 600;
  margin-bottom: 4px;
  color: var(--text-color);
  font-size: 14px;
}

.nav-desc {
  font-size: 12px;
  color: var(--text-color-3);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 响应式调整 */
@media (max-width: 768px) {
  .nav-grid-item {
    height: 100px;
    padding: 16px 12px;
  }
  
  .nav-title {
    font-size: 13px;
  }
  
  .nav-desc {
    font-size: 11px;
  }
}
</style>
