<script setup lang="ts">
import { computed } from "vue";
import { useRouter } from "vue-router";
import ButtonIcon from "@/components/custom/button-icon.vue";

defineOptions({
  name: "FastNavigator",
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
    title: "菜单设置",
    icon: "ic:outline-menu",
    path: "/system/menu",
    description: "系统菜单配置",
  },
  {
    id: 2,
    title: "字典管理",
    icon: "ic:outline-menu-book",
    path: "/system/dict",
    description: "系统字典数据",
  },
  {
    id: 3,
    title: "用户管理",
    icon: "ic:outline-people",
    path: "/system/user",
    description: "系统用户配置",
  },
  {
    id: 4,
    title: "交易工具",
    icon: "ic:outline-admin-panel-settings",
    path: "/tools",
    description: "交易工具",
  },
  {
    id: 5,
    title: "代码生成",
    icon: "ic:outline-settings",
    path: "/tool/gen",
    description: "代码生成",
  },
  {
    id: 6,
    title: "部门管理",
    icon: "ic:outline-account-tree",
    path: "/system/dept",
    description: "部门组织管理",
  },
  {
    id: 7,
    title: "角色管理",
    icon: "ic:outline-security",
    path: "/system/role",
    description: "系统角色配置",
  },
  {
    id: 8,
    title: "参数设置",
    icon: "ic:outline-tune",
    path: "/system/config",
    description: "系统参数配置",
  },
  {
    id: 9,
    title: "操作日志",
    icon: "ic:outline-history",
    path: "/monitor/operlog",
    description: "操作日志记录",
  },
]);

function navigateTo(path: string) {
  router.push(path);
}
</script>

<template>
  <NCard
    :bordered="false"
    class="card-wrapper"
  >
    <div class="h-360px overflow-hidden">
      <NGrid :cols="3" :x-gap="12" :y-gap="12" responsive="screen">
        <NGi v-for="item in navItems" :key="item.id">
          <div class="nav-grid-item" @click="navigateTo(item.path)">
            <div class="nav-icon">
              <SvgIcon :icon="item.icon" class="text-primary text-24px" />
            </div>
            <div class="nav-content">
              <div class="nav-title">{{ item.title }}</div>
              <div class="nav-desc">{{ item.description }}</div>
            </div>
          </div>
        </NGi>
      </NGrid>
    </div>
  </NCard>
</template>

<style scoped>
.nav-grid-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 16px;
  border-radius: 4px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  background-color: rgba(0, 0, 0, 0.01);
  border: 1px solid transparent;
  text-align: center;
  height: 100%;
}
.nav-grid-item:hover {
  background-color: rgba(0, 0, 0, 0.03);
  border-color: var(--primary-color);
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.09);
}
.nav-icon {
  margin-bottom: 12px;
}
.nav-content {
  width: 100%;
}
.nav-title {
  font-weight: 500;
  margin-bottom: 4px;
}
.nav-desc {
  font-size: 12px;
  color: rgba(0, 0, 0, 0.45);
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
