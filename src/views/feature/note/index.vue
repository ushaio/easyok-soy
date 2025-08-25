<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import { useMessage } from 'naive-ui';
import {
  deleteNote,
  getCategoryList,
  getNoteList,
  getTagList,
  searchNotes,
  toggleNoteFavorite
} from '@/service/api/feature/note';
import { useRouterPush } from '@/hooks/common/router';
import { formatDateTime } from '@/utils/date';
import CategoryManager from './modules/CategoryManager.vue';
import TagManager from './modules/TagManager.vue';

const router = useRouter();
const { routerPushByKeyWithMeta } = useRouterPush();
const message = useMessage();

// 响应式数据
const loading = ref(false);
const noteList = ref<Api.Note.Note[]>([]);
const allCategories = ref<Api.Note.Category[]>([]);
const allTags = ref<Api.Note.Tag[]>([]);
const searchKeyword = ref('');
const selectedTags = ref<string[]>([]);
const showCategoryModal = ref(false);
const showTagModal = ref(false);

// 查询参数
const queryParams = ref<Api.Note.NoteQuery>({
  categoryId: undefined,
  noteType: undefined,
  isFavorite: undefined
});

// 分页参数
const pagination = ref({
  page: 1,
  pageSize: 12,
  total: 0
});

// 计算属性
const categoryOptions = computed(() => [
  { label: '全部分类', value: undefined },
  ...allCategories.value.map(cat => ({
    label: cat.categoryName,
    value: cat.id
  }))
]);

const noteTypeOptions = [
  { label: '全部类型', value: undefined },
  { label: '个人笔记', value: 'personal' },
  { label: '交易复盘', value: 'trading' },
  { label: '市场分析', value: 'market' }
];

const favoriteOptions = [
  { label: '全部', value: undefined },
  { label: '已收藏', value: '1' },
  { label: '未收藏', value: '0' }
];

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

