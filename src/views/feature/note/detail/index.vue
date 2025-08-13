<template>
  <div class="note-detail-page">
    <!-- 顶部操作栏 -->
    <div class="top-toolbar">
      <div class="toolbar-left">
        <n-button quaternary circle size="large" @click="goBack">
          <template #icon>
            <icon-carbon-arrow-left />
          </template>
        </n-button>
        <h1 class="page-title">笔记详情</h1>
      </div>
      <div class="toolbar-right">
        <n-button quaternary @click="handleEdit">
          <template #icon>
            <icon-carbon-edit />
          </template>
          编辑
        </n-button>
        <n-button type="error" quaternary @click="handleDelete">
          <template #icon>
            <icon-carbon-trash-can />
          </template>
          删除
        </n-button>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <n-spin :show="loading">
        <div v-if="noteData" class="note-content">
          <!-- 笔记标题 -->
          <div class="note-header">
            <h1 class="note-title">{{ noteData.title }}</h1>
            <div class="note-meta">
              <n-space size="small">
                <n-tag v-if="noteData.category" size="small" type="info">
                  {{ noteData.category.categoryName }}
                </n-tag>
                <n-tag size="small" :type="getNoteTypeColor(noteData.noteType)">
                  {{ getNoteTypeLabel(noteData.noteType) }}
                </n-tag>
                <n-tag v-if="noteData.isFavorite === '1'" size="small" type="warning">
                  <template #icon>
                    <icon-carbon-favorite />
                  </template>
                  收藏
                </n-tag>
              </n-space>
            </div>
          </div>

          <!-- 主要布局 -->
          <div class="detail-layout">
            <!-- 左侧：笔记内容 -->
            <div class="content-left">
              <n-card size="small" class="content-card">
                <template #header>
                  <div class="content-header">
                    <icon-carbon-document class="header-icon" />
                    <span>笔记内容</span>
                  </div>
                </template>
                
                <div class="content-viewer">
                  <div ref="viewerRef" class="vditor-viewer"></div>
                </div>
              </n-card>
            </div>

            <!-- 右侧：元数据信息 -->
            <div class="content-right">
              <!-- 基本信息 -->
              <n-card size="small" class="info-card">
                <template #header>
                  <div class="info-header">
                    <icon-carbon-information class="header-icon" />
                    <span>基本信息</span>
                  </div>
                </template>
                
                <div class="info-content">
                  <div class="info-item">
                    <span class="info-label">创建时间：</span>
                    <span class="info-value">{{ formatDate(noteData.createTime) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">更新时间：</span>
                    <span class="info-value">{{ formatDate(noteData.updateTime) }}</span>
                  </div>
                  <div class="info-item">
                    <span class="info-label">创建人：</span>
                    <span class="info-value">{{ noteData.createBy || '未知' }}</span>
                  </div>
                  <div v-if="noteData.remark" class="info-item">
                    <span class="info-label">备注：</span>
                    <span class="info-value">{{ noteData.remark }}</span>
                  </div>
                </div>
              </n-card>

              <!-- 标签信息 -->
              <div v-if="noteData.tags && noteData.tags.length > 0" class="tags-section">
                <n-card size="small" class="tags-card">
                  <template #header>
                    <div class="tags-header">
                      <icon-carbon-tag class="header-icon" />
                      <span>标签</span>
                    </div>
                  </template>
                  
                  <div class="tags-content">
                    <n-space size="small" wrap>
                      <n-tag 
                        v-for="tag in noteData.tags" 
                        :key="tag.id"
                        :color="{ color: tag.tagColor, textColor: '#fff' }"
                        size="small"
                      >
                        {{ tag.tagName }}
                      </n-tag>
                    </n-space>
                  </div>
                </n-card>
              </div>
            </div>
          </div>
        </div>
      </n-spin>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { useMessage, useDialog } from 'naive-ui';
import Vditor from 'vditor';
import 'vditor/dist/index.css';
import { useThemeStore } from '@/store/modules/theme';
import { getNoteDetail, deleteNote } from '@/service/api/feature/note';

const router = useRouter();
const route = useRoute();
const message = useMessage();
const dialog = useDialog();
const theme = useThemeStore();

// 响应式数据
const loading = ref(false);
const viewerRef = ref<HTMLElement>();
const vditor = ref<Vditor>();
const noteData = ref<Api.Note.NoteDetail | null>(null);

// 笔记类型映射
const getNoteTypeLabel = (type: string) => {
    const typeMap: Record<string, string> = {
        personal: '个人笔记',
        trading: '交易复盘',
        market: '市场分析'
    };
    return typeMap[type] || type;
};

const getNoteTypeColor = (type: string) => {
    const colorMap: Record<string, string> = {
        personal: 'default',
        trading: 'success',
        market: 'warning'
    };
    return colorMap[type] || 'default';
};

// 格式化日期
const formatDate = (dateStr: string) => {
    if (!dateStr) return '未知';
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit'
    });
};

