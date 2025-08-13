<template>
  <div class="note-detail-container">
    <n-card>
      <template #header>
        <div class="header-wrapper">
          <n-breadcrumb>
            <n-breadcrumb-item @click="goBack">
              <span class="link-text">笔记列表</span>
            </n-breadcrumb-item>
            <n-breadcrumb-item>笔记详情</n-breadcrumb-item>
          </n-breadcrumb>
          <div class="header-actions">
            <n-space>
              <n-button
                :type="noteDetail?.isFavorite === '1' ? 'warning' : 'default'"
                @click="handleToggleFavorite"
              >
                <template #icon>
                  <icon-carbon-favorite v-if="noteDetail?.isFavorite === '1'" />
                  <icon-carbon-favorite-half v-else />
                </template>
                {{ noteDetail?.isFavorite === '1' ? '已收藏' : '收藏' }}
              </n-button>
              <n-button type="primary" @click="handleEdit">
                <template #icon>
                  <icon-carbon-edit />
                </template>
                编辑
              </n-button>
              <n-popconfirm @positive-click="handleDelete">
                <template #trigger>
                  <n-button type="error">
                    <template #icon>
                      <icon-carbon-trash-can />
                    </template>
                    删除
                  </n-button>
                </template>
                确定要删除这条笔记吗？
              </n-popconfirm>
            </n-space>
          </div>
        </div>
      </template>

      <n-spin :show="loading">
        <template v-if="!loading && noteDetail">
          <div class="note-header">
            <h1 class="note-title">{{ noteDetail.title }}</h1>
            <div class="note-meta">
              <n-space>
                <n-tag
                  :type="getNoteTypeColor(noteDetail.noteType)"
                  size="medium"
                >
                  {{ getNoteTypeLabel(noteDetail.noteType) }}
                </n-tag>
                <n-tag v-if="noteDetail.categoryName" size="medium" type="info">
                  <template #icon>
                    <icon-carbon-folder />
                  </template>
                  {{ noteDetail.categoryName }}
                </n-tag>
                <n-tag v-if="noteDetail.isFavorite === '1'" size="medium" type="warning">
                  <template #icon>
                    <icon-carbon-favorite />
                  </template>
                  已收藏
                </n-tag>
              </n-space>
            </div>
            <div class="note-info">
              <n-space>
                <span>创建时间: {{ formatDateTime(noteDetail.createTime) }}</span>
                <span>更新时间: {{ formatDateTime(noteDetail.updateTime) }}</span>
                <span>查看次数: {{ noteDetail.viewCount }}</span>
              </n-space>
            </div>
          </div>

          <div class="note-tags" v-if="noteDetail.tags && noteDetail.tags.length">
            <div class="tags-label">标签：</div>
            <n-space>
              <n-tag
                v-for="tag in noteDetail.tags"
                :key="tag.id"
                size="medium"
                :color="{ color: tag.tagColor, textColor: '#fff' }"
                class="note-tag"
              >
                {{ tag.tagName }}
              </n-tag>
            </n-space>
          </div>

          <div class="note-content">
            <div ref="vditorRef" class="vditor-preview"></div>
          </div>

          <div v-if="noteDetail.remark" class="note-remark">
            <n-alert type="info" title="备注">
              {{ noteDetail.remark }}
            </n-alert>
          </div>
        </template>
        <n-empty v-else-if="!loading && !noteDetail" description="笔记不存在或已被删除">
          <template #extra>
            <n-button type="primary" @click="goBack">返回列表</n-button>
          </template>
        </n-empty>
      </n-spin>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
import Vditor from 'vditor';
import 'vditor/dist/index.css';
import { useThemeStore } from '@/store/modules/theme';
import { formatDateTime } from '@/utils/date';
import {
  getNoteDetail,
  deleteNote,
  toggleNoteFavorite
} from '@/service/api/feature/note';

const route = useRoute();
const router = useRouter();
const message = useMessage();
const theme = useThemeStore();

// 响应式数据
const loading = ref(false);
const noteId = ref<number>();
const noteDetail = ref<Api.Note.Note | null>(null);
const vditorRef = ref<HTMLElement>();
const vditor = ref<Vditor>();