const getContentPreview = (content: string) => {
  if (!content) return '';
  const plainText = content.replace(/[#*`\[\]]/g, '').trim();
  return plainText.length > 150 ? `${plainText.substring(0, 150)}...` : plainText;
};

// 数据加载
const loadNoteList = async () => {
  loading.value = true;
  try {
    const params = {
      ...queryParams.value,
      tagNames: selectedTags.value.length > 0 ? selectedTags.value : undefined,
      pageNum: pagination.value.page,
      pageSize: pagination.value.pageSize
    };

    const { data, error } = await getNoteList(params);
    if (error) {
      console.error('获取笔记列表失败', error);
      message.error('获取笔记列表失败');
      noteList.value = [];
      pagination.value.total = 0;
      return;
    }

    // 处理返回的数据
    if (data) {
      noteList.value = (data.rows || data || []).filter(note => note && note.id);
      pagination.value.total = data.total || noteList.value.length;
    } else {
      noteList.value = [];
      pagination.value.total = 0;
    }
  } catch (error) {
    console.error('获取笔记列表失败', error);
    message.error('获取笔记列表失败');
    noteList.value = [];
    pagination.value.total = 0;
  } finally {
    loading.value = false;
  }
};

const loadCategories = async () => {
  try {
    const res = await getCategoryList();
    allCategories.value = res.data || [];
  } catch (error) {
    console.error('获取分类列表失败', error);
    allCategories.value = [];
  }
};

const loadTags = async () => {
  try {
    const res = await getTagList();
    allTags.value = res.data || [];
  } catch (error) {
    console.error('获取标签列表失败', error);
    allTags.value = [];
  }
};

// 事件处理
const handleSearch = async () => {
  pagination.value.page = 1; // 重置到第一页

  if (searchKeyword.value.trim()) {
    // 使用搜索接口
    loading.value = true;
    try {
      const { data, error } = await searchNotes({
        keyword: searchKeyword.value,
        ...queryParams.value,
        tagNames: selectedTags.value.length > 0 ? selectedTags.value : undefined,
        pageNum: pagination.value.page,
        pageSize: pagination.value.pageSize
      });

      if (error) {
        console.error('搜索笔记失败', error);
        message.error('搜索笔记失败');
        noteList.value = [];
        pagination.value.total = 0;
        return;
      }

      if (data) {
        noteList.value = (data.rows || data || []).filter(note => note && note.id);
        pagination.value.total = data.total || noteList.value.length;
      } else {
        noteList.value = [];
        pagination.value.total = 0;
      }
    } catch (error) {
      console.error('搜索笔记失败', error);
      message.error('搜索笔记失败');
      noteList.value = [];
      pagination.value.total = 0;
    } finally {
      loading.value = false;
    }
  } else {
    // 普通查询
    await loadNoteList();
  }
};

const handleTagFilter = (tagName: string, checked: boolean) => {
  if (checked) {
    selectedTags.value.push(tagName);
  } else {
    const index = selectedTags.value.indexOf(tagName);
    if (index > -1) {
      selectedTags.value.splice(index, 1);
    }
  }
  handleSearch();
};

const handleAddNote = async () => {
  await routerPushByKeyWithMeta('feature_note_add', {
    activeMenu: 'feature_note',
    title: '新增笔记'
  });
};

const handleToggleFavorite = async (note: Api.Note.Note) => {
  try {
    const newFavorite = note.isFavorite === '1' ? '0' : '1';
    await toggleNoteFavorite(note.id, newFavorite);
    note.isFavorite = newFavorite;
    message.success(newFavorite === '1' ? '已收藏' : '已取消收藏');
  } catch (error) {
    console.error('操作失败', error);
    message.error('操作失败');
  }
};

const handleDeleteNote = async (ids: number[]) => {
  try {
    await deleteNote(ids);
    message.success('删除成功');
    noteList.value = noteList.value.filter((item: Api.Note.Note) => item && !ids.includes(item.id));
  } catch (error) {
    console.error('删除失败', error);
    message.error('删除失败');
  }
};

const handlePageChange = (page: number) => {
  pagination.value.page = page;
  loadNoteList();
};

const handlePageSizeChange = (pageSize: number) => {
  pagination.value.pageSize = pageSize;
  pagination.value.page = 1;
  loadNoteList();
};

// 生命周期
onMounted(() => {
  loadNoteList();
  loadCategories();
  loadTags();
});
</script>

<template>
  <div class="note-container">
    <!-- 顶部搜索和操作区 -->
    <NCard class="header-card">
      <div class="header-wrapper">
        <div class="title-section">
          <h2 class="page-title">笔记管理</h2>
          <NSpace>
            <NSelect
              v-model:value="queryParams.categoryId"
              :options="categoryOptions"
              placeholder="选择分类"
              clearable
              style="width: 150px"
              @update:value="handleSearch"
            />
            <NSelect
              v-model:value="queryParams.noteType"
              :options="noteTypeOptions"
              placeholder="笔记类型"
              clearable
              style="width: 120px"
              @update:value="handleSearch"
            />
            <NSelect
              v-model:value="queryParams.isFavorite"
              :options="favoriteOptions"
              placeholder="收藏状态"
              clearable
              style="width: 120px"
              @update:value="handleSearch"
            />
          </NSpace>
        </div>
        <NSpace>
          <NInput
            v-model:value="searchKeyword"
            placeholder="搜索笔记标题或内容"
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #suffix>
              <NButton text @click="handleSearch">
                <template #icon>
                  <icon-carbon-search />
                </template>
              </NButton>
            </template>
          </NInput>
          <NButton @click="showCategoryModal = true">
            <template #icon>
              <icon-carbon-folder />
            </template>
            分类管理
          </NButton>
          <NButton @click="showTagModal = true">
            <template #icon>
              <icon-carbon-tag />
            </template>
            标签管理
          </NButton>
          <NButton type="primary" @click="handleAddNote">
            <template #icon>
              <icon-carbon-add />
            </template>
            新增笔记
          </NButton>
        </NSpace>
      </div>

      <!-- 标签筛选 -->
      <div v-if="allTags.length > 0" class="tag-filter-section">
        <div class="filter-label">标签筛选：</div>
        <NSpace>
          <NTag
            v-for="tag in allTags"
            :key="tag.id"
            :type="selectedTags.includes(tag.tagName) ? 'primary' : 'default'"
            :color="selectedTags.includes(tag.tagName) ? { color: tag.tagColor, textColor: '#fff' } : undefined"
            checkable
            :checked="selectedTags.includes(tag.tagName)"
            class="tag-filter"
            @update:checked="checked => handleTagFilter(tag.tagName, checked)"
          >
            {{ tag.tagName }} ({{ tag.useCount }})
          </NTag>
        </NSpace>
      </div>
    </NCard>

    <!-- 主要内容区域 -->
    <div class="main-content">
      <NSpin :show="loading" class="content-spin">
        <NEmpty v-if="noteList.length === 0 && !loading" description="暂无笔记数据" class="empty-state">
          <template #extra>
            <NButton type="primary" @click="handleAddNote">创建第一篇笔记</NButton>
          </template>
        </NEmpty>

        <div v-else class="note-list">
          <NCard v-for="note in noteList" :key="note?.id || Math.random()" class="note-card" hoverable>
            <template v-if="note" #header>
              <div class="note-header">
                <div class="note-title-section">
                  <h3 class="note-title">{{ note.title || '无标题' }}</h3>
                  <NSpace size="small">
                    <NTag :type="getNoteTypeColor(note.noteType || 'personal')" size="small">
                      {{ getNoteTypeLabel(note.noteType || 'personal') }}
                    </NTag>
                    <NTag v-if="note.categoryName" size="small" type="info">
                      {{ note.categoryName }}
                    </NTag>
                  </NSpace>
                </div>
                <NSpace @click.stop>
                  <NButton
                    quaternary
                    circle
                    size="small"
                    :type="note.isFavorite === '1' ? 'warning' : 'default'"
                    @click="handleToggleFavorite(note)"
                  >
                    <template #icon>
                      <icon-carbon-favorite v-if="note.isFavorite === '1'" />
                      <icon-carbon-favorite-half v-else />
                    </template>
                  </NButton>
                  <NPopconfirm @positive-click="() => handleDeleteNote([note.id])">
                    <template #trigger>
                      <NButton quaternary circle size="small" type="error">
                        <template #icon>
                          <icon-carbon-trash-can />
                        </template>
                      </NButton>
                    </template>
                    确定要删除这条笔记吗？
                  </NPopconfirm>
                </NSpace>
              </div>
            </template>

            <div v-if="note && note.tags && note.tags.length" class="note-tags">
              <NTag
                v-for="tag in note.tags"
                :key="tag.id"
                size="small"
                :color="{ color: tag.tagColor, textColor: '#fff' }"
                class="note-tag"
              >
                {{ tag.tagName }}
              </NTag>
            </div>

            <div v-if="note" class="note-preview">
              {{ getContentPreview(note.content || '') }}
            </div>

            <template v-if="note" #footer>
              <div class="note-footer">
                <div class="note-meta">
                  <span class="note-time">{{ formatDateTime(note.createTime) }}</span>
                  <span class="note-views">查看 {{ note.viewCount || 0 }} 次</span>
                </div>
              </div>
            </template>
          </NCard>
        </div>
      </NSpin>
    </div>

    <!-- 底部分页器 -->
    <div v-if="noteList.length > 0 || loading" class="pagination-footer">
      <NPagination
        v-model:page="pagination.page"
        v-model:page-size="pagination.pageSize"
        :total="pagination.total"
        :page-sizes="[12, 24, 48]"
        show-size-picker
        show-quick-jumper
        @update:page="handlePageChange"
        @update:page-size="handlePageSizeChange"
      />
    </div>

    <!-- 分类管理弹窗 -->
    <CategoryManager v-model:show="showCategoryModal" @refresh="loadCategories" />

    <!-- 标签管理弹窗 -->
    <TagManager v-model:show="showTagModal" @refresh="loadTags" />
  </div>
</template>

<style scoped>
.note-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  padding: 16px;
  gap: 16px;
  overflow: hidden;
}

/* 顶部搜索卡片 */
.header-card {
  flex-shrink: 0;
}

.header-wrapper {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
}

.title-section {
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}

.tag-filter-section {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 16px;
  padding: 12px;
  background: var(--n-color-target);
  border-radius: 6px;
}

.filter-label {
  font-weight: 500;
  white-space: nowrap;
}

.tag-filter {
  cursor: pointer;
}

/* 主要内容区域 */
.main-content {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.content-spin {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.content-spin :deep(.n-spin-container) {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.empty-state {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.note-list {
  flex: 1;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 16px;
  padding: 16px 0;
  overflow-y: auto;
  align-content: start;
}

.note-card {
  transition: all 0.3s ease;
  cursor: pointer;
  height: fit-content;
}

.note-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
}

.note-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.note-title-section {
  flex: 1;
  min-width: 0;
}

.note-title {
  margin: 0 0 8px 0;
  font-size: 16px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.note-tags {
  margin: 12px 0;
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.note-tag {
  font-size: 12px;
}

.note-preview {
  margin: 12px 0;
  font-size: 14px;
  color: var(--n-text-color-2);
  line-height: 1.6;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
}

.note-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.note-meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
  font-size: 12px;
  color: var(--n-text-color-3);
}

/* 底部分页器 */
.pagination-footer {
  flex-shrink: 0;
  display: flex;
  justify-content: center;
  padding: 16px 0;
  border-top: 1px solid var(--n-border-color);
  background: var(--n-card-color);
}

/* 响应式设计 */
@media (max-width: 768px) {
  .note-container {
    padding: 12px;
    gap: 12px;
  }

  .header-wrapper {
    flex-direction: column;
    align-items: stretch;
  }

  .title-section {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }

  .note-list {
    grid-template-columns: 1fr;
    padding: 12px 0;
  }

  .tag-filter-section {
    flex-direction: column;
    align-items: stretch;
  }

  .pagination-footer {
    padding: 12px 0;
  }
}

@media (max-width: 480px) {
  .note-container {
    padding: 8px;
    gap: 8px;
  }

  .note-list {
    padding: 8px 0;
    gap: 12px;
  }

  .pagination-footer {
    padding: 8px 0;
  }
}
</style>