// 初始化查看器
const initViewer = () => {
    if (!viewerRef.value || !noteData.value) return;

    vditor.value = new Vditor(viewerRef.value, {
        width: '100%',
        height: 'auto',
        mode: 'preview',
        theme: theme.darkMode ? 'dark' : 'classic',
        cache: { enable: false },
        after: () => {
            vditor.value?.setValue(noteData.value?.content || '');
        }
    });
};

// 数据加载
const loadNoteDetail = async () => {
    const noteId = route.params.id || route.query.id;
    if (!noteId) {
        message.error('缺少笔记ID');
        goBack();
        return;
    }

    loading.value = true;
    try {
        const res = await getNoteDetail(Number(noteId));
        if (res.data) {
            noteData.value = res.data;
            
            // 延迟初始化查看器，确保DOM已渲染
            setTimeout(() => {
                initViewer();
            }, 100);
        }
    } catch (error) {
        console.error('获取笔记详情失败', error);
        message.error('获取笔记详情失败');
        goBack();
    } finally {
        loading.value = false;
    }
};

// 事件处理
const goBack = () => {
    router.back();
};

const handleEdit = () => {
    const noteId = route.params.id || route.query.id;
    router.push(`/feature/note/edit?id=${noteId}`);
};

const handleDelete = () => {
    dialog.warning({
        title: '确认删除',
        content: '确定要删除这条笔记吗？删除后无法恢复。',
        positiveText: '确定删除',
        negativeText: '取消',
        onPositiveClick: async () => {
            try {
                const noteId = route.params.id || route.query.id;
                await deleteNote(Number(noteId));
                message.success('删除成功');
                goBack();
            } catch (error) {
                console.error('删除失败', error);
                message.error('删除失败');
            }
        }
    });
};

// 生命周期
onMounted(async () => {
    await loadNoteDetail();
});

onUnmounted(() => {
    vditor.value?.destroy();
});
</script>

<style scoped>
.note-detail-page {
    min-height: 100vh;
    background: var(--n-color-target);
    display: flex;
    flex-direction: column;
}

/* 顶部工具栏 */
.top-toolbar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 12px;
    background: var(--n-card-color);
    border-bottom: 1px solid var(--n-border-color);
    position: sticky;
    top: 0;
    z-index: 100;
}

.toolbar-left {
    display: flex;
    align-items: center;
    gap: 12px;
}

.page-title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: var(--n-text-color-1);
}

.toolbar-right {
    display: flex;
    align-items: center;
    gap: 12px;
}

/* 主要内容区域 */
.main-content {
    flex: 1;
    padding: 12px;
    max-width: 1200px;
    margin: 0 auto;
    width: 100%;
}

/* 笔记标题区域 */
.note-header {
    margin-bottom: 16px;
    padding: 16px 0;
    border-bottom: 1px solid var(--n-border-color);
}

.note-title {
    margin: 0 0 12px 0;
    font-size: 28px;
    font-weight: 600;
    color: var(--n-text-color-1);
    line-height: 1.3;
}

.note-meta {
    display: flex;
    align-items: center;
    gap: 8px;
}

/* 主要布局 */
.detail-layout {
    display: flex;
    gap: 16px;
    min-height: 600px;
}

.content-left {
    flex: 1;
    min-width: 0;
}

.content-right {
    width: 300px;
    flex-shrink: 0;
}

/* 内容查看区 */
.content-card {
    border: 1px solid var(--n-border-color);
}

.content-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
}

.header-icon {
    font-size: 16px;
    color: var(--n-primary-color);
}

.content-viewer {
    min-height: 400px;
}

.vditor-viewer {
    width: 100%;
}

.vditor-viewer :deep(.vditor-reset) {
    padding: 16px;
}

/* 信息卡片 */
.info-card {
    border: 1px solid var(--n-border-color);
    height: fit-content;
}

.info-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
}

.info-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.info-item {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.info-label {
    font-size: 12px;
    color: var(--n-text-color-3);
    font-weight: 500;
}

.info-value {
    font-size: 14px;
    color: var(--n-text-color-1);
    word-break: break-all;
}

/* 标签区域 */
.tags-section {
    margin-top: 12px;
}

.tags-card {
    border: 1px solid var(--n-border-color);
}

.tags-header {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
}

.tags-content {
    padding: 4px 0;
}

/* 响应式设计 */
@media (max-width: 768px) {
    .detail-layout {
        flex-direction: column;
        gap: 12px;
    }

    .content-right {
        width: 100%;
    }

    .top-toolbar {
        padding: 12px 16px;
        flex-direction: column;
        gap: 12px;
        align-items: stretch;
    }

    .toolbar-left {
        justify-content: center;
    }

    .toolbar-right {
        justify-content: center;
    }

    .main-content {
        padding: 16px;
    }

    .note-title {
        font-size: 24px;
    }

    .page-title {
        font-size: 18px;
    }
}

@media (max-width: 480px) {
    .toolbar-left {
        flex-direction: column;
        gap: 8px;
    }

    .toolbar-right {
        flex-direction: column;
        gap: 8px;
    }

    .main-content {
        padding: 12px;
    }

    .note-title {
        font-size: 20px;
    }

    .detail-layout {
        gap: 8px;
    }
}
</style>