// 工具函数
const getNoteTypeLabel = (type: string) => {
  const typeMap = {
    personal: '个人笔记',
    trading: '交易复盘',
    market: '市场分析'
  };
  return typeMap[type as keyof typeof typeMap] || type;
};

const getNoteTypeColor = (type: string): 'default' | 'success' | 'error' | 'warning' | 'info' | 'primary' => {
  const colorMap: Record<string, 'default' | 'success' | 'error' | 'warning' | 'info' | 'primary'> = {
    personal: 'default',
    trading: 'success',
    market: 'warning'
  };
  return colorMap[type] || 'default';
};

// 初始化预览器
const initVditorPreview = async () => {
  await nextTick();
  if (!vditorRef.value || !noteDetail.value) return;

  vditor.value = new Vditor(vditorRef.value, {
    height: 'auto',
    theme: theme.darkMode ? 'dark' : 'classic',
    mode: 'preview',
    value: noteDetail.value.content,
    cache: { enable: false }
  });
};

// 获取笔记详情
const fetchNoteDetail = async () => {
  if (!noteId.value) return;
  
  loading.value = true;
  try {
    const res = await getNoteDetail(noteId.value);
    noteDetail.value = res;
    
    if (res) {
      await initVditorPreview();
    }
  } catch (error) {
    console.error('获取笔记详情失败', error);
    message.error('获取笔记详情失败');
  } finally {
    loading.value = false;
  }
};

// 事件处理
const handleToggleFavorite = async () => {
  if (!noteDetail.value) return;
  
  try {
    const newFavorite = noteDetail.value.isFavorite === '1' ? '0' : '1';
    await toggleNoteFavorite(noteDetail.value.id, newFavorite);
    noteDetail.value.isFavorite = newFavorite;
    message.success(newFavorite === '1' ? '已收藏' : '已取消收藏');
  } catch (error) {
    console.error('操作失败', error);
    message.error('操作失败');
  }
};

const handleEdit = () => {
  if (!noteDetail.value) return;
  router.push({
    path: '/feature/note/edit',
    query: { id: noteDetail.value.id.toString() }
  });
};

const handleDelete = async () => {
  if (!noteDetail.value) return;
  
  try {
    await deleteNote([noteDetail.value.id]);
    message.success('删除成功');
    goBack();
  } catch (error) {
    console.error('删除失败', error);
    message.error('删除失败');
  }
};

const goBack = () => {
  router.push('/feature/note');
};

// 生命周期
onMounted(() => {
  const id = route.query.id;
  if (id) {
    noteId.value = Number(id);
    fetchNoteDetail();
  } else {
    noteDetail.value = null;
    loading.value = false;
  }
});

onUnmounted(() => {
  vditor.value?.destroy();
});
</script>

<style scoped>
.note-detail-container {
  padding: 16px;
}

.header-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.link-text {
  cursor: pointer;
  color: #2080f0;
}

.link-text:hover {
  text-decoration: underline;
}

.note-header {
  margin-bottom: 24px;
}

.note-title {
  margin: 0 0 16px 0;
  font-size: 28px;
  font-weight: 600;
  line-height: 1.3;
}

.note-meta {
  margin-bottom: 12px;
}

.note-info {
  font-size: 14px;
  color: var(--n-text-color-3);
}

.note-tags {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 24px;
  padding: 16px;
  background: var(--n-color-target);
  border-radius: 8px;
}

.tags-label {
  font-weight: 500;
  white-space: nowrap;
}

.note-tag {
  font-size: 13px;
}

.note-content {
  margin: 24px 0;
  min-height: 300px;
}

.vditor-preview {
  width: 100%;
}

.note-remark {
  margin-top: 24px;
}

:deep(.vditor) {
  border: none;
}

:deep(.vditor-content) {
  padding: 0;
}

@media (max-width: 768px) {
  .header-wrapper {
    flex-direction: column;
    align-items: stretch;
  }
  
  .note-title {
    font-size: 24px;
  }
  
  .note-tags {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
}
</style>