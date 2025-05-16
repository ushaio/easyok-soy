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
    title: "角色权限",
    icon: "ic:outline-admin-panel-settings",
    path: "/system/role",
    description: "角色权限配置",
  },
  {
    id: 5,
    title: "个人设置",
    icon: "ic:outline-settings",
    path: "/user/setting",
    description: "个人信息配置",
  },
  {
    id: 6,
    title: "部门管理",
    icon: "ic:outline-account-tree",
    path: "/system/dept",
    description: "部门组织管理",
  },
]);

function navigateTo(path: string) {
  router.push(path);
}
</script>

<template>
  <NCard
    title="快捷导航"
    :bordered="false"
    size="small"
    segmented
    class="card-wrapper"
  >
    <template #header-extra>
      <a class="text-primary" href="javascript:;">更多</a>
    </template>
    <NGrid :cols="3" :x-gap="12" :y-gap="12" responsive="screen">
      <NGi v-for="item in navItems" :key="item.id">
        <div 
          class="nav-grid-item"
          @click="navigateTo(item.path)"
        >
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
  </NCard>
</template>

<style scoped>
.card-wrapper {
  height: 100%;
}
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
