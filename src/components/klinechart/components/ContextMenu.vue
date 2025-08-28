<template>
  <div
    v-if="visible"
    ref="menuRef"
    :style="menuStyle"
    class="context-menu"
    @click.stop
    @contextmenu.prevent
  >
    <div
      v-for="(item, index) in menuItems"
      :key="item.id || index"
      class="menu-item"
      :class="{
        'menu-item--disabled': item.disabled,
        'menu-item--divider': item.divider
      }"
      @click="handleItemClick(item)"
      @mouseenter="handleItemHover(item, index)"
    >
      <template v-if="!item.divider">
        <i v-if="item.icon" :class="item.icon" class="menu-item__icon"></i>
        <span class="menu-item__text">{{ item.label }}</span>
        <i v-if="item.children && item.children.length > 0" class="menu-item__arrow">▶</i>
      </template>
    </div>
    
    <!-- 子菜单暂时禁用 -->
    <!--
    <ContextMenuComponent
      v-if="submenuVisible && hoveredItem?.children"
      :visible="submenuVisible"
      :items="hoveredItem.children"
      :position="submenuPosition"
      :context="context"
      @item-click="handleSubmenuItemClick"
      @close="closeSubmenu"
    />
    -->
  </div>
</template>

<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted, onUnmounted } from 'vue';
import type { Point, ContextMenuItem, ContextMenuContext } from '../types/index.ts';

interface Props {
  visible: boolean;
  items: ContextMenuItem[];
  position: Point;
  context?: ContextMenuContext;
}

interface Emits {
  (e: 'item-click', item: ContextMenuItem): void;
  (e: 'close'): void;
}

const props = withDefaults(defineProps<Props>(), {
  visible: false,
  items: () => [],
  position: () => ({ x: 0, y: 0 })
});

const emit = defineEmits<Emits>();

const menuRef = ref<HTMLElement>();
const submenuVisible = ref(false);
const hoveredItem = ref<ContextMenuItem | null>(null);
const hoveredIndex = ref(-1);
const submenuPosition = ref<Point>({ x: 0, y: 0 });

// 计算菜单样式
const menuStyle = computed(() => ({
  position: 'fixed',
  left: `${props.position.x}px`,
  top: `${props.position.y}px`,
  zIndex: 9999
}));

// 过滤有效的菜单项
const menuItems = computed(() => 
  props.items.filter(item => item)
);

// 处理菜单项点击
const handleItemClick = (item: ContextMenuItem) => {
  if (item.disabled || item.divider) return;
  
  if (item.children && item.children.length > 0) {
    // 有子菜单，不关闭当前菜单
    return;
  }
  
  // 执行菜单项的点击处理
  if (item.onClick && props.context) {
    item.onClick(props.context);
  }
  
  emit('item-click', item);
};

// 处理菜单项悬停
const handleItemHover = (item: ContextMenuItem, index: number) => {
  hoveredItem.value = item;
  hoveredIndex.value = index;
  
  if (item.children && item.children.length > 0) {
    // 计算子菜单位置
    nextTick(() => {
      if (menuRef.value) {
        const rect = menuRef.value.getBoundingClientRect();
        submenuPosition.value = {
          x: rect.right + 2,
          y: rect.top + index * 32 // 假设每个菜单项高度32px
        };
        submenuVisible.value = true;
      }
    });
  } else {
    closeSubmenu();
  }
};

// 处理子菜单项点击
const handleSubmenuItemClick = (item: ContextMenuItem) => {
  emit('item-click', item);
};

// 关闭子菜单
const closeSubmenu = () => {
  submenuVisible.value = false;
  hoveredItem.value = null;
  hoveredIndex.value = -1;
};

// 调整菜单位置，确保不超出视口
const adjustPosition = () => {
  nextTick(() => {
    if (!menuRef.value) return;
    
    const rect = menuRef.value.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    
    let { x, y } = props.position;
    
    // 水平方向调整
    if (x + rect.width > viewportWidth) {
      x = viewportWidth - rect.width - 10;
    }
    if (x < 0) x = 10;
    
    // 垂直方向调整
    if (y + rect.height > viewportHeight) {
      y = viewportHeight - rect.height - 10;
    }
    if (y < 0) y = 10;
    
    if (menuRef.value) {
      menuRef.value.style.left = `${x}px`;
      menuRef.value.style.top = `${y}px`;
    }
  });
};

// 监听可见性变化
watch(() => props.visible, (visible) => {
  if (visible) {
    adjustPosition();
  } else {
    closeSubmenu();
  }
});

// 点击外部关闭菜单
const handleClickOutside = (event: MouseEvent) => {
  if (!menuRef.value?.contains(event.target as Node)) {
    emit('close');
  }
};

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  document.addEventListener('contextmenu', handleClickOutside);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
  document.removeEventListener('contextmenu', handleClickOutside);
});
</script>

<style scoped>
.context-menu {
  background: #ffffff;
  border: 1px solid #e1e5e9;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  padding: 4px 0;
  min-width: 160px;
  font-size: 13px;
  user-select: none;
  z-index: 10000; /* 确保菜单在最上层 */
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  cursor: pointer;
  transition: background-color 0.2s;
  position: relative;
}

.menu-item:hover:not(.menu-item--disabled):not(.menu-item--divider) {
  background-color: #f5f5f5;
}

.menu-item--disabled {
  color: #999;
  cursor: not-allowed;
}

.menu-item--divider {
  height: 1px;
  background-color: #e1e5e9;
  margin: 4px 0;
  padding: 0;
  cursor: default;
}

.menu-item__icon {
  margin-right: 8px;
  width: 16px;
  text-align: center;
  font-size: 12px;
}

.menu-item__text {
  flex: 1;
  white-space: nowrap;
}

.menu-item__arrow {
  margin-left: 8px;
  font-size: 10px;
  color: #666;
}

/* 深色主题 */
.context-menu.dark {
  background: #2a2d3a;
  border-color: #3c3f4c;
  color: #fff;
}

.dark .menu-item:hover:not(.menu-item--disabled):not(.menu-item--divider) {
  background-color: #3c3f4c;
}

.dark .menu-item--disabled {
  color: #666;
}

.dark .menu-item--divider {
  background-color: #3c3f4c;
}
</style>